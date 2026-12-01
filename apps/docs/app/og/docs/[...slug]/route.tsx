import { ImageResponse } from 'next/og'
import { notFound } from 'next/navigation'
import { appName, packageName } from '@/lib/shared'
import { source } from '@/lib/source'

export const dynamic = 'force-static'
export const dynamicParams = false

const size = { width: 1200, height: 630 }

interface Font {
	name: string
	data: ArrayBuffer
	weight: 400 | 800
	style: 'normal'
}

/**
 * Geist Regular and ExtraBold, downloaded at build time like the site fonts. Satori needs
 * TTF/OTF, so the CSS is requested without a browser user agent. Without network the image
 * falls back to the Geist Regular bundled with Next.
 */
const fetchFont = async (weight: Font['weight']): Promise<Font | null> => {
	try {
		// A slow or failing download falls back instead of stalling or breaking the build.
		const options = { signal: AbortSignal.timeout(10_000) }
		const cssResponse = await fetch(`https://fonts.googleapis.com/css2?family=Geist:wght@${weight}`, options)
		if (!cssResponse.ok) return null
		const url = /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/.exec(await cssResponse.text())?.[1]
		if (!url) return null
		const fontResponse = await fetch(url, options)
		if (!fontResponse.ok) return null
		return { name: 'Geist', data: await fontResponse.arrayBuffer(), weight, style: 'normal' }
	} catch {
		return null
	}
}
let fonts: Promise<Font[]> | undefined
const loadFonts = () => {
	// Both or none: with only one, every text would use it.
	fonts ??= Promise.all([fetchFont(400), fetchFont(800)]).then((list) =>
		list.every((font): font is Font => font !== null) ? list : [],
	)
	return fonts
}

const sectionOf = (slugs: string[]) =>
	slugs[0] === 'examples'
		? slugs.length === 1
			? 'Examples'
			: 'Example'
		: slugs[0] === 'migration'
			? 'Migration guide'
			: 'Documentation'

/** The Open Graph image of each docs page: `/og/docs/markers/image.png`. */
export async function GET(_request: Request, { params }: RouteContext<'/og/docs/[...slug]'>) {
	const { slug } = await params
	const page = source.getPage(slug.slice(0, -1))
	if (!page) notFound()
	const fontList = await loadFonts()

	return new ImageResponse(
		<div
			style={{
				width: '100%',
				height: '100%',
				display: 'flex',
				flexDirection: 'column',
				justifyContent: 'space-between',
				padding: '64px 72px',
				background: '#0a0e14',
				backgroundImage:
					'linear-gradient(rgba(90,211,245,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(90,211,245,0.07) 1px, transparent 1px)',
				backgroundSize: '60px 60px',
				color: '#f8fafc',
			}}
		>
			<div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30, color: '#94a3b8' }}>
				<div style={{ width: 18, height: 18, borderRadius: 9, background: '#5ad3f5', boxShadow: '0 0 24px #5ad3f5' }} />
				<span style={{ color: '#e2e8f0' }}>{appName}</span>
				<span>·</span>
				<span style={{ color: '#5ad3f5' }}>{sectionOf(page.slugs)}</span>
			</div>
			<div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
				<div
					style={{
						fontWeight: 800,
						fontSize: page.data.title.length > 28 ? 76 : 92,
						lineHeight: 1,
						letterSpacing: '-0.03em',
						backgroundImage: 'linear-gradient(90deg, #5ad3f5, #3b82f6)',
						backgroundClip: 'text',
						color: 'transparent',
					}}
				>
					{page.data.title}
				</div>
				{page.data.description ? (
					<div style={{ fontSize: 36, lineHeight: 1.35, color: '#cbd5e1', maxWidth: 980 }}>{page.data.description}</div>
				) : null}
			</div>
			<div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 26, color: '#94a3b8' }}>
				<span>npm i {packageName}</span>
				<span>React 19 · Next.js 16 · TypeScript</span>
			</div>
		</div>,
		{ ...size, fonts: fontList.length > 0 ? fontList : undefined },
	)
}

export const generateStaticParams = () => source.getPages().map((page) => ({ slug: [...page.slugs, 'image.png'] }))
