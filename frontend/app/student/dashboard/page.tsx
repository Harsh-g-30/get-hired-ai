import { auth, currentUser } from '@clerk/nextjs/server'
import { supabaseAdmin } from '@/lib/supabase'
import MetricCard from '@/components/dashboard/MetricCard'
import AtsChart from '@/components/dashboard/AtsChart'
import JobsChart from '@/components/dashboard/JobsChart'
import Link from 'next/link'

export default async function StudentDashboard() {
  const { userId } = await auth()
  const clerkUser = await currentUser()
  const sb = supabaseAdmin()

  const { data: profile } = await sb.from('profiles').select('*').eq('clerk_user_id', userId!).single()

  const [{ data: atsChecks }, { data: jobs }] = await Promise.all([
    sb.from('ats_checks').select('score,created_at').eq('user_id', profile?.id ?? '').order('created_at', { ascending: false }),
    sb.from('job_applications').select('status').eq('user_id', profile?.id ?? ''),
  ])

  const checks     = atsChecks ?? []
  const allJobs    = jobs ?? []
  const latest     = checks[0]?.score ?? null
  const avg        = checks.length ? Math.round(checks.reduce((s, r) => s + (r.score ?? 0), 0) / checks.length) : null
  const applied    = allJobs.filter(j => j.status !== 'saved').length
  const interviews = allJobs.filter(j => j.status === 'interview').length

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Welcome back, {profile?.full_name?.split(' ')[0] ?? clerkUser?.firstName ?? 'there'} 👋</h1>
        <p className="text-slate-500 text-sm mt-1">Your job search at a glance</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard label="Latest ATS Score" value={latest !== null ? `${latest}%` : '—'} color={latest !== null ? (latest >= 70 ? 'green' : 'red') : 'gray'} />
        <MetricCard label="Avg ATS Score"    value={avg !== null ? `${avg}%` : '—'} sub={`${checks.length} checks`} />
        <MetricCard label="Jobs Applied"     value={String(applied)} color="blue" />
        <MetricCard label="Interviews"       value={String(interviews)} color={interviews > 0 ? 'green' : 'gray'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-semibold mb-4">ATS Score History</p>
          <AtsChart data={checks} />
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <p className="text-sm font-semibold mb-4">Application Status</p>
          <JobsChart data={allJobs} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { label: '+ Run ATS Check',   href: '/student/ats-check',     bg: 'bg-indigo-600' },
          { label: '+ Build Resume',    href: '/student/resume-builder', bg: 'bg-violet-600' },
          { label: '+ Track a Job',     href: '/student/jobs',           bg: 'bg-sky-600'    },
        ].map(a => (
          <Link key={a.href} href={a.href} className={`${a.bg} text-white text-sm font-medium text-center py-3 rounded-xl hover:opacity-90 transition`}>
            {a.label}
          </Link>
        ))}
      </div>
    </div>
  )
}