import { notFound } from 'next/navigation'
import { getLLMText } from '@/lib/llms'
import { markdownSlug } from '@/lib/seo'
import { source } from '@/lib/source'

export const dynamic = 'force-static'
export const dynamicParams = false

/** Every docs page as Markdown, for LLMs and AI agents: `/md/markers.md`. */
export async function GET(_request: Request, { params }: RouteContext<'/md/[...slug]'>) {
	const { slug } = await params
	const last = slug.at(-1)?.replace(/\.md$/, '')
	const slugs = last === 'index' && slug.length === 1 ? [] : [...slug.slice(0, -1), last ?? '']
	const page = source.getPage(slugs)
	if (!page) notFound()
	return new Response(await getLLMText(page), { headers: { 'Content-Type': 'text/markdown; charset=utf-8' } })
}

export const generateStaticParams = () => source.getPages().map((page) => ({ slug: markdownSlug(page.slugs) }))
