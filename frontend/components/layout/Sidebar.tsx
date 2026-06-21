'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { UserButton } from '@clerk/nextjs'
import { LayoutDashboard, FileSearch, FileText, Briefcase, FileEdit, Users, FolderSearch } from 'lucide-react'
import { clsx } from 'clsx'

const STUDENT_NAV = [
  { label: 'Dashboard',      href: '/student/dashboard',      icon: LayoutDashboard },
  { label: 'ATS Check',      href: '/student/ats-check',      icon: FileSearch      },
  { label: 'Resume Builder', href: '/student/resume-builder', icon: FileText        },
  { label: 'Job Search',     href: '/student/jobs',           icon: Briefcase       },
  { label: 'Cover Letter',   href: '/student/cover-letter',   icon: FileEdit        },
]

const HR_NAV = [
  { label: 'Dashboard',  href: '/hr/dashboard',  icon: LayoutDashboard },
  { label: 'Screening',  href: '/hr/screening',  icon: FolderSearch    },
  { label: 'Candidates', href: '/hr/candidates', icon: Users           },
]

interface Props {
  role: 'student' | 'hr'
  userName: string
}

export default function Sidebar({ role, userName }: Props) {
  const pathname = usePathname()
  const nav = role === 'student' ? STUDENT_NAV : HR_NAV

  return (
    <aside className="w-56 shrink-0 bg-white border-r border-slate-200 flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200">
        <span className="font-bold text-slate-900">Get Hired AI</span>
        <span className={clsx('ml-2 text-xs px-1.5 py-0.5 rounded font-medium',
          role === 'hr' ? 'bg-violet-100 text-violet-700' : 'bg-indigo-100 text-indigo-700'
        )}>
          {role === 'hr' ? 'HR' : 'Student'}
        </span>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-0.5">
        {nav.map(({ label, href, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link key={href} href={href} className={clsx(
              'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              active ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            )}>
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-200 flex items-center gap-2.5">
        <UserButton afterSignOutUrl="/" />
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{userName}</p>
          <p className="text-xs text-slate-400">Free plan</p>
        </div>
      </div>
    </aside>
  )
}