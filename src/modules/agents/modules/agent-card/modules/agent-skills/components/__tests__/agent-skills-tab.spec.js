import { createTestingPinia } from '@pinia/testing';
import { mount, shallowMount } from '@vue/test-utils';
import { AgentSkillsAPI } from '@webitel/api-services/api';
import { createPinia } from 'pinia';
import { ref } from 'vue';
import AgentSkillsTab from '../agent-skills-tab.vue';

const items = [];

vi.mock('@/app/composables/useUserAccessControl', () => ({
	useUserAccessControl: () => ({
		hasReadAccess: ref(true),
		hasCreateAccess: ref(true),
		hasUpdateAccess: ref(true),
		hasDeleteAccess: ref(true),
		hasSaveActionAccess: ref(true),
		disableUserInput: ref(false),
	}),
}));

vi.mock('vue-router', () => ({
	useRoute: () => ({
		params: {
			id: 1,
		},
	}),
	useRouter: () => ({
		push: vi.fn(),
	}),
}));

vi.spyOn(AgentSkillsAPI, 'getList').mockImplementation(() =>
	Promise.resolve({
		items,
	}),
);

describe('Agent skills tab', () => {
	let mountOptions = {};

	beforeEach(() => {
		mountOptions = {
			global: {
				plugins: [
					createTestingPinia({
						createSpy: vi.fn,
					}),
				],
			},
		};
	});

	it('renders a component', () => {
		const wrapper = shallowMount(AgentSkillsTab, mountOptions);
		expect(wrapper.exists()).toBe(true);
	});

	it('asks for confirmation before deleting a skill', async () => {
		vi.spyOn(AgentSkillsAPI, 'getList').mockResolvedValue({
			items: [
				{
					id: 1,
				},
			],
		});
		const deleteSkill = vi
			.spyOn(AgentSkillsAPI, 'delete')
			.mockResolvedValue({});
		const wrapper = mount(AgentSkillsTab, {
			global: {
				plugins: [
					createPinia(),
				],
				stubs: {
					SkillPopup: true,
					WtActionBar: true,
					WtPagination: true,
					DeleteConfirmationPopup: {
						name: 'delete-confirmation-popup',
						props: [
							'shown',
						],
						template: '<div />',
					},
					WtTable: {
						template:
							'<div><slot name="actions" :item="{ id: 1 }" :index="0" /></div>',
					},
					WtIconAction: {
						props: [
							'action',
						],
						emits: [
							'click',
						],
						template:
							'<button :data-action="action" @click="$emit(\'click\')" />',
					},
				},
			},
		});
		await vi.waitFor(() =>
			expect(wrapper.find('[data-action="delete"]').exists()).toBe(true),
		);

		await wrapper.find('[data-action="delete"]').trigger('click');

		expect(deleteSkill).not.toHaveBeenCalled();
		expect(
			wrapper
				.findComponent({
					name: 'delete-confirmation-popup',
				})
				.props('shown'),
		).toBe(true);
	});
});
