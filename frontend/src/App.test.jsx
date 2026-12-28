import { render, screen, waitFor } from '@testing-library/react'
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

function mockFetchImplementation(url, options) {
  const urlString = String(url)
  if (urlString.includes('/services/')) {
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
  })

  it('renders home page and all four service cards', () => {
    render(<App />)
    expect(screen.getByRole('heading', { name: /Government Services/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /OBC Caste Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /SC\/ST Caste Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Income Certificate.*View Details/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Domicile Certificate.*View Details/i })).toBeInTheDocument()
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
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Send/i }))
    expect(screen.getByRole('alert')).toHaveTextContent(/Please type a question/i)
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
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Network down'))
    render(<App />)

    await user.type(screen.getByLabelText(/Type your question/i), 'domicile')
    await user.click(screen.getByRole('button', { name: /Send/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Could not connect to the backend/i
    )
  })

  it('toggles between English and Hindi across key labels', async () => {
    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: /Switch language to Hindi/i }))
    expect(screen.getByRole('heading', { name: /सरकारी सेवाएँ अब/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /आय प्रमाण पत्र.*जानकारी देखें/i })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('hi')

    await user.click(screen.getByRole('button', { name: /भाषा अंग्रेज़ी में बदलें/i }))
    expect(screen.getByRole('heading', { name: /Government Services/i })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('en')
  })

  it('shows modal error and allows retry when guidance request fails', async () => {
    const user = userEvent.setup()
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new Error('Offline'))
      .mockImplementationOnce(mockFetchImplementation)

    render(<App />)
    await user.click(screen.getByRole('button', { name: /Income Certificate.*View Details/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Could not load service details/i
    )

    await user.click(screen.getByRole('button', { name: /Try Again/i }))
    expect(await screen.findByText('Income guidance purpose text.')).toBeInTheDocument()
    expect(fetchSpy).toHaveBeenCalledTimes(2)
  })
})
