import { useTableAutoRefresh } from '../useTableAutoRefresh';

describe('useTableAutoRefresh', () => {
	afterEach(() => {
		localStorage.removeItem('auto-refresh');
		vi.restoreAllMocks();
	});

	it.each([
		[
			'1',
			5000,
		],
		[
			'-100',
			5000,
		],
		[
			'10000',
			10000,
		],
	])('uses at least five seconds for %s', (stored, expected) => {
		const setInterval = vi.spyOn(window, 'setInterval');
		localStorage.setItem('auto-refresh', stored);
		const { setAutoRefresh, clearAutoRefresh } = useTableAutoRefresh(vi.fn());

		setAutoRefresh();
		clearAutoRefresh();

		expect(setInterval).toHaveBeenCalledWith(expect.any(Function), expected);
	});
});
