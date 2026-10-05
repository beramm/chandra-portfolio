import "../about.css";
import Skeleton from "@/components/Skeleton";

/** Mirrors app/about/page.tsx: header and bio, then the four ruled sections. */
export default function AboutLoading() {
  return (
    <>
      <header className="about-head">
        <Skeleton className="h-3 w-56" />
        <Skeleton className="mt-3 h-[42px] w-48" />
        <div className="about-bio">
          <div className="max-w-[828px] space-y-3">
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[20px] w-2/3" />
          </div>
        </div>
      </header>

      <hr className="rule" />

      <section className="about-sec">
        <div className="sec-head">
          <Skeleton className="h-[42px] w-64" />
        </div>
        <ol className="flow">
          {Array.from({ length: 3 }).map((_, i) => (
            <li key={i} className="flow-item">
              <span className="flow-dot" />
              <div>
                <div className="flow-body">
                  <div className="flow-role">
                    <Skeleton className="h-[19px] w-44" />
                    <Skeleton className="h-3 w-52" />
                  </div>
                  <Skeleton className="h-3 w-32" />
                </div>
                <div className="mt-3 max-w-[66ch] space-y-2">
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-4/5" />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <hr className="rule" />

      <section className="about-sec">
        <div className="sec-head">
          <Skeleton className="h-[42px] w-56" />
        </div>
        <div className="about-skills">
          {Array.from({ length: 3 }).map((_, g) => (
            <div key={g}>
              <Skeleton className="h-3 w-32" />
              <div className="mt-3 flex flex-wrap gap-2">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} className="h-[35px] w-28 rounded-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <hr className="rule" />
    </>
  );
}
