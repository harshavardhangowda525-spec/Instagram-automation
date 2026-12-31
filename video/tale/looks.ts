/** Every day's pictures in one place. */
import {type Look, looks30, opening30, type Scene} from './Pictures';
import {looks31, opening31} from './Pictures31';
export type {Look};
export const looks: Record<string, Look> = {...looks30, ...looks31}, opening: Record<string, Scene> = {...opening30, ...opening31};
