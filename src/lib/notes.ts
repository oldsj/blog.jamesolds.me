import { getCollection, type CollectionEntry } from 'astro:content';
import { day, opening } from './posts';

export type Note = CollectionEntry<'note'>;

export const address = (note: Note) => `/note/${note.id}/`;

/** The file's name is the date, and from the second note of a day on, its number: 2026-01-31-2. */
export const date = (note: Note) => note.id.slice(0, 10);
const number = (note: Note) => Number(note.id.slice(11) || 1);

/** Newest first. */
export async function allNotes(): Promise<Note[]> {
  const notes = await getCollection('note');
  return notes.sort((a, b) => date(b).localeCompare(date(a)) || number(b) - number(a));
}

/** The note's opening words. A note that is only a picture has none, so its date stands in. */
export const text = (note: Note, length = 200) =>
  opening(note.rendered?.html ?? '', length) || `Note of ${day(date(note))}`;

/** When the note's day began in New York. At 5:00 UTC it is midnight there in winter, and 1:00 in summer. */
export function midnight(note: Note): Date {
  const five = new Date(`${date(note)}T05:00:00Z`);
  const hour = five.toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'America/New_York' });
  five.setUTCHours(5 - Number(hour));
  return five;
}
