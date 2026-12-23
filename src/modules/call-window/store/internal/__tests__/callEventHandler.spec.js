import { eventBus } from '@webitel/ui-sdk/scripts';
import { reactive, ref, shallowRef } from 'vue';
import { CallActions } from 'webitel-sdk';

import { createCallEventHandler } from '../callEventHandler';

describe('createCallEventHandler', () => {
	let deps;
	let handler;

	beforeEach(() => {
		deps = {
			call: shallowRef(null),
			agent: ref({}),
			client: ref({}),
			callState: reactive({
				isOpened: false,
				isVisible: false,
				isRecording: false,
				isHold: false,
				isMuted: false,
				isAttachedToCall: false,
			}),
			eavesdrop: reactive({
				isEavesdrop: false,
				isOpened: false,
				lastDTMF: 0,
			}),
			audioElement: shallowRef(null),
			stopAudioPlayback: vi.fn(),
		};
		handler = createCallEventHandler(deps);
	});

	it('shows the call window on ringing', () => {
		handler(CallActions.Ringing, {
			displayName: 'Vi',
		});

		expect(deps.call.value).not.toBeNull();
		expect(deps.agent.value).toEqual({
			name: 'Vi',
		});
		expect(deps.callState.isVisible).toBe(true);
	});

	it('ignores a second ringing event for the same call', () => {
		handler(CallActions.Ringing, {
			displayName: 'Vi',
		});
		const first = deps.call.value;

		handler(CallActions.Ringing, {
			displayName: 'Someone else',
		});

		expect(deps.call.value).toBe(first);
	});

	it('opens the eavesdrop window instead of the call window while eavesdropping', () => {
		deps.eavesdrop.isEavesdrop = true;

		handler(CallActions.Ringing, {
			displayName: 'Vi',
			destination: '100',
			isEavesdrop: true,
		});

		expect(deps.eavesdrop.isOpened).toBe(true);
		expect(deps.callState.isVisible).toBe(false);
		expect(deps.client.value).toEqual({
			name: '100',
			number: '100',
		});
	});

	it('opens the call on active', () => {
		handler(CallActions.Ringing, {
			id: 'own',
			displayName: 'Vi',
		});

		handler(CallActions.Active, {
			id: 'own',
			displayName: 'Vi',
		});

		expect(deps.callState.isOpened).toBe(true);
	});

	it('clears call state on hangup', () => {
		handler(CallActions.Ringing, {
			displayName: 'Vi',
		});

		handler(CallActions.Hangup, {});

		expect(deps.call.value).toBeNull();
		expect(deps.callState.isVisible).toBe(false);
		expect(deps.callState.isOpened).toBe(false);
	});

	const ringOwnCall = () =>
		handler(CallActions.Ringing, {
			id: 'own',
			displayName: 'Vi',
		});

	it('does not treat an ordinary call as the requested listening leg', () => {
		deps.eavesdrop.isEavesdrop = true;

		ringOwnCall();

		expect(deps.eavesdrop.isOpened).toBe(false);
		expect(deps.callState.isVisible).toBe(true);
	});

	it('keeps the tracked call on a hangup of another call', () => {
		ringOwnCall();

		handler(CallActions.Hangup, {
			id: 'other',
		});

		expect(deps.call.value.id).toBe('own');
		expect(deps.callState.isVisible).toBe(true);
		expect(deps.stopAudioPlayback).not.toHaveBeenCalled();
	});

	it('stops the audio and drops the pending flag on a hangup of the tracked call', () => {
		deps.eavesdrop.isEavesdrop = true;
		ringOwnCall();

		handler(CallActions.Hangup, {
			id: 'own',
		});

		expect(deps.stopAudioPlayback).toHaveBeenCalled();
		expect(deps.eavesdrop.isEavesdrop).toBe(false);
		expect(deps.call.value).toBeNull();
	});

	it('ignores a bridge of another call', () => {
		ringOwnCall();

		handler(CallActions.Bridge, {
			id: 'other',
			displayName: 'Other',
		});

		expect(deps.call.value.id).toBe('own');
		expect(deps.agent.value).toEqual({
			name: 'Vi',
		});
	});

	it('ignores an active event of another call', () => {
		deps.eavesdrop.isEavesdrop = true;
		ringOwnCall();

		handler(CallActions.Active, {
			id: 'other',
			isEavesdrop: true,
		});

		expect(deps.callState.isOpened).toBe(false);
		expect(deps.eavesdrop.isEavesdrop).toBe(true);
	});

	it('plays the audio of the tracked call only', () => {
		const play = vi.fn();
		vi.stubGlobal(
			'Audio',
			class {
				play = play;
			},
		);
		ringOwnCall();

		handler(CallActions.PeerStream, {
			id: 'own',
			peerStreams: [
				{},
			],
		});

		expect(play).toHaveBeenCalledTimes(1);
		vi.unstubAllGlobals();
	});

	it('ends another call that got media in this tab and notifies', () => {
		const emit = vi.spyOn(eventBus, '$emit');
		const hangup = vi.fn().mockResolvedValue(undefined);
		ringOwnCall();

		handler(CallActions.PeerStream, {
			id: 'other',
			peerStreams: [
				{},
			],
			hangup,
		});

		expect(hangup).toHaveBeenCalled();
		expect(emit).toHaveBeenCalledWith(
			'notification',
			expect.objectContaining({
				type: 'error',
			}),
		);
		expect(deps.audioElement.value).toBeNull();
		expect(deps.call.value.id).toBe('own');
		emit.mockRestore();
	});

	it('leaves another call alone when this tab holds no media for it', () => {
		const hangup = vi.fn();
		ringOwnCall();

		handler(CallActions.PeerStream, {
			id: 'other',
			peerStreams: [],
			hangup,
		});

		expect(hangup).not.toHaveBeenCalled();
	});

	describe('call requested by the user while another call is tracked', () => {
		const ownStream = {};
		const legStream = {};
		let leg;

		const ringListeningLeg = () => {
			deps.eavesdrop.isEavesdrop = true;
			handler(CallActions.Ringing, leg);
		};

		beforeEach(() => {
			vi.stubGlobal(
				'Audio',
				class {
					play = vi.fn();
				},
			);
			leg = {
				id: 'leg',
				displayName: 'Agent',
				direction: 'outbound',
				originate: true,
				isEavesdrop: true,
				peerStreams: [
					legStream,
				],
				hangup: vi.fn().mockResolvedValue(undefined),
			};
			handler(CallActions.Ringing, {
				id: 'own',
				displayName: 'Vi',
				peerStreams: [
					ownStream,
				],
			});
		});

		afterEach(() => {
			vi.unstubAllGlobals();
		});

		it('plays the requested listening leg and keeps the tracked call', () => {
			ringListeningLeg();
			handler(CallActions.PeerStream, leg);

			expect(leg.hangup).not.toHaveBeenCalled();
			expect(deps.audioElement.value.srcObject).toBe(legStream);
			expect(deps.call.value.id).toBe('own');
			expect(deps.eavesdrop.isEavesdrop).toBe(false);
		});

		it('ends a listening leg nobody requested', () => {
			handler(CallActions.Ringing, leg);
			handler(CallActions.PeerStream, leg);

			expect(leg.hangup).toHaveBeenCalled();
			expect(deps.audioElement.value).toBeNull();
		});

		it('plays an outgoing call placed from this tab', () => {
			const outgoing = {
				...leg,
				isEavesdrop: false,
				originate: false,
			};

			handler(CallActions.Ringing, outgoing);
			handler(CallActions.PeerStream, outgoing);

			expect(outgoing.hangup).not.toHaveBeenCalled();
			expect(deps.audioElement.value.srcObject).toBe(legStream);
		});

		it('ends an outgoing call placed by the server', () => {
			const originated = {
				...leg,
				isEavesdrop: false,
			};

			handler(CallActions.Ringing, originated);
			handler(CallActions.PeerStream, originated);

			expect(originated.hangup).toHaveBeenCalled();
		});

		it('returns to the audio of the tracked call when the listening leg ends', () => {
			ringListeningLeg();
			handler(CallActions.PeerStream, leg);
			deps.eavesdrop.isOpened = true;

			handler(CallActions.Hangup, leg);

			expect(deps.eavesdrop.isOpened).toBe(false);
			expect(deps.call.value.id).toBe('own');
			expect(deps.audioElement.value.srcObject).toBe(ownStream);
		});

		it('moves the window to the listening leg when the tracked call ends', () => {
			ringListeningLeg();
			handler(CallActions.PeerStream, leg);

			handler(CallActions.Hangup, {
				id: 'own',
			});

			expect(deps.call.value.id).toBe('leg');
			expect(deps.eavesdrop.isOpened).toBe(true);
			expect(deps.callState.isVisible).toBe(false);
			expect(deps.audioElement.value.srcObject).toBe(legStream);
		});
	});

	it('does nothing for an unknown action', () => {
		expect(() => handler('unknown-action', {})).not.toThrow();
	});
});
