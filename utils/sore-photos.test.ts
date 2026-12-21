import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  deleteAccountPhotos,
  deletePhotosFor,
  photoFor,
  photosSupported,
  takePhoto
} from './sore-photos';

const mocks = vi.hoisted(() => ({
  native: true,
  available: new Set(['Camera', 'Filesystem']),
  getPhoto: vi.fn(),
  writeFile: vi.fn(),
  rename: vi.fn(),
  stat: vi.fn(),
  deleteFile: vi.fn(),
  rmdir: vi.fn(),
  mkdir: vi.fn()
}));

vi.mock('@capacitor/core', () => ({
  Capacitor: {
    isNativePlatform: () => mocks.native,
    isPluginAvailable: (name: string) => mocks.available.has(name),
    convertFileSrc: (uri: string) => uri.replace('file://', 'capacitor://')
  }
}));

vi.mock('@capacitor/camera', () => ({
  Camera: { getPhoto: mocks.getPhoto },
  CameraResultType: { Base64: 'base64' },
  CameraSource: { Prompt: 'PROMPT' }
}));

vi.mock('@capacitor/filesystem', () => ({
  Filesystem: {
    writeFile: mocks.writeFile,
    rename: mocks.rename,
    stat: mocks.stat,
    deleteFile: mocks.deleteFile,
    rmdir: mocks.rmdir,
    mkdir: mocks.mkdir
  },
  Directory: { Data: 'DATA', LibraryNoCloud: 'LIBRARY_NO_CLOUD' }
}));

beforeEach(() => {
  mocks.native = true;
  mocks.available = new Set(['Camera', 'Filesystem']);
  vi.clearAllMocks();
  mocks.mkdir.mockResolvedValue(undefined);
});

describe('photosSupported', () => {
  it('is false on an app version without the camera plugin', () => {
    mocks.available = new Set(['Filesystem']);
    expect(photosSupported()).toBe(false);
  });

  it('is false without the filesystem plugin', () => {
    mocks.available = new Set(['Camera']);
    expect(photosSupported()).toBe(false);
  });

  it('is false on the web, where the plugins register a web fallback', () => {
    mocks.native = false;
    expect(photosSupported()).toBe(false);
  });

  it('is true in an app version with both plugins', () => {
    expect(photosSupported()).toBe(true);
  });
});

describe('takePhoto', () => {
  it('writes the photo to an account-specific path outside every backup', async () => {
    mocks.getPhoto.mockResolvedValue({ base64String: 'abc', format: 'jpeg' });
    mocks.writeFile.mockResolvedValue({
      uri: 'file:///data/sore-photos/r1.jpg'
    });

    const uri = await takePhoto('A', 'r1');

    expect(mocks.writeFile).toHaveBeenCalledWith({
      path: 'sore-photos/user-41/r1.jpg',
      data: 'abc',
      directory: 'LIBRARY_NO_CLOUD',
      recursive: true
    });
    expect(uri).toMatch(/^capacitor:\/\/\/data\/sore-photos\/r1\.jpg\?v=\d+$/);
  });

  it('creates the folder before writing, so the backup exclusion lands on it', async () => {
    mocks.getPhoto.mockResolvedValue({ base64String: 'abc', format: 'jpeg' });
    mocks.mkdir.mockRejectedValue(new Error('Directory exists'));
    mocks.writeFile.mockResolvedValue({ uri: 'file:///x.jpg' });
    await takePhoto('A', 'r1');
    expect(mocks.mkdir).toHaveBeenCalledWith({
      path: 'sore-photos/user-41',
      directory: 'LIBRARY_NO_CLOUD',
      recursive: true
    });
    expect(mocks.mkdir.mock.invocationCallOrder[0]).toBeLessThan(
      mocks.writeFile.mock.invocationCallOrder[0]
    );
  });

  it('never saves to the gallery', async () => {
    mocks.getPhoto.mockResolvedValue({ base64String: 'abc', format: 'jpeg' });
    mocks.writeFile.mockResolvedValue({ uri: 'file:///x.jpg' });
    await takePhoto('A', 'r1');
    expect(mocks.getPhoto).toHaveBeenCalledWith(
      expect.objectContaining({ saveToGallery: false })
    );
  });

  it('returns null without throwing when the camera is cancelled', async () => {
    mocks.getPhoto.mockRejectedValue(new Error('User cancelled photos app'));
    await expect(takePhoto('A', 'r1')).resolves.toBeNull();
    expect(mocks.writeFile).not.toHaveBeenCalled();
  });

  it('passes on a real failure so the caller can say so', async () => {
    mocks.getPhoto.mockRejectedValue(new Error('User denied access to camera'));
    await expect(takePhoto('A', 'r1')).rejects.toThrow(/denied/);
  });

  it('does nothing where photos are not supported', async () => {
    mocks.native = false;
    await expect(takePhoto('A', 'r1')).resolves.toBeNull();
    expect(mocks.getPhoto).not.toHaveBeenCalled();
  });
});

describe('photoFor', () => {
  it('returns a displayable uri versioned by the file time', async () => {
    mocks.stat.mockResolvedValue({
      uri: 'file:///data/sore-photos/r1.jpg',
      mtime: 1700000000000
    });
    await expect(photoFor('A', 'r1')).resolves.toBe(
      'capacitor:///data/sore-photos/r1.jpg?v=1700000000000'
    );
    expect(mocks.stat).toHaveBeenCalledWith({
      path: 'sore-photos/user-41/r1.jpg',
      directory: 'LIBRARY_NO_CLOUD'
    });
  });

  it('returns null when the reading has none', async () => {
    mocks.stat.mockRejectedValue(new Error('File does not exist'));
    await expect(photoFor('A', 'r1')).resolves.toBeNull();
  });

  it('returns null where photos are not supported', async () => {
    mocks.native = false;
    await expect(photoFor('A', 'r1')).resolves.toBeNull();
    expect(mocks.stat).not.toHaveBeenCalled();
  });
});

describe('deletePhotosFor', () => {
  it('deletes each reading photo and ignores ones that do not exist', async () => {
    mocks.deleteFile
      .mockRejectedValueOnce(new Error('File does not exist'))
      .mockResolvedValueOnce(undefined);

    await expect(deletePhotosFor('A', ['r1', 'r2'])).resolves.toBeUndefined();

    expect(mocks.deleteFile).toHaveBeenCalledWith({
      path: 'sore-photos/user-41/r1.jpg',
      directory: 'LIBRARY_NO_CLOUD'
    });
    expect(mocks.deleteFile).toHaveBeenCalledWith({
      path: 'sore-photos/user-41/r2.jpg',
      directory: 'LIBRARY_NO_CLOUD'
    });
  });

  it('does nothing where photos are not supported', async () => {
    mocks.native = false;
    await deletePhotosFor('A', ['r1']);
    expect(mocks.deleteFile).not.toHaveBeenCalled();
  });
});

describe('deleteAccountPhotos', () => {
  it('removes only the account photo folder and ignores a missing one', async () => {
    mocks.rmdir.mockRejectedValue(new Error('Folder does not exist'));
    await expect(deleteAccountPhotos('A', [])).resolves.toBeUndefined();
    expect(mocks.rmdir).toHaveBeenCalledWith({
      path: 'sore-photos/user-41',
      directory: 'LIBRARY_NO_CLOUD',
      recursive: true
    });
  });
});

it('deletes B without touching A, the shared root or orphaned photos', async () => {
  mocks.rmdir.mockResolvedValue(undefined);
  mocks.deleteFile.mockResolvedValue(undefined);
  await deleteAccountPhotos('B', ['r2', '../bad']);
  expect(mocks.rmdir.mock.calls.map(([arg]) => arg.path)).toEqual([
    'sore-photos/user-42'
  ]);
  expect(mocks.deleteFile.mock.calls.map(([arg]) => arg.path)).toEqual([
    'sore-photos/r2.jpg'
  ]);
});
it('only migrates a known persisted legacy reading', async () => {
  mocks.stat.mockRejectedValueOnce(new Error('File does not exist'));
  await photoFor('A', 'r1', false);
  expect(mocks.rename).not.toHaveBeenCalled();
  mocks.stat
    .mockRejectedValueOnce({ code: 'OS-PLUG-FILE-0008' })
    .mockResolvedValue({ uri: 'file:///r1', mtime: 1 });
  await photoFor('A', 'r1');
  expect(mocks.rename).toHaveBeenCalledWith({
    directory: 'LIBRARY_NO_CLOUD',
    from: 'sore-photos/r1.jpg',
    to: 'sore-photos/user-41/r1.jpg'
  });
});
