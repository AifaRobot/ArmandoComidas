import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET() {
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return NextResponse.json(null)

  try {
    const b64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4)
    const payload = JSON.parse(Buffer.from(padded, 'base64').toString('utf-8'))

    const now = Math.floor(Date.now() / 1000)
    if (payload.exp && payload.exp < now) {
      cookieStore.delete('token')
      return NextResponse.json(null)
    }

    const roles: string = payload.roles ?? ''
    return NextResponse.json({
      email: payload.sub,
      role: roles.includes('ROLE_ADMIN') ? 'ADMIN' : 'USER',
    })
  } catch {
    return NextResponse.json(null)
  }
}
