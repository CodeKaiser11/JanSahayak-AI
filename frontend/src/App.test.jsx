import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App'

const MOCK_GUIDANCE = {
  obc_certificate: {
    service_id: 'obc_certificate',
    service_name: 'OBC Caste Certificate',
    hindi_name: 'OBC जाति प्रमाण पत्र',
    language: 'en',
    purpose: 'OBC guidance purpose text.',
    eligibility: 'OBC eligibility text.',
    required_documents: 'OBC documents text.',
    application_process: 'OBC process text.',
    next_step: 'OBC next step.',
    official_portal: 'https://mpedistrict.gov.in/',
    source_url: 'https://mpedistrict.gov.in/',
    last_verified_at: '2026-12-28',
    verification_status: 'Needs verification',
    information_status: 'General guidance only.',
  },
  sc_st_certificate: {
    service_id: 'sc_st_certificate',
    service_name: 'SC/ST Caste Certificate',
    hindi_name: 'SC/ST जाति प्रमाण पत्र',
    language: 'en',
    purpose: 'SC/ST guidance purpose text.',
    eligibility: 'SC/ST eligibility text.',
    required_documents: 'SC/ST documents text.',
    application_process: 'SC/ST process text.',
    next_step: 'SC/ST next step.',
    official_portal: 'https://mpedistrict.gov.in/',
    source_url: 'https://mpedistrict.gov.in/',
    last_verified_at: '2026-12-28',
    verification_status: 'Needs verification',
    information_status: 'General guidance only.',
  },
  income_certificate: {
    service_id: 'income_certificate',
    service_name: 'Income Certificate',
    hindi_name: 'आय प्रमाण पत्र',
    language: 'en',
    purpose: 'Income guidance purpose text.',
    eligibility: 'Income eligibility text.',
    required_documents: 'Income documents text.',
    application_process: 'Income process text.',
    next_step: 'Income next step.',
    official_portal: 'https://mpedistrict.gov.in/',
    source_url: 'https://mpedistrict.gov.in/',
    last_verified_at: '2026-12-28',
    verification_status: 'Needs verification',
    information_status: 'General guidance only.',
  },
  domicile_certificate: {
    service_id: 'domicile_certificate',
    service_name: 'Domicile Certificate',
    hindi_name: 'निवास प्रमाण पत्र',
    language: 'en',
    purpose: 'Domicile guidance purpose text.',
    eligibility: 'Domicile eligibility text.',
    required_documents: 'Domicile documents text.',
    application_process: 'Domicile process text.',
    next_step: 'Domicile next step.',
    official_portal: 'https://mpedistrict.gov.in/',
    source_url: 'https://mpedistrict.gov.in/',
    last_verified_at: '2026-12-28',
    verification_status: 'Needs verification',
    information_status: 'General guidance only.',
  },
}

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
      description: 'Confirm non-creamy layer rules on portal.',
      category: 'Verification',
      requirement_type: 'preliminary_guidance',
      is_mandatory: false,
    },
  ],
  sc_st_certificate: [
    {
      id: 'sc_st_record',
      title: 'SC/ST record check',
      description: 'Confirm supporting records on portal.',
      category: 'Verification',
      requirement_type: 'preliminary_guidance',
      is_mandatory: false,
    },
  ],
  income_certificate: [
    {
      id: 'income_decl',
      title: 'Income declaration check',
      description: 'Confirm income proof rules on portal.',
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

function buildChecklistPayload(id, language = 'en') {
  const items = MOCK_CHECKLISTS[id]
  if (!items) return null
  return {
    service_id: id,
    service_name: MOCK_GUIDANCE[id].service_name,
    hindi_name: MOCK_GUIDANCE[id].hindi_name,
    language,
    checklist_version: '1',
    verification_status: 'Needs verification',
    is_preliminary: true,
    notice:
      language === 'hi'
        ? 'यह केवल प्रारंभिक तैयारी सूची है।'
        : 'Preliminary preparation checklist only — verify on the official portal.',
    official_portal: 'https://mpedistrict.gov.in/',
    source_url: 'https://mpedistrict.gov.in/',
    last_verified_at: '2026-12-28',
    total_items: items.length,
    items,
  }
}

function mockFetchImplementation(url, options) {
  const urlString = String(url)
  if (urlString.includes('/checklist')) {
    const match = urlString.match(/\/services\/([^/]+)\/checklist/)
    const id = match?.[1]
    const langMatch = urlString.match(/language=(en|hi)/)
    const payload = buildChecklistPayload(id, langMatch?.[1] || 'en')
    if (!payload) {
      return Promise.resolve({ ok: false, status: 404 })
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    })
  }
  if (urlString.includes('/guidance')) {
    const match = urlString.match(/\/services\/([^/]+)\/guidance/)
    const id = match?.[1]
    const payload = MOCK_GUIDANCE[id]
    if (!payload) {
      return Promise.resolve({ ok: false, status: 404 })
    }
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    })
  }
  if (urlString.endsWith('/chat') && options?.method === 'POST') {
    const body = JSON.parse(options.body)
    return Promise.resolve({
      ok: true,
      json: () =>
        Promise.resolve({
          answer: `Mocked reply for: ${body.message}`,
          recommended_service: 'Income Certificate',
          service_id: 'income_certificate',
          language: body.language || 'en',
          response_mode: 'rule_based',
        }),
    })
  }
  return Promise.reject(new Error(`Unexpected URL: ${urlString}`))
}

describe('JanSahayak AI App', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    window.localStorage.clear()
  })

  it('renders home page and all four service cards', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)
    expect(screen.getByRole('heading', { name: /Government Services/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /OBC Caste Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /SC\/ST Caste Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Income Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Domicile Certificate.*View Details/i })).toBeInTheDocument()
    expect(await screen.findByText('OBC form format check')).toBeInTheDocument()
  })

  it('opens each service card with matching guidance and closes with Escape', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    const cards = [
      { label: /OBC Caste Certificate.*View Details/i, purpose: 'OBC guidance purpose text.' },
      { label: /SC\/ST Caste Certificate.*View Details/i, purpose: 'SC/ST guidance purpose text.' },
      { label: /Income Certificate.*View Details/i, purpose: 'Income guidance purpose text.' },
      { label: /Domicile Certificate.*View Details/i, purpose: 'Domicile guidance purpose text.' },
    ]

    for (const card of cards) {
      const button = screen.getByRole('button', { name: card.label })
      await user.click(button)
      expect(await screen.findByText(card.purpose)).toBeInTheDocument()
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      await user.keyboard('{Escape}')
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
      expect(button).toHaveFocus()
    }
  })

  it('validates empty chat input without calling the backend', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)
    await screen.findByText('OBC form format check')
    fetchSpy.mockClear()

    await user.click(screen.getByRole('button', { name: /Send/i }))
    const assistantSection = document.getElementById('assistant')
    expect(within(assistantSection).getByRole('alert')).toHaveTextContent(
      /Please type a question/i
    )
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('sends a chat message and displays the backend answer with service shortcut', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    await user.type(screen.getByLabelText(/Type your question/i), 'income certificate')
    await user.click(screen.getByRole('button', { name: /Send/i }))

    expect(
      await screen.findByText(/Mocked reply for: income certificate/i)
    ).toBeInTheDocument()
    expect(screen.getByText(/Recommended service: Income Certificate/i)).toBeInTheDocument()
  })

  it('shows a friendly error when backend chat fails', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options) => {
      if (String(url).endsWith('/chat')) {
        return Promise.reject(new Error('Network down'))
      }
      return mockFetchImplementation(url, options)
    })
    render(<App />)

    await user.type(screen.getByLabelText(/Type your question/i), 'domicile')
    await user.click(screen.getByRole('button', { name: /Send/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Could not connect to the backend/i
    )
  })

  it('toggles between English and Hindi across key labels including checklist', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Switch language to Hindi/i }))
    expect(screen.getByRole('heading', { name: /सरकारी सेवाएँ अब/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /आय प्रमाण पत्र.*जानकारी देखें/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /दस्तावेज़ चेकलिस्ट जनरेटर/i })).toBeInTheDocument()
    expect(await screen.findByText('यह केवल प्रारंभिक तैयारी सूची है।')).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('hi')

    await user.click(screen.getByRole('button', { name: /भाषा अंग्रेज़ी में बदलें/i }))
    expect(screen.getByRole('heading', { name: /Government Services/i })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('shows modal error and allows retry when guidance request fails', async () => {
    const user = userEvent.setup()
    let guidanceAttempts = 0
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options) => {
      if (String(url).includes('/guidance')) {
        guidanceAttempts += 1
        if (guidanceAttempts === 1) {
          return Promise.reject(new Error('Offline'))
        }
      }
      return mockFetchImplementation(url, options)
    })

    render(<App />)
    await user.click(screen.getByRole('button', { name: /Income Certificate.*View Details/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Could not load service details/i
    )

    await user.click(screen.getByRole('button', { name: /Try Again/i }))
    expect(await screen.findByText('Income guidance purpose text.')).toBeInTheDocument()
    expect(guidanceAttempts).toBe(2)
  })

  it('tracks checklist progress, switches services, persists safely, and resets', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    const checklistSection = document.getElementById('checklist')
    expect(await within(checklistSection).findByText('OBC form format check')).toBeInTheDocument()
    expect(within(checklistSection).getByText('0 of 2 completed (0%)')).toBeInTheDocument()
    expect(
      within(checklistSection).getByRole('link', { name: /Verify on Official Portal/i })
    ).toHaveAttribute('href', 'https://mpedistrict.gov.in/')

    const firstCheckbox = within(checklistSection).getByRole('checkbox', {
      name: /OBC form format check/i,
    })
    const secondCheckbox = within(checklistSection).getByRole('checkbox', {
      name: /OBC layer rule check/i,
    })

    await user.click(firstCheckbox)
    expect(within(checklistSection).getByText('1 of 2 completed (50%)')).toBeInTheDocument()
    expect(within(checklistSection).getByRole('progressbar')).toHaveAttribute(
      'aria-valuenow',
      '50'
    )

    await user.click(secondCheckbox)
    expect(within(checklistSection).getByText('2 of 2 completed (100%)')).toBeInTheDocument()
    expect(
      within(checklistSection).getByText(/All preparation checks marked complete/i)
    ).toBeInTheDocument()

    // Reset checklist
    await user.click(within(checklistSection).getByRole('button', { name: /Reset Checklist/i }))
    expect(within(checklistSection).getByText('0 of 2 completed (0%)')).toBeInTheDocument()
    expect(firstCheckbox).not.toBeChecked()

    // Switch to Domicile tab
    await user.click(
      within(checklistSection).getByRole('button', { name: /Domicile Certificate/i })
    )
    expect(await within(checklistSection).findByText('Domicile residency check')).toBeInTheDocument()
  })

  it('ignores stale localStorage checklist entries safely', async () => {
    window.localStorage.setItem(
      'jansahayak_checklist_progress_v1',
      JSON.stringify({
        obc_certificate: {
          version: 'old-version',
          checkedIds: ['obc_form', 'removed_item'],
        },
      })
    )
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    const checklistSection = document.getElementById('checklist')
    expect(await within(checklistSection).findByText('OBC form format check')).toBeInTheDocument()
    expect(within(checklistSection).getByText('0 of 2 completed (0%)')).toBeInTheDocument()
  })

  it('shows checklist error state and allows retry', async () => {
    const user = userEvent.setup()
    let checklistAttempts = 0
    vi.spyOn(globalThis, 'fetch').mockImplementation((url, options) => {
      if (String(url).includes('/checklist')) {
        checklistAttempts += 1
        if (checklistAttempts === 1) {
          return Promise.reject(new Error('Checklist offline'))
        }
      }
      return mockFetchImplementation(url, options)
    })

    render(<App />)
    const checklistSection = document.getElementById('checklist')
    expect(await within(checklistSection).findByRole('alert')).toHaveTextContent(
      /Could not load the document checklist/i
    )

    await user.click(within(checklistSection).getByRole('button', { name: /Try Again/i }))
    expect(await within(checklistSection).findByText('OBC form format check')).toBeInTheDocument()
    expect(checklistAttempts).toBe(2)
  })

  it('opens the matching service checklist from inside the guidance modal', async () => {
    const user = userEvent.setup()
    vi.spyOn(globalThis, 'fetch').mockImplementation(mockFetchImplementation)
    render(<App />)

    await user.click(screen.getByRole('button', { name: /SC\/ST Caste Certificate.*View Details/i }))
    expect(await screen.findByText('SC/ST guidance purpose text.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Open Document Checklist/i }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())

    const checklistSection = document.getElementById('checklist')
    expect(await within(checklistSection).findByText('SC/ST record check')).toBeInTheDocument()
  })
})
