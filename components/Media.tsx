import { photoCredit, photoUrl, type Photo } from "@/lib/catalog";

const WIDTHS = [320, 480, 720, 960, 1280, 1600, 2000];

/** Shape used for the width/height attributes when a box has no fixed shape (most Unsplash photos are 3:2). */
const DEFAULT_RATIO = 3 / 2;

/**
 * Image area. Shows the item's Unsplash photo over the design's soft striped tone panel
 * (which stays visible while the photo loads). The parent sets size/shape via classes.
 * `credit` adds the photographer credit Unsplash asks for; leave it off on tiny thumbnails.
 * Images load lazily unless `priority` is set (use it for the main image at the top of a page).
 */
export function Media({
  tone, photo, sizes, className = "", priority, credit = false, decorative = false, focus, ratio, children,
}: {
  tone: number;
  photo?: Photo;
  sizes: string;
  className?: string;
  priority?: boolean;
  credit?: boolean;
  /** Hide the photo from screen readers when nearby text already says what it is. */
  decorative?: boolean;
  /** The part of the photo to keep in view, e.g. "30% 20%". */
  focus?: string;
  /**
   * The box's fixed shape (width / height), e.g. 4 / 5 for portrait cards. The photo is then cropped
   * to that shape by Unsplash, so it downloads only what's shown. Leave out for boxes that change shape.
   */
  ratio?: number;
  children?: React.ReactNode;
}) {
  const c = photo && credit ? photoCredit(photo) : null;
  // Intrinsic size for the width/height attributes. The image fills its box with CSS, so these only
  // tell the browser the shape ahead of time; they don't change the layout.
  const w = 960;
  const h = Math.round(w / (ratio ?? DEFAULT_RATIO));
  return (
    <div className={`media tone-${tone % 4} ${className}`}>
      {photo && (
        // Plain <img> with Unsplash's own resizing CDN (Unsplash asks that photos be hotlinked, not re-hosted).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(photo, w, ratio, focus)}
          srcSet={WIDTHS.map((x) => `${photoUrl(photo, x, ratio, focus)} ${x}w`).join(", ")}
          width={w}
          height={h}
          sizes={sizes}
          alt={decorative ? "" : photo.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: focus }}
        />
      )}
      {children}
      {c && (
        <span className="photo-credit">
          Photo by <a href={c.profile} target="_blank" rel="noopener noreferrer">{c.author}</a> on{" "}
          <a href={c.unsplash} target="_blank" rel="noopener noreferrer">Unsplash</a>
        </span>
      )}
    </div>
  );
}
