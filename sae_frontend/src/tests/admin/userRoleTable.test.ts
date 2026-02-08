import { mount, VueWrapper } from '@vue/test-utils';
import UserTable from '@/components/admin/UserRoleTable.vue';
import AccessModal from "@/components/admin/AccessModal.vue";

interface User {
  name: string;
  email: string;
  roles: string[];
  status: string;
  lastAccess: string;
}

type UserTableInstance = InstanceType<typeof UserTable>;

describe('UserTable.vue', () => {
  let wrapper: VueWrapper<UserTableInstance>;
  const users: User[] = [
    { name: 'Alice', email: 'alice@example.com', roles: ['Admin'], status: 'Actif', lastAccess: '2026-01-01' },
    { name: 'Bob', email: 'bob@example.com', roles: ['User'], status: 'Inactif', lastAccess: '2026-01-02' },
  ];

  beforeEach(() => {
    wrapper = mount(UserTable, {
      props: {
        data: users,
        selectedRole: 'admin'
      },
      global: {
        stubs: {
          AccessModal: true,
          RoleRightModal: true,
          Edit: { template: '<span />' },
          Delete: { template: '<span />' }
        }
      }
    });
  });

  afterEach(() => {
    if (wrapper) {
      wrapper.unmount();
    }
  });

  it('initializes localData from props', () => {

    expect(wrapper.vm.localData.length).toBe(users.length);
    expect(wrapper.vm.localData[0].name).toBe('Alice');
  });

  it('renders table headers correctly', () => {
    const headers = wrapper.findAll('thead th');
    const headerTexts = headers.map((h) => h.text().replace(/\s+/g, ' ').trim());
    expect(headerTexts).toContain('Rôles');
    expect(headerTexts).toContain('Status');
    expect(headerTexts).toContain('Dernier accès');
    expect(headerTexts).toContain('Actions');
  });

  it('renders all users in table', () => {
    const rows = wrapper.findAll('tbody tr');
    expect(rows.length).toBe(users.length);
    expect(rows[0].text()).toContain('Alice');
    expect(rows[1].text()).toContain('Bob');
  });

  it('applies correct status classes', () => {
    const statusSpans = wrapper.findAll('tbody tr td span')
      .filter((span) => span.text() === 'Actif' || span.text() === 'Inactif');

    expect(statusSpans[0].classes()).toContain('bg-green-secondary');
    expect(statusSpans[1].classes()).toContain('bg-orange-light');
  });

  it('opens AccessModal when header Edit button is clicked', async () => {
    const actionHeaderButton = wrapper.find('thead th button');
    await actionHeaderButton.trigger('click');

    expect(wrapper.vm.showAccessModal).toBe(true);
    expect(wrapper.vm.selectedUser).toBeNull();
  });

  it('closes AccessModal when modal emits close', async () => {
    wrapper.vm.showAccessModal = true;
    await wrapper.vm.$nextTick();

    const modal = wrapper.findComponent(AccessModal);
    modal.vm.$emit('close');
    expect(wrapper.vm.showAccessModal).toBe(false);
  });


  it('updates localData if props.data changes', async () => {
    const newUsers = [{ name: 'Charlie', email: 'charlie@example.com', roles: ['Admin'], status: 'Actif', lastAccess: '2026-01-03' }];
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

