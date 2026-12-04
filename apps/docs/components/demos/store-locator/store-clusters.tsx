import { type BBox, Marker, useMap } from 'google-maps-react-markers'
import { useEffect, useMemo, useRef } from 'react'
import Supercluster from 'supercluster'
import { ClusterBubble } from '../pins'
import { focusRing, StoreMarker } from './store-marker'
import type { Store } from './stores'

interface StoreClustersProps {
	stores: Store[]
	/** The bbox and zoom from the map's onChange, null until the map settles the first time. */
	view: { bbox: BBox; zoom: number } | null
	selected: Store | undefined
	onSelect: (id: string) => void
}

/**
 * Groups the stores with supercluster for the current bbox and zoom.
 * The selected store always keeps its own marker, even when its city is still a cluster.
 */
export const StoreClusters = ({ stores, view, selected, onSelect }: StoreClustersProps) => {
	const map = useMap()
	const index = useMemo(() => {
		const cluster = new Supercluster<Store>({ radius: 80, maxZoom: 14 })
		cluster.load(
			stores.map((store) => ({
				type: 'Feature',
				properties: store,
				geometry: { type: 'Point', coordinates: [store.lng, store.lat] },
			})),
		)
		return cluster
	}, [stores])

	// A cluster focused with the keyboard disappears when it splits. Move the focus to the marker
	// closest to where the cluster was, instead of losing it to the page.
	const refocusAt = useRef<google.maps.LatLngLiteral | null>(null)
	useEffect(() => {
		const target = refocusAt.current
		if (!target || !map || !view) return
		refocusAt.current = null
		const [closest] = index
			.getClusters(view.bbox, Math.round(view.zoom))
			.map(({ geometry }) => ({ lng: geometry.coordinates[0], lat: geometry.coordinates[1] }))
			.sort((a, b) => distance(a, target) - distance(b, target))
		if (!closest) return
		// The new markers reach the DOM a few frames after React renders them.
		let frame = 0
		const focus = (attempt: number) => {
			const marker = [
				...map.getDiv().querySelectorAll<google.maps.marker.AdvancedMarkerElement>('gmp-advanced-marker'),
			].find((element) => element.position && distance(toLiteral(element.position), closest) < 1e-9)
			marker?.focus()
			// A marker becomes focusable only once Google has set it up: try again until it takes.
			if (document.activeElement !== marker && attempt < 30) frame = requestAnimationFrame(() => focus(attempt + 1))
		}
		focus(0)
		return () => cancelAnimationFrame(frame)
	}, [index, map, view])

	const features = view ? index.getClusters(view.bbox, Math.round(view.zoom)) : []
	const markers = features.map((feature) => {
		const [lng, lat] = feature.geometry.coordinates as [number, number]
		if (!('cluster' in feature.properties)) {
			const store = feature.properties
			return <StoreMarker key={store.id} store={store} selected={store.id === selected?.id} onSelect={onSelect} />
		}
		const { cluster_id: clusterId, point_count: count } = feature.properties
		return (
			<Marker
				key={`cluster-${clusterId}`}
				lat={lat}
				lng={lng}
				// Above the pins (1), below the card (10), bigger clusters on top.
				zIndex={2 + Math.min(count, 7)}
				title={`${count} stores, zoom in`}
				onClick={() => {
					if (!map) return
					refocusAt.current = map.getDiv().contains(document.activeElement) ? { lat, lng } : null
					map.moveCamera({ center: { lat, lng }, zoom: index.getClusterExpansionZoom(clusterId) })
				}}
			>
				<div className={`rounded-full ${focusRing}`}>
					<ClusterBubble count={count} size={28 + Math.min(32, Math.sqrt(count) * 1.4)} />
				</div>
			</Marker>
		)
	})
	// Same array and same key as the plain pin: the marker is reused and keeps the focus.
	if (selected && !markers.some((marker) => marker.key === selected.id)) {
		markers.push(<StoreMarker key={selected.id} store={selected} selected onSelect={onSelect} />)
	}
	return markers
}

const distance = (a: google.maps.LatLngLiteral, b: google.maps.LatLngLiteral) =>
	Math.hypot(a.lat - b.lat, a.lng - b.lng)

const toLiteral = (position: google.maps.LatLng | google.maps.LatLngLiteral | google.maps.LatLngAltitudeLiteral) =>
	position instanceof google.maps.LatLng ? position.toJSON() : position
