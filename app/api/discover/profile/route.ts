import { NextRequest, NextResponse } from 'next/server'
import { AuthService } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { validateProfile } from '@/lib/discover'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const respond = (body: unknown, status = 200) => NextResponse.json(body, {
  status, headers: { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie' },
})

async function verifiedOwner(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value
  const payload = token ? AuthService.verifyToken(token) : null
  if (!payload || typeof payload.id !== 'string') return null
  const user = await prisma.user.findUnique({ where: { id: payload.id }, select: { id: true, isVerified: true } })
  return user?.isVerified ? user.id : null
}

function sameOriginMutation(request: NextRequest) {
  const origin = request.headers.get('origin')
  const fetchSite = request.headers.get('sec-fetch-site')
  // Strict session cookies plus same-origin JSON mutations; never accept caller-supplied user IDs.
  const allowedOrigins = new Set([request.nextUrl.origin, 'https://themiracle.love', 'https://www.themiracle.love'])
  return !!origin && allowedOrigins.has(origin) &&
    (!fetchSite || fetchSite === 'same-origin') &&
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() === 'application/json'
}

const select = { sunSign: true, constitution: true, concerns: true } as const

export async function GET(request: NextRequest) {
  try {
    const userId = await verifiedOwner(request)
    if (!userId) return respond({ error: 'Sign in to access your profile.' }, 401)
    const profile = await prisma.discoverProfile.findUnique({ where: { userId }, select })
    return respond({ profile: profile ? validateProfile(profile) : null })
  } catch {
    return respond({ error: 'Profile service unavailable.' }, 503)
  }
}

export async function PUT(request: NextRequest) {
  if (!sameOriginMutation(request)) return respond({ error: 'Invalid request origin or content type.' }, 403)
  try {
    const userId = await verifiedOwner(request)
    if (!userId) return respond({ error: 'Sign in to save your profile.' }, 401)
    const raw = await request.text()
    if (raw.length > 2048) return respond({ error: 'Profile is too large.' }, 413)
    let data: { profile?: unknown; consent?: unknown } | null
    try { data = JSON.parse(raw) } catch { return respond({ error: 'Invalid JSON.' }, 400) }
    const profile = validateProfile(data?.profile)
    if (data?.consent !== true || !profile) return respond({ error: 'Valid selections and explicit consent are required.' }, 400)
    const saved = await prisma.discoverProfile.upsert({
      where: { userId }, create: { userId, ...profile }, update: profile, select,
    })
    return respond({ profile: saved })
  } catch {
    return respond({ error: 'Unable to save profile.' }, 503)
  }
}

export async function DELETE(request: NextRequest) {
  if (!sameOriginMutation(request)) return respond({ error: 'Invalid request origin or content type.' }, 403)
  try {
    const userId = await verifiedOwner(request)
    if (!userId) return respond({ error: 'Sign in to delete your profile.' }, 401)
    await prisma.discoverProfile.deleteMany({ where: { userId } })
    return respond({ deleted: true })
  } catch {
    return respond({ error: 'Unable to delete profile.' }, 503)
  }
}
