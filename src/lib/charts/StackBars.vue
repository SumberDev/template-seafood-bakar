<script setup>
/** Batang bertumpuk. categories: string[]; series: [{ key, label, color, values[] }]. */
import { computed, ref } from 'vue';
import { formatRupiahShort, formatRupiah } from '../utils/format.js';
const props = defineProps({
	categories: { type: Array, required: true },
	series: { type: Array, required: true },
	label: { type: String, required: true },
	fmt: { type: Function, default: (v) => formatRupiahShort(v) },
	fmtFull: { type: Function, default: (v) => formatRupiah(v) }
});
const W = 560;
const H = 230;
const m = { l: 60, r: 8, t: 10, b: 26 };
const totals = computed(() => props.categories.map((_, i) => props.series.reduce((s, x) => s + x.values[i], 0)));
const niceMax = computed(() => {
	const mx = Math.max(...totals.value, 1);
	const p = 10 ** Math.floor(Math.log10(mx));
	return Math.ceil(mx / p) * p;
});
const ticks = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => f * niceMax.value));
const bw = computed(() => ((W - m.l - m.r) / props.categories.length) * 0.62);
const x = (i) => m.l + ((W - m.l - m.r) / props.categories.length) * (i + 0.5);
const y = (v) => H - m.b - (v / niceMax.value) * (H - m.t - m.b);
const tip = ref(null);
function show(i, e) {
	const box = e.currentTarget.ownerSVGElement.getBoundingClientRect();
	tip.value = { i, x: (x(i) / W) * box.width, y: (y(totals.value[i]) / H) * box.height };
}
</script>
<template>
	<div>
		<div class="relative overflow-x-auto">
			<div class="relative min-w-[460px]">
				<svg :viewBox="`0 0 ${W} ${H}`" class="block w-full" role="img" :aria-label="label">
					<g class="mono" font-size="10" fill="var(--muted)">
						<g v-for="tk in ticks" :key="tk">
							<line :x1="m.l" :x2="W - m.r" :y1="y(tk)" :y2="y(tk)" stroke="var(--line-soft)" stroke-width="1" />
							<text :x="m.l - 6" :y="y(tk) + 3" text-anchor="end">{{ fmt(tk) }}</text>
						</g>
						<text v-for="(c, i) in categories" :key="c" :x="x(i)" :y="H - 8" text-anchor="middle">{{ c }}</text>
					</g>
					<g v-for="(c, i) in categories" :key="`b${c}`" @pointerenter="show(i, $event)" @pointerleave="tip = null">
						<rect :x="x(i) - bw / 2 - 6" :y="m.t" :width="bw + 12" :height="H - m.t - m.b" fill="transparent" />
						<template v-for="(s, si) in series" :key="s.key">
							<rect
								:x="x(i) - bw / 2"
								:y="y(series.slice(0, si + 1).reduce((a, q) => a + q.values[i], 0))"
								:width="bw"
								:height="Math.max(0, y(series.slice(0, si).reduce((a, q) => a + q.values[i], 0)) - y(series.slice(0, si + 1).reduce((a, q) => a + q.values[i], 0)) - 1)"
								:fill="s.color"
							/>
						</template>
					</g>
				</svg>
				<div
					v-if="tip"
					class="mono pointer-events-none absolute z-10 min-w-36 -translate-x-1/2 -translate-y-full border border-fg bg-surface px-2.5 py-2 text-[11px] leading-5 text-fg"
					:style="{ left: `${Math.min(Math.max(tip.x, 80), 380)}px`, top: `${Math.max(tip.y - 6, 60)}px` }"
				>
					<div class="font-semibold">{{ categories[tip.i] }}: {{ fmtFull(totals[tip.i]) }}</div>
					<div v-for="s in series" :key="s.key" class="flex items-center gap-1.5">
						<span class="size-2" :style="{ background: s.color }"></span>{{ s.label }} {{ fmt(s.values[tip.i]) }}
					</div>
				</div>
			</div>
		</div>
		<ul class="mono mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted">
			<li v-for="s in series" :key="s.key" class="flex items-center gap-1.5"><span class="size-2.5" :style="{ background: s.color }"></span>{{ s.label }}</li>
		</ul>
	</div>
</template>
