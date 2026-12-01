import type { MetadataRoute } from 'next'
import { pagePath } from '@/lib/seo'
import { siteUrl } from '@/lib/shared'
import { source } from '@/lib/source'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: `${siteUrl}/` },
		...source.getPages().map((page) => ({
			url: `${siteUrl}${pagePath(page)}`,
			...(page.data.lastModified ? { lastModified: page.data.lastModified } : {}),
		})),
	]
}
