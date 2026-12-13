import type { Note } from '@youversion/platform-react-native-expo-core';

import { bookDisplayName, parseReference } from '@/lib/reference';

const SNIPPET_MAX = 140;

export function noteSortTime(note: Note): number {
  const stamp = note.updated_dt ?? note.created_dt;
  if (stamp == null) return 0;
  const time = Date.parse(stamp);
  return Number.isNaN(time) ? 0 : time;
}

export function sortNotesNewestFirst(notes: readonly Note[]): Note[] {
  return [...notes].sort((a, b) => noteSortTime(b) - noteSortTime(a));
}

/** Human-readable passage for a note; same-chapter ranges stay readable. */
export function notePassageLabel(note: Note): string {
  const passage = note.passage;
  if (!passage) return 'Saved note';

  const primary = passage.passage_id.split('+')[0]?.trim() ?? passage.passage_id;
  const startUsfm = primary.split('-')[0]?.trim() ?? primary;
  const parsed = parseReference(startUsfm);
  if (!parsed) return primary;

  const bookName = bookDisplayName(parsed.book);
  if (!primary.includes('-')) return parsed.label;

  const endPart = primary.slice(startUsfm.length).replace(/^\./, '');
  if (endPart.length === 0) return parsed.label;
  return `${bookName} ${parsed.chapter}:${parsed.verse ?? ''}${endPart}`.replace(/:$/, '');
}

export function noteContentSnippet(content: string): string {
  const trimmed = content.trim();
  if (trimmed.length <= SNIPPET_MAX) return trimmed;
  return `${trimmed.slice(0, SNIPPET_MAX).trimEnd()}…`;
}