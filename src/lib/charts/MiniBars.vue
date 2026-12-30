<script setup>
/** Batang mini per jam/hari. Batang dengan indeks `mark` diberi warna aksen. */
import { computed } from 'vue';
const props = defineProps({
	data: { type: Array, required: true },
	labels: { type: Array, default: () => [] },
	mark: { type: Number, default: -1 },
	label: { type: String, required: true }
});
const max = computed(() => Math.max(...props.data, 1));
</script>
<template>
	<div class="flex h-14 items-end gap-[3px]" role="img" :aria-label="label">
		<div v-for="(v, i) in data" :key="i" class="flex h-full min-w-0 flex-1 flex-col justify-end" :title="`${labels[i] ?? i}: ${v}`">
			<div
				class="w-full origin-bottom transition-transform duration-500"
				:style="{ height: `${Math.max(6, (v / max) * 100)}%`, background: i === mark ? 'var(--chart-2)' : 'var(--chart-1)', opacity: i === mark ? 1 : 0.8 }"
			></div>
		</div>
	</div>
</template>
