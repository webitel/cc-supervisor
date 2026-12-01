<template>
  <section class="table-section">
    <!-- [Claude] tab actions, teleported into the agent card action bar [WTEL-10796](https://webitel.atlassian.net/browse/WTEL-10796) -->
    <wt-action-bar-new-actions>
      <wt-icon-action
        action="add"
        :disabled="disableUserInput || !hasSkillReadAccess"
        @click="setSkillId('new')"
      />
      <wt-table-column-select
        :headers="headers"
        @change="updateShownHeaders"
      />
      <wt-icon-action
        action="refresh"
        @click="loadDataList"
      />
    </wt-action-bar-new-actions>
    <skill-popup @saved="loadDataList" />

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
        sortable
        resizable-columns
        reorderable-columns
        @sort="updateSort"
        @column-resize="columnResize"
        @column-reorder="columnReorder"
      >
        <template #skill="{ item }">
          <div v-if="item.skill">
            {{ item.skill.name }}
          </div>
        </template>
        <template #enabled="{ item, index }">
          <wt-switcher
            :disabled="disableUserInput"
            :model-value="item.enabled"
            @update:model-value="patchItemProperty({ index, path: 'enabled', value: $event })"
          />
        </template>
        <template #actions="{ item, index }">
          <wt-icon-action
            action="edit"
            :disabled="disableUserInput || !hasSkillReadAccess"
            @click="setSkillId(item.id)"
          />
          <wt-icon-action
            action="delete"
            :disabled="disableUserInput"
            @click="deleteEls([dataList[index]])"
          />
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
import { WtObject } from '@webitel/ui-sdk/enums';
import { useTableEmpty } from '@webitel/ui-sdk/src/modules/TableComponentModule/composables/useTableEmpty';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';

import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import { useAgentSkillsTableStore } from '../stores/datalist/agent-skills';
import SkillPopup from './agent-skill-popup.vue';

const route = useRoute();
const router = useRouter();

const { disableUserInput } = useUserAccessControl();
const { hasReadAccess: hasSkillReadAccess } = useUserAccessControl(
	WtObject.Skill,
);

const tableStore = useAgentSkillsTableStore();

const { dataList, error, isLoading, page, size, next, headers } =
	storeToRefs(tableStore);

const {
	initialize,
	loadDataList,
	updatePage,
	updateSize,
	updateSort,
	updateShownHeaders,
	columnResize,
	columnReorder,
	patchItemProperty,
	deleteEls,
} = tableStore;

const {
	showEmpty,
	image: imageEmpty,
	text: textEmpty,
} = useTableEmpty({
	dataList,
	error,
	isLoading,
});

const setSkillId = (id: string) => {
	router.push({
		params: {
			skillId: id,
		},
	});
};

initialize({
	parentId: route.params.id as string,
});
</script>

<style scoped>

.wt-action-bar {
  margin-left: auto;
}
</style>
