import "./home.css";
import Skeleton from "@/components/Skeleton";

/**
 * Homepage loading state. Mirrors app/page.tsx section for section, on the same
 * paper geometry: intro, rule, one folder, rule, the experience spine, rule.
 *
 * It reuses the real layout classes rather than approximating them with
 * utilities, so it cannot drift out of alignment with the page it stands in for.
 * `/about` and `/admin` have their own loading files; without them this one
 * would be their fallback too.
 */
export default function HomeLoading() {
  return (
    <>
      <section className="intro">
        <div className="max-w-[828px] space-y-3">
          <Skeleton className="h-[20px] w-full" />
          <Skeleton className="h-[20px] w-full" />
          <Skeleton className="h-[20px] w-3/5" />
        </div>
      </section>

      <hr className="rule" />

      <div className="skel-stack">
        <div className="skel-folder">
          <div className="skel-tab" />

          <div className="case-row">
            <div className="case-tail">
              <Skeleton className="h-3 w-28" />
            </div>
          </div>

          <div className="proj-body">
            <div className="proj-text">
              <Skeleton className="h-[30px] w-2/3" />
              <div className="max-w-[42ch] space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
              <Skeleton className="h-[43px] w-36 rounded-full" />
            </div>

            <div className="proj-visual">
              <div className="proj-thumb">
                <Skeleton className="absolute inset-0 rounded-none" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* same fade-to-white the real page has, so the skeleton does not flip
       * from paper to white when the projects arrive */}
      <div className="paper-fade">
        <hr className="rule" />

        <section className="experience">
          <div className="sec-head">
            <Skeleton className="h-[42px] w-80" />
          </div>
          <div className="career">
            <div className="career-head">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-3 w-14" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16 justify-self-end" />
            </div>
            <ol className="career-list">
              {Array.from({ length: 4 }).map((_, i) => (
                <li key={i} className="career-row">
                  <Skeleton className="career-mark" />
                  <div className="career-role">
                    <Skeleton className="h-[18px] w-44" />
                    <Skeleton className="mt-2 h-3 w-56" />
                  </div>
                  <div className="career-meta">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-3 w-36" />
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-3 w-10 justify-self-end" />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <hr className="rule" />
      </div>
    </>
  );
}
