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
    <template #header="{ selected, loadDataList, askDeleteConfirmation, handleDelete, isListEmpty }">
      <header class="agent-pdfs-tab__title table-title">
        <h3 class="table-title__title">
          {{ t('objects.agentPdfs.pdfs', 2) }}
        </h3>
        <wt-action-bar
          :include="[IconAction.DOWNLOAD, IconAction.FILTERS, IconAction.REFRESH, IconAction.DELETE]"
          :disabled:delete="!selected.length || !hasDeleteAccess"
          @click:refresh="loadDataList"
          @click:download="downloadArchive({ selected, filtersManager })"
          @click:delete="
            askDeleteConfirmation({
              deleted: selected,
              callback: () => handleDelete(selected),
            })
          "
        >
          <template #download="{ action, onClick }">
            <wt-loader
              v-if="isDownloadingArchive"
              :size="ComponentSize.SM"
            />
            <wt-icon-action
              v-else
              :action="action"
              :disabled="isListEmpty"
              @click="onClick"
            />
          </template>
          <template #filters>
            <wt-badge>
              <wt-icon-action
                action="filters"
                @click="emit('toggle-filter')"
              />
            </wt-badge>
          </template>
        </wt-action-bar>
      </header>
    </template>
  </agent-pdfs-tab-sdk>
</template>

<script lang="ts" setup>
import { FileServicesAPI, PdfServicesAPI } from '@webitel/api-services/api';
import { WebitelMediaExporterExportRecord } from '@webitel/api-services/gen/models';
import { ComponentSize, IconAction, WtObject } from '@webitel/ui-sdk/enums';
import AgentPdfsTabSdk from '@webitel/ui-sdk/src/modules/AgentPdfs/components/agent-pdfs-tab.vue';
import { storeToRefs } from 'pinia';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { useUserAccessControl } from '../../../../../../../app/composables/useUserAccessControl';
import { getMediaUrlAuth } from '../../../../../../../app/scripts/getMediaUrlAuth';
import { useDownloadArchive } from '../../../../../composables/useDownloadArchive';
import { useAgentPdfsTableStore } from '../stores/datalist/pdfs';

const emit = defineEmits<{
	'toggle-filter': [];
}>();

const { t } = useI18n();

const { hasDeleteAccess } = useUserAccessControl(WtObject.ScreenRecordings);

const route = useRoute();
const agentId = route.params.id as string;

const agentPdfsTableStore = useAgentPdfsTableStore();
const { filtersManager } = storeToRefs(agentPdfsTableStore);

/* [Claude] own archive download: the sdk tab's built-in one targets the call (History) endpoint */
const { isDownloadingArchive, downloadArchive } = useDownloadArchive({
	apiMethod: PdfServicesAPI.downloadPdfArchive,
	agentId,
	filenamePrefix: 'pdfs',
	fileIdKey: 'fileId',
});

const handleDeleteItem = (item: WebitelMediaExporterExportRecord) => {
	return FileServicesAPI.deleteScreenRecordingsByAgent({
		id: item.fileId,
		agentId: agentId,
	});
};
</script>

<style scoped>
.agent-pdfs-tab__title {
  padding: var(--spacing-xs);
  margin: 0;
}
</style>