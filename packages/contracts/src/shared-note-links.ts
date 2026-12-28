const CODE_OR_LINK =
  /(?<code>```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`)|!?\[\[(?<target>[^[\]|#\n]+)(?:#[^[\]|\n]*)?(?:\|(?<label>[^[\]\n]+))?\]\]/gu;
const NOTE_EXTENSION = /\.md$/iu;

export function sharedNoteTitle(path: string): string {
  return (path.split("/").at(-1) ?? path).replace(NOTE_EXTENSION, "");
}

export function sharedNoteLinks(body: string): string[] {
  const targets = new Set<string>();
  for (const { groups } of body.matchAll(CODE_OR_LINK)) {
    const target = groups?.target?.trim();
    if (target) targets.add(target);
  }
  return [...targets];
}

export function replaceSharedNoteLinks(body: string, replace: (target: string, label: string) => string): string {
  return body.replace(CODE_OR_LINK, (written, ...rest) => {
    const groups: { target?: string; label?: string } = rest.at(-1);
    const target = groups.target?.trim();
    return target ? replace(target, groups.label?.trim() || target) : written;
  });
}

export function findSharedNote<Note extends { path: string }>(
  notes: readonly Note[],
  target: string,
): Note | undefined {
  const wanted = noteKey(target);
  return (
    notes.find((note) => noteKey(note.path) === wanted) ??
    notes.find((note) => noteKey(sharedNoteTitle(note.path)) === wanted)
  );
}

function noteKey(value: string): string {
  return value
    .trim()
    .replaceAll("\\", "/")
    .replace(/^\.?\//u, "")
    .replace(NOTE_EXTENSION, "")
    .normalize("NFC")
    .toLowerCase();
}
