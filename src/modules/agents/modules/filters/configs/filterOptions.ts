import { UserStatus } from '@webitel/api-services/enums';
import {
	createFilterConfig,
	type FilterConfigDefinition,
	FilterOption,
} from '@webitel/ui-datalist/filters';

export const filtersOptions: FilterConfigDefinition[] = [
	createFilterConfig({
		name: FilterOption.AgentStatus,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Queue,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Skill,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Team,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Supervisor,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Auditor,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.Region,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.UtilizationProgress,
		showFilterName: true,
	}),
	createFilterConfig({
		name: FilterOption.UserStatus,
		showFilterName: true,
		notDeletable: true,
	}),
];

export const defaultUserStatusFilter = () => ({
	name: FilterOption.UserStatus,
	value: UserStatus.Active,
});
