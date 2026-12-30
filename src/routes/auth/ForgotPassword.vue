<script setup>
import { ref } from 'vue';
import { Mail, MailCheck, ArrowLeft } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('auth.forgot.title')} · ${t('brand.name')}`);

const email = ref('');
const sent = ref(false);
const loading = ref(false);
const error = ref('');

async function submit() {
	error.value = /^\S+@\S+\.\S+$/.test(email.value) ? '' : t('validation.email');
	if (error.value) return;
	loading.value = true;
	await new Promise((r) => setTimeout(r, 600));
	loading.value = false;
	sent.value = true;
}
</script>

<template>
	<div v-if="sent" class="text-center">
		<span class="mx-auto grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary-soft-fg">
			<MailCheck class="size-7" aria-hidden="true" />
		</span>
		<h1 class="h-cond mt-6 text-[2.4rem] text-fg">{{ t('auth.forgot.sentTitle') }}</h1>
		<p class="mt-3 text-sm text-muted">{{ t('auth.forgot.sentText', { email }) }}</p>
		<Button :href="link('/login')" variant="outline" block class="mt-8">{{ t('auth.forgot.back') }}</Button>
	</div>
	<div v-else class="flex flex-col">
		<h1 class="h-cond text-[2.6rem] text-fg">{{ t('auth.forgot.title') }}</h1>
		<p class="mt-3 text-sm text-muted">{{ t('auth.forgot.subtitle') }}</p>
		<form class="mt-8 grid grid-cols-1 gap-4" novalidate @submit.prevent="submit">
			<Input v-model="email" :label="t('form.email')" type="email" :icon="Mail" autocomplete="email" required :error="error || undefined" />
			<Button type="submit" size="lg" block :loading="loading">{{ t('auth.forgot.submit') }}</Button>
		</form>
		<a :href="link('/login')" class="mt-8 inline-flex min-h-8 items-center justify-center gap-1.5 text-sm font-medium text-muted hover:text-fg">
			<ArrowLeft class="size-4" aria-hidden="true" />
			{{ t('auth.forgot.back') }}
		</a>
	</div>
</template>
