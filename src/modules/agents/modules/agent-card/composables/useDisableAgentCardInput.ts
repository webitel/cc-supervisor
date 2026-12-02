import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { useUserAccessControl } from '../../../../../app/composables/useUserAccessControl';
import { useAgentCardStore } from '../stores/agentCardStore';

/**
 * [Claude] Agent card inputs are locked without edit access or when the
 * agent's user is deactivated. The status comes from the agent card store,
 * the same source the agent panel uses, so every tab agrees.
 */
export const useDisableAgentCardInput = (
	...accessControlArgs: Parameters<typeof useUserAccessControl>
) => {
	const { disableUserInput } = useUserAccessControl(...accessControlArgs);

	const agentCardStore = useAgentCardStore();
	const { agent } = storeToRefs(agentCardStore);

	const disableAgentCardInput = computed(
		() => disableUserInput.value || !!agent.value?.userDeactivated,
	);

	return {
		disableAgentCardInput,
	};
};
