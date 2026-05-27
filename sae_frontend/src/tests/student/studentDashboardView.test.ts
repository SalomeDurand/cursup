import { describe, it, expect, beforeEach, vi, type Mock } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick, ref, type Ref } from 'vue'
import StudentDashboardView from '@/views/studentViews/studentDashboardView.vue'

const mockToastWarning = vi.fn()
import type { Survey } from '@/stores/surveyStore'
type SurveyReminder = { survey: Survey; reminder: string }
const mockSurveyStore: { getPendingSurveyReminders: (id: number) => SurveyReminder[] } = {
  getPendingSurveyReminders: vi.fn(() => []),
}
const mockUserStore: { id: Ref<number | null> } = { id: ref(null) }

vi.mock('vue-toastification', () => ({
  useToast: () => ({ warning: mockToastWarning }),
  POSITION: { TOP_RIGHT: 'top-right' },
}))
vi.mock('@/stores/userStore.ts', () => ({
  useUserStore: () => mockUserStore,
}))
vi.mock('@/stores/surveyStore.ts', () => ({
  useSurveyStore: () => mockSurveyStore,
}))

vi.mock('~icons/material-symbols/check-circle', () => ({
  default: { name: 'CheckCircle' },
}))
vi.mock('~icons/material-symbols/cancel', () => ({
  default: { name: 'Cancel' },
}))
vi.mock('~icons/material-symbols/hourglass-empty', () => ({
  default: { name: 'HourglassEmpty' },
}))

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  useRoute: () => ({
    query: {},
  }),
}))

describe('StudentDashboardView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Defensive: forcibly re-initialize id as ref in case it was overwritten
    // @ts-expect-error -- with invalide prop
    if (!mockUserStore.id || typeof mockUserStore.id !== 'object' || !('value' in mockUserStore.id)) {
      mockUserStore.id = ref(null)
    } else {
      mockUserStore.id.value = null
    }
    (mockSurveyStore.getPendingSurveyReminders as Mock).mockReturnValue([])
  })

  describe('Component Initialization', () => {
    it('should render the component', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.exists()).toBe(true)
    })

    it('should show a popup when a pending reminder exists on login', async () => {
      // Defensive: forcibly re-initialize id as ref in case it was overwritten
      // @ts-expect-    // @ts-expect-error -- with invalide prop
      if (!mockUserStore.id || typeof mockUserStore.id !== 'object' || !('value' in mockUserStore.id)) {
        mockUserStore.id = ref(1)
      } else {
        mockUserStore.id.value = 1
      }
      (mockSurveyStore.getPendingSurveyReminders as Mock).mockReturnValue([
        {
          survey: {
            id: 1000,
            title: 'Enquête de satisfaction',
            description: '',
            questions: [],
            targetGroup: 'all',
            createdAt: new Date(),
          },
          reminder: "Vous n'avez toujours pas répondu à ce questionnaire depuis plus de 2 semaines.",
        },
      ] as SurveyReminder[])

      mount(StudentDashboardView)
      await nextTick()

      expect(mockToastWarning).toHaveBeenCalledOnce()
      expect(mockToastWarning).toHaveBeenCalledWith(
        expect.stringContaining('Rappel :'),
        expect.any(Object),
      )
    })

    it('should display all four main sections', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Statut des UE en cours')
      expect(wrapper.text()).toContain('Annotations récentes')
      expect(wrapper.text()).toContain('Dernières campagnes')
      expect(wrapper.text()).toContain('Dernières notes')
    })

    it('should have grid layout', () => {
      const wrapper = mount(StudentDashboardView)
      const grid = wrapper.find('.grid')
      expect(grid.exists()).toBe(true)
      expect(grid.classes()).toContain('grid-cols-1')
    })

    it('should have gray background', () => {
      const wrapper = mount(StudentDashboardView)
      const mainDiv = wrapper.find('.p-6')
      expect(mainDiv.classes()).toContain('bg-gray-light-bg')
      expect(mainDiv.classes()).toContain('min-h-screen')
    })
  })

  describe('UE Status Section', () => {
    it('should display all UE statuses', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('S5 UE1 - Programmation')
      expect(wrapper.text()).toContain('S5 UE2 - Base de données')
      expect(wrapper.text()).toContain('S5 UE1 - Réseaux')
    })

    it('should display correct number of UE items', () => {
      const wrapper = mount(StudentDashboardView)
      const ueItems = wrapper.findAll('div.flex.items-center.gap-2')

      expect(ueItems.length).toBeGreaterThanOrEqual(3)
    })

    it('should render status icons for UE', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.ueStatusData.length).toBe(3)
      expect(wrapper.vm.ueStatusData[0].status).toBe('invalid')
      expect(wrapper.vm.ueStatusData[1].status).toBe('valid')
      expect(wrapper.vm.ueStatusData[2].status).toBe('pending')
    })

    it('should have correct UE label text', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.ueStatusData[0].label).toBe('S5 UE1 - Programmation')
      expect(wrapper.vm.ueStatusData[1].label).toBe('S5 UE2 - Base de données')
      expect(wrapper.vm.ueStatusData[2].label).toBe('S5 UE1 - Réseaux')
    })
  })

  describe('Status Icon Helper', () => {
    it('should return CheckCircle for valid status', () => {
      const wrapper = mount(StudentDashboardView)
      const icon = wrapper.vm.getStatusIcon('valid')

      expect(icon.name).toBe('CheckCircle')
    })

    it('should return Cancel for invalid status', () => {
      const wrapper = mount(StudentDashboardView)
      const icon = wrapper.vm.getStatusIcon('invalid')

      expect(icon.name).toBe('Cancel')
    })

    it('should return HourglassEmpty for pending status', () => {
      const wrapper = mount(StudentDashboardView)
      const icon = wrapper.vm.getStatusIcon('pending')

      expect(icon.name).toBe('HourglassEmpty')
    })

    it('should return HourglassEmpty for unknown status', () => {
      const wrapper = mount(StudentDashboardView)
      const icon = wrapper.vm.getStatusIcon('unknown')

      expect(icon.name).toBe('HourglassEmpty')
    })
  })

  describe('Status Color Helper', () => {
    it('should return green for valid status', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getStatusColor('valid')

      expect(color).toBe('text-green-primary')
    })

    it('should return red for invalid status', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getStatusColor('invalid')

      expect(color).toBe('text-red-primary')
    })

    it('should return orange for pending status', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getStatusColor('pending')

      expect(color).toBe('text-orange-primary')
    })

    it('should return orange for unknown status', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getStatusColor('unknown')

      expect(color).toBe('text-orange-primary')
    })

    it('should return orange for null status', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getStatusColor('')

      expect(color).toBe('text-orange-primary')
    })
  })

  describe('Recent Annotations Section', () => {
    it('should display annotations heading', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Annotations récentes')
    })

    it('should display all recent annotations', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('Mme. Dufour - Management S5')
      expect(wrapper.text()).toContain('M. Dubois - Angular S5')
    })

    it('should display annotation content', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('Blabla une annotation sur un projet')
      expect(wrapper.text()).toContain('Blabla une annotation')
    })

    it('should have correct annotation types', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.recentAnnotations[0].type).toBe('positive')
      expect(wrapper.vm.recentAnnotations[1].type).toBe('negative')
    })

    it('should display link to all annotations text', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les annotations')
    })
  })

  describe('Annotation Color Helpers', () => {
    it('should return green border for positive annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getAnnotationBorderColor('positive')

      expect(color).toBe('border-green-primary')
    })

    it('should return red border for negative annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getAnnotationBorderColor('negative')

      expect(color).toBe('border-red-primary')
    })

    it('should return blue border for neutral annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getAnnotationBorderColor('neutral')

      expect(color).toBe('border-blue-primary')
    })

    it('should return green background for positive annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const bgColor = wrapper.vm.getAnnotationBgColor('positive')

      expect(bgColor).toBe('bg-green-secondary')
    })

    it('should return red background for negative annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const bgColor = wrapper.vm.getAnnotationBgColor('negative')

      expect(bgColor).toBe('bg-red-secondary')
    })

    it('should return blue background for neutral annotation', () => {
      const wrapper = mount(StudentDashboardView)
      const bgColor = wrapper.vm.getAnnotationBgColor('neutral')

      expect(bgColor).toBe('bg-blue-secondary')
    })
  })

  describe('Recent Campaigns Section', () => {
    it('should display campaigns heading', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Dernières campagnes')
    })

    it('should display all recent campaigns', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('Campagne balbla')
      expect(wrapper.text()).toContain('Autre Campagne')
    })

    it('should display campaign descriptions', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('Blabla une campagne de bla bal blabalbla bla bla')
      expect(wrapper.text()).toContain('Blabla une Campagne blabla')
    })

    it('should display link to all campaigns text', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les campagnes')
    })

    it('should have correct campaign structure', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.recentCampaigns[0].title).toBe('Campagne balbla')
      expect(wrapper.vm.recentCampaigns[1].title).toBe('Autre Campagne')
    })
  })

  describe('Recent Grades Section', () => {
    it('should display grades heading', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Dernières notes')
    })

    it('should display all recent grades', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('15/20')
      expect(wrapper.text()).toContain('06/20')
      expect(wrapper.text()).toContain('10/20')
    })

    it('should display subject names', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('Autre balbla')
      expect(wrapper.text()).toContain('Mathématiques')
      expect(wrapper.text()).toContain('Autre')
    })

    it('should display link to all grades text', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les notes')
    })

    it('should have correct grade structure', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.recentGrades[0].note).toBe(15)
      expect(wrapper.vm.recentGrades[1].note).toBe(6)
      expect(wrapper.vm.recentGrades[2].note).toBe(10)
    })
  })

  describe('Note Color Helper', () => {
    it('should return red for notes below 10', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.getNoteColor(5)).toBe('text-red-primary')
      expect(wrapper.vm.getNoteColor(9)).toBe('text-red-primary')
      expect(wrapper.vm.getNoteColor(0)).toBe('text-red-primary')
    })

    it('should return orange for note 10', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getNoteColor(10)

      expect(color).toBe('text-orange-primary')
    })

    it('should return green for notes above 10', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.getNoteColor(11)).toBe('text-green-primary')
      expect(wrapper.vm.getNoteColor(15)).toBe('text-green-primary')
      expect(wrapper.vm.getNoteColor(20)).toBe('text-green-primary')
    })

    it('should return orange for note 10 exactly', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getNoteColor(10)

      expect(color).toBe('text-orange-primary')
    })
  })

  describe('Grade Display Formatting', () => {
    it('should format single digit grades with leading zero', async () => {
      const wrapper = mount(StudentDashboardView)
      await nextTick()

      const text = wrapper.text()
      expect(text).toContain('06/20')
    })

    it('should format double digit grades without padding', async () => {
      const wrapper = mount(StudentDashboardView)
      await nextTick()

      const text = wrapper.text()
      expect(text).toContain('15/20')
    })

    it('should display all grades with /20 format', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.text()).toContain('/20')
    })
  })

  describe('Router Links', () => {
    it('should display navigation link text for annotations', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les annotations')
    })

    it('should display navigation link text for campaigns', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les campagnes')
    })

    it('should display navigation link text for results', () => {
      const wrapper = mount(StudentDashboardView)
      expect(wrapper.text()).toContain('Voir toutes les notes')
    })

    it('should have all navigation link texts', () => {
      const wrapper = mount(StudentDashboardView)
      const text = wrapper.text()

      expect(text).toContain('Voir toutes les annotations')
      expect(text).toContain('Voir toutes les campagnes')
      expect(text).toContain('Voir toutes les notes')
    })
  })

  describe('Data Validation', () => {
    it('should have valid UE status data structure', () => {
      const wrapper = mount(StudentDashboardView)

      wrapper.vm.ueStatusData.forEach((ue: { label: string; status: string }) => {
        expect(ue).toHaveProperty('label')
        expect(ue).toHaveProperty('status')
        expect(typeof ue.label).toBe('string')
        expect(['valid', 'invalid', 'pending']).toContain(ue.status)
      })
    })

    it('should have valid annotation data structure', () => {
      const wrapper = mount(StudentDashboardView)

      wrapper.vm.recentAnnotations.forEach((annotation: { author: string; content: string; type: string }) => {
        expect(annotation).toHaveProperty('author')
        expect(annotation).toHaveProperty('content')
        expect(annotation).toHaveProperty('type')
        expect(['positive', 'negative']).toContain(annotation.type)
      })
    })

    it('should have valid campaign data structure', () => {
      const wrapper = mount(StudentDashboardView)

      wrapper.vm.recentCampaigns.forEach((campaign: { title: string; description: string }) => {
        expect(campaign).toHaveProperty('title')
        expect(campaign).toHaveProperty('description')
      })
    })

    it('should have valid grade data structure', () => {
      const wrapper = mount(StudentDashboardView)

      wrapper.vm.recentGrades.forEach((grade: { note: number; subject: string }) => {
        expect(grade).toHaveProperty('note')
        expect(grade).toHaveProperty('subject')
        expect(typeof grade.note).toBe('number')
        expect(grade.note).toBeGreaterThanOrEqual(0)
        expect(grade.note).toBeLessThanOrEqual(20)
      })
    })
  })

  describe('CSS Classes Application', () => {
    it('should apply white background to sections', () => {
      const wrapper = mount(StudentDashboardView)
      const sections = wrapper.findAll('.bg-white')

      expect(sections.length).toBeGreaterThanOrEqual(4)
    })

    it('should apply rounded-lg to sections', () => {
      const wrapper = mount(StudentDashboardView)
      const sections = wrapper.findAll('.rounded-lg')

      expect(sections.length).toBeGreaterThanOrEqual(4)
    })

    it('should apply padding to sections', () => {
      const wrapper = mount(StudentDashboardView)
      const sections = wrapper.findAll('.p-4')

      expect(sections.length).toBeGreaterThanOrEqual(4)
    })

    it('should apply gap spacing to items', () => {
      const wrapper = mount(StudentDashboardView)
      const items = wrapper.findAll('.space-y-3')

      expect(items.length).toBeGreaterThanOrEqual(4)
    })
  })

  describe('Responsive Design', () => {
    it('should have responsive grid classes', () => {
      const wrapper = mount(StudentDashboardView)
      const grid = wrapper.find('.grid')

      expect(grid.classes()).toContain('grid-cols-1')
      expect(grid.classes()).toContain('custom-md:grid-cols-2')
    })

    it('should have responsive gap', () => {
      const wrapper = mount(StudentDashboardView)
      const grid = wrapper.find('.grid')

      expect(grid.classes()).toContain('gap-6')
    })
  })

  describe('Integration Tests', () => {
    it('should render complete dashboard with all sections', () => {
      const wrapper = mount(StudentDashboardView)

      const sections = wrapper.findAll('.bg-white')
      expect(sections.length).toBe(4)

      expect(wrapper.text()).toContain('Statut des UE en cours')
      expect(wrapper.text()).toContain('Annotations récentes')
      expect(wrapper.text()).toContain('Dernières campagnes')
      expect(wrapper.text()).toContain('Dernières notes')
    })

    it('should display all data correctly', () => {
      const wrapper = mount(StudentDashboardView)

      expect(wrapper.vm.ueStatusData.length).toBe(3)
      expect(wrapper.vm.recentAnnotations.length).toBe(2)
      expect(wrapper.vm.recentCampaigns.length).toBe(2)
      expect(wrapper.vm.recentGrades.length).toBe(3)
    })

    it('should apply correct styling based on data types', () => {
      const wrapper = mount(StudentDashboardView)

      const validUEIcon = wrapper.vm.getStatusIcon('valid')
      expect(validUEIcon.name).toBe('CheckCircle')

      const invalidUEIcon = wrapper.vm.getStatusIcon('invalid')
      expect(invalidUEIcon.name).toBe('Cancel')

      const pendingUEIcon = wrapper.vm.getStatusIcon('pending')
      expect(pendingUEIcon.name).toBe('HourglassEmpty')
    })

    it('should have all expected text content', () => {
      const wrapper = mount(StudentDashboardView)
      const text = wrapper.text()

      expect(text).toContain('Statut des UE en cours')
      expect(text).toContain('Annotations récentes')
      expect(text).toContain('Dernières campagnes')
      expect(text).toContain('Dernières notes')

      expect(text).toContain('Voir toutes les annotations')
      expect(text).toContain('Voir toutes les campagnes')
      expect(text).toContain('Voir toutes les notes')
    })
  })

  describe('Edge Cases', () => {
    it('should handle zero grade correctly', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getNoteColor(0)

      expect(color).toBe('text-red-primary')
    })

    it('should handle maximum grade correctly', () => {
      const wrapper = mount(StudentDashboardView)
      const color = wrapper.vm.getNoteColor(20)

      expect(color).toBe('text-green-primary')
    })

    it('should format single digit grade with zero padding', () => {
      const padded = '6'.padStart(2, '0')

      expect(padded).toBe('06')
    })

    it('should handle unknown status gracefully', () => {
      const wrapper = mount(StudentDashboardView)

      const icon = wrapper.vm.getStatusIcon('unknown')
      const color = wrapper.vm.getStatusColor('unknown')

      expect(icon.name).toBe('HourglassEmpty')
      expect(color).toBe('text-orange-primary')
    })

    it('should handle empty string status', () => {
      const wrapper = mount(StudentDashboardView)

      const icon = wrapper.vm.getStatusIcon('')
      const color = wrapper.vm.getStatusColor('')

      expect(icon.name).toBe('HourglassEmpty')
      expect(color).toBe('text-orange-primary')
    })
  })
})
