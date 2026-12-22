import type { EngineAgent } from '@webitel/api-services/gen/models';
import { eventBus } from '@webitel/ui-sdk/scripts';
import { markRaw, type Ref, type ShallowRef, triggerRef } from 'vue';
import { CallActions } from 'webitel-sdk';

import i18n from '../../../../app/locale/i18n';

interface CallState {
	isOpened: boolean;
	isVisible: boolean;
	isRecording: boolean;
	isHold: boolean;
	isMuted: boolean;
	isAttachedToCall: boolean;
}

interface Eavesdrop {
	isEavesdrop: boolean;
	isOpened: boolean;
	lastDTMF: string | number;
}

interface CallEventHandlerDeps {
	call: ShallowRef<unknown>;
	agent: Ref<Partial<EngineAgent>>;
	client: Ref<unknown>;
	callState: CallState;
	eavesdrop: Eavesdrop;
	audioElement: ShallowRef<HTMLAudioElement | null>;
	stopAudioPlayback: () => void;
}

export function createCallEventHandler({
	call,
	agent,
	client,
	callState,
	eavesdrop,
	audioElement,
	stopAudioPlayback,
}: CallEventHandlerDeps) {
	const handleStreamAction = (streamCall) => {
		stopAudioPlayback();

		const audio = markRaw(new Audio());
		const stream = streamCall.peerStreams.slice(-1).pop();
		if (stream) {
			audio.srcObject = stream;
			audio.play();
			audioElement.value = audio;
		}
	};

	const isTrackedCall = (incomingCall) =>
		!!call.value &&
		(
			call.value as {
				id?: string;
			}
		).id === incomingCall?.id;

	const dropUnrequestedCall = async (untrackedCall) => {
		eventBus.$emit('notification', {
			type: 'error',
			text: i18n.global.t('callWindow.unrequestedCallDropped'),
		});
		try {
			await untrackedCall.hangup();
		} catch (err) {
			console.error(err);
		}
	};

	return (action, rawIncomingCall) => {
		const incomingCall =
			rawIncomingCall && typeof rawIncomingCall === 'object'
				? markRaw(rawIncomingCall)
				: rawIncomingCall;
		switch (action) {
			case CallActions.Ringing:
				if (call.value) return;
				call.value = incomingCall;
				agent.value = {
					name: incomingCall.displayName,
				};
				if (eavesdrop.isEavesdrop && incomingCall.isEavesdrop) {
					client.value = {
						name:
							incomingCall.variables?.eavesdrop_name ||
							incomingCall.destination,
						number: incomingCall.destination,
					};
					eavesdrop.isOpened = true;
				} else {
					callState.isVisible = true;
				}
				break;
			case CallActions.Active:
				if (!isTrackedCall(incomingCall)) return;
				if (eavesdrop.isEavesdrop && incomingCall.isEavesdrop) {
					client.value = incomingCall.variables?.eavesdrop_name || '';
					eavesdrop.isOpened = true;
					eavesdrop.isEavesdrop = false;
					agent.value = {
						name: incomingCall.displayName,
					};
				} else {
					callState.isOpened = true;
				}

				triggerRef(call);
				break;
			case CallActions.Bridge:
				if (!isTrackedCall(incomingCall)) return;
				call.value = incomingCall;
				agent.value = {
					name: incomingCall.displayName,
				};
				break;
			case CallActions.Hold:
				triggerRef(call);
				break;
			case CallActions.Hangup:
				if (!isTrackedCall(incomingCall)) return;
				stopAudioPlayback();
				call.value = null;
				eavesdrop.isEavesdrop = false;
				callState.isVisible = false;
				callState.isOpened = false;
				eavesdrop.isOpened = false;
				eavesdrop.lastDTMF = '0';
				break;
			case CallActions.PeerStream:
				if (isTrackedCall(incomingCall)) {
					handleStreamAction(incomingCall);
				} else if (incomingCall.peerStreams?.length) {
					dropUnrequestedCall(incomingCall);
				}
				break;
			case CallActions.Eavesdrop:
				triggerRef(call);
				break;
			default:
		}
	};
}
