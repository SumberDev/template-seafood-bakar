<script setup>
import { ref } from 'vue';
import { Menu, X, LogIn } from '@lucide/vue';
import Logo from '../../lib/layout/Logo.vue';
import ThemeToggle from '../../lib/layout/ThemeToggle.vue';
import LangToggle from '../../lib/layout/LangToggle.vue';
import { t, tm } from '../../lib/i18n/index.js';
import { link } from '../../lib/utils/paths.js';
import { computed } from 'vue';
const open = ref(false);
const items = computed(() => tm('landing.nav.items'));
</script>
<template>
	<header class="sticky top-0 z-40 border-b border-fg/30 bg-page">
		<div class="mx-auto flex h-16 max-w-[1280px] items-center gap-2 px-3 sm:px-6">
			<Logo class="mr-auto xl:mr-6" />
			<nav class="mono mr-auto hidden items-center gap-5 text-[12px] font-medium tracking-wide uppercase xl:flex" :aria-label="t('a11y.mainNav')">
				<a v-for="i in items" :key="i.href" :href="i.href" class="py-2 text-muted hover:text-fg">{{ i.label }}</a>
			</nav>
			<LangToggle />
			<ThemeToggle />
			<a :href="link('/login')" class="spring press hidden h-11 shrink-0 items-center rounded-[3px] px-2 text-muted hover:text-fg sm:inline-flex" :aria-label="t('landing.nav.staff')" :title="t('landing.nav.staff')">
				<span class="label-mono">{{ t('landing.nav.staff') }}</span>
			</a>
			<a href="#reservasi" class="spring press lift inline-flex h-11 shrink-0 items-center rounded-[3px] bg-signal px-3.5 text-sm font-bold text-signal-fg sm:px-4">{{ t('landing.nav.book') }}</a>
			<button type="button" class="spring press grid size-11 shrink-0 place-items-center rounded-[3px] border border-line text-fg hover:border-fg xl:hidden" :aria-expanded="open" aria-controls="site-menu" :aria-label="open ? t('a11y.closeMenu') : t('a11y.openMenu')" @click="open = !open">
				<X v-if="open" class="size-5" aria-hidden="true" /><Menu v-else class="size-5" aria-hidden="true" />
			</button>
		</div>
		<nav v-if="open" id="site-menu" class="border-t border-line bg-page xl:hidden" :aria-label="t('a11y.mainNav')">
			<ul class="mx-auto grid max-w-[1280px] grid-cols-2 px-3 py-2 sm:px-6">
				<li v-for="i in items" :key="i.href"><a :href="i.href" class="mono flex h-12 items-center border-b border-line-soft text-[13px] tracking-wide uppercase" @click="open = false">{{ i.label }}</a></li>
				<li class="sm:hidden"><a :href="link('/login')" class="mono flex h-12 items-center gap-2 border-b border-line-soft text-[13px] tracking-wide text-muted uppercase"><LogIn class="size-4" aria-hidden="true" />{{ t('landing.nav.staff') }}</a></li>
			</ul>
		</nav>
	</header>
</template>
