import Skeleton from "@/components/Skeleton";

/**
 * Mirrors the detail page section for section, so the swap from skeleton to
 * content does not move the page: same gutter, same sheet padding, same
 * masthead split, same 220px label rail.
 *
 * It draws the full page rather than a sparse one. Which sections a project
 * actually has is not knowable until the row arrives, and a skeleton that
 * under-draws leaves the footer jumping down the page on every load; one that
 * over-draws only ever settles upward, which reads as the page finishing.
 *
 * Height matters more than it looks. This is a dynamic route, so the skeleton
 * really is what a reader scrolls for the first second, and the onward gesture
 * at the foot of the page keys off being at the end of the document. An early
 * version drew three thin sections, came out around 1650px against a real page
 * of about 2970px, and every swap yanked the bottom 1300px further down while
 * the reader was standing on it. The timeline block below is sized like actual
 * milestone rows for that reason, not for looks.
 */
function RailSection({
  rows = 3,
  children,
}: {
  rows?: number;
  children?: React.ReactNode;
}) {
  return (
    <div className="pd-section-wrap">
      <hr className="sheet-rule" />
      <div className="pd-section">
        <div className="pd-rail">
          <Skeleton className="h-7 w-40" />
          <Skeleton className="mt-3 h-3 w-24" />
        </div>
        <div className="pd-section-body">
          {children ?? (
            <div className="space-y-4">
              {Array.from({ length: rows }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
              <Skeleton className="h-4 w-2/3" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** One milestone row on the shared `.flow` spine: dot, title, Problem/Outcome. */
function FlowRow() {
  return (
    <li className="flow-item">
      <Skeleton className="h-8 w-8 rounded-full" />
      <div className="pd-step">
        <Skeleton className="h-5 w-64" />
        <div className="pd-pair">
          {[0, 1].map((i) => (
            <div key={i} className="pd-block">
              <Skeleton className="h-2.5 w-16" />
              <div className="mt-[6px] space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </li>
  );
}

export default function ProjectDetailLoading() {
  return (
    <>
      <div className="pd-page">
        <div className="pd-top">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>

        <div className="sheet">
          <div className="sheet-body">
            <div className="sheet-grid">
              <div className="sheet-col">
                <Skeleton className="h-12 w-2/3" />

                {/* meta triplet */}
                <Skeleton className="mt-[18px] h-4 w-64" />

                {/* problem statement, 20px Fraunces at 52ch */}
                <div className="mt-[26px] space-y-3">
                  <Skeleton className="h-5 w-full max-w-[52ch]" />
                  <Skeleton className="h-5 w-full max-w-[52ch]" />
                  <Skeleton className="h-5 w-4/5 max-w-[52ch]" />
                </div>

                {/* two pills of the same shape now, not a pill and a lozenge */}
                <div className="mt-[34px] flex gap-3">
                  <Skeleton className="h-[45px] w-32 rounded-full" />
                  <Skeleton className="h-[45px] w-36 rounded-full" />
                </div>
              </div>

              {/* The poster has no declared ratio on the real page, so this is a
                guess in the middle of the library's range (1.41 to 1.99). */}
              <Skeleton className="aspect-[16/10] w-full rounded-lg" />
            </div>

            {/* outcome strip */}
            <div className="pd-stats">
              {[0, 1, 2].map((i) => (
                <div key={i} className="pd-stat">
                  <Skeleton className="h-[46px] w-24" />
                  <Skeleton className="mt-[10px] h-3 w-32" />
                </div>
              ))}
            </div>

            {/* The timeline is most of a project page's height, so the
                skeleton spends its height here too. */}
            <RailSection>
              <ol className="flow">
                <FlowRow />
                <FlowRow />
                <FlowRow />
              </ol>
            </RailSection>
            <RailSection rows={2} />
            <RailSection rows={3} />
          </div>
        </div>
      </div>

      <div className="paper-fade">
        <div className="pd-onward">
          <div>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-[6px] h-8 w-52" />
          </div>
          <Skeleton className="h-4 w-44" />
        </div>
        <hr className="rule" />
      </div>
    </>
  );
}
