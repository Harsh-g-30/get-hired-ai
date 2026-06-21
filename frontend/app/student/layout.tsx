import { auth, currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/layout/Sidebar'

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const { userId } = await auth()
  if (!userId) redirect('/sign-in')
  const user = await currentUser()
  if (user?.publicMetadata?.role === 'hr') redirect('/hr/dashboard')
  return (
    <div className="flex min-h-screen">
      <Sidebar role="student" userName={user?.firstName ?? 'User'} />
      <main className="flex-1 p-6 overflow-auto bg-slate-50">{children}</main>
    </div>
  )
}