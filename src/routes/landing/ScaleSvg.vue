<script setup>
/** Timbangan gantung: jarum bergerak ke berat pilihan (pegas). */
import { computed } from 'vue';
import { t } from '../../lib/i18n/index.js';
const props = defineProps({ grams: { type: Number, default: 640 } });
const angle = computed(() => -120 + Math.min(1, props.grams / 1500) * 240);
const ticks = Array.from({ length: 31 }, (_, i) => i);
</script>
<template>
	<svg viewBox="0 0 260 330" class="mx-auto block w-full max-w-[17rem]" role="img" :aria-label="t('landing.story.scaleAlt', { g: grams })">
		<path d="M130 6 V48" stroke="var(--fg)" stroke-width="2" />
		<circle cx="130" cy="10" r="7" fill="none" stroke="var(--fg)" stroke-width="2" />
		<circle cx="130" cy="150" r="100" fill="var(--surface)" stroke="var(--fg)" stroke-width="2" />
		<circle cx="130" cy="150" r="90" fill="none" stroke="var(--line)" />
		<g transform="translate(130 150)">
			<g v-for="i in ticks" :key="i" :transform="`rotate(${-120 + i * 8})`">
				<line y1="-90" :y2="i % 5 === 0 ? -76 : -83" :stroke="i % 5 === 0 ? 'var(--fg)' : 'var(--muted)'" :stroke-width="i % 5 === 0 ? 2 : 1" />
			</g>
			<g class="mono" font-size="11" fill="var(--fg)" text-anchor="middle">
				<text v-for="(l, k) in ['0', '300', '600', '900', '1200', '1500']" :key="l" :transform="`rotate(${-120 + k * 48}) translate(0 -62) rotate(${120 - k * 48})`" dy="4">{{ l }}</text>
			</g>
			<path d="M-24 -52 A56 56 0 0 1 24 -52" fill="none" stroke="var(--signal)" stroke-width="0" />
			<g :style="{ transform: `rotate(${angle}deg)`, transition: 'transform 0.9s cubic-bezier(0.34, 1.56, 0.64, 1)' }">
				<path d="M-3 12 L0 -78 L3 12 Z" fill="var(--bad)" />
			</g>
			<circle r="9" fill="var(--fg)" /><circle r="3" fill="var(--page)" />
			<text y="40" text-anchor="middle" class="mono" font-size="15" font-weight="700" fill="var(--fg)">{{ grams }} g</text>
		</g>
		<path d="M130 250 V272" stroke="var(--fg)" stroke-width="2" />
		<path d="M82 272 H178 L168 280 H92 Z" fill="var(--fg)" />
		<path d="M96 282 Q130 318 164 282" fill="none" stroke="var(--fg)" stroke-width="2" />
		<path d="M104 292 C112 284 136 284 150 294 C140 302 116 302 104 292 Z M150 294 L162 286 L160 302 Z" fill="var(--accent)" stroke="var(--fg)" stroke-width="1.2" />
	</svg>
</template>
