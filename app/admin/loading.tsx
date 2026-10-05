import Skeleton from "@/components/Skeleton";

/**
 * Admin loading state. Deliberately the plain Tailwind look, not the paper
 * shell: admin is a private tool. Without this file the paper-shaped homepage
 * skeleton in app/loading.tsx would be the fallback for /admin/login,
 * /admin/cv, /admin/projects/new and /admin/projects/[id]/edit.
 */
export default function AdminLoading() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-16">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="mt-3 h-4 w-72" />
      <div className="mt-8 space-y-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>
    </main>
  );
}
