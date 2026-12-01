/** Structured data for search engines and AI crawlers, rendered in the static HTML. */
export const JsonLd = ({ data }: { data: object }) => (
	<script
		type="application/ld+json"
		// `<` is escaped so the content can never close the script tag.
		dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
	/>
)
