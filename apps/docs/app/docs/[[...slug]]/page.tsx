import {
	DocsBody,
	DocsDescription,
	DocsPage,
	DocsTitle,
	EditOnGitHub,
	MarkdownCopyButton,
	ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page'
import { createRelativeLink } from 'fumadocs-ui/mdx'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { getMDXComponents } from '@/components/mdx'
import { StarOnGitHubButton } from '@/components/star-on-github'
import { getPageMarkdown } from '@/lib/llms'
import { docsJsonLd, faqJsonLd, markdownPath, ogImagePath, pageMetadata, pagePath } from '@/lib/seo'
import { gitConfig, siteUrl } from '@/lib/shared'
import { source } from '@/lib/source'

/** Home, Docs, then every parent folder that has its own page, then the page itself. */
const getCrumbs = (slugs: string[]) => {
	const crumbs = [{ name: 'Home', path: '/' }]
	for (let depth = 0; depth <= slugs.length; depth++) {
		const page = source.getPage(slugs.slice(0, depth))
		if (page) crumbs.push({ name: depth === 0 ? 'Docs' : page.data.title, path: pagePath(page) })
	}
	return crumbs
}

export default async function Page(props: PageProps<'/docs/[[...slug]]'>) {
	const params = await props.params
	const page = source.getPage(params.slug)
	if (!page) notFound()

	// Collections are async: the compiled content of a page loads when it renders.
	const { body: MDX, toc } = await page.data.load()
	const sourceUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/apps/docs/content/docs/${page.path}`
	const isFaq = page.slugs.join('/') === 'faq'

	return (
		<DocsPage
			toc={toc}
			full={page.data.full}
			// "On this page" becomes a navigation landmark named by its heading.
			tableOfContent={{ container: { role: 'navigation', 'aria-labelledby': 'toc-title' } }}
		>
			<JsonLd data={docsJsonLd(page, getCrumbs(page.slugs))} />
			{isFaq ? <JsonLd data={faqJsonLd(await getPageMarkdown(page))} /> : null}
			<DocsTitle>{page.data.title}</DocsTitle>
			<DocsDescription>{page.data.description}</DocsDescription>
			<div className="-mt-4 mb-8 flex flex-wrap items-center gap-2 border-b pb-6">
				{/* Relative: the button adds the basePath itself. */}
				<MarkdownCopyButton markdownUrl={markdownPath(page)} />
				<ViewOptionsPopover
					markdownUrl={`${siteUrl}${markdownPath(page)}`}
					githubUrl={sourceUrl}
					pageUrl={`${siteUrl}${pagePath(page)}`}
				/>
			</div>
			<DocsBody>
				<MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
			</DocsBody>
			<div className="flex flex-wrap items-center gap-x-4 gap-y-2">
				<EditOnGitHub href={sourceUrl} />
				<p className="flex flex-wrap items-center gap-2 text-sm text-fd-muted-foreground">
					Useful? A star helps other developers find the library.
					<StarOnGitHubButton variant="small" />
				</p>
			</div>
		</DocsPage>
	)
}

export const generateStaticParams = () => source.generateParams()

export async function generateMetadata(props: PageProps<'/docs/[[...slug]]'>): Promise<Metadata> {
	const params = await props.params
	const page = source.getPage(params.slug)
	if (!page) notFound()
	return pageMetadata({
		title: page.data.seoTitle ?? page.data.title,
		description: page.data.description,
		path: pagePath(page),
		image: ogImagePath(page),
		type: 'article',
		markdown: markdownPath(page),
		modifiedTime: page.data.lastModified,
	})
}
