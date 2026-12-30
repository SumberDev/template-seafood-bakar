<template>
	<svg viewBox="0 0 800 560" class="size-full" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
		<ellipse cx="410" cy="300" rx="360" ry="230" fill="#000" opacity="0.12" />
		<ellipse cx="400" cy="290" rx="350" ry="222" fill="none" stroke="var(--fg)" stroke-width="2" opacity="0.55" />
		<ellipse cx="400" cy="290" rx="320" ry="196" fill="var(--surface-2)" stroke="var(--line)" stroke-width="1.5" />
		<g fill="var(--surface)" stroke="var(--line)" stroke-width="1">
			<rect v-for="(p, i) in ICE" :key="i" :x="p[0]" :y="p[1]" :width="p[2]" :height="p[2]" :transform="`rotate(${p[3]} ${p[0] + p[2] / 2} ${p[1] + p[2] / 2})`" />
		</g>
		<path d="M150 290 C175 245 255 215 345 222 C420 228 465 256 490 276 C515 254 545 218 590 205 C575 245 568 272 570 290 C568 310 575 335 590 375 C545 362 515 326 490 304 C465 324 420 352 345 358 C255 365 175 335 150 290 Z" fill="#d8472c" stroke="#7e1d12" stroke-width="2.5" />
		<path d="M255 235 Q245 290 255 345" fill="none" stroke="#7e1d12" stroke-width="3" />
		<circle cx="195" cy="265" r="9" fill="#f6f3e8" /><circle cx="193" cy="266" r="5" fill="#120a08" />
		<g transform="rotate(-15 620 260)">
			<path d="M540 120 H690 V345 H540 Z" fill="#f1efe6" stroke="#1b2410" stroke-width="1.5" />
			<rect x="540" y="120" width="150" height="38" fill="#b6ef2c" />
			<circle cx="615" cy="134" r="6" fill="#d9d6c8" />
			<rect x="552" y="180" width="70" height="10" fill="#1b2410" /><rect x="552" y="198" width="86" height="10" fill="#1b2410" />
			<rect x="552" y="230" width="126" height="3" fill="#1b2410" opacity="0.4" /><rect x="552" y="252" width="126" height="3" fill="#1b2410" opacity="0.4" />
			<rect x="540" y="300" width="150" height="45" fill="#1b2410" />
		</g>
	</svg>
</template>
<script setup>
const ICE = [[210, 170, 20, 12], [260, 150, 18, 30], [330, 160, 22, 8], [400, 150, 18, 40], [470, 170, 20, 20], [250, 395, 20, 15], [320, 410, 22, 35], [390, 415, 18, 5], [460, 400, 20, 25], [200, 210, 16, 50], [180, 330, 18, 10], [520, 390, 18, 28], [140, 300, 16, 18]];
</script>
