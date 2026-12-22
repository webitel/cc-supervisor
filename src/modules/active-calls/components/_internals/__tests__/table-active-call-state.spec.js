import { shallowMount } from '@vue/test-utils';

import TableActiveCallState from '../table-templates/table-active-call-state.vue';

const hasAccess = vi.fn();

vi.mock('../../../../userinfo/store/userInfoStore', () => ({
	useUserinfoStore: () => ({
		hasSpecialGlobalActionAccess: hasAccess,
	}),
}));

const mountCell = () =>
	shallowMount(TableActiveCallState, {
		props: {
			item: {
				id: '1',
				state: 'active',
			},
		},
	});

describe('Queues table Active Call State', () => {
	it('shows the listen button with the eavesdrop right', () => {
		hasAccess.mockReturnValue(true);

		const wrapper = mountCell();

		expect(wrapper.find('wt-icon-btn-stub').exists()).toBe(true);
		expect(hasAccess).toHaveBeenCalledWith('eavesdrop_call');
	});

	it('hides the listen button without the eavesdrop right', () => {
		hasAccess.mockReturnValue(false);

		const wrapper = mountCell();

		expect(wrapper.find('wt-icon-btn-stub').exists()).toBe(false);
	});
});
