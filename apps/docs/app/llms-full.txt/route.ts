import { getLLMsFull } from '@/lib/llms'

export const dynamic = 'force-static'

export const GET = async () =>
	new Response(await getLLMsFull(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
