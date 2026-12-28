import { INPUT_LIMITS } from "./input-limits";
import { isBoundedString, isNullableBoundedString } from "./ipc-bounded-values";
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

export interface SaveSharedNoteInput {
  path: string;
  body: string;
  expectedUpdatedAt: string | null;
}

export interface SavedSharedNote {
  path: string;
  updatedAt: string;
}

export function isSavedSharedNote(value: unknown): value is SavedSharedNote {
  return (
    isDynamicRecord(value) && isBoundedString(value.path, INPUT_LIMITS.path) && isBoundedString(value.updatedAt, 160)
  );
}

export function parseSaveSharedNote(value: unknown): SaveSharedNoteInput {
  if (
    isDynamicRecord(value) &&
    isBoundedString(value.path, INPUT_LIMITS.path) &&
    isBoundedString(value.body, SHARED_NOTE_BODY_LENGTH) &&
    isNullableBoundedString(value.expectedUpdatedAt, 160)
  )
    return { path: value.path, body: value.body, expectedUpdatedAt: value.expectedUpdatedAt };
  throw new Error("Provide a valid shared note.");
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
