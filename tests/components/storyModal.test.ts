// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import StoryModal from '../../app/components/game/StoryModal.vue'
import { FLOOR } from '../../app/machines'
import { useSlotsStore } from '../../app/stores/slots'
import { MACHINE_STORIES, SLOT_TIMELINE } from '../../app/utils/machineStory'

const stubs = { UModal: { props: ['open', 'title', 'description'], template: '<div><h2>{{ title }}</h2><slot name="body" /></div>' } }

describe('StoryModal', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    localStorage.clear()
  })

  it.each(FLOOR.map(d => [d.id, d] as [string, typeof d]))('%s has its own story and its place in the timeline', (id, def) => {
    useSlotsStore().selectMachine(id)
    const w = mount(StoryModal, { props: { open: true }, global: { stubs } })
    const story = MACHINE_STORIES[id]!
    for (const t of [def.name, story.roots, story.changed, def.history]) expect(w.text()).toContain(t)
    expect(w.findAll('[data-test="story-era"]')).toHaveLength(1)
    for (const e of SLOT_TIMELINE) expect(w.text()).toContain(e.title)
  })
})
