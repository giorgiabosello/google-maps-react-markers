'use client'

import { defaultRangeExtractor, type Range, useVirtualizer } from '@tanstack/react-virtual'
import { type KeyboardEvent, memo, useCallback, useEffect, useId, useRef, useState } from 'react'
import { cn } from '@/lib/cn'
import { StorePin } from '../pins'
import { countryCount, type Store } from './stores'

interface StoreListProps {
	stores: Store[]
	selectedId: string | null
	onSelect: (id: string | null) => void
}

const ROW_HEIGHT = 128

const linkClass =
	'inline-flex min-h-6 items-center underline decoration-brand-blue/60 underline-offset-4 hover:text-brand-cyan-text dark:decoration-brand-cyan/60'

const StoreListContent = ({ stores, selectedId, onSelect }: StoreListProps) => {
	const scrollRef = useRef<HTMLDivElement>(null)
	const helpId = useId()
	const selectedIndex = stores.findIndex((store) => store.id === selectedId)

	// Roving tabindex: the list is a single tab stop. The active row follows the selection,
	// and the arrow keys move it.
	const [active, setActive] = useState(0)
	const [syncedIndex, setSyncedIndex] = useState(selectedIndex)
	if (selectedIndex !== syncedIndex) {
		setSyncedIndex(selectedIndex)
		if (selectedIndex >= 0) setActive(selectedIndex)
	}

	// Keep the active row rendered even when it scrolls out of view, so it never loses the focus.
	const rangeExtractor = useCallback(
		(range: Range) => {
			const indexes = defaultRangeExtractor(range)
			return indexes.includes(active) ? indexes : [...indexes, active].sort((a, b) => a - b)
		},
		[active],
	)

	// eslint-disable-next-line react-hooks/incompatible-library -- the list renders again on scroll on purpose
	const virtualizer = useVirtualizer({
		count: stores.length,
		getScrollElement: () => scrollRef.current,
		estimateSize: () => ROW_HEIGHT,
		overscan: 5,
		rangeExtractor,
	})

	useEffect(() => {
		if (selectedIndex >= 0) virtualizer.scrollToIndex(selectedIndex, { align: 'auto' })
	}, [selectedIndex, virtualizer])

	// Move the focus only after an arrow key, never when the selection comes from the map.
	const focusActive = useRef(false)
	useEffect(() => {
		if (!focusActive.current) return
		focusActive.current = false
		scrollRef.current?.querySelector<HTMLButtonElement>(`[data-index="${active}"] button`)?.focus()
	}, [active])

	const onKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') return onSelect(null)
		const last = stores.length - 1
		const targets: Record<string, number> = {
			ArrowDown: Math.min(active + 1, last),
			ArrowUp: Math.max(active - 1, 0),
			Home: 0,
			End: last,
		}
		const next = targets[event.key]
		if (next === undefined) return
		event.preventDefault()
		focusActive.current = true
		setActive(next)
		virtualizer.scrollToIndex(next, { align: 'auto' })
	}

	return (
		<div className="flex min-h-0 flex-col border-fd-border bg-fd-card max-md:border-b md:border-r">
			<div className="border-b border-fd-border bg-radial-[at_0%_0%] from-brand-blue/15 to-transparent to-60% px-5 pt-5 pb-4">
				<p className="font-mono text-xs tracking-widest text-brand-cyan-text uppercase">Store locator</p>
				<p className="mt-1 text-2xl font-bold tracking-tight">
					Find a{' '}
					<span className="text-brand-cyan-text dark:bg-linear-100 dark:from-brand-cyan dark:to-brand-blue dark:bg-clip-text dark:text-transparent">
						store
					</span>
				</p>
				<p className="mt-1 font-mono text-xs text-fd-muted-foreground">
					{stores.length.toLocaleString('en')} stores · {countryCount} countries
				</p>
			</div>
			<p id={helpId} className="sr-only">
				Arrow keys move between stores, Enter selects one, Escape clears the selection.
			</p>
			<div
				ref={scrollRef}
				className="min-h-0 flex-1 overflow-y-auto"
				role="region"
				aria-label="Stores"
				aria-describedby={helpId}
			>
				<ul className="relative" style={{ height: virtualizer.getTotalSize() }} onKeyDown={onKeyDown}>
					{virtualizer.getVirtualItems().map((row) => {
						const store = stores[row.index]
						const selected = store.id === selectedId
						const tabIndex = row.index === active ? 0 : -1
						return (
							<li
								key={store.id}
								data-index={row.index}
								className={cn(
									'absolute top-0 left-0 w-full border-b border-fd-border px-5 py-3.5 transition-colors',
									selected
										? 'bg-brand-cyan/10 shadow-[inset_3px_0_var(--color-brand-blue)] dark:bg-brand-cyan/5 dark:shadow-[inset_3px_0_var(--color-brand-cyan)]'
										: 'hover:bg-fd-accent/50',
								)}
								style={{ height: ROW_HEIGHT, transform: `translateY(${row.start}px)` }}
							>
								<button
									type="button"
									tabIndex={tabIndex}
									aria-current={selected ? 'true' : undefined}
									onClick={() => {
										setActive(row.index)
										onSelect(store.id)
									}}
									className="flex w-full gap-3 text-left focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-blue dark:focus-visible:outline-brand-cyan"
								>
									<StorePin
										selected={selected}
										className={cn('mt-0.5 h-5 w-4 shrink-0', !selected && 'opacity-60 grayscale')}
									/>
									<span className="flex min-w-0 flex-col gap-0.5">
										<strong
											className={cn(
												'truncate text-xs font-semibold tracking-wider uppercase',
												selected && 'text-brand-cyan-text',
											)}
										>
											{store.name}
										</strong>
										<span className="truncate text-sm text-fd-muted-foreground">{store.address}</span>
										<span className="truncate text-sm text-fd-muted-foreground">
											{store.city}, {store.country}
										</span>
									</span>
								</button>
								<div className="mt-1.5 ml-7 flex gap-5 font-mono text-xs">
									<a href={`tel:${store.phone.replaceAll(' ', '')}`} tabIndex={tabIndex} className={linkClass}>
										{store.phone}
									</a>
									<a href={`mailto:${store.email}`} tabIndex={tabIndex} className={linkClass}>
										Email
									</a>
								</div>
							</li>
						)
					})}
				</ul>
			</div>
		</div>
	)
}

/** Memoized: the demo renders again every time the map settles, the list only when the selection changes. */
export const StoreList = memo(StoreListContent)
