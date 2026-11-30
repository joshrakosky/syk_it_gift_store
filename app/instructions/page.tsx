'use client'

import { useRouter } from 'next/navigation'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { BUDGET } from '@/lib/budget'
import { formatPrice } from '@/lib/products'
import { useRequireEmail } from '@/lib/use-require-email'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

export default function InstructionsPage() {
  const router = useRouter()
  const { email, project, ready } = useRequireEmail()

  if (!ready || !email || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  return (
    <div
      className="relative flex min-h-screen items-center justify-center px-3 py-14 sm:px-4 sm:py-10"
      style={{ backgroundColor: BG }}
    >
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 w-full max-w-2xl rounded-lg bg-white p-5 shadow-lg sm:p-8 md:p-10">
        <h1 className="font-display mb-4 text-2xl font-bold text-gray-900">Before you shop</h1>
        <p className="mb-6 text-gray-700">
          Welcome to the Stryker IT gift store. Please read these notes, then choose products within your budget.
        </p>

        <ul className="mb-8 list-disc space-y-3 pl-5 text-gray-700">
          <li>
            You are ordering for <strong>{project}</strong>.
          </li>
          <li>
            Your product budget is <strong>{formatPrice(BUDGET)}</strong>. You can select multiple items as long as the
            cart total stays at or under that amount.
          </li>
          <li>Shipping and any customs duty/VAT are handled separately — they are not deducted from your budget.</li>
          <li>
            One order per email and project. After you submit, you cannot place another order for the same project.
          </li>
          <li>
            Enter your full legal name (Latin characters) and a complete delivery address. Use the correct postal /
            PIN / ZIP format for your country. Business addresses need a VAT or EORI number.
          </li>
          <li>
            Tell us whether the address is home or business. For a business address, include a VAT or EORI number when
            you have one — that helps carriers clear the shipment.
          </li>
          <li>Carriers need both a phone number and email in case customs has a question.</li>
        </ul>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => router.push('/')}
            className="rounded-md border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={() => router.push('/products')}
            className="rounded-md px-4 py-3 font-medium text-gray-900 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-[#ffb81c] focus:ring-offset-2 sm:px-8"
            style={{ backgroundColor: ACCENT }}
          >
            Continue to gifts
          </button>
        </div>
      </div>
    </div>
  )
}
