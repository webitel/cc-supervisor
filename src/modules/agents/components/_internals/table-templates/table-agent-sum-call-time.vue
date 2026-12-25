<template>
  <div v-if="item.callTime || item.activeCallId" class="table-agent-sum-call-time">
    {{ item.callTime }}
    <wt-icon-btn
      v-if="item.activeCallId && isEavesdropAllow"
      icon="sound-on"
      @click="emit('attach-call', item.activeCallId)">
    </wt-icon-btn>
  </div>
</template>

<script lang="ts" setup>
import { useEavesdropAccess } from '../../../../call-window/composables/useEavesdropAccess';

defineProps<{
	item: {
		callTime?: string;
		activeCallId?: string;
	};
}>();

const emit = defineEmits<{
	'attach-call': [
		callId: string,
	];
}>();

const { isEavesdropAllow } = useEavesdropAccess();
</script>

<style scoped>
.table-agent-sum-call-time {
  display: flex;
  align-items: center;

  .wt-icon-btn {
    margin-left: 10px;
  }
}
</style>
