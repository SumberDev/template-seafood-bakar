<script setup>
/** Kerangka dashboard: sidebar + topbar + konten (slot default). */
import { onBeforeUnmount, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from './Sidebar.vue';
import Navbar from './Navbar.vue';
import { ui } from '../stores/ui.js';
import { t } from '../i18n/index.js';

const route = useRoute();
watch(
	() => route.fullPath,
	() => ui.closeMobile()
);
/** @param {KeyboardEvent} e */
function onKey(e) {
	if (e.key === 'Escape' && ui.mobileOpen) ui.closeMobile();
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<template>
	<a href="#main" class="sr-only z-[60] bg-signal px-4 py-2 font-bold text-signal-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{{ t('a11y.skipToContent') }}</a>
	<div class="flex min-h-dvh">
		<Sidebar />
		<div class="flex min-w-0 flex-1 flex-col">
			<Navbar />
			<main id="main" class="flex-1 px-3 py-6 sm:px-6 lg:px-8 lg:py-8">
				<div class="mx-auto w-full max-w-[1400px]">
					<slot />
				</div>
			</main>
		</div>
	</div>
</template>
