<script setup>
/** Area + garis periode lalu. data & compare: number[]; categories: string[]. */
import { computed, ref } from 'vue';
import { formatRupiahShort, formatRupiah } from '../utils/format.js';
const props = defineProps({
	categories: { type: Array, required: true },
	data: { type: Array, required: true },
	compare: { type: Array, default: () => [] },
	label: { type: String, required: true },
	nowLabel: { type: String, required: true },
	prevLabel: { type: String, required: true },
	fmt: { type: Function, default: (v) => formatRupiahShort(v) },
	fmtFull: { type: Function, default: (v) => formatRupiah(v) }
});
const W = 560;
const H = 230;
const m = { l: 60, r: 12, t: 10, b: 26 };
const mx = computed(() => {
	const v = Math.max(...props.data, ...props.compare, 1);
	const p = 10 ** Math.floor(Math.log10(v));
	return Math.ceil(v / p) * p;
});
const x = (i) => m.l + (i / (props.categories.length - 1)) * (W - m.l - m.r);
const y = (v) => H - m.b - (v / mx.value) * (H - m.t - m.b);
const path = (arr) => arr.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(' ');
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * mx.value));
const idx = ref(-1);
function move(e) {
	const r = e.currentTarget.getBoundingClientRect();
	const f = (e.clientX - r.left) / r.width;
	idx.value = Math.max(0, Math.min(props.categories.length - 1, Math.round(((f * W - m.l) / (W - m.l - m.r)) * (props.categories.length - 1))));
}
</script>
<template>
	<div>
		<div class="relative overflow-x-auto">
			<div class="relative min-w-[460px]">
				<svg :viewBox="`0 0 ${W} ${H}`" class="block w-full touch-pan-y" role="img" :aria-label="label" @pointermove="move" @pointerleave="idx = -1">
					<g class="mono" font-size="10" fill="var(--muted)">
						<g v-for="tk in ticks" :key="tk">
							<line :x1="m.l" :x2="W - m.r" :y1="y(tk)" :y2="y(tk)" stroke="var(--line-soft)" />
							<text :x="m.l - 6" :y="y(tk) + 3" text-anchor="end">{{ fmt(tk) }}</text>
						</g>
						<text v-for="(c, i) in categories" :key="c" :x="x(i)" :y="H - 8" text-anchor="middle">{{ c }}</text>
					</g>
					<path :d="`${path(data)} L${x(data.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`" fill="var(--chart-1)" opacity="0.16" />
					<path v-if="compare.length" :d="path(compare)" fill="none" stroke="var(--chart-3)" stroke-width="1.5" stroke-dasharray="4 4" />
					<path :d="path(data)" fill="none" stroke="var(--chart-1)" stroke-width="2.2" stroke-linejoin="round" />
					<g v-if="idx >= 0">
						<line :x1="x(idx)" :x2="x(idx)" :y1="m.t" :y2="H - m.b" stroke="var(--fg)" stroke-width="1" />
						<circle :cx="x(idx)" :cy="y(data[idx])" r="4" fill="var(--chart-1)" stroke="var(--page)" stroke-width="2" />
					</g>
				</svg>
				<div
					v-if="idx >= 0"
					class="mono pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full border border-fg bg-surface px-2.5 py-1.5 text-[11px] leading-5 text-fg"
					:style="{ left: `${Math.min(Math.max((x(idx) / W) * 100, 12), 88)}%`, top: `${(y(data[idx]) / H) * 100}%` }"
				>
					<div class="font-semibold">{{ categories[idx] }}</div>
					<div>{{ nowLabel }} {{ fmtFull(data[idx]) }}</div>
					<div v-if="compare.length" class="text-muted">{{ prevLabel }} {{ fmtFull(compare[idx]) }}</div>
				</div>
			</div>
		</div>
		<ul class="mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
			<li class="flex items-center gap-1.5"><span class="h-0.5 w-4 bg-[var(--chart-1)]"></span>{{ nowLabel }}</li>
			<li v-if="compare.length" class="flex items-center gap-1.5"><span class="h-0 w-4 border-t-2 border-dashed border-[var(--chart-3)]"></span>{{ prevLabel }}</li>
		</ul>
	</div>
</template>
