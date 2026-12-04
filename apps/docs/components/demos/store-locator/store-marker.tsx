import { Marker } from 'google-maps-react-markers'
import { memo } from 'react'
import { StorePin } from '../pins'
import type { Store } from './stores'

/**
 * Advanced markers get the browser's default focus outline: a square around the whole marker box.
 * The demo hides it (see index.tsx) and draws this ring around the card or the pin instead:
 * a dark ring on a white halo in light mode, a white ring on a dark halo in dark mode,
 * so it stays visible over the map, the pins and the white card.
 */
export const focusRing =
	'in-[gmp-advanced-marker:focus-visible]:outline-2 in-[gmp-advanced-marker:focus-visible]:outline-offset-2 in-[gmp-advanced-marker:focus-visible]:outline-brand-ink in-[gmp-advanced-marker:focus-visible]:shadow-[0_0_0_6px_white] dark:in-[gmp-advanced-marker:focus-visible]:outline-white dark:in-[gmp-advanced-marker:focus-visible]:shadow-[0_0_0_6px_var(--color-brand-ink)]'

interface StoreMarkerProps {
	store: Store
	selected: boolean
	onSelect: (id: string) => void
}

export const StoreMarker = memo(function StoreMarker({ store, selected, onSelect }: StoreMarkerProps) {
	return (
		<Marker
			lat={store.lat}
			lng={store.lng}
			anchor="bottom"
			title={store.name}
			zIndex={selected ? 10 : 1}
			onClick={() => onSelect(store.id)}
		>
			{selected ? <StoreCard store={store} /> : <StorePin className={`rounded-full ${focusRing}`} />}
		</Marker>
	)
})

const StoreCard = ({ store }: { store: Store }) => (
	<div className="flex flex-col items-center gap-2">
		<div className={`flex w-64 flex-col rounded-xl bg-white px-4 py-3 text-sm text-slate-600 shadow-2xl ${focusRing}`}>
			<strong className="text-xs tracking-wider text-slate-950 uppercase">{store.name}</strong>
			<span className="mt-1">{store.address}</span>
			<span>
				{store.city}, {store.country}
			</span>
			<span className="mt-2 border-t border-slate-200 pt-2 font-mono text-sky-900">{store.phone}</span>
		</div>
		<StorePin selected />
	</div>
)
