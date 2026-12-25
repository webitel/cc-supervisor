import { reactive, shallowRef } from 'vue';
import { EavesdropState } from 'webitel-sdk';

import { createEavesdropActions } from '../eavesdropActions';

const eavesdropRequest = vi.fn();

vi.mock('../../../../../app/api/callWSConnection', () => ({
	getCliInstance: vi.fn(() =>
		Promise.resolve({
			eavesdrop: eavesdropRequest,
		}),
	),
}));

describe('createEavesdropActions', () => {
	let deps;
	let actions;

	beforeEach(() => {
		deps = {
			call: shallowRef(null),
			eavesdrop: reactive({
				isEavesdrop: false,
				isOpened: false,
				lastDTMF: 0,
			}),
			leaveCall: vi.fn().mockResolvedValue(undefined),
			stopAudioPlayback: vi.fn(),
			clearState: vi.fn(),
			hasEavesdropAccess: vi.fn(() => true),
		};
		eavesdropRequest.mockReset().mockResolvedValue(undefined);
		actions = createEavesdropActions(deps);
	});

	it('opens the eavesdrop window', async () => {
		await actions.eavesdropOpenWindow();

		expect(deps.eavesdrop.isOpened).toBe(true);
	});

	it('closes the eavesdrop window and tears down call state', async () => {
		deps.eavesdrop.isOpened = true;

		await actions.eavesdropCloseWindow();

		expect(deps.stopAudioPlayback).toHaveBeenCalled();
		expect(deps.leaveCall).toHaveBeenCalled();
		expect(deps.eavesdrop.isOpened).toBe(false);
		expect(deps.clearState).toHaveBeenCalled();
	});

	it('requests mute when not already muted', async () => {
		const changeEavesdropState = vi.fn().mockResolvedValue(undefined);
		deps.call.value = {
			eavesdropIsMuted: false,
			changeEavesdropState,
		};

		await actions.eavesdropMute();

		expect(changeEavesdropState).toHaveBeenCalledWith(EavesdropState.Muted);
	});

	it('does not re-request a state the call is already in', async () => {
		const changeEavesdropState = vi.fn().mockResolvedValue(undefined);
		deps.call.value = {
			eavesdropIsPrompt: true,
			changeEavesdropState,
		};

		await actions.eavesdropPrompt();

		expect(changeEavesdropState).not.toHaveBeenCalled();
	});

	it('attaches to a call and marks eavesdrop active', async () => {
		const isAttached = await actions.attachToCall({
			id: '42',
		});

		expect(isAttached).toBe(true);
		expect(deps.eavesdrop.isEavesdrop).toBe(true);
	});

	it('does not send the request without the access right', async () => {
		deps.hasEavesdropAccess.mockReturnValue(false);

		const isAttached = await actions.attachToCall({
			id: '42',
		});

		expect(isAttached).toBe(false);
		expect(eavesdropRequest).not.toHaveBeenCalled();
		expect(deps.eavesdrop.isEavesdrop).toBe(false);
	});

	it('drops the pending flag when the request fails', async () => {
		eavesdropRequest.mockRejectedValue(new Error('denied'));

		const isAttached = await actions.attachToCall({
			id: '42',
		});

		expect(isAttached).toBe(false);
		expect(deps.eavesdrop.isEavesdrop).toBe(false);
	});
});
