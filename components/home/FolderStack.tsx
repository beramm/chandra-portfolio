import type { Project } from "@/lib/db";
import FolderCard from "@/components/home/FolderCard";

/**
 * The stack of featured projects. Renders nothing when there are no rows: an
 * empty container would still hold its 120px of sticky padding.
 */
export default function FolderStack({ projects }: { projects: Project[] }) {
  if (projects.length === 0) return null;

  return (
    // --n also sizes the container's bottom margin: the last card is pushed
    // (n - 1) * 17px below the stack's layout box by the stagger transform.
    <div
      className="folder-stack"
      style={{ "--n": projects.length } as React.CSSProperties}
    >
      {projects.map((p, i) => (
        <FolderCard
          key={p.id}
          project={p}
          index={i}
          total={projects.length}
          eager={i === 0}
        />
      ))}
    </div>
  );
}
