<script setup>
/** Donat dengan legenda. data: [{ label, value, color }]. */
import { computed, ref } from 'vue';
const props = defineProps({
	data: { type: Array, required: true },
	label: { type: String, required: true },
	center: { type: String, default: '' },
	centerLabel: { type: String, default: '' }
});
const total = computed(() => props.data.reduce((s, d) => s + d.value, 0) || 1);
const R = 42;
const C = 2 * Math.PI * R;
const segs = computed(() => {
	let acc = 0;
	return props.data.map((d) => {
		const len = (d.value / total.value) * C;
		const s = { ...d, len, off: -acc };
		acc += len;
		return s;
	});
});
const hot = ref(-1);
</script>
<template>
	<div class="flex flex-wrap items-center gap-5">
		<div class="relative size-36 shrink-0" role="img" :aria-label="label">
			<svg viewBox="0 0 100 100" class="-rotate-90">
				<circle
					v-for="(s, i) in segs"
					:key="s.label"
					cx="50"
					cy="50"
					:r="R"
					fill="none"
					:stroke="s.color"
					:stroke-width="hot === i ? 14 : 11"
					:stroke-dasharray="`${Math.max(0, s.len - 1.2)} ${C}`"
					:stroke-dashoffset="s.off"
					class="transition-[stroke-width] duration-200"
				/>
			</svg>
			<div class="absolute inset-0 grid place-items-center text-center">
				<div>
					<div class="mono text-lg leading-none font-semibold">{{ hot >= 0 ? Math.round((data[hot].value / total) * 100) + '%' : center }}</div>
					<div class="label-mono mt-1 max-w-20 truncate text-muted">{{ hot >= 0 ? data[hot].label : centerLabel }}</div>
				</div>
			</div>
		</div>
		<ul class="grid min-w-0 flex-1 grid-cols-1 gap-1.5 text-sm">
			<li v-for="(d, i) in data" :key="d.label" class="flex items-center gap-2" @pointerenter="hot = i" @pointerleave="hot = -1">
				<span class="size-2.5 shrink-0" :style="{ background: d.color }"></span>
				<span class="min-w-0 flex-1 truncate">{{ d.label }}</span>
				<span class="mono text-xs text-muted">{{ Math.round((d.value / total) * 100) }}%</span>
			</li>
		</ul>
	</div>
</template>
