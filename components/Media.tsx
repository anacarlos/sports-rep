import { photoCredit, photoUrl, type Photo } from "@/lib/catalog";

const WIDTHS = [320, 480, 720, 960, 1280, 1600, 2000];

/**
 * Image area. Shows the item's Unsplash photo over the design's soft striped tone panel
 * (which stays visible while the photo loads). The parent sets size/shape via classes.
 * `credit` adds the photographer credit Unsplash asks for; leave it off on tiny thumbnails.
 */
export function Media({
  tone, photo, sizes, className = "", priority, credit = false, decorative = false, focus, zoom, children,
}: {
  tone: number;
  photo?: Photo;
  sizes: string;
  className?: string;
  priority?: boolean;
  credit?: boolean;
  /** Hide the photo from screen readers when nearby text already says what it is. */
  decorative?: boolean;
  /** CSS object-position, e.g. "30% 20%", for detail crops. */
  focus?: string;
  zoom?: number;
  children?: React.ReactNode;
}) {
  const c = photo && credit ? photoCredit(photo) : null;
  return (
    <div className={`media tone-${tone % 4} ${className}`}>
      {photo && (
        // Plain <img> with Unsplash's own resizing CDN (Unsplash asks that photos be hotlinked, not re-hosted).
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl(photo, 960)}
          srcSet={WIDTHS.map((w) => `${photoUrl(photo, w)} ${w}w`).join(", ")}
          sizes={sizes}
          alt={decorative ? "" : photo.alt}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: focus, transform: zoom ? `scale(${zoom})` : undefined }}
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
