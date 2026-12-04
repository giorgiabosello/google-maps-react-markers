'use client'

import type { BBox } from 'google-maps-react-markers'
import { useCallback, useState } from 'react'
import { demoMapId } from '@/lib/shared'
import { DemoFrame, DemoMap } from '../demo-map'
import { PanToStore } from './pan-to-store'
import { StoreClusters } from './store-clusters'
import { StoreList } from './store-list'
import { stores } from './stores'

/**
 * A store locator: 3,000 stores as clustered React markers, a virtual list and one selection shared by both.
 * Selecting a store on either side moves the map, opens its card and scrolls the list.
 */
export const StoreLocatorDemo = () => {
	// A new object on every pick, so picking the same store again brings the map back to it.
	const [selection, setSelection] = useState<{ id: string } | null>(null)
	const select = useCallback((id: string | null) => setSelection(id ? { id } : null), [])
	const selectedId = selection?.id ?? null
	const selected = stores.find((store) => store.id === selectedId)
	const [view, setView] = useState<{ bbox: BBox; zoom: number } | null>(null)

	return (
		<DemoFrame className="h-[720px] md:h-[600px]">
			<div className="grid size-full grid-rows-[300px_1fr] md:grid-cols-[320px_1fr] md:grid-rows-1 [&_gmp-advanced-marker:focus-visible]:outline-none [&_gmp-advanced-marker:focus-visible]:z-1000!">
				{/* The focused marker hides the browser's square outline and comes on top of the others. */}
				{/* The list comes first, above the map on small screens: it is one tab stop, the map has one per marker. */}
				<StoreList stores={stores} selectedId={selectedId} onSelect={select} />
				<div className="min-h-0">
					<DemoMap
						mapId={demoMapId}
						defaultCenter={{ lat: 47, lng: 8 }}
						defaultZoom={4}
						options={{ gestureHandling: 'cooperative' }}
						onClick={() => select(null)}
						onChange={({ bbox, zoom }) => setView({ bbox, zoom })}
					>
						<StoreClusters stores={stores} view={view} selected={selected} onSelect={select} />
						<PanToStore store={selected} selection={selection} />
					</DemoMap>
				</div>
			</div>
		</DemoFrame>
	)
}
