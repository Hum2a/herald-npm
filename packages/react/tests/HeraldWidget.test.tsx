import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HeraldProvider, HeraldWidget } from '../src/index.js'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import type { HeraldEntry } from '@techystuff/herald-core'

const mockEntries: HeraldEntry[] = [
  {
    id: 'entry-1',
    title: 'Feature A',
    body: 'Details',
    date: new Date('2024-03-01'),
    version: '1.0.0',
    image: 'https://example.com/a.png',
    tags: ['feature'],
  },
]

function renderWidget() {
  return render(
    <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
      <HeraldWidget variant="popover" />
    </HeraldProvider>,
  )
}

describe('HeraldWidget', () => {
  it('renders the trigger button', () => {
    renderWidget()
    expect(screen.getByRole('button', { name: /what's new/i })).toBeTruthy()
  })

  it('renders the panel on trigger click', async () => {
    const user = userEvent.setup()
    renderWidget()
    await user.click(screen.getByRole('button', { name: /what's new/i }))
    expect(screen.getByRole('dialog', { name: /what's new/i })).toBeTruthy()
  })

  it('shows unread badge when unreadCount is greater than 0', async () => {
    renderWidget()
    await screen.findByText('1')
    expect(document.querySelector('[data-herald-badge]')).toBeTruthy()
  })

  it('works with zero props', async () => {
    render(
      <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
        <HeraldWidget />
      </HeraldProvider>,
    )
    expect(screen.getByRole('button', { name: /what's new/i })).toBeTruthy()
    expect(document.querySelector('[data-variant="popover"]')).toBeTruthy()
  })

  it('marks an entry seen from the item and renders optional fields', async () => {
    const user = userEvent.setup()
    renderWidget()
    await user.click(screen.getByRole('button', { name: /what's new/i }))
    expect(document.querySelector('[data-herald-image]')).toBeTruthy()
    expect(document.querySelector('[data-herald-tag]')?.textContent).toBe('feature')
    await user.click(screen.getByText('Feature A'))
    await screen.findByRole('button', { name: /what's new — 0 unread/i })
  })

  it('sets data-variant from the variant prop', () => {
    render(
      <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
        <HeraldWidget variant="modal" />
      </HeraldProvider>,
    )
    expect(document.querySelector('[data-variant="modal"]')).toBeTruthy()
  })
})
