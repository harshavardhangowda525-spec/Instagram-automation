/** Every day's pictures in one place. */
import {type Look, looks30, opening30, type Scene} from './Pictures';
import {looks01, opening01} from './Pictures01';
import {looks31, opening31} from './Pictures31';
export type {Look};
export const looks: Record<string, Look> = {...looks30, ...looks31, ...looks01}, opening: Record<string, Scene> = {...opening30, ...opening31, ...opening01};
