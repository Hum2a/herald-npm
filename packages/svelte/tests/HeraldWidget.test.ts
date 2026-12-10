import { describe, expect, it, vi } from 'vitest'
import { get } from 'svelte/store'
import { fireEvent, render, waitFor } from '@testing-library/svelte'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import { heraldStore } from '../src/index.js'
import Harness from './Harness.svelte'
import Outside from './Outside.svelte'
import OutsideUi from './OutsideUi.svelte'

const entries = [
  { id: 'entry-1', title: 'Feature A', body: 'Details', date: new Date('2024-03-01'), tags: ['feature'] },
]

describe('heraldStore()', () => {
  it('loads entries and marks one seen', async () => {
    const updates = heraldStore({
      source: jsonAdapter({ entries }),
      seen: memorySeen(),
    })
    await waitFor(() => expect(get(updates.isLoading)).toBe(false))
    expect(get(updates.entries)).toHaveLength(1)
    expect(get(updates.unreadCount)).toBe(1)
    updates.markAllSeen()
    await waitFor(() => expect(get(updates.unreadCount)).toBe(0))
    updates.destroy()
  })

  it('records a non-Error fetch failure', async () => {
    const updates = heraldStore({
      source: { name: 'bad', async fetch() { throw 'nope' } },
      seen: memorySeen(),
    })
    await waitFor(() => expect(get(updates.error)?.message).toBe('Unknown error'))
    updates.destroy()
  })

  it('records a fetch error', async () => {
    const updates = heraldStore({
      source: {
        name: 'bad',
        async fetch() { throw new Error('nope') },
      },
      seen: memorySeen(),
    })
    await waitFor(() => expect(get(updates.error)?.message).toBe('nope'))
    updates.destroy()
  })
})

describe('HeraldWidget', () => {
  it('renders the trigger and opens the panel', async () => {
    const view = render(Harness)
    await waitFor(() => expect(view.container.querySelector('[data-herald-badge]')?.textContent).toBe('1'))
    const trigger = view.getByRole('button', { name: /what's new/i })
    await fireEvent.click(trigger)
    expect(view.getByRole('dialog', { name: /what's new/i })).toBeTruthy()
    expect(view.getByText('Feature A')).toBeTruthy()
    await fireEvent.click(view.container.querySelector('[data-herald-item]')!)
    await waitFor(() => expect(view.container.querySelector('[data-herald-badge]')).toBeNull())
    vi.unstubAllGlobals()
  })
})

describe('useHerald()', () => {
  it('throws when used outside HeraldProvider', () => {
    expect(() => render(Outside)).toThrow(/HeraldProvider/)
  })
})

describe('useHeraldUi()', () => {
  it('throws when used outside HeraldRoot', () => {
    expect(() => render(OutsideUi)).toThrow(/HeraldRoot/)
  })
})
