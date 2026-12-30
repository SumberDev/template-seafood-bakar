<script setup>
/** Cincin progres 0..1. Isi tengah lewat slot. */
import { computed } from 'vue';
const props = defineProps({
	value: { type: Number, required: true },
	size: { type: Number, default: 72 },
	tone: { type: String, default: 'chart-1' },
	label: { type: String, required: true }
});
const r = computed(() => props.size / 2 - 6);
const c = computed(() => 2 * Math.PI * r.value);
</script>
<template>
	<div class="relative shrink-0" :style="{ width: `${size}px`, height: `${size}px` }" role="img" :aria-label="label">
		<svg :viewBox="`0 0 ${size} ${size}`" class="-rotate-90">
			<circle :cx="size / 2" :cy="size / 2" :r="r" fill="none" stroke="var(--line-soft)" stroke-width="6" />
			<circle
				:cx="size / 2"
				:cy="size / 2"
				:r="r"
				fill="none"
				:stroke="`var(--${tone})`"
				stroke-width="6"
				stroke-linecap="butt"
				:stroke-dasharray="`${c * Math.min(1, value)} ${c}`"
				class="transition-[stroke-dasharray] duration-700"
			/>
		</svg>
		<div class="mono absolute inset-0 grid place-items-center text-sm font-semibold"><slot /></div>
	</div>
</template>
