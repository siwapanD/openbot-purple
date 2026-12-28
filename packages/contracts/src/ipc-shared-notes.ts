import { INPUT_LIMITS } from "./input-limits";
import { isBoundedString } from "./ipc-bounded-values";
import { isBoolean, isDynamicRecord } from "./runtime-values";

export const SHARED_NOTES_DIRECTORY = "Notes";
export const SHARED_NOTES_LIMIT = 1_000;
export const SHARED_NOTE_LINKS_LIMIT = 100;
export const SHARED_NOTE_LINK_LENGTH = 512;
export const SHARED_NOTE_BODY_LENGTH = 200_000;

export interface SharedNote {
  path: string;
  updatedAt: string;
  links: string[];
}

export interface SharedNotesSnapshot {
  notes: SharedNote[];
  truncated: boolean;
}

export interface ReadSharedNoteInput {
  path: string;
}

export interface SharedNoteContent {
  path: string;
  body: string;
  truncated: boolean;
}

export function isSharedNotesSnapshot(value: unknown): value is SharedNotesSnapshot {
  return (
    isDynamicRecord(value) &&
    Array.isArray(value.notes) &&
    value.notes.length <= SHARED_NOTES_LIMIT &&
    value.notes.every(isSharedNote) &&
    isBoolean(value.truncated)
  );
}

function isSharedNote(value: unknown): value is SharedNote {
  return (
    isDynamicRecord(value) &&
    isBoundedString(value.path, INPUT_LIMITS.path) &&
    isBoundedString(value.updatedAt, 160) &&
    Array.isArray(value.links) &&
    value.links.length <= SHARED_NOTE_LINKS_LIMIT &&
    value.links.every((link) => isBoundedString(link, SHARED_NOTE_LINK_LENGTH))
  );
}

export function isSharedNoteContent(value: unknown): value is SharedNoteContent {
  return (
    isDynamicRecord(value) &&
    isBoundedString(value.path, INPUT_LIMITS.path) &&
    isBoundedString(value.body, SHARED_NOTE_BODY_LENGTH) &&
    isBoolean(value.truncated)
  );
}
