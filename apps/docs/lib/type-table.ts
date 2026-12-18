import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createHighlights } from 'fumadocs-core/highlight/highlights'
import {
	createFileSystemGeneratorCache,
	createGenerator,
	type DocEntry,
	type GenerateOptions,
} from 'fumadocs-typescript'
import { codeThemes } from './shared'

/** `<AutoTypeTable path>` is relative to the repository root, for example `packages/google-maps-react-markers/src/types.ts`. */
const basePath = resolve(process.cwd(), '../..')
const packagePath = resolve(basePath, 'packages/google-maps-react-markers')

/**
 * Reads the library's types with the library's own tsconfig, which loads `@types/google.maps`.
 * The cache is keyed by file content only: delete `.next/fumadocs-typescript` after changing `transform`.
 */
export const generator = createGenerator({
	tsconfigPath: resolve(packagePath, 'tsconfig.json'),
	cache: createFileSystemGeneratorCache('.next/fumadocs-typescript'),
})

/** Types in the tables use the site's high contrast code themes (WCAG AAA), not fumadocs-typescript's default ones. */
export const highlighter = createHighlights({ themes: codeThemes })

/**
 * Function type aliases of `src/types.ts`, such as `MapHandler`, shown expanded: their name alone
 * says nothing on the page, and the internal ones are not exported.
 */
const functionAliases = new Map<string, string>()
for (const [, name = '', type = ''] of readFileSync(resolve(packagePath, 'src/types.ts'), 'utf8').matchAll(
	/^(?:export )?type (\w+) = (\(.*\) => .*)$/gm,
)) {
	functionAliases.set(name, type)
}

const expandAliases = (type: string) => type.replace(/\b\w+\b/g, (word) => functionAliases.get(word) ?? word)

interface TypeNode {
	getText: () => string
}

/** The type as written in the source, like `LatLngLiteral` or `keyof typeof google.maps.ControlPosition`. */
const declaredType = (symbol: Parameters<NonNullable<GenerateOptions['transform']>>[2], program: unknown) => {
	const declaration = symbol.declarations?.[0]?.resolve(program as never) as { type?: TypeNode } | undefined
	return declaration?.type?.getText()
}

export const typeTableOptions = {
	basePath,
	transform(entry, _type, symbol) {
		// The table column shows the type as written; TypeScript's simplified form is often just
		// `union`, `object` or `function`. The resolved type stays in the expanded row.
		const declared = declaredType(symbol, this.program)
		if (declared) entry.simplifiedType = expandAliases(declared)
		entry.type = expandAliases(entry.required ? entry.type : entry.type.replace(/ \| undefined$/, ''))
		// `@see [text](url)` becomes a link after the description.
		for (const tag of entry.tags) {
			if (tag.name === 'see' && tag.text) entry.description += `\n\nSee ${tag.text}.`
		}
	},
} satisfies GenerateOptions & { basePath: string }

/** The props of an exported type: what `<AutoTypeTable path name>` renders. */
export const getTypeTableEntries = async (path: string, name: string): Promise<DocEntry[]> => {
	const docs = await generator.generateTypeTable({ path, name }, typeTableOptions)
	if (docs.length === 0) throw new Error(`No exported type ${name} in ${path}`)
	return docs.flatMap((doc) => doc.entries)
}
