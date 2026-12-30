<script setup>
/** Layout auth: ilustrasi suasana memenuhi layar, form di panel solid kecil di sudut bawah (mobile: ilustrasi jadi pita di atas). */
import { ArrowLeft } from '@lucide/vue';
import AuthScene from './AuthScene.vue';
import Logo from '../../lib/layout/Logo.vue';
import ThemeToggle from '../../lib/layout/ThemeToggle.vue';
import LangToggle from '../../lib/layout/LangToggle.vue';
import { t } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
</script>

<template>
	<div class="relative flex min-h-dvh flex-col lg:block">
		<div class="relative h-44 shrink-0 overflow-hidden border-b border-fg/40 sm:h-56 lg:absolute lg:inset-0 lg:h-auto lg:border-0"><AuthScene /></div>
		<header class="absolute inset-x-0 top-0 z-10 flex items-center gap-2 p-3 sm:p-5 lg:p-6">
			<div class="cut mr-auto bg-surface px-3 py-2"><Logo always /></div>
			<LangToggle class="bg-surface" />
			<ThemeToggle class="bg-surface" />
		</header>
		<main id="main" class="relative z-10 flex-1 px-3 pb-8 sm:px-6 lg:absolute lg:bottom-8 lg:left-8 lg:w-[27rem] lg:flex-none lg:p-0">
			<div class="cut -mt-10 bg-surface p-6 sm:p-8 lg:mt-0">
				<p class="tag mb-4">{{ t('auth.tag') }}</p>
				<slot />
				<a :href="link('/')" class="mono mt-6 inline-flex min-h-11 items-center gap-2 text-xs text-muted hover:text-fg"><ArrowLeft class="size-4" aria-hidden="true" />{{ t('auth.back') }}</a>
			</div>
			<p class="mono mt-3 px-1 text-[11px] text-muted lg:hidden">{{ t('auth.demo') }}</p>
		</main>
	</div>
</template>
