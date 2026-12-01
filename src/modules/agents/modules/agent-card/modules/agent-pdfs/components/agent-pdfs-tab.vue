<template>
  <agent-pdfs-tab-sdk
    :store="agentPdfsTableStore"
    entity-id-key="agentId"
    :entity-id-value="agentId"
    is-created-at-filter
    :access="{
      delete: hasDeleteAccess,
    }"
    :on-delete-item="handleDeleteItem"
    :get-media-url-auth="getMediaUrlAuth"
  >
    <template #header="{ selected, loadDataList, askDeleteConfirmation, handleDelete }">
      <!-- [Claude] actions teleported into the agent card action bar; data comes from the slot scope [WTEL-10796](https://webitel.atlassian.net/browse/WTEL-10796) -->
      <wt-action-bar-new-actions>
        <wt-badge>
          <wt-icon-action
            action="filters"
            @click="emit('toggle-filter')"
          />
        </wt-badge>
        <wt-icon-action
          action="refresh"
          @click="loadDataList"
        />
        <wt-icon-action
          action="delete"
          :disabled="!selected.length || !hasDeleteAccess"
          @click="
            askDeleteConfirmation({
              deleted: selected,
              callback: () => handleDelete(selected),
            })
          "
        />
      </wt-action-bar-new-actions>
    </template>
  </agent-pdfs-tab-sdk>
</template>

<script lang="ts" setup>
import { FileServicesAPI } from '@webitel/api-services/api';
import { WebitelMediaExporterExportRecord } from '@webitel/api-services/gen/models';
import { WtObject } from '@webitel/ui-sdk/enums';
import AgentPdfsTabSdk from '@webitel/ui-sdk/src/modules/AgentPdfs/components/agent-pdfs-tab.vue';
import { useRoute } from 'vue-router';
import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import { getMediaUrlAuth } from '../../../../../../../app/scripts/getMediaUrlAuth';
import { useAgentPdfsTableStore } from '../stores/datalist/pdfs';

const emit = defineEmits<{
	'toggle-filter': [];
}>();

const { hasDeleteAccess } = useUserAccessControl(WtObject.ScreenRecordings);

const route = useRoute();
const agentId = route.params.id as string;

const agentPdfsTableStore = useAgentPdfsTableStore();

const handleDeleteItem = (item: WebitelMediaExporterExportRecord) => {
	return FileServicesAPI.deleteScreenRecordingsByAgent({
		id: item.fileId,
		agentId: agentId,
	});
};
</script>

