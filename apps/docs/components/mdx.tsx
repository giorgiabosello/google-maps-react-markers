import { Tab, Tabs } from 'fumadocs-ui/components/tabs'
import defaultMdxComponents from 'fumadocs-ui/mdx'
import { AutoTypeTable, type AutoTypeTableProps } from 'fumadocs-typescript/ui'
import type { MDXComponents } from 'mdx/types'
import { generator, highlighter, typeTableOptions } from '@/lib/type-table'
import * as demos from './demos'

export const getMDXComponents = (components?: MDXComponents) =>
	({
		...defaultMdxComponents,
		Tab,
		Tabs,
		// Prop tables generated from the JSDoc of the library's types.
		AutoTypeTable: (props: Omit<AutoTypeTableProps, 'generator' | 'highlighter' | 'options'>) => (
			<AutoTypeTable {...props} generator={generator} highlighter={highlighter} options={typeTableOptions} />
		),
		...demos,
		...components,
	}) satisfies MDXComponents

export const useMDXComponents = getMDXComponents

declare global {
	type MDXProvidedComponents = ReturnType<typeof getMDXComponents>
}
