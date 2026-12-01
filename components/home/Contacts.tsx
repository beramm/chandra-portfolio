import { contact } from "@/content/home";
import { getActiveCv } from "@/lib/db";

export default async function Contacts() {
  const cv = await getActiveCv();

  return (
    <footer className="contacts" id="contact">
      <div className="foot-top-row">
        <span>Open to full-time roles</span>
        <span className="foot-talk">
          Reach out anytime, I won&apos;t ghost you!
        </span>
      </div>
      <h2>Contact.</h2>
      <div className="foot-flex">
        <div className="foot-info">
          <div className="foot-name-row">
            <div className="foot-field">
              <span className="foot-name">{contact.name}</span>
              <span className="foot-field-label">{contact.location}</span>
            </div>
            <div className="foot-field">
              <a className="foot-name" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
              <span className="foot-field-label">Email</span>
            </div>
          </div>
          <div className="foot-links">
            <a
              className="btn"
              href={contact.linkedin}
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn
            </a>
            <a
              className="btn"
              href={contact.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
            </a>
            {cv && (
              <a className="btn" href={`${cv.url}?download=1`}>
                Download CV
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="foot-year">{new Date().getFullYear()}</div>
    </footer>
  );
}
