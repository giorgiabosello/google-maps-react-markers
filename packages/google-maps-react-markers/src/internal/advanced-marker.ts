import type { AnchorPoint } from './anchor'
import { toLatLngLiteral } from './geometry'
import type { MarkerHandle, MarkerInit } from './marker-handle'

const dragEvents = [
	['dragstart', 'onDragStart'],
	['drag', 'onDrag'],
	['dragend', 'onDragEnd'],
] as const

/**
 * Google fires gmp-dragstart, gmp-drag and gmp-dragend from 3.66 (the 3.65 reference lists them,
 * but 3.65 never fires them). From 3.66 the addListener drag events are deprecated and log a warning.
 */
const hasGmpDragEvents = () => {
	const [major, minor = 0] = google.maps.version.split('.').map(Number)
	// An unexpected version string parses to NaN: assume a current version.
	return !(major === 3 && minor < 66)
}

/** Forwards drag events to the handlers with the live position. Returns a function that removes the listeners. */
const listenToDrag = (marker: google.maps.marker.AdvancedMarkerElement, getHandlers: MarkerInit['getHandlers']) => {
	// The API moves marker.position before each drag event, so it is the live position.
	const latLngOf = (latLng?: google.maps.LatLng | null) =>
		toLatLngLiteral(latLng) ?? toLatLngLiteral(marker.position) ?? { lat: 0, lng: 0 }

	if (!hasGmpDragEvents()) {
		const listeners = dragEvents.map(([name, handler]) =>
			marker.addListener(name, (event: google.maps.MapMouseEvent) =>
				getHandlers()[handler]?.(event.domEvent as Event, { latLng: latLngOf(event.latLng) }),
			),
		)
		return () => {
			for (const listener of listeners) listener.remove()
		}
	}

	const listeners = dragEvents.map(([name, handler]) => {
		const listener = (event: Event) => getHandlers()[handler]?.(event, { latLng: latLngOf() })
		marker.addEventListener(`gmp-${name}`, listener)
		return [`gmp-${name}`, listener] as const
	})
	return () => {
		for (const [name, listener] of listeners) marker.removeEventListener(name, listener)
	}
}

/** A marker backed by `google.maps.marker.AdvancedMarkerElement`. Needs a map with a `mapId`. */
export const createAdvancedMarker = ({ map, container, getHandlers }: MarkerInit): MarkerHandle => {
	const marker = new google.maps.marker.AdvancedMarkerElement()
	// Older API versions have no anchorLeft/anchorTop: fall back to a transform on the content.
	const supportsAnchor = 'anchorLeft' in marker
	marker.append(container)

	const onClick = (event: Event) => getHandlers().onClick?.(event)
	const removeDragListeners = listenToDrag(marker, getHandlers)

	marker.addEventListener('gmp-click', onClick)
	marker.map = map

	return {
		setPosition: (position) => {
			marker.position = position
		},
		setAnchor: ({ x, y }: AnchorPoint) => {
			if (supportsAnchor) {
				marker.anchorLeft = `${-x * 100}%`
				marker.anchorTop = `${-y * 100}%`
			} else {
				// The default anchor is bottom center.
				container.style.transform = `translate(${(0.5 - x) * 100}%, ${(1 - y) * 100}%)`
			}
		},
		setClassName: (className) => {
			container.className = className ?? ''
		},
		setZIndex: (zIndex) => {
			marker.zIndex = zIndex ?? null
		},
		setDraggable: (draggable) => {
			marker.gmpDraggable = draggable
		},
		setTitle: (title) => {
			marker.title = title ?? ''
		},
		setClickable: (clickable) => {
			marker.gmpClickable = clickable
		},
		setCollisionBehavior: (behavior) => {
			marker.collisionBehavior = behavior ?? null
		},
		destroy: () => {
			marker.removeEventListener('gmp-click', onClick)
			removeDragListeners()
			marker.map = null
			marker.remove()
		},
	}
}
