import {
	ActiveCallsAPI,
	FileServicesAPI,
	PdfServicesAPI,
} from '@webitel/api-services/api';
import { createPinia, setActivePinia } from 'pinia';

import {
	useActiveCallsTableStore,
	wrappedApiModule,
} from '../../../../../active-calls/stores/datalist/active-calls';
import { useAgentPdfsTableStore } from '../../modules/agent-pdfs/stores/datalist/pdfs';
import { useAgentScreenRecordingsTableStore } from '../../modules/agent-screen-recordings/stores/datalist/screen-recordings';
import { useAgentScreenshotsTableStore } from '../../modules/agent-screenshots/stores/datalist/screenshots';
import { useAgentCardStore } from '../agentCardStore';

const response = {
	items: [],
	next: false,
};

describe('agent card lists', () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		vi.restoreAllMocks();
		useAgentCardStore().setAgentId('1');
	});

	it.each([
		[
			'screenshots',
			useAgentScreenshotsTableStore,
			() => vi.spyOn(FileServicesAPI, 'getScreenRecordingsByAgent'),
			{
				agentId: '1',
				type: 'SCREENSHOT',
				channel: 'SCREENRECORDING',
			},
		],
		[
			'screen recordings',
			useAgentScreenRecordingsTableStore,
			() => vi.spyOn(FileServicesAPI, 'getScreenRecordingsByAgent'),
			{
				agentId: '1',
				type: 'SCREENSHARING',
				channel: 'SCREENRECORDING',
			},
		],
		[
			'pdfs',
			useAgentPdfsTableStore,
			() => vi.spyOn(PdfServicesAPI, 'getList'),
			{
				agentId: '1',
			},
		],
	])(
		'keeps the card scope of %s over restored filters',
		async (_name, useStore, spy, scope) => {
			const getList = spy().mockResolvedValue(response);
			const store = useStore();
			store.addFilter({
				name: 'agentId',
				value: '2',
			});
			store.addFilter({
				name: 'type',
				value: 'other',
			});
			store.addFilter({
				name: 'channel',
				value: 'other',
			});

			await store.loadDataList();

			expect(getList).toHaveBeenCalledWith(expect.objectContaining(scope));
		},
	);

	it('keeps active calls scoped to the own domain', async () => {
		const getList = vi
			.spyOn(ActiveCallsAPI, 'getList')
			.mockResolvedValue(response);

		await wrappedApiModule.getList({
			skipParent: false,
		});

		expect(getList).toHaveBeenCalledWith({
			skipParent: true,
		});
	});

	it.each([
		[
			'screenshots',
			useAgentScreenshotsTableStore,
			[
				'agentId',
				'type',
				'channel',
			],
		],
		[
			'screen recordings',
			useAgentScreenRecordingsTableStore,
			[
				'agentId',
				'type',
				'channel',
			],
		],
		[
			'pdfs',
			useAgentPdfsTableStore,
			[
				'agentId',
			],
		],
		[
			'active calls',
			useActiveCallsTableStore,
			[
				'skipParent',
			],
		],
	])('does not restore the fixed filters of %s', (_name, useStore, fixed) => {
		const store = useStore();

		store.filtersManager.fromString(
			JSON.stringify(
				Object.fromEntries(
					[
						...fixed,
						'search',
					].map((name) => [
						`${name}_val`,
						'2',
					]),
				),
			),
		);

		expect(store.filtersManager.getAllKeys()).toEqual([
			'search',
		]);
	});
});
