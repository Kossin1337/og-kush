/** The address of a strain on the map or in the family tree. Kept apart from useStrain so that server pages can use it. */
export const strainHref = (id: string, page: 'map' | 'family' = 'map') => `/history/${page}?strain=${encodeURIComponent(id)}`
