'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  getAllowlistEntries,
  isAllowlistedEmail,
  type SwagProject,
} from '@/lib/allowlist'
import { getUserEmail, getUserProject, setUserProject } from '@/lib/session'

/** Redirect to login unless a valid allowlisted email is in sessionStorage. */
export function useRequireEmail() {
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [project, setProject] = useState<SwagProject | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const storedEmail = getUserEmail()
    if (!storedEmail || !isAllowlistedEmail(storedEmail)) {
      router.replace('/')
      return
    }

    // Project is backend/invoicing only — never shown in the UI.
    // Keep a silent session value for shipping country prefill.
    let storedProject = getUserProject()
    if (!storedProject) {
      const first = getAllowlistEntries(storedEmail)[0]?.project
      if (first) {
        setUserProject(first)
        storedProject = first
      }
    }

    setEmail(storedEmail)
    setProject(storedProject)
    setReady(true)
  }, [router])

  return { email, project, ready }
}
