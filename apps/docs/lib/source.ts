import { loader } from 'fumadocs-core/source'
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema'
import { applyMdxPreset } from 'fumadocs-mdx/config'
import { defineDocs } from 'fumadocs-mdx/macro'
import { z } from 'zod'
import { codeThemes, docsRoute } from './shared'

const docs = defineDocs({
	dir: 'content/docs',
	// High contrast themes: every token reaches 7:1 (WCAG AAA).
	docs: {
		// seoTitle: a longer title for the <title> tag and search results. The heading and the sidebar
		// keep the short `title`.
		schema: pageSchema.extend({ seoTitle: z.string().optional() }),
		mdxOptions: applyMdxPreset({ rehypeCodeOptions: { themes: codeThemes } }),
		// The Markdown of every page, for llms.txt and the /md/*.md files.
		postprocess: {
			includeProcessedMarkdown: {
				headingIds: false,
				// Live demos have no Markdown form: the page URL is in the header of every file.
				filterElement: (node) => !('name' in node && typeof node.name === 'string' && node.name.endsWith('Demo')),
			},
		},
		// From git: the sitemap and the JSON-LD dateModified. CI checks out the full history.
		lastModified: true,
	},
	meta: { schema: metaSchema },
})

export const source = loader({
	baseUrl: docsRoute,
	source: docs.toFumadocsSource(),
})
