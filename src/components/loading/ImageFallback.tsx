import { cn } from "@/lib/utils";

interface ImageFallbackProps {
  /** If empty/undefined, component is decorative (aria-hidden) */
  alt?: string;
  /** Optional width in pixels */
  width?: number;
  /** Optional height in pixels */
  height?: number;
  className?: string;
}

/**
 * Generic SVG placeholder rendered when all image sources fail.
 * When `alt` is absent or empty the element is aria-hidden (decorative).
 * When `alt` is provided it acts as a labelled image for screen readers.
 */
export function ImageFallback({
  alt,
  width,
  height,
  className,
}: ImageFallbackProps) {
  const isDecorative = !alt;

  // Determine sizing strategy:
  // - Both width + height provided → use them directly (fixed size)
  // - Only width → let height follow via aspect-ratio 16/9
  // - Neither → fill 100% width, aspect-ratio 16/9
  const svgStyle: React.CSSProperties =
    width && height
      ? { width, height }
      : width
        ? { width, aspectRatio: "16 / 9" }
        : { width: "100%", aspectRatio: "16 / 9" };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 400 300"
      role="img"
      {...(isDecorative
        ? { "aria-hidden": true as unknown as "true" }
        : { "aria-label": alt })}
      style={svgStyle}
      className={cn("block", className)}
    >
      {/* Background rectangle */}
      <rect
        width="400"
        height="300"
        rx="8"
        fill="hsl(var(--muted))"
      />

      {/* Mountain / photo icon centred at 200, 150 */}
      {/* Outer frame */}
      <rect
        x="140"
        y="90"
        width="120"
        height="120"
        rx="6"
        fill="hsl(var(--muted-foreground) / 0.15)"
        stroke="hsl(var(--muted-foreground) / 0.35)"
        strokeWidth="2"
      />

      {/* Sun circle (top-left of frame) */}
      <circle
        cx="168"
        cy="118"
        r="12"
        fill="hsl(var(--muted-foreground) / 0.4)"
      />

      {/* Mountain path */}
      <path
        d="M148 186 L178 148 L200 168 L222 138 L252 186 Z"
        fill="hsl(var(--muted-foreground) / 0.4)"
      />
    </svg>
  );
}

export default ImageFallback;
