<script setup>
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { Mail, Lock } from '@lucide/vue';
import Button from '../../lib/components/Button.vue';
import Input from '../../lib/components/Input.vue';
import Checkbox from '../../lib/components/Checkbox.vue';
import { toast } from '../../lib/stores/toast.js';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { useTitle } from '../../lib/utils/head.js';

useTitle(() => `${t('auth.login.title')} · ${t('brand.name')}`);
const router = useRouter();

const email = ref('admin@contoh.id');
const password = ref('rahasia123');
const remember = ref(true);
const loading = ref(false);
/** @type {Record<string, string>} */
const errors = reactive({});

async function submit() {
	for (const k of Object.keys(errors)) delete errors[k];
	if (!/^\S+@\S+\.\S+$/.test(email.value)) errors.email = t('validation.email');
	if (password.value.length < 6) errors.password = t('validation.minPassword', { min: 6 });
	if (Object.keys(errors).length) return;
	loading.value = true;
	await new Promise((r) => setTimeout(r, 600));
	loading.value = false;
	toast.success(t('auth.login.success'));
	router.push('/dashboard');
}
</script>

<template>
	<h1 class="h-cond text-[2.6rem] text-fg">{{ t('auth.login.title') }}</h1>
	<p class="mt-3 text-sm text-muted">{{ t('auth.login.subtitle') }}</p>

	<form class="mt-8 grid grid-cols-1 gap-4" novalidate @submit.prevent="submit">
		<Input v-model="email" :label="t('form.email')" type="email" :icon="Mail" autocomplete="email" required :error="errors.email" />
		<Input
			v-model="password"
			:label="t('form.password')"
			type="password"
			:icon="Lock"
			autocomplete="current-password"
			required
			:error="errors.password"
		/>
		<div class="flex items-center justify-between gap-3">
			<Checkbox v-model="remember" :label="t('auth.login.remember')" />
			<a :href="link('/forgot-password')" class="inline-flex min-h-8 items-center text-sm font-medium text-primary hover:underline">{{
				t('auth.login.forgot')
			}}</a>
		</div>
		<Button type="submit" size="lg" block :loading="loading">{{ t('auth.login.submit') }}</Button>
	</form>

	<p class="mt-8 text-center text-sm text-muted">
		{{ t('auth.login.noAccount') }}
		<a :href="link('/register')" class="font-semibold text-primary hover:underline">{{ t('auth.login.register') }}</a>
	</p>
</template>
