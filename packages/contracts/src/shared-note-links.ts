const CODE_OR_LINK =
  /(?<code>```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`)|!?\[\[(?<target>[^[\]|#\n]+)(?:#[^[\]|\n]*)?(?:\|(?<label>[^[\]\n]+))?\]\]/gu;
const NOTE_EXTENSION = /\.md$/iu;
const REFUSED_NAME = /[\p{Cc}\\/:*?"<>|#^[\]]|^\.|[. ]$/u;
const NAME_BYTES = 200;

export function sharedNoteTitle(path: string): string {
  return (path.split("/").at(-1) ?? path).replace(NOTE_EXTENSION, "");
}

export function sharedNotePath(title: string): string | null {
  const name = title.trim().normalize("NFC").replace(NOTE_EXTENSION, "");
  if (!name || REFUSED_NAME.test(name) || new TextEncoder().encode(name).length > NAME_BYTES) return null;
  return `${name}.md`;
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
  return sharedNoteFinder(notes)(target);
}

export function sharedNoteFinder<Note extends { path: string }>(
  notes: readonly Note[],
): (target: string) => Note | undefined {
  const byPath = new Map<string, Note>();
  const byTitle = new Map<string, Note>();
  for (const note of notes) {
    const path = noteKey(note.path);
    const title = noteKey(sharedNoteTitle(note.path));
    if (!byPath.has(path)) byPath.set(path, note);
    if (!byTitle.has(title)) byTitle.set(title, note);
  }
  return (target) => {
    const wanted = noteKey(target);
    return byPath.get(wanted) ?? byTitle.get(wanted);
  };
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
