// middleware.ts  (place at PROJECT ROOT, next to package.json - NOT in app/)
// Two jobs:
//   1. Refresh the Supabase session on every request (keeps cookies fresh).
//   2. Redirect unauthenticated users away from protected pages.
//
// API routes do their own check via requireUser() (returns 401 for fetch
// callers), so this middleware focuses on page protection + session refresh.
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Pages that require a logged-in user. API routes are gated in-handler.
const PROTECTED_PAGE_PREFIXES = ['/dashboard', '/project', '/learn']

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: getUser() revalidates the token; do not remove.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: { user } } = await (supabase as any).auth.getUser()

  const path = request.nextUrl.pathname
  const isProtectedPage = PROTECTED_PAGE_PREFIXES.some(p => path.startsWith(p))

  if (isProtectedPage && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  // Run on everything except static assets and the login page itself.
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|login|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
