/**
 * The project detail sheet: one piece of paper on the grid ground.
 *
 * A plain Server Component. There is no state and no flip here, so nothing in
 * it needs the client: the punched corners are decoration, and the sheet is
 * just a padded white box that the page pours its content into.
 */
export default function ProjectSheet({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="sheet">
      <span className="sheet-rivets" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </span>

      <div className="sheet-body">{children}</div>
    </div>
  );
}
