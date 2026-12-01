<template>
  <section class="table-section">
    <!-- [Claude] tab actions, teleported into the agent card action bar [WTEL-10796](https://webitel.atlassian.net/browse/WTEL-10796) -->
    <wt-action-bar-new-actions>
      <wt-table-column-select
        :headers="headers"
        @change="updateShownHeaders"
      />
      <wt-badge :hidden="!hasFilters">
        <wt-icon-action
          action="filters"
          @click="emit('toggle-filter')"
        />
      </wt-badge>
      <wt-icon-action
        action="refresh"
        @click="loadDataList"
      />
    </wt-action-bar-new-actions>

    <wt-empty
      v-if="showEmpty"
      :image="imageEmpty"
      :text="textEmpty"
    />
    <wt-loader v-show="isLoading" />

    <div
      v-if="!showEmpty && dataList?.length"
      v-show="!isLoading"
      class="table-section__table-wrapper"
    >
      <wt-table
        :headers="headers"
        :data="dataList"
        :selectable="false"
        :grid-actions="false"
        sortable
        resizable-columns
        reorderable-columns
        @sort="updateSort"
        @column-resize="columnResize"
        @column-reorder="columnReorder"
      >
        <template #state="{ item }">
          <table-agent-state :item="item" />
        </template>
      </wt-table>

      <wt-pagination
        :next="next"
        :prev="page > 1"
        :size="size"
        debounce
        @change="updateSize"
        @next="updatePage(page + 1)"
        @prev="updatePage(page - 1)"
      />
    </div>
  </section>
</template>

<script lang="ts" setup>
import { FilterOption } from '@webitel/ui-datalist/filters';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { storeToRefs } from 'pinia';
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { defaultJoinedAtFilter } from '../modules/filters/configs/filterOptions';
import {
	agentStatusHistoryAgentId,
	useAgentStatusHistoryTableStore,
} from '../stores/datalist/agent-status-history';
import TableAgentState from './_internals/table-templates/table-agent-state.vue';

const emit = defineEmits<{
	'toggle-filter': [];
}>();

const route = useRoute();

const tableStore = useAgentStatusHistoryTableStore();

const {
	dataList,
	error,
	isLoading,
	page,
	size,
	next,
	headers,
	filtersManager,
} = storeToRefs(tableStore);

const hasFilters = computed(
	() => filtersManager.value.getFiltersList()?.length,
);

const {
	initialize,
	loadDataList,
	updatePage,
	updateSize,
	updateSort,
	updateShownHeaders,
	columnResize,
	columnReorder,
	hasFilter,
	addFilter,
} = tableStore;

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
} = useTableEmpty({
	dataList,
	error,
	filters: computed(() => filtersManager.value.getAllValues()),
	isLoading,
});

agentStatusHistoryAgentId.value = route.params.id as string;
if (!hasFilter(FilterOption.JoinedAt)) {
	addFilter(defaultJoinedAtFilter());
}
initialize({
	parentId: route.params.id as string,
});
</script>

<style scoped>

.wt-action-bar {
  margin-left: auto;
}
</style>
