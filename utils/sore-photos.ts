import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';

/**
 * Sore photos, kept on the device and nowhere else.
 *
 * A photo is a file in the app's no-backup library folder named after the reading
 * it belongs to, so nothing about it reaches the server: no upload, no column,
 * no export. That also means a photo exists only on the phone that took it.
 *
 * Every function is a quiet no-op where photos are not supported, so callers
 * only need `photosSupported()` to decide whether to show anything.
 */

/**
 * Kept out of every backup, so "never uploaded" holds. On iOS LibraryNoCloud
 * is Library/NoCloud, which the plugin marks excluded from iCloud and device
 * backups. On Android it is the app's files dir like Data, which Auto Backup
 * would copy, so scripts/patch-native.mjs excludes this folder in the
 * backup rules (SORE_PHOTO_FOLDER in utils/native-patches.mts must match).
 */
const FOLDER = 'sore-photos';
const DIRECTORY = Directory.LibraryNoCloud;

const folderFor = (owner: string) => {
  if (!owner) throw new Error('Photo owner is missing');
  // A case-sensitive account identifier must also work on case-insensitive storage.
  const key = Array.from(new TextEncoder().encode(owner), (n) =>
    n.toString(16).padStart(2, '0')
  ).join('');
  return `${FOLDER}/user-${key}`;
};
const safeId = (id: string) => /^[a-zA-Z0-9_-]{1,100}$/.test(id);
const pathFor = (owner: string, id: string) => `${folderFor(owner)}/${id}.jpg`;
const legacy = (id: string) => `${FOLDER}/${id}.jpg`;
const missing = (error: unknown) =>
  (error instanceof Error &&
    /does not exist|not found|no such file/i.test(error.message)) ||
  (typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'OS-PLUG-FILE-0008');

/**
 * Both plugins present in the native app. The native check comes first
 * because on the web the plugin packages register a browser fallback, which
 * makes `isPluginAvailable` true there; an app version built before the
 * plugins were added has no native side for them, so it reads false.
 */
export const photosSupported = (): boolean =>
  Capacitor.isNativePlatform() &&
  Capacitor.isPluginAvailable('Camera') &&
  Capacitor.isPluginAvailable('Filesystem');

/** Both platforms reject a dismissed camera or picker with this message. */
const isCancel = (error: unknown) =>
  error instanceof Error && /cancel/i.test(error.message);

/**
 * Takes or picks a photo and saves it as the reading's photo, replacing any
 * earlier one. Null when the person backs out. The returned uri carries a
 * version so the webview does not show a cached copy of a replaced photo.
 */
export async function takePhoto(
  owner: string,
  readingId: string,
  /** Chosen by the caller's own action sheet; the plugin's prompt otherwise. */
  from: 'camera' | 'library' | 'prompt' = 'prompt'
): Promise<string | null> {
  if (!photosSupported() || !owner || !safeId(readingId)) return null;

  let base64: string | undefined;
  try {
    const photo = await Camera.getPhoto({
      source:
        from === 'camera'
          ? CameraSource.Camera
          : from === 'library'
            ? CameraSource.Photos
            : CameraSource.Prompt,
      resultType: CameraResultType.Base64,
      quality: 80,
      width: 1600,
      correctOrientation: true,
      // The camera roll would be a copy outside the app's control.
      saveToGallery: false
    });
    base64 = photo.base64String;
  } catch (error) {
    if (isCancel(error)) return null;
    throw error;
  }
  if (!base64) return null;

  // The plugin flags Library/NoCloud as excluded from backup each time it
  // resolves it, which fails silently while the folder does not exist yet.
  // Creating the folder first means the write below resolves it again with
  // it present, so the very first photo is already covered.
  await Filesystem.mkdir({
    path: folderFor(owner),
    directory: DIRECTORY,
    recursive: true
  }).catch(() => undefined);
  const { uri } = await Filesystem.writeFile({
    path: pathFor(owner, readingId),
    data: base64,
    directory: DIRECTORY,
    recursive: true
  });
  return `${Capacitor.convertFileSrc(uri)}?v=${Date.now()}`;
}

/**
 * The reading's photo as a displayable uri, or null when it has none.
 * Versioned by the file's modified time, so a retake is not shown from cache.
 */
export async function photoFor(
  owner: string,
  id: string,
  persisted = true
): Promise<string | null> {
  if (!photosSupported() || !owner || !safeId(id)) return null;
  const path = pathFor(owner, id);
  const read = async () => {
    const { uri, mtime } = await Filesystem.stat({
      path,
      directory: DIRECTORY
    });
    return `${Capacitor.convertFileSrc(uri)}?v=${mtime}`;
  };
  try {
    return await read();
  } catch (error) {
    if (!persisted || !missing(error)) return null;
    try {
      await Filesystem.stat({ path: legacy(id), directory: DIRECTORY });
      await Filesystem.mkdir({
        path: folderFor(owner),
        directory: DIRECTORY,
        recursive: true
      }).catch(() => undefined);
      await Filesystem.rename({
        from: legacy(id),
        to: path,
        directory: DIRECTORY
      });
      return await read();
    } catch {
      return null;
    }
  }
}

async function removeFile(path: string) {
  try {
    await Filesystem.deleteFile({ path, directory: DIRECTORY });
  } catch (error) {
    if (!missing(error)) console.error('Could not remove a local sore photo.');
  }
}

export async function deletePhotosFor(
  owner: string,
  ids: string[],
  persisted = true
) {
  if (!photosSupported() || !owner) return;
  for (const id of ids.filter(safeId)) {
    await removeFile(pathFor(owner, id));
    if (persisted) await removeFile(legacy(id));
  }
}

/** Unknown legacy files may belong to a different person using this phone. */
export async function deleteAccountPhotos(owner: string, readingIds: string[]) {
  if (
    !Capacitor.isNativePlatform() ||
    !Capacitor.isPluginAvailable('Filesystem') ||
    !owner
  )
    return;
  try {
    await Filesystem.rmdir({
      path: folderFor(owner),
      directory: DIRECTORY,
      recursive: true
    });
  } catch (error) {
    if (!missing(error))
      console.error('Could not remove local account photos.');
  }
  for (const id of readingIds.filter(safeId)) await removeFile(legacy(id));
}
