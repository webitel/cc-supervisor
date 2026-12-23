const destroy = vi.fn();
const reload = vi.fn();

vi.mock('webitel-sdk', () => ({
	Client: class {
		callStore = {};
		spyScreenSessions = [];
		on = vi.fn();
		connect = vi.fn();
		auth = vi.fn();
		off = vi.fn();
		destroy = destroy;
	},
}));

const changeStorage = async () => {
	window.dispatchEvent(new Event('storage'));
	await new Promise((resolve) => setTimeout(resolve));
};

describe('call web socket session', () => {
	beforeAll(async () => {
		vi.spyOn(window.location, 'reload').mockImplementation(reload);
		localStorage.setItem('access-token', 'first');
		const { getCliInstance } = await import('../callWSConnection');
		await getCliInstance();
	});

	afterAll(() => {
		localStorage.removeItem('access-token');
	});

	it('stays while the token is the same', async () => {
		await changeStorage();

		expect(destroy).not.toHaveBeenCalled();
		expect(reload).not.toHaveBeenCalled();
	});

	it('is closed and the page reloaded when the token is removed', async () => {
		localStorage.removeItem('access-token');

		await changeStorage();

		expect(destroy).toHaveBeenCalledTimes(1);
		expect(reload).toHaveBeenCalledTimes(1);
	});
});
