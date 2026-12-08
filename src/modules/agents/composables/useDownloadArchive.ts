import {
	downloadFile as downloadArchiveFile,
	FileFormat,
	normalizeDatetimeRange,
} from '@webitel/api-services/scripts';
import {
	FilterOption,
	type IFiltersManager,
} from '@webitel/ui-datalist/filters';
import { useDownloadAction } from '@webitel/ui-sdk/composables';

type DownloadArchiveApiMethod = (params: {
	agentId: string;
	fileIds?: (string | number)[];
	from?: string | number;
	to?: string | number;
}) => Promise<unknown>;

export function useDownloadArchive({
	apiMethod,
	agentId,
	filenamePrefix,
	fileIdKey = 'id',
}: {
	apiMethod: DownloadArchiveApiMethod;
	agentId: string;
	filenamePrefix: string;
	/** [Claude] row field holding the storage file id: `id` for screenshots/videos, `fileId` for PDF exports */
	fileIdKey?: string;
}) {
	const { isLoading: isDownloadingArchive, runDownload } = useDownloadAction();

	const downloadArchive = ({
		selected,
		filtersManager,
	}: {
		selected: object[];
		filtersManager: IFiltersManager;
	}) =>
		runDownload(async () => {
			const fileIds = selected.length
				? selected.map(
						(item) => (item as Record<string, unknown>)[fileIdKey] as string,
					)
				: undefined;

			const uploadedAt = fileIds
				? undefined
				: normalizeDatetimeRange(
						filtersManager.filters.get(FilterOption.UploadedAt)
							?.value as Parameters<typeof normalizeDatetimeRange>[0],
					);

			const response = await apiMethod({
				agentId,
				fileIds,
				from: uploadedAt?.from,
				to: uploadedAt?.to,
			});

			downloadArchiveFile({
				response,
				fileFormat: FileFormat.ZIP,
				filename: `${filenamePrefix}-${agentId}`,
			});
		});

	return {
		isDownloadingArchive,
		downloadArchive,
	};
}
