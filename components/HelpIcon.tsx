'use client'

import { useState } from 'react'

const ACCENT = '#ffb81c'

export default function HelpIcon() {
  const [showHelp, setShowHelp] = useState(false)

  return (
    <>
      <button
        onClick={() => setShowHelp(true)}
        className="fixed top-4 left-4 z-40 flex h-10 w-10 items-center justify-center rounded-full text-lg font-bold text-gray-900 shadow-md transition-opacity hover:opacity-90"
        style={{ backgroundColor: ACCENT }}
        aria-label="Help"
      >
        ?
      </button>

      {showHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={() => setShowHelp(false)}
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
          }}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Help & Contact</h2>
              <button
                onClick={() => setShowHelp(false)}
                className="text-2xl font-bold text-gray-500 hover:text-gray-700"
                aria-label="Close"
              >
                ×
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <p className="mb-2 text-sm text-gray-600">For site questions:</p>
                <a
                  href="mailto:mpp.ecomm@proforma.com"
                  className="font-medium text-gray-900 underline decoration-[#ffb81c] underline-offset-2 hover:opacity-80"
                >
                  mpp.ecomm@proforma.com
                </a>
              </div>
              <div>
                <p className="mb-2 text-sm text-gray-600">For order questions:</p>
                <a
                  href="mailto:metroinfo@proforma.com"
                  className="font-medium text-gray-900 underline decoration-[#ffb81c] underline-offset-2 hover:opacity-80"
                >
                  metroinfo@proforma.com
                </a>
              </div>
              <div>
                <p className="mb-2 text-sm text-gray-600">Phone:</p>
                <a href="tel:3178850077" className="font-medium text-gray-900 hover:opacity-80">
                  317-885-0077
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
