import { PdfServicesAPI } from '@webitel/api-services/api';
import { createTableStore } from '@webitel/ui-datalist';

import { useAgentCardStore } from '../../../../stores/agentCardStore';
import { AgentPdfsNamespace } from '../../namespace';
import { headers } from './_internals/headers';

export const useAgentPdfsTableStore = createTableStore(AgentPdfsNamespace, {
	apiModule: {
		...PdfServicesAPI,
		getList: (params: Record<string, unknown>) =>
			PdfServicesAPI.getList({
				...params,
				agentId: useAgentCardStore().agentId,
			}),
		delete: ({ id }) => PdfServicesAPI.delete(id),
	},
	headers,
	filtersManagerConfig: {
		isRestorableName: (name) => name !== 'agentId',
	},
});
