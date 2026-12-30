<script setup>
/** Peringkat batang horizontal. items: [{ label, value, text }]. */
import { computed } from 'vue';
const props = defineProps({ items: { type: Array, required: true }, label: { type: String, required: true }, tone: { type: String, default: 'chart-1' } });
const mx = computed(() => Math.max(...props.items.map((i) => i.value), 1));
</script>
<template>
	<ol class="grid grid-cols-1 gap-2.5" :aria-label="label">
		<li v-for="(it, i) in items" :key="it.label" class="grid grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-2">
			<span class="mono text-[11px] text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
			<div class="min-w-0">
				<div class="flex items-baseline justify-between gap-2 text-sm">
					<span class="truncate font-medium">{{ it.label }}</span>
					<span class="mono shrink-0 text-xs text-muted">{{ it.text }}</span>
				</div>
				<div class="mt-1 h-1.5 bg-surface-2"><div class="h-full transition-[width] duration-700" :style="{ width: `${(it.value / mx) * 100}%`, background: `var(--${tone})` }"></div></div>
			</div>
		</li>
	</ol>
</template>
