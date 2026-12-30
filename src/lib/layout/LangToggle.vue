<script setup>
/** Tombol ID/EN. data-testid="lang-toggle" WAJIB dipertahankan (dipakai QA). */
import { i18n, t } from '../i18n/index.js';
</script>
<template>
	<button
		type="button"
		data-testid="lang-toggle"
		class="spring press mono inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-0.5 rounded-[3px] border border-line px-1.5 sm:gap-1 sm:px-2 text-[13px] font-bold text-fg hover:border-fg"
		:aria-label="t('lang.switch')"
		:title="t('lang.switch')"
		@click="i18n.toggle()"
	>
		<span :class="i18n.locale === 'id' ? '' : 'text-muted'">ID</span><span class="text-muted">/</span><span :class="i18n.locale === 'en' ? '' : 'text-muted'">EN</span>
	</button>
</template>
