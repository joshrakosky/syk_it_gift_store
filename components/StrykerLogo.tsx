'use client'

import { useState } from 'react'

interface StrykerLogoProps {
  className?: string
}

/** Brand mark for the gift store landing / headers. Falls back to text if art is missing. */
export default function StrykerLogo({ className = '' }: StrykerLogoProps) {
  const [imageError, setImageError] = useState(false)

  if (imageError) {
    return (
      <h1 className={`text-3xl font-bold text-gray-900 ${className}`}>
        Stryker
      </h1>
    )
  }

  return (
    <img
      src="/images/stryker-logo.png"
      alt="Stryker"
      className={`max-h-12 max-w-full object-contain ${className}`}
      onError={() => setImageError(true)}
    />
  )
}
