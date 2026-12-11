import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  if (process.env.NODE_ENV !== 'development') {
    return new NextResponse(null, { status: 404 })
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ message: 'Database connection successful!' })
  } catch {
    return NextResponse.json({ error: 'Database connection failed' }, { status: 503 })
  }
}
