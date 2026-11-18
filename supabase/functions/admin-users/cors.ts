import { corsHeaders } from '@supabase/supabase-js/cors'

const ALLOWED_ORIGINS = ['http://localhost:3100', 'http://127.0.0.1:3100', 'https://cronowod.jony.dev']

const corsHeadersFor = (request: Request): Record<string, string> => {
  const origin = request.headers.get('origin')
  return origin && ALLOWED_ORIGINS.includes(origin)
    ? { ...corsHeaders, 'Access-Control-Allow-Origin': origin, 'Vary': 'Origin' }
    : { Vary: 'Origin' }
}

export const preflightResponseFor = (request: Request) =>
  new Response(null, { status: 204, headers: corsHeadersFor(request) })

export const withCorsHeaders = (request: Request, response: Response) => {
  const headers = new Headers(response.headers)
  for (const [name, value] of Object.entries(corsHeadersFor(request))) headers.set(name, value)
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
