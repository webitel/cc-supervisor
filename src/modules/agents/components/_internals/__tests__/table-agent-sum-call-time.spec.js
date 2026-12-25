import { shallowMount } from '@vue/test-utils';

import TableAgentSumCallTime from '../table-templates/table-agent-sum-call-time.vue';

const hasAccess = vi.fn();

vi.mock('../../../../userinfo/store/userInfoStore', () => ({
	useUserinfoStore: () => ({
		hasSpecialGlobalActionAccess: hasAccess,
	}),
}));

const mountCell = () =>
	shallowMount(TableAgentSumCallTime, {
		props: {
			item: {
				activeCallId: '1',
			},
		},
	});

describe('Agents table call time', () => {
	it('shows the listen button with the eavesdrop right', () => {
		hasAccess.mockReturnValue(true);

		expect(mountCell().find('wt-icon-btn-stub').exists()).toBe(true);
	});

	it('hides the listen button without the eavesdrop right', () => {
		hasAccess.mockReturnValue(false);

		expect(mountCell().find('wt-icon-btn-stub').exists()).toBe(false);
	});
});
