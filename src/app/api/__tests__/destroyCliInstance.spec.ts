const { emit, clients } = vi.hoisted(() => ({
	emit: vi.fn(),
	clients: [] as {
		destroy: ReturnType<typeof vi.fn>;
		handlers: Record<string, () => void>;
	}[],
}));

vi.mock('@webitel/ui-sdk/scripts', () => ({
	eventBus: {
		$emit: emit,
	},
}));

vi.mock('../../locale/i18n', () => ({
	default: {
		global: {
			t: (key: string) => key,
		},
	},
}));

vi.mock('webitel-sdk', () => ({
	Client: class {
		callStore = {};
		spyScreenSessions = [];
		handlers: Record<string, () => void> = {};
		connect = vi.fn();
		auth = vi.fn();
		destroy = vi.fn(async () => this.handlers.disconnected?.());

		constructor() {
			clients.push(this);
		}

		on(event: string, handler: () => void) {
			this.handlers[event] = handler;
		}

		off(event: string) {
			delete this.handlers[event];
		}
	},
}));

const load = () => import('../callWSConnection');

describe('destroyCliInstance', () => {
	beforeEach(() => {
		vi.resetModules();
		emit.mockClear();
		clients.length = 0;
	});

	it('creates nothing when there is no client', async () => {
		const { destroyCliInstance } = await load();

		await destroyCliInstance();

		expect(clients).toHaveLength(0);
	});

	it('destroys the client without a disconnect notification', async () => {
		const { getCliInstance, getIsSocketConnected, destroyCliInstance } =
			await load();
		await getCliInstance();

		await destroyCliInstance();

		expect(clients[0].destroy).toHaveBeenCalledTimes(1);
		expect(getIsSocketConnected()).toBe(false);
		expect(emit).not.toHaveBeenCalled();
	});

	it('destroys a client that is still being created', async () => {
		const { getCliInstance, destroyCliInstance } = await load();
		const creating = getCliInstance();

		await destroyCliInstance();
		await creating;

		expect(clients[0].destroy).toHaveBeenCalledTimes(1);
	});

	it('gives a new client after the previous one is destroyed', async () => {
		const { getCliInstance, destroyCliInstance } = await load();
		const first = await getCliInstance();
		await destroyCliInstance();

		const second = await getCliInstance();

		expect(second).not.toBe(first);
		expect(clients).toHaveLength(2);
	});
});
