'use client'
import { useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Upload, FileText, Loader2 } from 'lucide-react'

interface ATSResult {
  score: number
  matched_keywords: string[]
  missing_keywords: string[]
  suggestions: string[]
}

export default function ATSCheckPage() {
  const { userId } = useAuth()
  const [file, setFile] = useState<File | null>(null)
  const [jd, setJd] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<ATSResult | null>(null)

  const handleSubmit = async () => {
    if (!file || !jd.trim()) {
      toast.error('Please upload a resume and paste a job description')
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append('resume_file', file)
      formData.append('job_description', jd)
      if (userId) formData.append('clerk_user_id', userId)

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/ats/check`, {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) throw new Error('Request failed')
      const data: ATSResult = await res.json()
      setResult(data)
    } catch (err) {
      toast.error('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const scoreColor = (score: number) =>
    score >= 70 ? 'text-green-600 bg-green-50' : score >= 50 ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50'

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ATS Check</h1>
        <p className="text-slate-500 text-sm mt-1">Upload your resume and a job description to get your ATS match score</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
        <div>
          <label className="text-sm font-medium mb-2 block">Resume (PDF or DOCX)</label>
          <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-200 rounded-lg p-6 cursor-pointer hover:border-indigo-300 transition">
            <input
              type="file"
              accept=".pdf,.docx,.doc"
              className="hidden"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            {file ? (
              <span className="flex items-center gap-2 text-sm text-slate-700">
                <FileText size={18} /> {file.name}
              </span>
            ) : (
              <span className="flex items-center gap-2 text-sm text-slate-400">
                <Upload size={18} /> Click to upload resume
              </span>
            )}
          </label>
        </div>

        <div>
          <label className="text-sm font-medium mb-2 block">Job Description</label>
          <textarea
            value={jd}
            onChange={(e) => setJd(e.target.value)}
            rows={8}
            placeholder="Paste the job description here..."
            className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-indigo-600 text-white font-medium py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {loading ? <><Loader2 size={18} className="animate-spin" /> Analyzing...</> : 'Run ATS Check'}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className={`text-3xl font-bold px-4 py-2 rounded-lg ${scoreColor(result.score)}`}>
              {result.score}%
            </div>
            <div>
              <p className="font-semibold">ATS Match Score</p>
              <p className="text-sm text-slate-500">
                {result.score >= 70 ? 'Strong match — you\'re in good shape!' : result.score >= 50 ? 'Moderate match — some improvements recommended' : 'Needs significant improvement'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium text-green-700 mb-2">✓ Matched Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                {result.matched_keywords.length ? result.matched_keywords.map(k => (
                  <span key={k} className="bg-green-50 text-green-700 text-xs px-2 py-1 rounded-full">{k}</span>
                )) : <span className="text-sm text-slate-400">None found</span>}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-red-700 mb-2">✗ Missing Keywords</p>
              <div className="flex flex-wrap gap-1.5">
                {result.missing_keywords.length ? result.missing_keywords.map(k => (
                  <span key={k} className="bg-red-50 text-red-700 text-xs px-2 py-1 rounded-full">{k}</span>
                )) : <span className="text-sm text-slate-400">None — great!</span>}
              </div>
            </div>
          </div>

          <div>
            <p className="text-sm font-medium mb-2">💡 Suggestions to Improve</p>
            <ul className="space-y-1.5">
              {result.suggestions.map((s, i) => (
                <li key={i} className="text-sm text-slate-600 flex gap-2">
                  <span className="text-indigo-500">•</span> {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}