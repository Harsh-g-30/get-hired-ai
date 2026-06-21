import { auth } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import MetricCard from '@/components/dashboard/MetricCard'
import Link from 'next/link'

export default async function HRDashboard() {
  const { userId } = await auth()
  const sb = supabaseAdmin()

  const { data: profile } = await sb.from('profiles').select('*').eq('clerk_user_id', userId!).single()

  const { data: sessions } = await sb
    .from('hr_sessions')
    .select('*')
    .eq('user_id', profile?.id ?? '')
    .order('created_at', { ascending: false })

  const allSessions  = sessions ?? []
  const totalUploaded = allSessions.reduce((s, r) => s + (r.total_uploaded ?? 0), 0)
  const totalPassed   = allSessions.reduce((s, r) => s + (r.total_passed ?? 0), 0)
  const passRate      = totalUploaded > 0 ? Math.round((totalPassed / totalUploaded) * 100) : 0

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">HR Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">Overview of your screening activity</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Total Sessions"   value={String(allSessions.length)} />
        <MetricCard label="Resumes Screened" value={String(totalUploaded)} color="blue" />
        <MetricCard label="Shortlisted"      value={String(totalPassed)}   color="green" />
        <MetricCard label="Pass Rate"        value={totalUploaded > 0 ? `${passRate}%` : '—'} color={passRate >= 50 ? 'green' : 'red'} />
      </div>

      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <p className="font-semibold text-sm">Recent Screening Sessions</p>
          <Link href="/hr/screening" className="text-sm text-indigo-600 hover:underline">+ New session</Link>
        </div>
        {allSessions.length === 0 ? (
          <p className="text-slate-400 text-sm p-5">No sessions yet. Start your first screening.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-400 uppercase border-b border-slate-100">
                <th className="px-5 py-2.5">Session</th>
                <th className="px-5 py-2.5">Uploaded</th>
                <th className="px-5 py-2.5">Passed</th>
                <th className="px-5 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody>
              {allSessions.slice(0, 8).map(s => (
                <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium">{s.session_name ?? 'Untitled'}</td>
                  <td className="px-5 py-3 text-slate-500">{s.total_uploaded}</td>
                  <td className="px-5 py-3">
                    <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded text-xs font-medium">{s.total_passed}</span>
                  </td>
                  <td className="px-5 py-3 text-slate-400">{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Link href="/hr/screening" className="inline-block bg-indigo-600 text-white text-sm font-medium px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition">
        Start New Screening →
      </Link>
    </div>
  )
}