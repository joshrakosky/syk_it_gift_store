'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  getAllowlistEntries,
  isAllowlistedEmail,
  isValidProjectForEmail,
  type SwagProject,
} from '@/lib/allowlist'
import { getUserEmail, getUserProject } from '@/lib/session'

/** Redirect to login unless a valid allowlisted email + project are in sessionStorage. */
export function useRequireEmail() {
  const router = useRouter()
  const [email, setEmail] = useState<string | null>(null)
  const [project, setProject] = useState<SwagProject | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const storedEmail = getUserEmail()
    const storedProject = getUserProject()
    if (!storedEmail || !isAllowlistedEmail(storedEmail)) {
      router.replace('/')
      return
    }
    // Dual-project invitees must have chosen Flex vs Tenders at login.
    if (!storedProject || !isValidProjectForEmail(storedEmail, storedProject)) {
      router.replace('/')
      return
    }
    // Defensive: email must still resolve to at least one allowlist row.
    if (getAllowlistEntries(storedEmail).length === 0) {
      router.replace('/')
      return
    }
    setEmail(storedEmail)
    setProject(storedProject)
    setReady(true)
  }, [router])

  return { email, project, ready }
}
