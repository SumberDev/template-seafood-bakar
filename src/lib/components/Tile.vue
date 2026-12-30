<script setup>
/** Panel data padat: label mono, angka, delta/keterangan, lalu grafik mini (slot). */
defineProps({
	label: { type: String, required: true },
	value: { type: String, default: undefined },
	sub: { type: String, default: undefined },
	tone: { type: String, default: 'neutral' }
});
</script>
<template>
	<section class="cut min-w-0 bg-surface p-4">
		<h2 class="label-mono truncate text-muted">{{ label }}</h2>
		<div class="mt-2">
			<p v-if="value" class="mono text-2xl leading-none font-bold">{{ value }}</p>
			<p v-if="sub" :class="['mono text-xs font-semibold', value ? 'mt-1.5' : '', tone === 'good' ? 'text-ok' : tone === 'bad' ? 'text-bad' : tone === 'warn' ? 'text-warn' : 'text-muted']">{{ sub }}</p>
		</div>
		<div class="mt-3"><slot /></div>
	</section>
</template>
