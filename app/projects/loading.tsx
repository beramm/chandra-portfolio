import Skeleton from "@/components/Skeleton";

/** Matches the paper geometry of app/projects/page.tsx: 40px gutter, no centred
 *  container, and hairlines at --rule-ink rather than the invisible --border. */
export default function ProjectsLoading() {
  return (
    <>
      <div className="px-head">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="mt-3 h-4 w-64" />
      </div>

      <hr className="rule" />

      <div className="px-filters">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[39px] w-24 rounded-full" />
          ))}
        </div>
      </div>

      <div className="px-grid">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="p-[14px]">
            <Skeleton className="aspect-[4/3] rounded-lg" />
            <div className="mt-[18px] flex flex-wrap items-baseline gap-x-2.5">
              <Skeleton className="h-[21px] w-28" />
              <Skeleton className="h-3 w-24" />
            </div>
            <div className="mt-2.5 max-w-[42ch] space-y-1.5">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-4/5" />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
