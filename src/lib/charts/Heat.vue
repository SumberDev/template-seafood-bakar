<script setup>
/** Heatmap hari x jam. rows: [{ label, values[] }], cols: string[]. */
import { computed, ref } from 'vue';
const props = defineProps({
	rows: { type: Array, required: true },
	cols: { type: Array, required: true },
	label: { type: String, required: true },
	unit: { type: String, required: true },
	lessLabel: { type: String, required: true },
	moreLabel: { type: String, required: true }
});
const mx = computed(() => Math.max(...props.rows.flatMap((r) => r.values), 1));
const tip = ref('');
</script>
<template>
	<div>
		<div class="overflow-x-auto">
			<div class="min-w-[420px]" role="img" :aria-label="label">
				<div class="mono grid gap-[2px] text-[10px] text-muted" :style="{ gridTemplateColumns: `2.2rem repeat(${cols.length}, minmax(0, 1fr))` }">
					<span></span>
					<span v-for="c in cols" :key="c" class="text-center">{{ c }}</span>
					<template v-for="r in rows" :key="r.label">
						<span class="self-center">{{ r.label }}</span>
						<span
							v-for="(v, i) in r.values"
							:key="i"
							class="h-6 border border-line-soft"
							:style="{ background: `color-mix(in oklch, var(--chart-2) ${Math.round((v / mx) * 100)}%, transparent)` }"
							:title="`${r.label} ${cols[i]}: ${v} ${unit}`"
							@pointerenter="tip = `${r.label} ${cols[i]}: ${v} ${unit}`"
							@pointerleave="tip = ''"
						></span>
					</template>
				</div>
			</div>
		</div>
		<div class="mono mt-2 flex items-center justify-between gap-3 text-[11px] text-muted">
			<span class="min-h-4 text-fg" aria-live="polite">{{ tip }}</span>
			<span class="flex items-center gap-1.5">{{ lessLabel }}
				<span class="h-2 w-16" style="background: linear-gradient(90deg, transparent, var(--chart-2)); border: 1px solid var(--line-soft)"></span>{{ moreLabel }}</span>
		</div>
	</div>
</template>
