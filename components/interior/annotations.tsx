export function Annotations({
  notes,
}: {
  notes: readonly { title: string; text: string }[];
}) {
  return (
    <ol className="wi-annotations">
      {notes.map((note, index) => (
        <li key={note.title}>
          <span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <details className="wi-annotation-desktop">
            <summary>{note.title}</summary>
            <p>{note.text}</p>
          </details>
          <div className="wi-annotation-phone">
            <strong>{note.title}</strong>
            <p>{note.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
