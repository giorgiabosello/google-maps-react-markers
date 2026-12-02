import { useMap } from 'google-maps-react-markers'
import { useEffect } from 'react'
import type { Store } from './stores'

/** Moves the camera to the selected store. A new `selection` object means "go there again". */
export const PanToStore = ({ store, selection }: { selection: object | null; store: Store | undefined }) => {
	const map = useMap()
	useEffect(() => {
		if (!map || !store) return
		const center = { lat: store.lat, lng: store.lng }
		// Zoomed out: jump to street level. Already close: pan smoothly.
		if ((map.getZoom() ?? 0) < 10) map.moveCamera({ center, zoom: 10 })
		else map.panTo(center)
	}, [map, store, selection])
	return null
}
