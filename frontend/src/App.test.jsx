import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from './App'

const MOCK_SERVICES = [
  {
    id: 'obc_certificate',
    service_id: 'obc_certificate',
    name: 'OBC Caste Certificate',
    hindi_name: 'OBC जाति प्रमाण पत्र',
    description: 'OBC certificate general guidance.',
    hindi_description: 'OBC जाति प्रमाण पत्र की सामान्य जानकारी।',
    category: 'Caste Certificates',
    official_portal: 'https://mpedistrict.gov.in/',
    verification_status: 'Needs verification',
    last_verified_at: '2026-12-28',
  },
  {
    id: 'sc_st_certificate',
    service_id: 'sc_st_certificate',
    name: 'SC/ST Caste Certificate',
    hindi_name: 'SC/ST जाति प्रमाण पत्र',
    description: 'SC/ST certificate general guidance.',
    hindi_description: 'SC/ST जाति प्रमाण पत्र की सामान्य जानकारी।',
    category: 'Caste Certificates',
    official_portal: 'https://mpedistrict.gov.in/',
    verification_status: 'Needs verification',
    last_verified_at: '2026-12-28',
  },
  {
    id: 'income_certificate',
    service_id: 'income_certificate',
    name: 'Income Certificate',
    hindi_name: 'आय प्रमाण पत्र',
    description: 'Income certificate general guidance.',
    hindi_description: 'आय प्रमाण पत्र की सामान्य जानकारी।',
    category: 'Certificates',
    official_portal: 'https://mpedistrict.gov.in/',
    verification_status: 'Needs verification',
    last_verified_at: '2026-12-28',
  },
  {
    id: 'domicile_certificate',
    service_id: 'domicile_certificate',
    name: 'Domicile Certificate',
    hindi_name: 'निवास प्रमाण पत्र',
    description: 'Domicile certificate general guidance.',
    hindi_description: 'निवास प्रमाण पत्र की सामान्य जानकारी।',
    category: 'Certificates',
    official_portal: 'https://mpedistrict.gov.in/',
    verification_status: 'Needs verification',
    last_verified_at: '2026-12-28',
  },
]

const MOCK_GUIDANCE = Object.fromEntries(
  MOCK_SERVICES.map((svc) => [
    svc.id,
    {
      service_id: svc.id,
      service_name: svc.name,
      hindi_name: svc.hindi_name,
      language: 'en',
      purpose: `${svc.name} purpose text.`,
      eligibility: `${svc.name} eligibility text.`,
      required_documents: `${svc.name} documents text.`,
      application_process: `${svc.name} process text.`,
      fees_and_timeline: 'Fees must be verified on official portal.',
      next_step: `${svc.name} next step.`,
      official_portal: 'https://mpedistrict.gov.in/',
      source_url: 'https://mpedistrict.gov.in/',
      last_verified_at: '2026-12-28',
      verification_status: 'Needs verification',
      information_status: 'General guidance only.',
    },
  ])
)

const MOCK_CHECKLISTS = {
  obc_certificate: [
    {
      id: 'obc_form',
      title: 'OBC form format check',
      description: 'Confirm OBC form on official portal.',
      category: 'Application',
      requirement_type: 'preliminary_guidance',
      is_mandatory: false,
    },
    {
      id: 'obc_layer',
      title: 'OBC layer rule check',
      description: 'Confirm non-creamy layer rules.',
      category: 'Verification',
      requirement_type: 'preliminary_guidance',
      is_mandatory: false,
    },
  ],
  domicile_certificate: [
    {
      id: 'domicile_res',
      title: 'Domicile residency check',
      description: 'Confirm residency rules on portal.',
      category: 'Verification',
      requirement_type: 'preliminary_guidance',
      is_mandatory: false,
    },
  ],
}

function mockFetch(url, options) {
  const urlString = String(url)
  if (urlString.endsWith('/services')) {
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({ total_services: MOCK_SERVICES.length, services: MOCK_SERVICES }),
    })
  }
  if (urlString.includes('/guidance')) {
    const id = urlString.match(/\/services\/([^/]+)\/guidance/)?.[1]
    const payload = MOCK_GUIDANCE[id]
    if (!payload) return Promise.resolve({ ok: false, status: 404 })
    return Promise.resolve({ ok: true, json: () => Promise.resolve(payload) })
  }
  if (urlString.includes('/checklist')) {
    const id = urlString.match(/\/services\/([^/]+)\/checklist/)?.[1]
    const lang = urlString.match(/language=(en|hi)/)?.[1] || 'en'
    const items = MOCK_CHECKLISTS[id]
    if (!items) return Promise.resolve({ ok: false, status: 404 })
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          service_id: id,
          service_name: MOCK_GUIDANCE[id].service_name,
          hindi_name: MOCK_GUIDANCE[id].hindi_name,
          language: lang,
          checklist_version: '1',
          verification_status: 'Needs verification',
          is_preliminary: true,
          notice:
            lang === 'hi'
              ? 'यह केवल प्रारंभिक तैयारी सूची है।'
              : 'Preliminary preparation checklist only.',
          official_portal: 'https://mpedistrict.gov.in/',
          source_url: 'https://mpedistrict.gov.in/',
          last_verified_at: '2026-12-28',
          total_items: items.length,
          items,
        }),
    })
  }
  if (urlString.includes('/schemes')) {
    const lang = urlString.match(/language=(en|hi)/)?.[1] || 'en'
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          status: 'needs_verified_data',
          purpose_filter: 'education',
          language: lang,
          notice:
            lang === 'hi'
              ? 'सत्यापित सरकारी योजना अभिलेख अभी लोड नहीं किए गए हैं।'
              : 'Verified government scheme records have not been loaded yet.',
          official_portal: 'https://mpedistrict.gov.in/',
          total_schemes: 0,
          schemes: [],
        }),
    })
  }
  if (urlString.endsWith('/recommend-service') && options?.method === 'POST') {
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          answer: 'Income Certificate may be relevant to your request.',
          recommended_service: 'Income Certificate',
          service_id: 'income_certificate',
          official_portal: 'https://mpedistrict.gov.in/',
          language: 'en',
          intent: 'service_info',
          response_mode: 'rule_based_fallback',
        }),
    })
  }
  if (urlString.includes('/chat/session/') && options?.method === 'DELETE') {
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve({ session_id: 'cleared', cleared: true }),
    })
  }
  if (urlString.endsWith('/chat') && options?.method === 'POST') {
    const body = JSON.parse(options.body)
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          answer: `Mocked reply for: ${body.message}`,
          recommended_service: 'Domicile Certificate',
          service_id: 'domicile_certificate',
          language: body.language || 'en',
          response_mode: 'rule_based_fallback',
          intent: 'document_requirements',
          used_context: true,
          session_id: body.session_id || 'sess-1',
          ai_status: 'not_configured',
          ai_notice: 'Running in rule-based fallback mode.',
          sources: [
            {
              id: 'service_domicile_guidance',
              title: 'Domicile Certificate — Preliminary Guidance',
              url: 'https://mpedistrict.gov.in/',
              retrieved_at: '2026-12-28',
              verification_status: 'Needs verification',
              score: 0.5,
            },
          ],
          suggested_follow_ups: ['How do I apply?'],
        }),
    })
  }
  return Promise.reject(new Error(`Unexpected URL: ${urlString}`))
}

function renderAt(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AppRoutes />
    </MemoryRouter>
  )
}

describe('JanSahayak AI Multi-Page App', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('renders Home page hero CTAs, WebGL fallback orb, and loads services from backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/')
    expect(
      screen.getByRole('heading', { name: /Your Gateway to Smarter Government Services\./i })
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explore Services' })).toHaveAttribute(
      'href',
      '/services'
    )
    expect(screen.getByRole('link', { name: 'Talk to AI Assistant' })).toHaveAttribute(
      'href',
      '/chat'
    )
    expect(screen.getByTestId('orb-fallback')).toBeInTheDocument()
    expect(await screen.findByText('OBC Caste Certificate')).toBeInTheDocument()
    expect(screen.getByText('SC/ST Caste Certificate')).toBeInTheDocument()
    expect(screen.getByText('Income Certificate')).toBeInTheDocument()
    expect(screen.getByText('Domicile Certificate')).toBeInTheDocument()
  })

  it('respects prefers-reduced-motion on the AI orb fallback', async () => {
    const originalMatchMedia = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }))
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)

    renderAt('/')
    expect(screen.getByTestId('orb-fallback')).toHaveClass('reduced-motion')
    expect(await screen.findByText('OBC Caste Certificate')).toBeInTheDocument()
    window.matchMedia = originalMatchMedia
  })

  it('toggles responsive mobile menu button accessibility state', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/')

    const toggle = screen.getByRole('button', { name: /Toggle navigation menu/i })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await screen.findByText('OBC Caste Certificate')
  })

  it('filters services on /services and shows empty state when no match', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/services')
    expect(await screen.findByText('Domicile Certificate')).toBeInTheDocument()

    await user.type(screen.getByRole('searchbox'), 'domicile')
    expect(screen.getByText('Domicile Certificate')).toBeInTheDocument()
    expect(screen.queryByText('Income Certificate')).not.toBeInTheDocument()

    await user.clear(screen.getByRole('searchbox'))
    await user.type(screen.getByRole('searchbox'), 'xyznonexistent')
    expect(screen.getByText(/No matching services found/i)).toBeInTheDocument()
  })

  it('renders Service Details page and handles invalid service ID (404)', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    const { unmount } = renderAt('/services/income_certificate')
    expect(await screen.findByText('Income Certificate purpose text.')).toBeInTheDocument()
    expect(screen.getByText('Fees must be verified on official portal.')).toBeInTheDocument()
    unmount()

    renderAt('/services/invalid_service')
    expect(await screen.findByRole('alert')).toHaveTextContent(/service ID was not found/i)
  })

  it('tracks Document Checklist progress, resets, and switches services', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/checklist/obc_certificate')

    expect(await screen.findByText('OBC form format check')).toBeInTheDocument()
    const first = screen.getByRole('checkbox', { name: /OBC form format check/i })
    await user.click(first)
    expect(screen.getByText('1 of 2 completed (50%)')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')

    await user.click(screen.getByRole('button', { name: /Reset Checklist/i }))
    expect(screen.getByText('0 of 2 completed (0%)')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Domicile Certificate/i }))
    expect(await screen.findByText('Domicile residency check')).toBeInTheDocument()
  })

  it('renders AI Chat page with separate recommendation buttons, sources, copy, and New Chat', async () => {
    const user = userEvent.setup()
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    })
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/chat')

    await user.type(screen.getByLabelText(/Type your question/i), 'domicile documents')
    await user.click(screen.getByRole('button', { name: /Send/i }))

    expect(await screen.findByText(/Mocked reply for: domicile documents/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /View Details for Domicile Certificate/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Checklist for Domicile Certificate/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Domicile Certificate — Preliminary Guidance/i })).toHaveAttribute(
      'href',
      'https://mpedistrict.gov.in/'
    )

    const copyBtns = screen.getAllByRole('button', { name: 'Copy' })
    await user.click(copyBtns[copyBtns.length - 1])
    expect(writeText).toHaveBeenCalledWith('Mocked reply for: domicile documents')

    await user.click(screen.getByRole('button', { name: 'New Chat' }))
    expect(fetchSpy).toHaveBeenCalledWith(
      expect.stringContaining('/chat/session/'),
      expect.objectContaining({ method: 'DELETE' })
    )
  })

  it('renders Schemes page honest limited-data state', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/schemes')
    expect(
      await screen.findByText(/Verified government scheme records have not been loaded yet/i)
    ).toBeInTheDocument()
  })

  it('submits requirement on Recommend page and displays links', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/recommend')

    await user.type(
      screen.getByLabelText(/What service or certificate do you need/i),
      'income certificate'
    )
    await user.click(screen.getByRole('button', { name: /Get Recommendation/i }))
    expect(await screen.findByText('Income Certificate')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /View Service Details/i })).toHaveAttribute(
      'href',
      '/services/income_certificate'
    )
  })

  it('renders Help, About, and 404 NotFound pages and supports language toggle', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)

    const { unmount } = renderAt('/help')
    expect(screen.getByRole('heading', { name: /How to Use JanSahayak AI/i })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Switch language to Hindi/i }))
    expect(screen.getByRole('heading', { name: /प्लेटफ़ॉर्म उपयोग मार्गदर्शन/i })).toBeInTheDocument()
    unmount()

    const { unmount: unmountAbout } = renderAt('/about')
    expect(screen.getByRole('heading', { name: /Problem Statement/i })).toBeInTheDocument()
    unmountAbout()

    renderAt('/some-unknown-route')
    expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument()
  })

  it('navigates between pages via navbar links', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetch)
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: /Primary navigation/i })
    await user.click(within(nav).getByRole('link', { name: 'Services' }))
    expect(await screen.findByRole('heading', { name: /Explore Madhya Pradesh Citizen Services/i })).toBeInTheDocument()

    await user.click(within(nav).getByRole('link', { name: 'About' }))
    expect(screen.getByRole('heading', { name: /Making Citizen Service Guidance/i })).toBeInTheDocument()
  })
})
