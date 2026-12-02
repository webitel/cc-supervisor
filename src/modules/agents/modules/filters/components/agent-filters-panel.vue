<template>
  <table-filters-panel
    :filters-manager="filtersManager"
    :filter-options="filtersOptions"
    :has-read-access="hasReadAccess"
    static-mode
    @filter:add="addFilter"
    @filter:update="updateFilter"
    @filter:delete="deleteFilter"
    @filter:reset-all="resetFilters"
  />
</template>

<script lang="ts" setup>
import {
	FilterOption,
	TableFiltersPanelComponent as TableFiltersPanel,
} from '@webitel/ui-datalist/filters';
import { storeToRefs } from 'pinia';

import { useUserinfoStore } from '../../../../userinfo/store/userInfoStore';
import { useAgentsTableStore } from '../../../stores/datalist/agents';
import {
	defaultUserStatusFilter,
	filtersOptions,
} from '../configs/filterOptions';

const userinfoStore = useUserinfoStore();
const { hasReadAccess } = userinfoStore;

const tableStore = useAgentsTableStore();
const { filtersManager } = storeToRefs(tableStore);

const { addFilter, updateFilter, deleteFilter } = tableStore;

const resetFilters = () => {
	filtersManager.value.reset({
		exclude: [
			FilterOption.UserStatus,
		],
	});
	filtersManager.value.updateFilter(defaultUserStatusFilter());
};
</script>
