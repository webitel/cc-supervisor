import { SpecialGlobalAction } from '@webitel/ui-sdk/modules/Userinfo';
import { computed } from 'vue';

import { useUserinfoStore } from '../../userinfo/store/userInfoStore';

export const useEavesdropAccess = () => {
	const { hasSpecialGlobalActionAccess } = useUserinfoStore();

	const isEavesdropAllow = computed(() => {
		return hasSpecialGlobalActionAccess(SpecialGlobalAction.EavesdropCall);
	});

	return {
		isEavesdropAllow,
	};
};
