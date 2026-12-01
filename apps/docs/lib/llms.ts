import type { InferPageType } from 'fumadocs-core/source'
import { appDescription, appName, githubUrl, npmUrl, packageName, siteUrl } from './shared'
import { markdownPath, pagePath } from './seo'
import { source } from './source'

type Page = InferPageType<typeof source>

interface TypeTableEntry {
	type: string
	default?: string
	required?: boolean
	description?: string
}

/** A table cell: backslashes and pipes escaped, on one line. */
const cell = (value: string) =>
	value
		.replace(/\\/g, '\\\\')
		.replace(/\|/g, '\\|')
		.replace(/\s*\n\s*/g, ' ')

/** An inline code span that survives backticks in the value. */
const code = (value: string) => (value.includes('`') ? `\`\` ${cell(value)} \`\`` : `\`${cell(value)}\``)

const typeTableToMarkdown = (entries: Record<string, TypeTableEntry>) =>
	[
		'| Prop | Type | Default | Description |',
		'| --- | --- | --- | --- |',
		...Object.entries(entries).map(
			([name, entry]) =>
				`| ${code(name)}${entry.required ? ' (required)' : ''} | ${code(entry.type)} | ${entry.default ? code(entry.default) : ''} | ${cell(entry.description ?? '')} |`,
		),
	].join('\n')

/** The `{...}` expression that starts at `start`, with nested braces and strings skipped. */
const readBraces = (text: string, start: number) => {
	let depth = 0
	let quote: string | null = null
	for (let i = start; i < text.length; i++) {
		const char = text[i]
		if (quote) {
			if (char === '\\') i++
			else if (char === quote) quote = null
		} else if (char === '"' || char === "'" || char === '`') quote = char
		else if (char === '{') depth++
		else if (char === '}' && --depth === 0) return text.slice(start + 1, i)
	}
	throw new Error(`Unclosed expression at ${start}`)
}

/**
 * The `type` objects of every `<TypeTable>` in the MDX source, in order. The processed Markdown
 * keeps the tag without its props, so the tables are rebuilt from the source. It is the docs'
 * own content, already executed by the MDX compiler, so evaluating the object literal adds nothing.
 */
const getTypeTables = (raw: string, path: string) =>
	[...raw.matchAll(/<TypeTable\b[^>]*?\btype=\{/g)].map((match) => {
		const literal = readBraces(raw, match.index + match[0].length - 1)
		try {
			return new Function(`return (${literal})`)() as Record<string, TypeTableEntry>
		} catch (error) {
			throw new Error(`${path}: <TypeTable type> must be an object literal for llms.txt`, { cause: error })
		}
	})

/** Plain Markdown for the MDX components that are left: type tables, cards and callouts. */
const convertComponents = (text: string, nextTable: () => string) =>
	text
		.replace(/^<TypeTable\b.*\/>$/gm, nextTable)
		.replace(/^<\/?Cards>\n?/gm, '')
		.replace(/^<Card\b(.*)\/>$/gm, (_, attributes: string) => {
			const attribute = (name: string) => new RegExp(`\\b${name}="([^"]*)"`).exec(attributes)?.[1]
			const description = attribute('description')
			return `- [${attribute('title')}](${attribute('href')})${description ? `: ${description}` : ''}`
		})
		// Consecutive list items, without the blank lines the cards had between them.
		.replace(/^(- \[.*)\n\n(?=- \[)/gm, '$1\n')
		.replace(/^<Callout\b(.*)>\n([\s\S]*?)\n<\/Callout>$/gm, (_, attributes: string, body: string) => {
			const title = /\btitle="([^"]*)"/.exec(attributes)?.[1]
			return [title ? `**${title}**` : '', body]
				.filter(Boolean)
				.join('\n\n')
				.split('\n')
				.map((line) => (line ? `> ${line}` : '>'))
				.join('\n')
		})
		.replace(/\n{3,}/g, '\n\n')

/**
 * Site-relative links (`/docs/styling`) become absolute, with the trailing slash of the static
 * export (GitHub Pages redirects without it), so they still work outside the site.
 */
const absoluteLinks = (text: string) =>
	text.replace(
		/\]\(\/([^)#\s]*?)\/?(#[^)\s]*)?\)/g,
		(_, path: string, hash = '') => `](${siteUrl}/${path}${path && !path.includes('.') ? '/' : ''}${hash})`,
	)

/** Code fences are kept as they are: only the text between them is converted. */
const outsideCode = (markdown: string, convert: (text: string) => string) =>
	markdown
		.split(/(^```[\s\S]*?^```$)/m)
		.map((part, index) => (index % 2 === 1 ? part : convert(part)))
		.join('')

/** The Markdown of a page: no live demos, MDX components as plain Markdown, links absolute. */
export const getPageMarkdown = async (page: Page) => {
	const tables = getTypeTables(await page.data.getText('raw'), page.path)
	const markdown = await page.data.getText('processed')
	let index = 0
	const nextTable = () => {
		const table = tables[index++]
		if (!table) throw new Error(`${page.path}: more <TypeTable> in the Markdown than in the source`)
		return typeTableToMarkdown(table)
	}
	const result = outsideCode(markdown, (text) => absoluteLinks(convertComponents(text, nextTable))).trim()
	if (index !== tables.length) throw new Error(`${page.path}: ${tables.length - index} <TypeTable> left unused`)
	return result
}

/** A docs page as Markdown, with its title, description and URL. */
export const getLLMText = async (page: Page) =>
	[
		`# ${page.data.title}`,
		`URL: ${siteUrl}${pagePath(page)}`,
		page.data.description ? `> ${page.data.description}` : '',
		await getPageMarkdown(page),
	]
		.filter(Boolean)
		.join('\n\n')

interface Section {
	title: string
	pages: Page[]
}

/**
 * The pages grouped like the sidebar: the separators of `meta.json` become sections. Pages that
 * are not in the sidebar go last, so llms.txt lists every page of the sitemap.
 */
const getSections = (): Section[] => {
	const sections: Section[] = []
	let current: Section = { title: 'Docs', pages: [] }
	sections.push(current)
	const walk = (nodes: ReturnType<typeof source.getPageTree>['children']) => {
		for (const node of nodes) {
			if (node.type === 'separator') {
				current = { title: String(node.name), pages: [] }
				sections.push(current)
			} else if (node.type === 'page') {
				const page = source.getNodePage(node)
				if (page) current.pages.push(page)
			} else {
				if (node.index) {
					const page = source.getNodePage(node.index)
					if (page) current.pages.push(page)
				}
				walk(node.children)
			}
		}
	}
	walk(source.getPageTree().children)
	const listed = new Set(sections.flatMap((section) => section.pages))
	sections.push({ title: 'Other pages', pages: source.getPages().filter((page) => !listed.has(page)) })
	return sections.filter((section) => section.pages.length > 0)
}

/** `llms.txt`: what the library is and an index of every page, in Markdown (https://llmstxt.org). */
export const getLLMsIndex = () =>
	[
		`# ${appName}`,
		`> ${appDescription}`,
		[
			`- npm package: \`${packageName}\` (${npmUrl}). Install with \`npm i ${packageName}\`.`,
			`- Source code: ${githubUrl}`,
			`- Every page as one file: ${siteUrl}/llms-full.txt`,
			`- Import: \`import { GoogleMap, Marker } from '${packageName}'\`. Markers are \`<Marker lat lng>\` children of \`<GoogleMap>\`.`,
			`- Not to be confused with \`google-map-react\`, a different library with a different API.`,
		].join('\n'),
		...getSections().map(
			(section) =>
				`## ${section.title}\n\n${section.pages
					.map(
						(page) =>
							`- [${page.data.title}](${siteUrl}${markdownPath(page)})${page.data.description ? `: ${page.data.description}` : ''}`,
					)
					.join('\n')}`,
		),
	].join('\n\n')

/** `llms-full.txt`: every page in sidebar order, in one Markdown file. */
export const getLLMsFull = async () => {
	const pages = getSections().flatMap((section) => section.pages)
	const texts = await Promise.all(pages.map(getLLMText))
	return [`# ${appName}\n\n> ${appDescription}`, ...texts].join('\n\n---\n\n')
}
