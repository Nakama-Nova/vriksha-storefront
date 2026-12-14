// Words the owner changes from the desktop app (Website editor). Every one has its original
// written where it is used, so the site reads the same until something is changed, and also
// when the backend cannot be reached.

export type Texts = Record<string, string>;

export const say = (texts: Texts, key: string, original: string) => texts[key] || original;

/** Groups of lines with an empty line between the groups. */
export const blocks = (text: string): string[][] =>
  text
    .split(/\n\s*\n/)
    .map((b) => b.trim().split("\n"))
    .filter((b) => b[0]);

/** "Title: words", one per line. */
export function stepLines(text: string): [string, string][] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 6)
    .map((line) => {
      const at = line.indexOf(":");
      return at < 0 ? [line, ""] : [line.slice(0, at).trim(), line.slice(at + 1).trim()];
    });
}

/** A question, its answer on the lines under it, then an empty line. */
export function questions(text: string): { q: string; a: string }[] {
  return text
    .split(/\n\s*\n/)
    .map((block) => {
      const [q = "", ...rest] = block.trim().split("\n");
      return { q: q.trim(), a: rest.join(" ").trim() };
    })
    .filter((x) => x.q && x.a);
}
