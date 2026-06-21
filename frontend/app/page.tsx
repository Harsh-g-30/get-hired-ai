import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function Home() {
  const { userId } = await auth()

  if (userId) {
    const user = await currentUser()
    const role = user?.publicMetadata?.role as string | undefined
    redirect(role === 'hr' ? '/hr/dashboard' : '/student/dashboard')
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="max-w-xl text-center space-y-6">
        <div className="inline-block bg-indigo-100 text-indigo-700 text-sm font-medium px-3 py-1 rounded-full">
          Free while in beta
        </div>
        <h1 className="text-5xl font-bold tracking-tight">Get Hired AI</h1>
        <p className="text-lg text-slate-500">
          ATS scoring · Resume builder · HR bulk screening · Job search — all in one place.
        </p>
        <div className="flex gap-3 justify-center">
          <Link href="/sign-up" className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg font-medium hover:bg-indigo-700 transition">
            Get started free
          </Link>
          <Link href="/sign-in" className="px-5 py-2.5 border border-slate-200 rounded-lg font-medium hover:bg-slate-50 transition">
            Sign in
          </Link>
        </div>
      </div>
    </main>
  )
}