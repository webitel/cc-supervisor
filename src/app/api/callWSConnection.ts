import { eventBus } from '@webitel/ui-sdk/scripts';
import { reactive, shallowReactive } from 'vue';
import { Client } from 'webitel-sdk';

import packageJson from '../../../package.json' with { type: 'json' };
import i18n from '../locale/i18n';

const { hostname, protocol } = window.location;
const origin = `${protocol}//${hostname}`.replace(/^http/, 'ws');
const BASE_URL = import.meta.env.PROD
	? `${origin}/ws`
	: import.meta.env.VITE_WEB_SOCKET_URL;

// [Claude] the members of the SDK's `SpyScreen` the app uses; the class isn't exported from `webitel-sdk`
export interface SpyScreenSession {
	id: string;
	toUserId: number;
	recordings: boolean;
	close: () => void;
	screenshot: () => Promise<object>;
	startRecord: () => Promise<object>;
	stopRecord: () => Promise<object>;
}

// [Claude] the SDK declares `spyScreenSessions` private, but screen sharing reads it directly
export type SupervisorClient = Omit<Client, 'spyScreenSessions'> & {
	spyScreenSessions: SpyScreenSession[];
};

declare global {
	interface Window {
		// [Claude] exposed for debugging from the browser console
		cli?: SupervisorClient;
	}
}

let cliInstance: Promise<SupervisorClient> | null = null;
// Prevents duplicate toasts when SDK emits disconnect more than once
// during reconnect/teardown cycles.
let isDisconnectNotificationShown = false;
let isSocketConnected = false;
let sessionToken: string | null = null;

const notifyDisconnected = () => {
	isSocketConnected = false;
	if (isDisconnectNotificationShown) return;
	isDisconnectNotificationShown = true;
	eventBus.$emit('notification', {
		type: 'error',
		text: i18n.global.t('errorNotifications.websocketDisconnect'),
	});
};

const createCliInstance = async () => {
	const token = localStorage.getItem('access-token');
	sessionToken = token;
	// Reset guard for each new client lifecycle.
	isDisconnectNotificationShown = false;

	const config = {
		endpoint: BASE_URL,
		registerWebDevice: true,
		token,
		userAgent: `webitel-supervisor.${packageJson.version}`,
	};

	// why reactive? https://github.com/vuejs/core/discussions/7811#discussioncomment-5181921
	const cli = shallowReactive(new Client(config));

	// why reactive? https://github.com/vuejs/core/discussions/7811#discussioncomment-5181921
	// cli.conversationStore = reactive(cli.conversationStore);
	// biome-ignore lint/complexity/useLiteralKeys: [Claude] the SDK declares this store private, dot access fails the typecheck
	cli['callStore'] = reactive(cli['callStore']);
	// biome-ignore lint/complexity/useLiteralKeys: [Claude] the SDK declares this store private, dot access fails the typecheck
	cli['spyScreenSessions'] = reactive(cli['spyScreenSessions']);
	// cli.jobStore = reactive(cli.jobStore);

	cli.on('disconnected', notifyDisconnected);
	cli.on('connected', () => {
		isSocketConnected = true;
	});

	await cli.connect();
	await cli.auth();
	isSocketConnected = true;
	const supervisorCli = cli as unknown as SupervisorClient;
	if (import.meta.env.DEV) window.cli = supervisorCli;
	return supervisorCli;
};

export const getIsSocketConnected = () => isSocketConnected;

export const getCliInstance = async () => {
	if (!cliInstance) {
		cliInstance = createCliInstance().catch((err) => {
			cliInstance = null;
			throw err;
		});
	}
	return cliInstance;
};

export const destroyCliInstance = async () => {
	if (!cliInstance) return;
	const instance = cliInstance;
	cliInstance = null;
	try {
		const cli = await instance;
		cli.off('disconnected', notifyDisconnected);
		isSocketConnected = false;
		await cli.destroy();
	} catch (err) {
		console.error(err);
	}
};

const closeSessionOnTokenChange = async () => {
	if (!cliInstance) return;
	if (localStorage.getItem('access-token') === sessionToken) return;
	await destroyCliInstance();
	window.location.reload();
};

window.addEventListener('storage', closeSessionOnTokenChange);
