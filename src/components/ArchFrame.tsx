import type { ReactNode } from "react";
import { photoPlaceholder } from "@/data/placeholders";

type ArchFrameProps = {
  /**
   * What fills the arch, usually a `next/image` with `fill` and a `sizes` that
   * matches the frame's width (the ratio is fixed at 3:4).
   */
  children?: ReactNode;
  /** Accessible name of the placeholder block shown when there is no `children`. */
  placeholderLabel?: string;
  /** `light` on cream sections, `band` on the gold bands. */
  tone?: "light" | "band";
  /** Sizing from the section, e.g. `w-full max-w-xs`. */
  className?: string;
};

// An arch (rounded top, square bottom) inside a thin outline of the same shape,
// offset by 14px, as in the design demo (Studio Luna).
export default function ArchFrame({
  children,
  placeholderLabel = photoPlaceholder,
  tone = "light",
  className = "",
}: ArchFrameProps) {
  // On the gold band the demo fills the arch with sand, elsewhere with wheat.
  const outline = tone === "band" ? "border-onband/45" : "border-wheat";
  const fill = tone === "band" ? "bg-sand" : "bg-wheat";

  return (
    <div className={`relative p-3.5 ${className}`}>
      <div
        aria-hidden="true"
        className={`absolute inset-0 rounded-t-full border ${outline}`}
      />
      <div
        className={`relative aspect-[3/4] overflow-hidden rounded-t-full ${fill}`}
      >
        {/* TODO: placeholder block until real photos arrive (PLAN.md step 28). */}
        {children ?? (
          <div
            role="img"
            aria-label={placeholderLabel}
            className="flex h-full items-end justify-center pb-5"
          >
            <span
              aria-hidden="true"
              className="text-[0.6875rem] tracking-[0.14em] text-ink uppercase"
            >
              {photoPlaceholder}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
