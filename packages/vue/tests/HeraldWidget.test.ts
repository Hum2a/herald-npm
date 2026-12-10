import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import { flushPromises, mount } from '@vue/test-utils'
import { jsonAdapter, memorySeen } from '@techystuff/herald-core'
import type { HeraldEntry } from '@techystuff/herald-core'
import { HeraldProvider, HeraldWidget, useHerald, useHeraldUi } from '../src/index.js'

const entries: HeraldEntry[] = [
  { id: 'entry-1', title: 'Feature A', body: 'Details', date: new Date('2024-03-01'), image: 'https://example.com/a.png', tags: ['feature'] },
]

const config = {
  source: jsonAdapter({ entries }),
  seen: memorySeen(),
}

const Harness = defineComponent({
  setup() {
    return () => h(HeraldProvider, { config }, () => h(HeraldWidget, { variant: 'popover' }))
  },
})

describe('HeraldWidget', () => {
  it('renders the trigger and opens the panel', async () => {
    const wrapper = mount(Harness)
    await flushPromises()
    const trigger = wrapper.get('[data-herald-trigger]')
    expect(trigger.text()).toContain("What's new")
    expect(wrapper.find('[data-herald-badge]').text()).toBe('1')
    expect(wrapper.find('[data-variant="popover"]').exists()).toBe(true)
    await trigger.trigger('click')
    expect(wrapper.find('[data-herald-panel]').exists()).toBe(true)
    expect(wrapper.find('[data-herald-title]').text()).toBe('Feature A')
    expect(wrapper.find('[data-herald-image]').exists()).toBe(true)
  })

  it('marks an entry seen when the item is clicked', async () => {
    const wrapper = mount(Harness)
    await flushPromises()
    await wrapper.get('[data-herald-trigger]').trigger('click')
    await wrapper.get('[data-herald-item]').trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-herald-badge]').exists()).toBe(false)
  })
})

describe('HeraldProvider', () => {
  it('marks every entry seen from the panel header', async () => {
    const wrapper = mount(Harness)
    await flushPromises()
    await wrapper.get('[data-herald-trigger]').trigger('click')
    await wrapper.get('[data-herald-panel]').findAll('button')[0]!.trigger('click')
    await flushPromises()
    expect(wrapper.find('[data-herald-badge]').exists()).toBe(false)
  })

  it('records a non-Error fetch failure', async () => {
    const failing = defineComponent({
      setup() {
        const config = {
          source: { name: 'bad', async fetch() { throw 'nope' } },
          seen: memorySeen(),
        }
        return () => h(HeraldProvider, { config }, () => h(HeraldWidget))
      },
    })
    const wrapper = mount(failing)
    await flushPromises()
    expect(wrapper.get('[data-herald-trigger]').text()).toContain("What's new")
  })
})

describe('useHeraldUi()', () => {
  it('throws outside HeraldRoot', () => {
    const Probe = defineComponent({
      setup() {
        return () => h(HeraldProvider, { config }, () => h(defineComponent({
          setup() {
            useHeraldUi()
            return () => null
          },
        })))
      },
    })
    expect(() => mount(Probe)).toThrow(/HeraldRoot/)
  })
})

describe('useHerald()', () => {
  it('throws when used outside HeraldProvider', () => {
    const Probe = defineComponent({
      setup() {
        useHerald()
        return () => null
      },
    })
    expect(() => mount(Probe)).toThrow(/HeraldProvider/)
  })
})
