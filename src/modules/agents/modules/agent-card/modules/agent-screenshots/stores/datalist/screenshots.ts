import { FileServicesAPI } from '@webitel/api-services/api';
import {
	StorageScreenrecordingChannel,
	StorageScreenrecordingType,
} from '@webitel/api-services/gen/models';
import { createTableStore } from '@webitel/ui-datalist';

import { useAgentCardStore } from '../../../../stores/agentCardStore';
import { AgentScreenshotsNamespace } from '../../namespace';
import { headers } from './_internals/headers';

export const useAgentScreenshotsTableStore = createTableStore(
	AgentScreenshotsNamespace,
	{
		apiModule: {
			getList: (params: Record<string, unknown>) =>
				FileServicesAPI.getScreenRecordingsByAgent({
					...params,
					agentId: useAgentCardStore().agentId,
					type: StorageScreenrecordingType.Screenshot,
					channel: StorageScreenrecordingChannel.Screenrecording,
				}),
		},
		headers,
		filtersManagerConfig: {
			isRestorableName: (name) =>
				![
					'agentId',
					'type',
					'channel',
				].includes(name),
		},
	},
);
