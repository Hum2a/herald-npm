import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  HeraldProvider,
  HeraldRoot,
  HeraldTrigger,
  HeraldPanel,
  HeraldItem,
} from '../src/index.js'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import type { HeraldEntry } from '@techystuff/herald-core'

const mockEntries: HeraldEntry[] = [
  { id: 'entry-1', title: 'Feature A', body: 'Details', date: new Date('2024-03-01') },
]

function renderComposition() {
  return render(
    <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
      <HeraldRoot variant="drawer">
        <HeraldTrigger>Updates</HeraldTrigger>
        <HeraldPanel>
          <ul data-herald-list>
            <HeraldItem entry={mockEntries[0]!} unread />
          </ul>
        </HeraldPanel>
      </HeraldRoot>
    </HeraldProvider>,
  )
}

describe('Herald composition primitives', () => {
  it('renders trigger inside HeraldRoot', () => {
    renderComposition()
    expect(screen.getByText('Updates')).toBeTruthy()
    expect(document.querySelector('[data-herald-trigger]')).toBeTruthy()
    expect(document.querySelector('[data-variant="drawer"]')).toBeTruthy()
  })

  it('opens HeraldPanel on trigger click', async () => {
    const user = userEvent.setup()
    renderComposition()
    await user.click(document.querySelector('[data-herald-trigger]')!)
    expect(screen.getByRole('dialog', { name: /what's new/i })).toBeTruthy()
    expect(screen.getByText('Feature A')).toBeTruthy()
  })

  it('throws when HeraldTrigger is used outside HeraldRoot', () => {
    expect(() =>
      render(
        <HeraldProvider config={{ source: jsonAdapter({ entries: mockEntries }), seen: memorySeen() }}>
          <HeraldTrigger />
        </HeraldProvider>,
      ),
    ).toThrow('Herald UI components must be used inside <HeraldRoot>')
  })
})
