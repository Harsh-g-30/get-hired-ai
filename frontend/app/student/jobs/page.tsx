'use client'
import { useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Search, MapPin, Loader2, ExternalLink, Briefcase } from 'lucide-react'

interface Job {
  id: string
  title: string
  company: string
  company_logo: string | null
  location: string
  is_remote: boolean
  employment_type: string | null
  posted_at: string | null
  salary_min: number | null
  salary_max: number | null
  salary_currency: string | null
  description: string
  apply_link: string | null
  source: string | null
}

const EMPLOYMENT_TYPES = [
  { label: 'Any type', value: '' },
  { label: 'Full-time', value: 'FULLTIME' },
  { label: 'Part-time', value: 'PARTTIME' },
  { label: 'Contract', value: 'CONTRACTOR' },
  { label: 'Internship', value: 'INTERN' },
]

const EXPERIENCE_LEVELS = [
  { label: 'Any level', value: '' },
  { label: 'Entry level', value: 'entry_level' },
  { label: 'Mid level', value: 'mid_level' },
  { label: 'Senior level', value: 'senior_level' },
]

const DATE_POSTED = [
  { label: 'Any time', value: '' },
  { label: 'Today', value: 'today' },
  { label: 'Last 3 days', value: '3days' },
  { label: 'This week', value: 'week' },
  { label: 'This month', value: 'month' },
]

export default function JobSearchPage() {
  const { isLoaded } = useAuth()
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState('')
  const [employmentType, setEmploymentType] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('')
  const [datePosted, setDatePosted] = useState('')
  const [remoteOnly, setRemoteOnly] = useState(false)
  const [loading, setLoading] = useState(false)
  const [jobs, setJobs] = useState<Job[]>([])
  const [searched, setSearched] = useState(false)

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="animate-spin text-slate-400" size={24} />
      </div>
    )
  }

  const handleSearch = async () => {
    if (!query.trim()) {
      toast.error('Enter a job title or keyword to search')
      return
    }

    setLoading(true)
    setSearched(true)

    try {
      const params = new URLSearchParams({
        query,
        location,
        employment_type: employmentType,
        experience_level: experienceLevel,
        date_posted: datePosted,
        remote_only: String(remoteOnly),
      })

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/jobs/search?${params}`)
      if (!res.ok) throw new Error('Search failed')

      const data = await res.json()
      setJobs(data.jobs)
    } catch {
      toast.error('Failed to fetch jobs. Try again.')
      setJobs([])
    } finally {
      setLoading(false)
    }
  }

  const formatSalary = (job: Job) => {
    if (!job.salary_min && !job.salary_max) return null
    const cur = job.salary_currency || 'USD'
    if (job.salary_min && job.salary_max) return `${cur} ${job.salary_min.toLocaleString()} - ${job.salary_max.toLocaleString()}`
    return `${cur} ${(job.salary_min || job.salary_max)?.toLocaleString()}`
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const days = Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24))
    if (days === 0) return 'Today'
    if (days === 1) return 'Yesterday'
    if (days < 30) return `${days}d ago`
    return d.toLocaleDateString()
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Job Search</h1>
        <p className="text-slate-500 text-sm mt-1">Search live job listings aggregated from across the web</p>
      </div>

      {/* Search bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Job title, e.g. Software Engineer"
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <div className="flex-1 relative">
            <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Location, e.g. India"
              className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <button
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-indigo-600 text-white font-medium px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
            Search
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {EMPLOYMENT_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <select
            value={experienceLevel}
            onChange={(e) => setExperienceLevel(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {EXPERIENCE_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
          </select>

          <select
            value={datePosted}
            onChange={(e) => setDatePosted(e.target.value)}
            className="text-sm border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          >
            {DATE_POSTED.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>

          <label className="flex items-center gap-2 text-sm border border-slate-200 rounded-lg px-3 py-1.5 cursor-pointer">
            <input type="checkbox" checked={remoteOnly} onChange={(e) => setRemoteOnly(e.target.checked)} />
            Remote only
          </label>
        </div>
      </div>

      {/* Results */}
      {loading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-slate-400" size={28} />
        </div>
      )}

      {!loading && searched && jobs.length === 0 && (
        <div className="text-center py-16 text-slate-400 text-sm">
          No jobs found. Try a different search term or location.
        </div>
      )}

      {!loading && jobs.length > 0 && (
        <div className="space-y-3">
          <p className="text-sm text-slate-500">{jobs.length} jobs found</p>
          {jobs.map(job => (
            <div key={job.id} className="bg-white rounded-xl border border-slate-200 p-5 hover:border-indigo-200 transition">
              <div className="flex items-start justify-between gap-4">
                <div className="flex gap-3 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden">
                    {job.company_logo ? (
                      <img src={job.company_logo} alt={job.company} className="w-full h-full object-contain" />
                    ) : (
                      <Briefcase size={18} className="text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 truncate">{job.title}</h3>
                    <p className="text-sm text-slate-500">{job.company}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-slate-400">
                      {job.location && <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>}
                      {job.is_remote && <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded-full font-medium">Remote</span>}
                      {job.employment_type && <span>{job.employment_type.replace('_', ' ')}</span>}
                      {formatSalary(job) && <span className="font-medium text-slate-600">{formatSalary(job)}</span>}
                      {job.posted_at && <span>{formatDate(job.posted_at)}</span>}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  {job.apply_link && (
                    <a
                      href={job.apply_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 bg-indigo-600 text-white text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-700 transition whitespace-nowrap"
                    >
                      Apply <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
              {job.description && (
                <p className="text-sm text-slate-500 mt-3 line-clamp-2">{job.description}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {!searched && (
        <div className="text-center py-16 text-slate-400 text-sm">
          Search for a job title above to get started
        </div>
      )}
    </div>
  )
}