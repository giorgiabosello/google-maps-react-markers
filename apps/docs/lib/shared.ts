export const appName = 'Google Maps React Markers'
export const packageName = 'google-maps-react-markers'
/** The <title> of the landing page and of pages without their own. */
export const homeTitle = `${appName}: any React component as a marker`
/** What the library is, in one sentence: the description of the site, the JSON-LD and llms.txt. */
export const appDescription =
	'google-maps-react-markers is a React library that renders any React component as a Google Maps marker. React 19, Next.js 16, advanced markers or custom overlays, drag and drop, clustering, SSR safe and fully typed.'
/** The published site, with no trailing slash. Absolute URLs (JSON-LD, sitemap, llms.txt) always point here. */
export const siteUrl = 'https://giorgiabosello.github.io/google-maps-react-markers'
export const author = {
	name: 'Giorgia Bosello',
	url: 'https://giorgiabosello.dev',
	github: 'https://github.com/giorgiabosello',
}
export const docsRoute = '/docs'
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? ''

export const gitConfig = {
	user: 'giorgiabosello',
	repo: 'google-maps-react-markers',
	branch: 'main',
}

export const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}`
export const npmUrl = `https://www.npmjs.com/package/${packageName}`

/** Public demo configuration. The key is restricted by HTTP referrer, so it is safe in client code. */
export const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? ''
export const demoMapId = process.env.NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID || 'DEMO_MAP_ID'

/** Syntax highlighting with WCAG AAA contrast, for MDX and the landing page. */
export const codeThemes = { light: 'github-light-high-contrast', dark: 'github-dark-high-contrast' } as const
