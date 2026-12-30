<script setup>
/**
 * Sidebar dashboard: pemilih cabang + pencarian (Ctrl K), menu teks dengan hitungan di kanan.
 * Desktop: bisa diciutkan (tampil kode 2 huruf). < 1024px: drawer.
 * data-testid="sidebar" + data-state WAJIB dipertahankan (dipakai QA).
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { X, Search } from '@lucide/vue';
import Logo from './Logo.vue';
import { NAV } from '../config/nav.js';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';
import { link } from '../utils/paths.js';

const route = useRoute();
const router = useRouter();
const current = computed(() => (route.path.length > 1 ? route.path.replace(/\/$/, '') : route.path));
/** @param {string} href */
const isActive = (href) => (href === '/dashboard' ? current.value === href : current.value === href || current.value.startsWith(`${href}/`));

const branch = ref('kenjeran');
const q = ref('');
const search = ref(null);
const items = computed(() => {
	const s = q.value.trim().toLowerCase();
	return s ? NAV.filter((i) => t(i.label).toLowerCase().includes(s)) : NAV;
});
function go() {
	const first = items.value[0];
	if (!first) return;
	router.push(first.href);
	q.value = '';
	ui.closeMobile();
}
/** @param {KeyboardEvent} e */
function onKey(e) {
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
		e.preventDefault();
		if (!ui.desktop) ui.mobileOpen || ui.toggleSidebar();
		else if (ui.collapsed) ui.setCollapsed(false);
		setTimeout(() => search.value?.focus(), 60);
	}
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
	<button v-if="ui.mobileOpen && !ui.desktop" type="button" class="fixed inset-0 z-40 bg-black/60 lg:hidden" :aria-label="t('a11y.closeMenu')" @click="ui.closeMobile()"></button>

	<aside
		id="app-sidebar"
		data-testid="sidebar"
		:data-state="ui.sidebarState"
		:inert="!ui.desktop && !ui.mobileOpen"
		:aria-label="t('a11y.sidebar')"
		:class="[
			'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r border-fg/40 bg-surface transition-[translate,width] duration-300 ease-[var(--ease-spring)]',
			ui.mobileOpen ? 'translate-x-0' : '-translate-x-full',
			'lg:sticky lg:top-0 lg:z-30 lg:h-dvh lg:w-64 lg:translate-x-0 lg:sidebar-collapsed:w-[4.75rem]'
		]"
	>
		<div class="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line px-4 lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0">
			<Logo :href="link('/dashboard')" class="lg:sidebar-collapsed:[&>span]:sr-only" />
			<button type="button" class="spring press grid size-11 place-items-center rounded-[3px] text-muted hover:text-fg lg:hidden" :aria-label="t('a11y.closeMenu')" @click="ui.closeMobile()"><X class="size-5" aria-hidden="true" /></button>
		</div>

		<div class="grid shrink-0 grid-cols-1 gap-2 border-b border-line p-3 lg:sidebar-collapsed:hidden">
			<label class="sr-only" for="branch">{{ t('shell.branch') }}</label>
			<select id="branch" v-model="branch" class="mono h-11 w-full rounded-[3px] border border-line bg-page px-2 text-[13px] text-fg">
				<option value="kenjeran">{{ t('shell.branches.kenjeran') }}</option>
				<option value="rungkut">{{ t('shell.branches.rungkut') }}</option>
				<option value="gresik">{{ t('shell.branches.gresik') }}</option>
			</select>
			<div class="relative">
				<Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden="true" />
				<input ref="search" v-model="q" type="search" :placeholder="t('shell.search')" :aria-label="t('shell.search')" class="mono h-11 w-full rounded-[3px] border border-line bg-page pr-14 pl-9 text-[13px] text-fg placeholder:text-muted" @keydown.enter.prevent="go" />
				<kbd data-i18n-ignore class="mono pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 border border-line px-1.5 py-0.5 text-[10px] text-muted">Ctrl K</kbd>
			</div>
		</div>

		<nav class="flex-1 overflow-y-auto py-2" :aria-label="t('a11y.mainNav')">
			<ul class="grid grid-cols-1">
				<li v-for="item in items" :key="item.href">
					<a
						:href="link(item.href)"
						:title="t(item.label)"
						:aria-current="isActive(item.href) ? 'page' : undefined"
						:class="[
							'spring group flex min-h-12 items-center gap-3 border-l-[3px] px-4 text-[15px] lg:sidebar-collapsed:justify-center lg:sidebar-collapsed:px-0',
							isActive(item.href) ? 'border-signal bg-surface-2 font-bold text-fg' : 'border-transparent font-medium text-muted hover:bg-surface-2 hover:text-fg'
						]"
					>
						<span class="mono hidden text-xs lg:sidebar-collapsed:inline">{{ item.abbr }}</span>
						<span class="min-w-0 flex-1 truncate lg:sidebar-collapsed:sr-only">{{ t(item.label) }}</span>
						<span v-if="item.count" class="mono text-xs text-muted lg:sidebar-collapsed:hidden">{{ item.count }}</span>
					</a>
				</li>
				<li v-if="!items.length" class="mono px-4 py-3 text-xs text-muted">{{ t('shell.noMatch') }}</li>
			</ul>
		</nav>

		<div class="shrink-0 border-t border-line p-3 lg:sidebar-collapsed:hidden">
			<p class="text-sm font-bold">{{ t('shell.user') }}</p>
			<p class="mono text-xs text-muted">{{ t('shell.role') }}</p>
			<div class="mt-2 flex gap-4 text-sm">
				<a :href="link('/')" class="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{{ t('shell.site') }}</a>
				<a :href="link('/login')" class="inline-flex min-h-11 items-center text-muted underline underline-offset-4 hover:text-fg">{{ t('navbar.logout') }}</a>
			</div>
		</div>
	</aside>
</template>
