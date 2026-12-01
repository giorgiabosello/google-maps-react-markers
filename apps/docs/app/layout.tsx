import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import { Provider } from '@/components/provider'
import { appDescription, appName, author, siteUrl } from '@/lib/shared'
import './global.css'

// Same fonts as giorgiabosello.dev. Downloaded at build time and served by the site:
// the browser never calls Google Fonts.
const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' })
const geistMono = Geist_Mono({ subsets: ['latin'], variable: '--font-geist-mono' })

export const metadata: Metadata = {
	title: { default: appName, template: `%s | ${appName}` },
	description: appDescription,
	applicationName: appName,
	authors: [{ name: author.name, url: author.url }],
	creator: author.name,
	keywords: ['React', 'Google Maps', 'React Google Maps', 'markers', 'advanced markers', 'Next.js', 'clustering'],
	// Origin only: file-based metadata (the root Open Graph image) already includes the basePath.
	metadataBase: new URL(new URL(siteUrl).origin),
	openGraph: { type: 'website', siteName: appName, locale: 'en_US' },
	twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#f6f8fb' },
		{ media: '(prefers-color-scheme: dark)', color: '#0a0e14' },
	],
}

export default function Layout({ children }: LayoutProps<'/'>) {
	return (
		<html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
			<body className="flex min-h-screen flex-col font-sans antialiased">
				<Provider>{children}</Provider>
			</body>
		</html>
	)
}
