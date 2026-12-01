import "./home.css";
import { getFeaturedProjects } from "@/lib/db";
import FolderStack from "@/components/home/FolderStack";
import ExperienceTimeline from "@/components/home/ExperienceTimeline";
import { intro } from "@/content/home";

export const revalidate = 3600;

export default async function HomePage() {
  const featured = await getFeaturedProjects(4);

  // The navbar, the paper ground and the Contacts footer are the site shell now
  // and live in app/layout.tsx via PaperShell. See docs/paper-design-system.md §13.
  return (
    <>
      <section className="intro">
        <p>{intro}</p>
        <span className="intro-portrait" aria-hidden="true" />
      </section>

      <hr className="rule" />

      <FolderStack projects={featured} />

      {/* Everything below the stack sits on a wash that fades the paper ground
       * out to white. See app/home.css. */}
      <div className="paper-fade">
        <hr className="rule" />

        <ExperienceTimeline />

        <hr className="rule" />
      </div>
    </>
  );
}
