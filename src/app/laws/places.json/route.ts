import { lawPlaces } from '@/lib/lawData'

export const dynamic = 'force-static'

/** Everything about every place. The map asks for it when the first one is opened. */
export const GET = () => Response.json(Object.fromEntries(lawPlaces.map((place) => [place.id, place])))
