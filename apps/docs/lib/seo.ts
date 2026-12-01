import type { InferPageType } from 'fumadocs-core/source'
import type { Metadata } from 'next'
import pkg from 'google-maps-react-markers/package.json' with { type: 'json' }
import { appDescription, appName, author, githubUrl, homeTitle, npmUrl, packageName, siteUrl } from './shared'
import type { source } from './source'

type Page = InferPageType<typeof source>

/** Path of a docs page with the trailing slash the static export uses. */
export const pagePath = (page: Page) => `${page.url}/`

/** The Markdown version of a docs page, for LLMs: `/md/markers.md`, `/md/examples/clustering.md`. */
export const markdownSlug = (slugs: string[]) =>
	slugs.length === 0 ? ['index.md'] : [...slugs.slice(0, -1), `${slugs.at(-1)}.md`]
export const markdownPath = (page: Page) => `/md/${markdownSlug(page.slugs).join('/')}`

/** The Open Graph image of a docs page, generated at build time. */
export const ogImagePath = (page: Page) => `/og/docs/${[...page.slugs, 'image.png'].join('/')}`

/**
 * Canonical URL, Open Graph and Twitter tags of a page. Paths are site-relative (`/docs/markers/`)
 * and become absolute production URLs: Next doesn't add the basePath to metadata URLs.
 */
export const pageMetadata = ({
	title,
	// The schema allows a page without one: the tags are never empty.
	description = appDescription,
	path,
	image,
	type = 'website',
	markdown,
	modifiedTime,
}: {
	title?: string
	description?: string
	path: string
	image?: string
	type?: 'website' | 'article'
	markdown?: string
	modifiedTime?: Date
}): Metadata => {
	const fullTitle = title ? `${title} | ${appName}` : homeTitle
	const url = `${siteUrl}${path}`
	const images = image ? [{ url: `${siteUrl}${image}`, width: 1200, height: 630, alt: fullTitle }] : undefined
	return {
		// Without a title the layout's default stays.
		...(title ? { title } : {}),
		description,
		alternates: {
			canonical: url,
			...(markdown ? { types: { 'text/markdown': `${siteUrl}${markdown}` } } : {}),
		},
		openGraph: {
			type,
			siteName: appName,
			locale: 'en_US',
			url,
			title: fullTitle,
			description,
			...(images ? { images } : {}),
			...(type === 'article' && modifiedTime ? { modifiedTime: modifiedTime.toISOString() } : {}),
		},
		twitter: {
			card: 'summary_large_image',
			title: fullTitle,
			description,
			...(images ? { images } : {}),
		},
	}
}

const authorLd = { '@type': 'Person', name: author.name, url: author.url, sameAs: [author.github] }

/** JSON-LD of the landing page: the site and the library itself. */
export const homeJsonLd = {
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'WebSite',
			'@id': `${siteUrl}/#website`,
			name: appName,
			url: `${siteUrl}/`,
			description: appDescription,
			inLanguage: 'en',
			publisher: authorLd,
		},
		{
			'@type': 'SoftwareSourceCode',
			'@id': `${siteUrl}/#software`,
			name: packageName,
			alternateName: appName,
			description: appDescription,
			url: `${siteUrl}/`,
			codeRepository: githubUrl,
			sameAs: [githubUrl, npmUrl],
			programmingLanguage: ['TypeScript', 'JavaScript'],
			runtimePlatform: ['React 19', 'Node.js'],
			version: pkg.version,
			license: 'https://opensource.org/licenses/MIT',
			keywords: pkg.keywords.join(', '),
			isAccessibleForFree: true,
			author: authorLd,
		},
	],
}

/** JSON-LD of a docs page: a technical article in the site, with its breadcrumb. */
export const docsJsonLd = (page: Page, crumbs: { name: string; path: string }[]) => ({
	'@context': 'https://schema.org',
	'@graph': [
		{
			'@type': 'TechArticle',
			headline: page.data.seoTitle ?? page.data.title,
			description: page.data.description ?? appDescription,
			url: `${siteUrl}${pagePath(page)}`,
			mainEntityOfPage: `${siteUrl}${pagePath(page)}`,
			image: `${siteUrl}${ogImagePath(page)}`,
			inLanguage: 'en',
			...(page.data.lastModified ? { dateModified: page.data.lastModified.toISOString() } : {}),
			author: authorLd,
			isPartOf: { '@id': `${siteUrl}/#website` },
			about: { '@id': `${siteUrl}/#software` },
		},
		{
			'@type': 'BreadcrumbList',
			itemListElement: crumbs.map((crumb, index) => ({
				'@type': 'ListItem',
				position: index + 1,
				name: crumb.name,
				item: `${siteUrl}${crumb.path}`,
			})),
		},
	],
})

/** Plain text for JSON-LD: link text without the URL, code without backticks. */
const plainText = (markdown: string) => markdown.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`([^`]*)`/g, '$1')

/**
 * FAQPage JSON-LD from the Markdown of the FAQ: every `## ` heading is a question. Google shows
 * FAQ rich results only for a few sites, but search and AI crawlers still read the questions.
 */
export const faqJsonLd = (markdown: string) => {
	const questions = markdown
		.split(/^## /m)
		.slice(1)
		.map((section) => {
			const [question = '', ...answer] = section.split('\n')
			return { question: question.trim(), answer: answer.join('\n').trim() }
		})
		.filter((entry) => entry.question && entry.answer)
	return {
		'@context': 'https://schema.org',
		'@type': 'FAQPage',
		mainEntity: questions.map(({ question, answer }) => ({
			'@type': 'Question',
			name: plainText(question),
			acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
		})),
	}
}
