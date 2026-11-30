'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import StrykerLogo from '@/components/StrykerLogo'
import {
  getAllowlistEntries,
  isAllowlistedEmail,
  normalizeEmail,
  type SwagProject,
} from '@/lib/allowlist'
import { setUserEmail, setUserProject } from '@/lib/session'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [pendingProjects, setPendingProjects] = useState<SwagProject[] | null>(null)
  const [error, setError] = useState('')

  const finishLogin = (normalized: string, project: SwagProject) => {
    setUserEmail(normalized)
    setUserProject(project)
    router.push('/instructions')
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    setError('')

    const normalized = normalizeEmail(email)
    if (!normalized || !normalized.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (!isAllowlistedEmail(normalized)) {
      setError('This email is not on the invite list for this store.')
      return
    }

    const entries = getAllowlistEntries(normalized)
    const projects = Array.from(new Set(entries.map((e) => e.project)))
    // Most invitees have one project; dual-listed shoppers pick Flex vs Tenders.
    if (projects.length === 1) {
      finishLogin(normalized, projects[0])
      return
    }
    setPendingProjects(projects)
  }

  const handleProjectPick = (project: SwagProject) => {
    const normalized = normalizeEmail(email)
    finishLogin(normalized, project)
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-3 py-14 sm:px-4 sm:py-8"
      style={{ backgroundColor: BG }}
    >
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 w-full max-w-md rounded-lg bg-white p-6 shadow-lg sm:p-8">
        <div className="mb-8 text-center">
          <div className="mb-4 flex justify-center">
            <StrykerLogo className="max-w-[160px]" />
          </div>
          <h2 className="font-display mb-2 text-2xl font-semibold text-gray-800">IT Gift Store</h2>
          <p className="text-gray-600">Enter your work email to continue</p>
        </div>

        {!pendingProjects ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setError('')
                }}
                className="w-full rounded-md border border-gray-300 px-4 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#ffb81c]"
                placeholder="you@stryker.com"
              />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <button
              type="submit"
              className="w-full rounded-md py-3 px-4 font-medium text-gray-900 transition-colors hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#ffb81c] focus:ring-offset-2"
              style={{ backgroundColor: ACCENT }}
            >
              Continue →
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600">
              This email is on more than one project. Choose which project you are ordering for
              (each gets its own $200 budget).
            </p>
            {pendingProjects.map((project) => (
              <button
                key={project}
                type="button"
                onClick={() => handleProjectPick(project)}
                className="w-full rounded-md py-3 px-4 font-medium text-gray-900 transition-colors hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#ffb81c] focus:ring-offset-2"
                style={{ backgroundColor: ACCENT }}
              >
                {project}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setPendingProjects(null)}
              className="w-full text-sm text-gray-500 underline"
            >
              Use a different email
            </button>
          </div>
        )}

        {email && isAllowlistedEmail(email) && !pendingProjects && (
          <p className="mt-4 text-center text-xs text-gray-500">
            Welcome, {getAllowlistEntries(email)[0]?.name}
          </p>
        )}
      </div>
    </div>
  )
}
