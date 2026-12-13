import { Fragment } from "react";

/**
 * The owner's long texts: an empty line between paragraphs, lines starting with "-" become a list,
 * a line starting with "##" is a heading.
 */
export function Prose({ text }: { text: string }) {
  return text.split(/\n\s*\n/).map((part, i) => {
    const lines = part.trim().split("\n");
    const head = lines[0].startsWith("##") ? lines.shift()!.replace(/^#+\s*/, "") : "";
    return (
      <Fragment key={i}>
        {head && <h2>{head}</h2>}
        {lines.length > 0 &&
          (lines[0].startsWith("-") ? (
            <ul>
              {lines.map((line, n) => (
                <li key={n}>{line.replace(/^-\s*/, "")}</li>
              ))}
            </ul>
          ) : (
            <p style={{ whiteSpace: "pre-line" }}>{lines.join("\n")}</p>
          ))}
      </Fragment>
    );
  });
}
