/**
 * A standalone diagram shown as an image file rather than drawn inline.
 *
 * The article's own drawings are inline SVG, which text extractors read and
 * image search cannot: there is no file to index. Showing the standalone
 * `/diagrams/*.svg` through an <img> gives image search that file, with alt
 * text and a caption, and it is also honest about what the embed snippet
 * hands out, since this is exactly the picture another site would get.
 */
export default function DiagramImage({
  src,
  alt,
  caption,
  width,
  height
}: {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}) {
  return (
    <figure className="mt-5">
      {/* A plain <img>: next/image would proxy and rasterise the SVG, and the
          point is to expose the file itself at its own URL. Width and height
          reserve the space so the drawing does not shift the page. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        className="h-auto w-full rounded-lg border border-border"
      />
      <figcaption className="mt-2 text-sm text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
