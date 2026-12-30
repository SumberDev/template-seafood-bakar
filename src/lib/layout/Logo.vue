<script setup>
/** Logo: tag tangkapan bersudut dengan lubang tali + nama usaha. */
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';
defineProps({
	href: { type: String, default: () => link('/') },
	compact: { type: Boolean, default: false },
	always: { type: Boolean, default: false }
});
</script>
<template>
	<a :href="href" class="group flex min-w-0 items-center gap-2.5 text-fg">
		<svg viewBox="0 0 28 28" class="spring size-8 shrink-0 group-hover:-rotate-6" aria-hidden="true">
			<path d="M3 5 H19 L25 11 V23 H3 Z" fill="var(--signal)" stroke="var(--fg)" stroke-width="1.8" stroke-linejoin="round" />
			<circle cx="9" cy="10" r="2" fill="var(--page)" stroke="var(--fg)" stroke-width="1.4" />
			<path d="M8 17 H20 M8 20.5 H15" stroke="var(--fg)" stroke-width="1.8" stroke-linecap="round" />
		</svg>
		<span :class="['min-w-0 leading-none', always ? '' : 'max-[479px]:sr-only', compact ? 'sr-only' : '']">
			<span class="h-cond block truncate text-[1.35rem]">{{ t('brand.short') }}</span>
			<span class="label-mono mt-0.5 block truncate text-[10px] text-muted">{{ t('brand.type') }}</span>
		</span>
	</a>
</template>
