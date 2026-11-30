'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ExportOrdersButton from '@/components/ExportOrdersButton'
import HelpIcon from '@/components/HelpIcon'
import { getAllowlistEntry } from '@/lib/allowlist'
import {
  DEFAULT_SHIPPING_COUNTRY,
  SHIPPING_COUNTRIES,
  postalLabelForCountry,
  stateLabelForCountry,
  stateRequiredForCountry,
} from '@/lib/shipping'
import { getCart, getShipping, getUserEmail, getUserProject, setShipping } from '@/lib/session'
import { useRequireEmail } from '@/lib/use-require-email'
import type { AddressType, ShippingInfo } from '@/types'

const ACCENT = '#ffb81c'
const BG = '#0b1220'

const EMPTY_FORM: ShippingInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  address2: '',
  city: '',
  state: '',
  zip: '',
  country: DEFAULT_SHIPPING_COUNTRY,
  addressType: 'home',
  vatEori: '',
}

const inputClass =
  'w-full rounded-md border border-gray-300 bg-white px-4 py-2 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-[#ffb81c]'

export default function ShippingPage() {
  const router = useRouter()
  const { email: sessionEmail, ready: authReady } = useRequireEmail()
  const [formData, setFormData] = useState<ShippingInfo>(EMPTY_FORM)
  const [error, setError] = useState('')
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!authReady) return
    if (getCart().length === 0) {
      router.push('/products')
      return
    }

    const saved = getShipping()
    const loginEmail = getUserEmail() || ''
    const loginProject = getUserProject()
    // Prefill country from the invite sheet when known (blank → shopper picks).
    const allowlistCountry =
      loginEmail && loginProject
        ? getAllowlistEntry(loginEmail, loginProject)?.country || ''
        : ''
    const prefillCountry =
      saved?.country ||
      (allowlistCountry && (SHIPPING_COUNTRIES as readonly string[]).includes(allowlistCountry)
        ? allowlistCountry
        : DEFAULT_SHIPPING_COUNTRY)
    setFormData({
      ...EMPTY_FORM,
      ...(saved || {}),
      email: saved?.email || loginEmail,
      country: prefillCountry,
      addressType: saved?.addressType || 'home',
    })
    setReady(true)
  }, [authReady, router])

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      setError('Please enter your full legal name (first and last).')
      return
    }
    if (!formData.email.includes('@')) {
      setError('Please enter a valid email address.')
      return
    }
    if (!formData.phone.trim()) {
      setError('Please enter a phone number (carriers and customs may need it).')
      return
    }
    if (!formData.address.trim()) {
      setError('Please enter a street address.')
      return
    }
    if (!formData.city.trim()) {
      setError('Please enter a city.')
      return
    }
    if (stateRequiredForCountry(formData.country) && !formData.state.trim()) {
      setError('Please enter a state.')
      return
    }
    if (!formData.zip.trim()) {
      setError(`Please enter your ${postalLabelForCountry(formData.country).toLowerCase()}.`)
      return
    }
    if (!formData.country.trim()) {
      setError('Please select a country.')
      return
    }
    if (formData.addressType === 'business' && !formData.vatEori.trim()) {
      setError('Please enter a VAT or EORI number for business addresses.')
      return
    }

    setShipping({
      ...formData,
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      address: formData.address.trim(),
      address2: formData.address2.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      zip: formData.zip.trim(),
      country: formData.country.trim(),
      vatEori: formData.vatEori.trim(),
    })
    router.push('/review')
  }

  if (!authReady || !sessionEmail || !ready) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ backgroundColor: BG }}>
        <p className="text-xl text-white">Loading...</p>
      </div>
    )
  }

  const postalLabel = postalLabelForCountry(formData.country)
  const stateLabel = stateLabelForCountry(formData.country)

  return (
    <div className="relative min-h-screen px-3 pb-10 pt-14 sm:px-4 sm:pt-10" style={{ backgroundColor: BG }}>
      <ExportOrdersButton />
      <HelpIcon />

      <div className="relative z-10 mx-auto max-w-2xl rounded-lg bg-white p-5 shadow-lg sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="font-display mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">Shipping Details</h1>
          <p className="text-gray-600">
            Use your full legal name in Latin characters, matching the delivery address.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-gray-700">
                Legal first name *
              </label>
              <input
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-gray-700">
                Legal last name *
              </label>
              <input
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium text-gray-700">
                Email *
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className={inputClass}
                required
              />
            </div>
            <div>
              <label htmlFor="phone" className="mb-1 block text-sm font-medium text-gray-700">
                Phone *
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className={inputClass}
                placeholder="+1 ..."
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="address" className="mb-1 block text-sm font-medium text-gray-700">
              Street address *
            </label>
            <input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="address2" className="mb-1 block text-sm font-medium text-gray-700">
              Address line 2
            </label>
            <input
              id="address2"
              name="address2"
              value={formData.address2}
              onChange={handleChange}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="city" className="mb-1 block text-sm font-medium text-gray-700">
                City *
              </label>
              <input id="city" name="city" value={formData.city} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="state" className="mb-1 block text-sm font-medium text-gray-700">
                {stateLabel}
                {stateRequiredForCountry(formData.country) ? ' *' : ''}
              </label>
              <input id="state" name="state" value={formData.state} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="zip" className="mb-1 block text-sm font-medium text-gray-700">
                {postalLabel} *
              </label>
              <input id="zip" name="zip" value={formData.zip} onChange={handleChange} className={inputClass} required />
            </div>
            <div>
              <label htmlFor="country" className="mb-1 block text-sm font-medium text-gray-700">
                Country *
              </label>
              <select
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className={inputClass}
              >
                {SHIPPING_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset className="rounded-md border border-gray-200 p-4">
            <legend className="px-1 text-sm font-medium text-gray-700">Address type *</legend>
            <div className="mt-2 flex flex-wrap gap-4">
              {(['home', 'business'] as AddressType[]).map((type) => (
                <label key={type} className="flex items-center gap-2 text-sm text-gray-800">
                  <input
                    type="radio"
                    name="addressType"
                    value={type}
                    checked={formData.addressType === type}
                    onChange={handleChange}
                  />
                  {type === 'home' ? 'Home' : 'Business'}
                </label>
              ))}
            </div>
          </fieldset>

          {formData.addressType === 'business' && (
            <div>
              <label htmlFor="vatEori" className="mb-1 block text-sm font-medium text-gray-700">
                VAT / EORI number *
              </label>
              <input
                id="vatEori"
                name="vatEori"
                value={formData.vatEori}
                onChange={handleChange}
                className={inputClass}
                placeholder="Required for business addresses"
              />
            </div>
          )}

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push('/products')}
              className="rounded-md border border-gray-300 px-4 py-3 font-medium text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
            <button
              type="submit"
              className="rounded-md px-6 py-3 font-medium text-gray-900 hover:opacity-90 sm:flex-1"
              style={{ backgroundColor: ACCENT }}
            >
              Review order →
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
