<template>
	<div class="agent-info-form-wrapper">
		<div class="agent-info-form-header">
			<div class="agent-info-form-header-title table-title__title">
				{{ $t('reusable.generalInfo') }}
			</div>
		</div>
		<form class="agent-info-form wt-scrollbar">
			<wt-single-select
				:model-value="agent.team"
				:v="agentValidation.team"
				:label="$t('objects.team')"
				:search-method="TeamsAPI.getList"
				:disabled="disableAgentCardInput || !hasTeamReadAccess"
				required
				@update:model-value="setItemProp({ prop: 'team', value: $event })"
			/>
			<wt-multi-select
				v-if="!isSupervisor"
				:model-value="agent.supervisor"
				:label="$t('objects.supervisor')"
				:search-method="AgentsAPI.getSupervisorOptions"
				:disabled="disableAgentCardInput || !hasSupervisorReadAccess"
				@update:model-value="setItemProp({ prop: 'supervisor', value: $event })"
			/>
			<wt-multi-select
				:model-value="agent.auditor"
				:label="$t('objects.auditor')"
				:search-method="UsersAPI.getLookup"
				:disabled="disableAgentCardInput || !hasAuditorReadAccess"
				@update:model-value="setItemProp({ prop: 'auditor', value: $event })"
			/>
			<wt-single-select
				:model-value="agent.region"
				:label="$t('objects.region')"
				:search-method="RegionsAPI.getList"
				:disabled="disableAgentCardInput || !hasRegionReadAccess"
				@update:model-value="setItemProp({ prop: 'region', value: $event })"
			/>
			<wt-input-number
				:model-value="agent.progressiveCount"
				:v="agentValidation.progressiveCount"
				:label="$t('objects.queue.progressiveCount')"
				:disabled="disableAgentCardInput"
				@update:model-value="setItemProp({ prop: 'progressiveCount', value: $event })"
			/>
			<wt-input-number
				:model-value="agent.chatCount"
				:label="$t('pages.card.chatCount')"
				:disabled="disableAgentCardInput"
				@update:model-value="setItemProp({ prop: 'chatCount', value: $event })"
			/>
			<wt-button
				:disabled="disabledSave || !hasSaveActionAccess"
				@click="save"
			>{{ $t('defaults.save') }}</wt-button>
		</form>
	</div>
</template>

<script lang="ts" setup>
import { type BaseValidation, useVuelidate } from '@vuelidate/core';
import { minValue, required } from '@vuelidate/validators';
import {
	AgentsAPI,
	RegionsAPI,
	TeamsAPI,
	UsersAPI,
} from '@webitel/api-services/api';
import { WtObject } from '@webitel/ui-sdk/enums';
import { storeToRefs } from 'pinia';
import { computed } from 'vue';

import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import { useDisableAgentCardInput } from '../../../composables/useDisableAgentCardInput';
import { useAgentEditStore } from '../stores/agentEditStore';

const agentEditStore = useAgentEditStore();
const { agent } = storeToRefs(agentEditStore);
const {
	loadAgent,
	setAgentProperty: setItemProp,
	updateAgent: save,
} = agentEditStore;

const v$ = useVuelidate(
	{
		agent: {
			team: {
				required,
			},
			progressiveCount: {
				minValue: minValue(1),
			},
		},
	},
	{
		agent,
	},
	{
		$stopPropagation: true,
		$autoDirty: true,
	},
);

// [Claude] vuelidate infers nested results as `undefined` when rules are passed explicitly
const agentValidation = computed(
	() => v$.value.agent as Record<'team' | 'progressiveCount', BaseValidation>,
);

const { hasSaveActionAccess } = useUserAccessControl();
const { disableAgentCardInput } = useDisableAgentCardInput();

const { hasReadAccess: hasTeamReadAccess } = useUserAccessControl(
	WtObject.Team,
);
const { hasReadAccess: hasAuditorReadAccess } = useUserAccessControl(
	WtObject.User,
);
const { hasReadAccess: hasSupervisorReadAccess } = useUserAccessControl(
	WtObject.Agent,
);
const { hasReadAccess: hasRegionReadAccess } = useUserAccessControl(
	WtObject.Region,
);

const isSupervisor = computed(() => agent.value?.isSupervisor);

const disabledSave = computed(() => !agent.value._dirty || v$.value.$invalid);

loadAgent();
</script>

<style scoped>
.agent-info-form-wrapper {
	display: flex;
	flex-direction: column;
}

.agent-info-form-header {
	margin-top: var(--spacing-xs);
	padding-inline: var(--spacing-xs);
}

.agent-info-form {
	display: flex;
	flex-direction: column;
	gap: var(--spacing-xs);
  padding: var(--spacing-xs);
  overflow: auto;

  .wt-button {
    display: block;
    margin-left: auto;
  }
}
</style>
