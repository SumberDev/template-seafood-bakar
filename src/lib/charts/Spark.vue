<script setup>
/** Sparkline garis kecil. data: number[]; tone: warna token. */
import { computed } from 'vue';
const props = defineProps({
	data: { type: Array, required: true },
	tone: { type: String, default: 'chart-1' },
	label: { type: String, required: true },
	height: { type: Number, default: 36 }
});
const W = 120;
const pts = computed(() => {
	const d = props.data;
	const min = Math.min(...d);
	const max = Math.max(...d);
	const span = max - min || 1;
	return d.map((v, i) => [(i / (d.length - 1)) * W, props.height - 3 - ((v - min) / span) * (props.height - 8)]);
});
const line = computed(() => pts.value.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' '));
const area = computed(() => `${line.value} L${W} ${props.height} L0 ${props.height} Z`);
const last = computed(() => pts.value[pts.value.length - 1]);
</script>
<template>
	<svg :viewBox="`0 0 ${W} ${height}`" preserveAspectRatio="none" class="block h-9 w-full overflow-visible" role="img" :aria-label="label">
		<path :d="area" :fill="`var(--${tone})`" opacity="0.14" />
		<path :d="line" fill="none" :stroke="`var(--${tone})`" stroke-width="1.6" vector-effect="non-scaling-stroke" stroke-linejoin="round" />
		<circle :cx="last[0]" :cy="last[1]" r="2.4" :fill="`var(--${tone})`" />
	</svg>
</template>
