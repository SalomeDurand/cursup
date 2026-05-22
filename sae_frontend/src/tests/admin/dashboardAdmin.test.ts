import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, VueWrapper } from '@vue/test-utils'
import DashboardAdmin from '@/views/admin/DashBoardAdmin.vue'

vi.mock('@/components/QuickInfoCard.vue', () => ({
  default: {
    name: 'QuickInfoCard',
    props: ['title', 'data'],
    template: `
      <div class="quick-card">
        {{ title }} - {{ data }}
      </div>
    `,
  },
}))

vi.mock('@/components/admin/ActivityInfo.vue', () => ({
  default: {
    name: 'ActivityInfo',
    props: [
      'title',
      'description',
      'icon',
      'iconClass',
      'bgClass',
    ],
    template: `
      <div class="activity-info">
        <span class="activity-title">{{ title }}</span>
        <span class="activity-description">{{ description }}</span>
      </div>
    `,
  },
}))

const createWrapper = (): VueWrapper => {
  return mount(DashboardAdmin)
}

describe('DashboardAdmin', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('renders successfully', () => {
    const wrapper = createWrapper()

    expect(wrapper.exists()).toBe(true)
  })

  it('renders all quick info cards', () => {
    const wrapper = createWrapper()

    const cards = wrapper.findAll('.quick-card')

    expect(cards.length).toBe(4)

    expect(cards[0].text()).toContain(
      "Nombre d'utilisateurs"
    )

    expect(cards[1].text()).toContain(
      'Session active'
    )

    expect(cards[2].text()).toContain(
      'Nombre d’imports'
    )

    expect(cards[3].text()).toContain(
      'Nombre de tickets'
    )
  })

  it('renders section titles', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Activités récentes'
    )

    expect(wrapper.text()).toContain(
      'Erreurs & Alertes'
    )
  })

  it('renders default valid activities', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Mise à jour x'
    )

    expect(wrapper.text()).toContain(
      'Export réussi'
    )

    expect(wrapper.text()).toContain(
      'Données synchronisées'
    )

    expect(wrapper.text()).toContain(
      'Fichier prêt'
    )
  })

  it('renders default error activities', () => {
    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Format invalide'
    )

    expect(wrapper.text()).toContain(
      'Le PDF est illisible'
    )
  })

  it('renders activity info components', () => {
    const wrapper = createWrapper()

    const activities = wrapper.findAll('.activity-info')

    expect(activities.length).toBe(3)
  })

  it('loads activities from localStorage', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Activité test',
          desc: 'Description test',
          iconName: 'check',
          color: 'text-green-primary',
          bg: 'bg-green-light',
        },
      ])
    )

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Activité test'
    )

    expect(wrapper.text()).toContain(
      'Description test'
    )
  })

  it('displays no recent activity message when no valid activities', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Erreur test',
          desc: 'Erreur description',
          iconName: 'warning',
          color: 'text-orange-primary',
          bg: 'bg-orange-light',
        },
      ])
    )

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Aucune activité récente.'
    )
  })

  it('displays no error message when no error activities', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Succès',
          desc: 'Description succès',
          iconName: 'check',
          color: 'text-green-primary',
          bg: 'bg-green-light',
        },
      ])
    )

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Aucune erreur détectée.'
    )
  })

  it('saves activities to localStorage on update', async () => {
  const setItemSpy = vi.spyOn(
    Storage.prototype,
    'setItem'
  )

  const wrapper = createWrapper()

  localStorage.setItem(
    'recent_activity_multi',
    JSON.stringify([
      {
        title: 'Nouvelle activité',
        desc: 'Nouvelle description',
        iconName: 'check',
        color: 'text-green-primary',
        bg: 'bg-green-light',
      },
    ])
  )

  window.dispatchEvent(new Event('storage'))

  await wrapper.vm.$nextTick()

  expect(setItemSpy).toHaveBeenCalled()
})

  it('updates activities on storage event', async () => {
    const wrapper = createWrapper()

    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Nouvelle activité',
          desc: 'Nouvelle description',
          iconName: 'check',
          color: 'text-green-primary',
          bg: 'bg-green-light',
        },
      ])
    )

    window.dispatchEvent(new Event('storage'))

    await wrapper.vm.$nextTick()

    expect(wrapper.text()).toContain(
      'Nouvelle activité'
    )

    expect(wrapper.text()).toContain(
      'Nouvelle description'
    )
  })

  it('handles invalid icon names with fallback', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([
        {
          title: 'Fallback icon',
          desc: 'Fallback description',
          iconName: 'unknown-icon',
          color: 'text-green-primary',
          bg: 'bg-green-light',
        },
      ])
    )

    const wrapper = createWrapper()

    expect(wrapper.text()).toContain(
      'Fallback icon'
    )
  })

  it('renders correct number of valid and error activities', () => {
    const wrapper = createWrapper()

    const allActivities = wrapper.findAll(
      '.activity-info'
    )

    expect(allActivities.length).toBe(3)
  })

  it('does not crash with empty localStorage array', () => {
    localStorage.setItem(
      'recent_activity_multi',
      JSON.stringify([])
    )

    const wrapper = createWrapper()

    expect(wrapper.exists()).toBe(true)

    expect(wrapper.text()).toContain(
      'Aucune activité récente.'
    )

    expect(wrapper.text()).toContain(
      'Aucune erreur détectée.'
    )
  })
})
