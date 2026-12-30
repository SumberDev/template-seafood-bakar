<script setup>
/** Akar aplikasi: memilih layout dari meta.layout rute (auth / dashboard / tanpa layout), memasang Toaster, dan meta description. */
import { computed, defineAsyncComponent, watchEffect } from 'vue';
import { RouterView, useRoute } from 'vue-router';
import Toaster from './lib/components/Toaster.vue';
const AuthLayout = defineAsyncComponent(() => import('./routes/auth/AuthLayout.vue'));
const AppShell = defineAsyncComponent(() => import('./lib/layout/AppShell.vue'));
import { t } from './lib/i18n/index.js';

const route = useRoute();
const layout = computed(() => route.meta.layout);

watchEffect(() => {
	document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'));
});
</script>

<template>
	<AuthLayout v-if="layout === 'auth'">
		<RouterView />
	</AuthLayout>
	<AppShell v-else-if="layout === 'dashboard'">
		<RouterView />
	</AppShell>
	<RouterView v-else />
	<Toaster />
</template>
