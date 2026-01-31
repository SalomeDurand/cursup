import { mount, VueWrapper } from '@vue/test-utils';
import TicketTable from '@/components/admin/TicketTable.vue';
import type { Item } from '@/components/admin/TicketTable.vue'

const stubs = {
  Check: true,
  Progress: true,
  Delete: true,
  Warning: true,
  Pending: true,
  Sort: true,
  ChevronRight: true
};

describe('ItemTable.vue', () => {
  let wrapper: VueWrapper<InstanceType<typeof TicketTable>>;
  const headers = [
    { key: 'id', label: 'ID' },
    { key: 'objet', label: 'Objet' },
    { key: 'demandeur', label: 'Demandeur' },
    { key: 'status', label: 'Status' },
    { key: 'priorite', label: 'Priorité' },
    { key: 'assigne', label: 'Assigné' },
  ];

  const items: Item[] = [
    { id: '1', objet: 'Obj1', demandeur: 'Alice', status: 'Résolu', priorite: 'Haute', assigne: 'Bob', description: 'Desc1' },
    { id: '2', objet: 'Obj2', demandeur: 'Bob', status: 'En attente', priorite: 'Moyenne', assigne: 'Alice' },
    { id: '3', objet: 'Obj3', demandeur: 'Charlie', status: 'En cours', priorite: 'Basse', assigne: 'Eve', groupeMatiere: 'Math' },
  ];

  beforeEach(() => {
    wrapper = mount(TicketTable, {
      props: { data: items, headers },
      global: { stubs }
    });
  });

  afterEach(() => {
    wrapper.unmount();
  });

  it('initializes localData from props with detailVisible false', () => {
    expect(wrapper.vm.localData.length).toBe(items.length);
    expect(wrapper.vm.localData[0].id).toBe('1');
    expect(wrapper.vm.localData[0].detailVisible).toBe(false);
  });

  it('renders table headers correctly', () => {
    const ths = wrapper.findAll('thead th');
    const labels = ths.map(h => h.text().trim()).filter(t => t.length > 0);
    expect(labels).toContain('ID');
    expect(labels).toContain('Objet');
    expect(labels).toContain('Demandeur');
    expect(labels).toContain('Status');
  });

  it('renders all items', () => {
    const rows = wrapper.findAll('tbody tr');
    // On a 3 items et potentiellement 0-3 détails, donc vérifier au moins la longueur des lignes > 0
    expect(rows.length).toBeGreaterThanOrEqual(items.length);
    expect(rows[0].text()).toContain('Obj1');
    expect(rows[1].text()).toContain('Obj2');
  });

  it('applies correct status classes', () => {
    const statusSpans = wrapper.findAll('tbody tr td span');
    // Vérifie les classes dynamiques pour le premier et deuxième élément
    const statusClasses1 = statusSpans[0].classes();
    expect(statusClasses1).toContain('bg-green-50');
    expect(statusClasses1).toContain('text-green-primary');

    const statusClasses2 = statusSpans[1].classes();
    expect(statusClasses2).toContain('bg-red-50');
    expect(statusClasses2).toContain('text-red-primary');
  });

  it('toggleDetails toggles detailVisible', async () => {
    const firstItemId = wrapper.vm.localData[0].id;
    expect(wrapper.vm.localData[0].detailVisible).toBe(false);

    wrapper.vm.toggleDetails(firstItemId);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.localData[0].detailVisible).toBe(true);

    wrapper.vm.toggleDetails(firstItemId);
    await wrapper.vm.$nextTick();
    expect(wrapper.vm.localData[0].detailVisible).toBe(false);
  });

  it('renders detail row when detailVisible is true', async () => {
    wrapper.vm.localData[0].detailVisible = true;
    await wrapper.vm.$nextTick();

    const detailRow = wrapper.findAll('tbody tr.bg-gray-100');
    expect(detailRow.length).toBe(1);
    expect(detailRow[0].text()).toContain('Description:');
    expect(detailRow[0].text()).toContain('Desc1');
  });

  it('updates localData when props.data changes', async () => {
    const newItems: Item[] = [
      { id: '4', objet: 'Obj4', demandeur: 'David', status: 'Avertissement', priorite: 'Haute', assigne: 'Frank' }
    ];
    await wrapper.setProps({ data: newItems });
    expect(wrapper.vm.localData.length).toBe(1);
    expect(wrapper.vm.localData[0].id).toBe('4');
  });

  it('keeps detailVisible when updating props if id matches', async () => {
    wrapper.vm.localData[0].detailVisible = true;
    await wrapper.vm.$nextTick();

    const updatedItems: Item[] = [
      { id: '1', objet: 'Obj1 updated', demandeur: 'Alice', status: 'Résolu', priorite: 'Haute', assigne: 'Bob' }
    ];
    await wrapper.setProps({ data: updatedItems });
    expect(wrapper.vm.localData[0].detailVisible).toBe(true);
    expect(wrapper.vm.localData[0].objet).toBe('Obj1 updated');
  });
});
