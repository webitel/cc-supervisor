<template>
  <wt-icon
    v-tooltip.bottom="statusComment"
    icon="comment"
    color="info"
  />
</template>
<script setup lang="ts">
withDefaults(
	defineProps<{
		statusComment?: string;
	}>(),
	{
		statusComment: '',
	},
);
</script>
