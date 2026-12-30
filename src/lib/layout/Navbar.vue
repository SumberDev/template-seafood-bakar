<script setup>
/** Topbar dashboard: tanggal + shift hari ini dan aksi cepat. data-testid="sidebar-toggle" WAJIB dipertahankan (dipakai QA). */
import { Menu, PanelLeftClose, PanelLeftOpen, Plus } from '@lucide/vue';
import ThemeToggle from './ThemeToggle.vue';
import LangToggle from './LangToggle.vue';
import { ui } from '../stores/ui.js';
import { t, i18n } from '../i18n/index.js';
import { link } from '../utils/paths.js';
import { formatDate } from '../utils/format.js';
import { NOW } from '../data/seafood.js';
</script>

<template>
	<header class="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-2 border-b border-fg/40 bg-page px-3 sm:px-5">
		<button
			type="button"
			data-testid="sidebar-toggle"
			class="spring press grid size-11 shrink-0 place-items-center rounded-[3px] border border-line text-fg hover:border-fg"
			aria-controls="app-sidebar"
			:aria-expanded="ui.desktop ? !ui.collapsed : ui.mobileOpen"
			:aria-label="t('a11y.toggleSidebar')"
			@click="ui.toggleSidebar()"
		>
			<Menu class="size-5 lg:hidden" aria-hidden="true" />
			<PanelLeftClose class="hidden size-5 lg:block lg:sidebar-collapsed:hidden" aria-hidden="true" />
			<PanelLeftOpen class="hidden size-5 lg:sidebar-collapsed:block" aria-hidden="true" />
		</button>

		<div class="mr-auto flex min-w-0 items-center gap-3">
			<span class="live-dot shrink-0"></span>
			<div class="mono min-w-0 leading-tight">
				<p class="hidden truncate text-[13px] font-bold sm:block">{{ formatDate(NOW, 'full', i18n.intl) }}</p>
				<p class="truncate text-[11px] tracking-wide text-muted uppercase">{{ t('shell.shift') }}</p>
			</div>
		</div>

		<a :href="link('/dashboard/pesanan') + '?baru=1'" class="spring press lift inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[3px] bg-signal px-3 text-sm font-bold text-signal-fg sm:px-4"><Plus class="size-4" aria-hidden="true" /><span class="hidden sm:inline">{{ t('shell.newOrder') }}</span><span class="sm:hidden">{{ t('shell.newOrderShort') }}</span></a>
		<LangToggle />
		<ThemeToggle />
	</header>
</template>
