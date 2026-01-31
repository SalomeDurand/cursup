import { mount, VueWrapper } from '@vue/test-utils';
import UserTable from '@/components/admin/UserRoleTable.vue';
import AccessModal from '@/components/admin/AccessModal.vue';

interface User {
  name: string;
  email: string;
  role: string;
  status: string;
  lastAccess: string;
}

describe('UserTable.vue', () => {
  let wrapper: VueWrapper<InstanceType<typeof UserTable>>
  const users: User[] = [
    { name: 'Alice', email: 'alice@example.com', role: 'Admin', status: 'Actif', lastAccess: '2026-01-01' },
    { name: 'Bob', email: 'bob@example.com', role: 'User', status: 'Inactif', lastAccess: '2026-01-02' },
  ];

  beforeEach(() => {
    wrapper = mount(UserTable, {
      props: { data: users },
      global: {
        stubs: { AccessModal: true } // stub le modal pour tests
      }
    });
  });

  afterEach(() => {
    wrapper.unmount();
  });

  it('initializes localData from props', () => {
    expect(wrapper.vm.localData.length).toBe(users.length);
    expect(wrapper.vm.localData[0].name).toBe('Alice');
  });

  it('renders table headers correctly', () => {
    const headers = wrapper.findAll('thead th');
    expect(headers.map(h => h.text())).toEqual(['Utilisateur', 'Rôles', 'Status', 'Dernier accès', 'Actions']);
  });

  it('renders all users in table', () => {
    const rows = wrapper.findAll('tbody tr');
    expect(rows.length).toBe(users.length);
    expect(rows[0].text()).toContain('Alice');
    expect(rows[1].text()).toContain('Bob');
  });

  it('applies correct status classes', () => {
    const statusSpans = wrapper.findAll('tbody tr td span')
      .filter(span => span.text() === 'Actif' || span.text() === 'Inactif');

    expect(statusSpans[0].classes()).toContain('bg-green-secondary');
    expect(statusSpans[1].classes()).toContain('bg-orange-light');
  });

  it('opens AccessModal when Edit button is clicked', async () => {
    const editButtons = wrapper.findAll('button');
    await editButtons[0].trigger('click');

    expect(wrapper.vm.showAccessModal).toBe(true)
    expect(wrapper.vm.selectedUser).not.toBeNull()
    expect(wrapper.vm.selectedUser!.name).toBe('Alice');
  });

  it('closes AccessModal when modal emits close', async () => {
    wrapper.vm.showAccessModal = true;
    await wrapper.vm.$nextTick();

    wrapper.findComponent(AccessModal).vm.$emit('close');
    expect(wrapper.vm.showAccessModal).toBe(false);
  });

  it('updates localData if props.data changes', async () => {
    const newUsers = [{ name: 'Charlie', email: 'charlie@example.com', role: 'Admin', status: 'Actif', lastAccess: '2026-01-03' }];
    await wrapper.setProps({ data: newUsers });
    expect(wrapper.vm.localData[0].name).toBe('Charlie');
  });

  it('renders AccessModal only when showAccessModal is true', async () => {
    expect(wrapper.findComponent(AccessModal).exists()).toBe(false);
    wrapper.vm.showAccessModal = true;
    await wrapper.vm.$nextTick();
    expect(wrapper.findComponent(AccessModal).exists()).toBe(true);
  });
});
