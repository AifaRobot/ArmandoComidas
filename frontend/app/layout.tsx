import type { Metadata } from 'next'
import './globals.css'
import { AuthProvider } from '@/context/AuthContext'
import { LangProvider } from '@/context/LangContext'
import Navbar from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Armando Comidas',
  description: 'Order your favorite food',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--surface)' }}>
        <LangProvider>
          <AuthProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
          </AuthProvider>
        </LangProvider>
      </body>
    </html>
  )
}
