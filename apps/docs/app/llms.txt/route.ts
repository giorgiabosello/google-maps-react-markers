import { getLLMsIndex } from '@/lib/llms'

export const dynamic = 'force-static'

export const GET = () => new Response(getLLMsIndex(), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
