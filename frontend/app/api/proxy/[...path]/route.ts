import { NextRequest, NextResponse } from 'next/server'

const API_URL = process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080'

async function handler(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const { path } = await params
  const token = request.cookies.get('token')?.value
  const url = `${API_URL}/api/${path.join('/')}${request.nextUrl.search}`

  const isMultipart = request.headers.get('content-type')?.includes('multipart/form-data')
  const hasBody = request.method !== 'GET' && request.method !== 'HEAD'

  const headers: Record<string, string> = {}
  if (token) headers['Authorization'] = `Bearer ${token}`

  let body: BodyInit | undefined
  if (hasBody) {
    if (isMultipart) {
      // Forward as FormData — fetch sets Content-Type + boundary automatically
      body = await request.formData()
    } else {
      headers['Content-Type'] = 'application/json'
      body = await request.text()
    }
  }

  const res = await fetch(url, { method: request.method, headers, body })

  if (res.status === 204) return new NextResponse(null, { status: 204 })

  const text = await res.text()
  return new NextResponse(text, {
    status: res.status,
    headers: { 'Content-Type': res.headers.get('content-type') ?? 'application/json' },
  })
}

export { handler as GET, handler as POST, handler as PUT, handler as DELETE }
