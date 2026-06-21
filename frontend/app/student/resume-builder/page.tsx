'use client'
import { useState } from 'react'
import { useAuth } from '@clerk/nextjs'
import { toast } from 'sonner'
import { Loader2, Plus, Trash2, Download, ChevronLeft, ChevronRight } from 'lucide-react'

interface ExperienceItem { title: string; company: string; location: string; start: string; end: string; bullets: string[] }
interface EducationItem { degree: string; school: string; location: string; start: string; end: string; details: string }
interface ProjectItem { name: string; description: string; bullets: string[]; link: string }

interface ResumeData {
  full_name: string
  email: string
  phone: string
  location: string
  linkedin: string
  github: string
  portfolio: string
  summary: string
  experience: ExperienceItem[]
  education: EducationItem[]
  skills: Record<string, string[]>
  projects: ProjectItem[]
  certifications: string[]
}

const EMPTY_RESUME: ResumeData = {
  full_name: '', email: '', phone: '', location: '', linkedin: '', github: '', portfolio: '',
  summary: '',
  experience: [],
  education: [],
  skills: {},
  projects: [],
  certifications: [],
}

const STEPS = ['Personal Info', 'Summary', 'Experience', 'Projects', 'Education', 'Skills & Certs']

export default function ResumeBuilderPage() {
  const { userId } = useAuth()
  const [step, setStep] = useState(0)
  const [data, setData] = useState<ResumeData>(EMPTY_RESUME)
  const [generating, setGenerating] = useState(false)

  const update = <K extends keyof ResumeData>(key: K, value: ResumeData[K]) =>
    setData(prev => ({ ...prev, [key]: value }))

  const handleGenerate = async () => {
    if (!data.full_name.trim()) {
      toast.error('Please enter your full name')
      setStep(0)
      return
    }
    setGenerating(true)
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/resume/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resume_data: data,
          template_id: 'classic',
          clerk_user_id: userId,
          title: `${data.full_name} Resume`,
        }),
      })
      if (!res.ok) throw new Error('Failed')

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${data.full_name.replace(/\s+/g, '_')}_Resume.docx`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)

      toast.success('Resume downloaded!')
    } catch {
      toast.error('Failed to generate resume. Try again.')
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Resume Builder</h1>
        <p className="text-slate-500 text-sm mt-1">Fill in your details — we'll generate an ATS-friendly Word resume</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {STEPS.map((label, i) => (
          <button
            key={label}
            onClick={() => setStep(i)}
            className={`shrink-0 text-xs font-medium px-3 py-1.5 rounded-full transition ${
              i === step ? 'bg-indigo-600 text-white' : i < step ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-400'
            }`}
          >
            {i + 1}. {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 min-h-[400px]">
        {step === 0 && <PersonalInfoStep data={data} update={update} />}
        {step === 1 && <SummaryStep data={data} update={update} />}
        {step === 2 && <ExperienceStep data={data} update={update} />}
        {step === 3 && <ProjectsStep data={data} update={update} />}
        {step === 4 && <EducationStep data={data} update={update} />}
        {step === 5 && <SkillsStep data={data} update={update} />}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setStep(s => Math.max(0, s - 1))}
          disabled={step === 0}
          className="flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 transition"
        >
          <ChevronLeft size={16} /> Back
        </button>

        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(s => Math.min(STEPS.length - 1, s + 1))}
            className="flex items-center gap-1 text-sm font-medium px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition"
          >
            Next <ChevronRight size={16} />
          </button>
        ) : (
          <button
            onClick={handleGenerate}
            disabled={generating}
            className="flex items-center gap-2 text-sm font-medium px-5 py-2 rounded-lg bg-violet-600 text-white hover:bg-violet-700 transition disabled:opacity-50"
          >
            {generating ? <><Loader2 size={16} className="animate-spin" /> Generating...</> : <><Download size={16} /> Generate Resume (.docx)</>}
          </button>
        )}
      </div>
    </div>
  )
}

// ============ STEP COMPONENTS ============

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div>
      <label className="text-sm font-medium mb-1 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />
    </div>
  )
}

function PersonalInfoStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg mb-2">Personal Information</h2>
      <Field label="Full Name *" value={data.full_name} onChange={v => update('full_name', v)} placeholder="John Doe" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Email" value={data.email} onChange={v => update('email', v)} placeholder="john@example.com" />
        <Field label="Phone" value={data.phone} onChange={v => update('phone', v)} placeholder="+91 9876543210" />
      </div>
      <Field label="Location" value={data.location} onChange={v => update('location', v)} placeholder="Bengaluru, India" />
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Field label="LinkedIn" value={data.linkedin} onChange={v => update('linkedin', v)} placeholder="linkedin.com/in/johndoe" />
        <Field label="GitHub" value={data.github} onChange={v => update('github', v)} placeholder="github.com/johndoe" />
        <Field label="Portfolio" value={data.portfolio} onChange={v => update('portfolio', v)} placeholder="johndoe.dev" />
      </div>
    </div>
  )
}

function SummaryStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  return (
    <div className="space-y-4">
      <h2 className="font-semibold text-lg mb-2">Professional Summary</h2>
      <p className="text-sm text-slate-500">2-3 sentences highlighting your experience, skills, and career focus.</p>
      <textarea
        value={data.summary}
        onChange={(e) => update('summary', e.target.value)}
        rows={6}
        placeholder="Software Engineer with 1.5+ years of experience building GenAI and ML systems..."
        className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
      />
    </div>
  )
}

function ExperienceStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  const addExp = () => update('experience', [...data.experience, { title: '', company: '', location: '', start: '', end: '', bullets: [''] }])
  const removeExp = (i: number) => update('experience', data.experience.filter((_, idx) => idx !== i))
  const updateExp = (i: number, field: keyof ExperienceItem, value: any) => {
    const next = [...data.experience]
    next[i] = { ...next[i], [field]: value }
    update('experience', next)
  }
  const addBullet = (i: number) => updateExp(i, 'bullets', [...data.experience[i].bullets, ''])
  const updateBullet = (i: number, bi: number, value: string) => {
    const bullets = [...data.experience[i].bullets]
    bullets[bi] = value
    updateExp(i, 'bullets', bullets)
  }
  const removeBullet = (i: number, bi: number) => updateExp(i, 'bullets', data.experience[i].bullets.filter((_, idx) => idx !== bi))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Work Experience</h2>
        <button onClick={addExp} className="flex items-center gap-1 text-sm text-indigo-600 font-medium hover:underline">
          <Plus size={16} /> Add Experience
        </button>
      </div>

      {data.experience.length === 0 && <p className="text-sm text-slate-400">No experience added yet. Click "Add Experience" to start.</p>}

      {data.experience.map((exp, i) => (
        <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3 relative">
          <button onClick={() => removeExp(i)} className="absolute top-3 right-3 text-red-400 hover:text-red-600">
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Job Title" value={exp.title} onChange={v => updateExp(i, 'title', v)} placeholder="Software Engineer" />
            <Field label="Company" value={exp.company} onChange={v => updateExp(i, 'company', v)} placeholder="TCS" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Location" value={exp.location} onChange={v => updateExp(i, 'location', v)} placeholder="Gorakhpur, India" />
            <Field label="Start Date" value={exp.start} onChange={v => updateExp(i, 'start', v)} placeholder="Jan 2024" />
            <Field label="End Date" value={exp.end} onChange={v => updateExp(i, 'end', v)} placeholder="Present" />
          </div>
          <div>
            <label className="text-sm font-medium mb-1 block">Bullet Points (achievements)</label>
            {exp.bullets.map((b, bi) => (
              <div key={bi} className="flex gap-2 mb-2">
                <input
                  value={b}
                  onChange={(e) => updateBullet(i, bi, e.target.value)}
                  placeholder="Built a RAG pipeline reducing query latency by 40%"
                  className="flex-1 border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button onClick={() => removeBullet(i, bi)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
              </div>
            ))}
            <button onClick={() => addBullet(i)} className="text-xs text-indigo-600 font-medium hover:underline">+ Add bullet</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProjectsStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  const addProj = () => update('projects', [...data.projects, { name: '', description: '', bullets: [''], link: '' }])
  const removeProj = (i: number) => update('projects', data.projects.filter((_, idx) => idx !== i))
  const updateProj = (i: number, field: keyof ProjectItem, value: any) => {
    const next = [...data.projects]
    next[i] = { ...next[i], [field]: value }
    update('projects', next)
  }
  const addBullet = (i: number) => updateProj(i, 'bullets', [...data.projects[i].bullets, ''])
  const updateBullet = (i: number, bi: number, value: string) => {
    const bullets = [...data.projects[i].bullets]
    bullets[bi] = value
    updateProj(i, 'bullets', bullets)
  }
  const removeBullet = (i: number, bi: number) => updateProj(i, 'bullets', data.projects[i].bullets.filter((_, idx) => idx !== bi))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Projects</h2>
        <button onClick={addProj} className="flex items-center gap-1 text-sm text-indigo-600 font-medium hover:underline">
          <Plus size={16} /> Add Project
        </button>
      </div>

      {data.projects.length === 0 && <p className="text-sm text-slate-400">No projects added yet.</p>}

      {data.projects.map((proj, i) => (
        <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3 relative">
          <button onClick={() => removeProj(i)} className="absolute top-3 right-3 text-red-400 hover:text-red-600">
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Project Name" value={proj.name} onChange={v => updateProj(i, 'name', v)} placeholder="ResearchAI" />
            <Field label="Link (optional)" value={proj.link} onChange={v => updateProj(i, 'link', v)} placeholder="github.com/user/repo" />
          </div>
          <Field label="One-line Description" value={proj.description} onChange={v => updateProj(i, 'description', v)} placeholder="Multi-agent research platform built with LangGraph" />
          <div>
            <label className="text-sm font-medium mb-1 block">Bullet Points</label>
            {proj.bullets.map((b, bi) => (
              <div key={bi} className="flex gap-2 mb-2">
                <input
                  value={b}
                  onChange={(e) => updateBullet(i, bi, e.target.value)}
                  placeholder="Implemented dynamic LLM-driven filter generation"
                  className="flex-1 border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
                />
                <button onClick={() => removeBullet(i, bi)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
              </div>
            ))}
            <button onClick={() => addBullet(i)} className="text-xs text-indigo-600 font-medium hover:underline">+ Add bullet</button>
          </div>
        </div>
      ))}
    </div>
  )
}

function EducationStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  const addEdu = () => update('education', [...data.education, { degree: '', school: '', location: '', start: '', end: '', details: '' }])
  const removeEdu = (i: number) => update('education', data.education.filter((_, idx) => idx !== i))
  const updateEdu = (i: number, field: keyof EducationItem, value: string) => {
    const next = [...data.education]
    next[i] = { ...next[i], [field]: value }
    update('education', next)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-lg">Education</h2>
        <button onClick={addEdu} className="flex items-center gap-1 text-sm text-indigo-600 font-medium hover:underline">
          <Plus size={16} /> Add Education
        </button>
      </div>

      {data.education.length === 0 && <p className="text-sm text-slate-400">No education added yet.</p>}

      {data.education.map((edu, i) => (
        <div key={i} className="border border-slate-200 rounded-lg p-4 space-y-3 relative">
          <button onClick={() => removeEdu(i)} className="absolute top-3 right-3 text-red-400 hover:text-red-600">
            <Trash2 size={16} />
          </button>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label="Degree" value={edu.degree} onChange={v => updateEdu(i, 'degree', v)} placeholder="B.Tech in Computer Science" />
            <Field label="School" value={edu.school} onChange={v => updateEdu(i, 'school', v)} placeholder="VIT Bhopal" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Field label="Location" value={edu.location} onChange={v => updateEdu(i, 'location', v)} placeholder="Bhopal, India" />
            <Field label="Start Date" value={edu.start} onChange={v => updateEdu(i, 'start', v)} placeholder="2019" />
            <Field label="End Date" value={edu.end} onChange={v => updateEdu(i, 'end', v)} placeholder="2023" />
          </div>
          <Field label="Details (optional)" value={edu.details} onChange={v => updateEdu(i, 'details', v)} placeholder="CGPA: 8.5/10" />
        </div>
      ))}
    </div>
  )
}

function SkillsStep({ data, update }: { data: ResumeData; update: <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => void }) {
  const categories = Object.keys(data.skills)

  const addCategory = () => {
    const name = prompt('Category name (e.g. Languages, Frameworks, Tools)')
    if (name && !data.skills[name]) {
      update('skills', { ...data.skills, [name]: [] })
    }
  }
  const removeCategory = (cat: string) => {
    const next = { ...data.skills }
    delete next[cat]
    update('skills', next)
  }
  const updateCategorySkills = (cat: string, value: string) => {
    update('skills', { ...data.skills, [cat]: value.split(',').map(s => s.trim()).filter(Boolean) })
  }

  const addCert = () => update('certifications', [...data.certifications, ''])
  const updateCert = (i: number, value: string) => {
    const next = [...data.certifications]
    next[i] = value
    update('certifications', next)
  }
  const removeCert = (i: number) => update('certifications', data.certifications.filter((_, idx) => idx !== i))

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg">Skills</h2>
          <button onClick={addCategory} className="flex items-center gap-1 text-sm text-indigo-600 font-medium hover:underline">
            <Plus size={16} /> Add Category
          </button>
        </div>
        <p className="text-xs text-slate-400 mb-3">Recommended: 4-5 categories (e.g. Languages, Frameworks, Cloud/DevOps, Databases, Tools)</p>

        {categories.length === 0 && <p className="text-sm text-slate-400">No skill categories yet.</p>}

        {categories.map(cat => (
          <div key={cat} className="mb-3">
            <div className="flex items-center justify-between mb-1">
              <label className="text-sm font-medium">{cat}</label>
              <button onClick={() => removeCategory(cat)} className="text-red-400 hover:text-red-600"><Trash2 size={14} /></button>
            </div>
            <input
              defaultValue={data.skills[cat].join(', ')}
              onBlur={(e) => updateCategorySkills(cat, e.target.value)}
              placeholder="Python, JavaScript, SQL"
              className="w-full border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
          </div>
        ))}
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-lg">Certifications</h2>
          <button onClick={addCert} className="flex items-center gap-1 text-sm text-indigo-600 font-medium hover:underline">
            <Plus size={16} /> Add Certification
          </button>
        </div>
        {data.certifications.map((cert, i) => (
          <div key={i} className="flex gap-2 mb-2">
            <input
              value={cert}
              onChange={(e) => updateCert(i, e.target.value)}
              placeholder="AWS Certified Solutions Architect"
              className="flex-1 border border-slate-200 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-200"
            />
            <button onClick={() => removeCert(i)} className="text-red-400 hover:text-red-600"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  )
}
