/** Authored line breaks become masked lines so headings can rise out of them.
 * Without motion the spans are plain blocks and the text reads as written. */
export function EditorialLines({
  text,
  stop = false,
  counter = false,
}: {
  text: string;
  stop?: boolean;
  counter?: boolean;
}) {
  const lines = text.trim().split("\n");
  const last = lines[lines.length - 1] ?? "";
  const addStop = stop && !/[.!?…]$/.test(last.trim());
  return lines.map((line, index) => (
    <span
      className="wi-line"
      key={index}
      data-wi-counter={counter ? "" : undefined}
    >
      <span>
        {line}
        {addStop && index === lines.length - 1 && (
          <span className="wi-stop">.</span>
        )}
      </span>
    </span>
  ));
}
