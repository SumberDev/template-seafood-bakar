<script setup>
/** Lencana status berwarna: tone + teks dari i18n. */
defineProps({
	/** @type {import('vue').PropType<'neutral'|'primary'|'accent'|'success'|'warning'|'danger'|'info'>} */
	tone: { type: String, default: 'neutral' },
	dot: { type: Boolean, default: false }
});

const tones = {
	neutral: 'bg-surface-2 text-muted ring-line',
	primary: 'bg-primary-soft text-primary-soft-fg ring-primary/30',
	accent: 'bg-accent/20 text-accent-ink ring-accent-ink/40',
	success: 'bg-ok/15 text-ok ring-ok/40',
	warning: 'bg-warn/15 text-warn ring-warn/40',
	danger: 'bg-bad/15 text-bad ring-bad/40',
	info: 'bg-info/15 text-info ring-info/40'
};
</script>

<template>
	<span
		:class="[
			'inline-flex items-center gap-1.5 rounded-[2px] px-2 py-0.5 font-mono text-[11px] font-medium tracking-wide uppercase whitespace-nowrap ring-1 ring-inset',
			tones[tone] ?? tones.neutral
		]"
	>
		<span v-if="dot" class="size-1.5 rounded-full bg-current" aria-hidden="true"></span>
		<slot />
	</span>
</template>
