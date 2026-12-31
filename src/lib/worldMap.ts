import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'

export const MAP_WIDTH = 1000
export const MAP_HEIGHT = 480

const topology = land as unknown as Topology<{ land: GeometryCollection }>
const projection = geoNaturalEarth1().scale(185).translate([MAP_WIDTH / 2 - 20, 280])

export const landPath = geoPath(projection)(feature(topology, topology.objects.land)) ?? ''
export const project = (lon: number, lat: number) => projection([lon, lat])
