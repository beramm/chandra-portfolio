import "./home.css";
import Image from "next/image";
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
        <Image
          className="intro-portrait"
          src="/bram-portrait-doodle.png"
          width={480}
          height={334}
          alt=""
          aria-hidden="true"
          sizes="(max-width: 880px) 280px, 400px"
          loading="eager"
          unoptimized
        />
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
