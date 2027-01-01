import type { Galaxy } from '@/lib/galaxy'
import layout from './layout.json'

/**
 * Where every strain and every name stands. Working it out takes about two seconds, so it is done beforehand and kept in
 * layout.json. After a change in the data or in `buildGalaxy`, `yarn test -u` writes it again.
 */
export const galaxy = layout as unknown as Galaxy
