<template>
	<svg viewBox="0 0 520 340" class="block h-auto w-full" role="img" :aria-label="t('landing.where.mapAlt')">
		<rect width="520" height="340" fill="var(--surface-2)" />
		<g stroke="var(--line)" fill="none" stroke-width="1">
			<path v-for="x in 12" :key="`v${x}`" :d="`M${x * 44} 0 V340`" opacity="0.5" />
			<path v-for="y in 8" :key="`h${y}`" :d="`M0 ${y * 44} H520`" opacity="0.5" />
		</g>
		<path d="M520 0 V340 H430 C440 270 400 220 420 160 C440 100 400 60 430 0 Z" fill="var(--page)" stroke="var(--line)" />
		<path d="M430 0 C400 60 440 100 420 160 C400 220 440 270 430 340" fill="none" stroke="var(--fg)" stroke-width="1.5" stroke-dasharray="2 5" />
		<g fill="none" stroke="var(--fg)" stroke-width="10" stroke-linecap="round" opacity="0.14"><path d="M-10 250 C120 240 220 210 330 170 C380 152 410 140 440 120" /><path d="M110 -10 C120 90 150 190 170 350" /><path d="M-10 90 H300 C340 90 360 70 380 40" /></g>
		<g fill="none" stroke="var(--fg)" stroke-width="2" stroke-linecap="round"><path d="M-10 250 C120 240 220 210 330 170 C380 152 410 140 440 120" opacity="0.5" /></g>
		<g data-i18n-ignore class="mono" font-size="10" fill="var(--muted)"><text x="40" y="236" transform="rotate(-9 40 236)">JL. KENJERAN</text><text x="122" y="40" transform="rotate(83 122 40)">JL. BULAK BANTENG</text><text x="458" y="200" transform="rotate(-90 458 200)">SELAT MADURA</text></g>
		<g transform="translate(300 180)">
			<ellipse cx="0" cy="28" rx="24" ry="6" fill="#000" opacity="0.18" />
			<path d="M0 26 C-18 6 -22 -8 -22 -16 A22 22 0 0 1 22 -16 C22 -8 18 6 0 26 Z" fill="var(--signal)" stroke="var(--fg)" stroke-width="2" />
			<circle cy="-16" r="7" fill="var(--fg)" />
		</g>
		<g data-i18n-ignore class="mono" font-size="11" font-weight="700" fill="var(--fg)"><rect x="224" y="214" width="152" height="24" fill="var(--surface)" stroke="var(--fg)" /><text x="236" y="230">{{ t('brand.short') }} · No. 88</text></g>
		<g fill="var(--fg)" opacity="0.7"><rect x="180" y="90" width="26" height="18" /><rect x="214" y="96" width="20" height="14" /><rect x="70" y="140" width="30" height="20" /><rect x="320" y="70" width="28" height="18" /><rect x="350" y="250" width="30" height="20" /><rect x="60" y="290" width="26" height="16" /></g>
		<g transform="translate(36 34)"><path d="M0 -14 L7 10 L0 5 L-7 10 Z" fill="var(--fg)" /><text y="26" text-anchor="middle" class="mono" font-size="10" fill="var(--fg)">U</text></g>
	</svg>
</template>
<script setup>
import { t } from '../../lib/i18n/index.js';
</script>
