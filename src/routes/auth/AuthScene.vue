<template>
	<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" class="size-full" aria-hidden="true">
		<rect width="1600" height="900" fill="var(--surface-2)" />
		<g stroke="var(--line-soft)" stroke-width="1"><path v-for="x in 40" :key="`x${x}`" :d="`M${x * 40} 0V900`" /><path v-for="y in 23" :key="`y${y}`" :d="`M0 ${y * 40}H1600`" /></g>
		<circle cx="1240" cy="210" r="86" fill="var(--signal)" opacity="0.9" />
		<circle cx="1240" cy="210" r="116" fill="none" stroke="var(--fg)" stroke-width="1" stroke-dasharray="3 7" opacity="0.5" />
		<!-- laut -->
		<rect y="430" width="1600" height="150" fill="var(--page)" opacity="0.8" />
		<g fill="none" stroke="var(--fg)" stroke-width="1.5" opacity="0.4"><path d="M0 470 Q100 454 200 470 T400 470 T600 470 T800 470 T1000 470 T1200 470 T1400 470 T1600 470" /><path d="M0 510 Q100 494 200 510 T400 510 T600 510 T800 510 T1000 510 T1200 510 T1400 510 T1600 510" /><path d="M0 550 Q100 534 200 550 T400 550 T600 550 T800 550 T1000 550 T1200 550 T1400 550 T1600 550" /></g>
		<!-- perahu di cakrawala -->
		<g fill="var(--fg)" opacity="0.8"><path d="M880 438 H1010 L990 458 H900 Z" /><rect x="940" y="400" width="4" height="38" /><path d="M944 402 L984 432 H944 Z" /></g>
		<!-- lampu gantung -->
		<path d="M-10 90 Q400 220 800 120 T1610 150" fill="none" stroke="var(--fg)" stroke-width="2" />
		<g><circle v-for="(b, i) in BULBS" :key="i" :cx="b[0]" :cy="b[1]" r="10" :fill="i % 2 ? 'var(--accent)' : 'var(--signal)'" stroke="var(--fg)" stroke-width="1.5" /></g>
		<!-- panggangan -->
		<g transform="translate(560 590) scale(0.86)">
			<rect x="40" y="230" width="580" height="150" fill="var(--fg)" />
			<rect x="40" y="230" width="580" height="12" fill="var(--page)" opacity="0.5" />
			<path d="M120 380 V440 M540 380 V440" stroke="var(--fg)" stroke-width="12" />
			<path d="M80 230 C100 170 130 150 150 110 C165 150 190 160 205 120 C230 170 240 190 255 230 Z" fill="var(--accent)" />
			<path d="M280 230 C300 150 340 140 350 90 C375 140 400 150 410 110 C440 170 450 190 465 230 Z" fill="var(--signal)" />
			<path d="M470 230 C490 180 510 170 525 130 C545 170 565 180 580 230 Z" fill="var(--accent)" />
			<g stroke="var(--page)" stroke-width="3"><path d="M30 218 H630" /><path d="M30 198 H630" opacity="0.6" /></g>
			<g stroke="var(--page)" stroke-width="2"><path v-for="x in 22" :key="x" :d="`M${30 + x * 28} 198 V218`" /></g>
			<g fill="#d8472c" stroke="var(--fg)" stroke-width="3"><path d="M120 196 C150 160 210 160 250 190 L280 170 L275 200 L285 226 L252 208 C210 226 150 230 120 196 Z" /><path d="M360 200 C390 164 450 164 490 194 L520 174 L515 204 L525 230 L492 212 C450 230 390 234 360 200 Z" /></g>
			<circle cx="140" cy="194" r="4" fill="var(--page)" /><circle cx="380" cy="198" r="4" fill="var(--page)" />
			<g fill="none" stroke="var(--fg)" stroke-width="3" opacity="0.4"><path d="M200 60 C170 20 230 -10 200 -60" /><path d="M420 40 C390 0 450 -30 420 -80" /></g>
		</g>
		<!-- etalase es -->
		<g transform="translate(1130 640) scale(0.7)">
			<rect width="520" height="240" fill="var(--page)" stroke="var(--fg)" stroke-width="3" />
			<rect y="0" width="520" height="54" fill="var(--surface)" stroke="var(--fg)" stroke-width="3" />
			<g fill="var(--surface)" stroke="var(--fg)" stroke-width="2"><rect v-for="(c, i) in ICE" :key="i" :x="c[0]" :y="c[1]" width="26" height="22" :transform="`rotate(${c[2]} ${c[0] + 13} ${c[1] + 11})`" /></g>
			<g fill="#d8472c" stroke="var(--fg)" stroke-width="2.5"><path d="M40 90 C70 60 130 60 160 86 L190 68 L184 92 L192 114 L160 98 C130 118 70 120 40 90 Z" /><path d="M250 100 C275 74 330 74 360 98 L388 82 L382 104 L390 124 L360 110 C330 128 275 130 250 100 Z" /></g>
			<g fill="none" stroke="var(--accent)" stroke-width="9" stroke-linecap="round"><path d="M70 160 C90 130 130 140 120 175" /><path d="M150 164 C170 134 210 144 200 179" /><path d="M300 166 C320 136 360 146 350 181" /></g>
			<g><path d="M410 78 H470 L482 92 L470 106 H410 Z" fill="var(--signal)" stroke="var(--fg)" stroke-width="2" /><circle cx="422" cy="92" r="4" fill="var(--page)" stroke="var(--fg)" /></g>
			<path d="M0 240 H520" stroke="var(--fg)" stroke-width="3" />
		</g>
		<!-- timbangan gantung -->
		<g transform="translate(850 250)"><path d="M0 -140 V-60" stroke="var(--fg)" stroke-width="3" /><circle r="52" fill="var(--surface)" stroke="var(--fg)" stroke-width="3" /><path d="M0 0 L26 -30" stroke="var(--bad)" stroke-width="4" stroke-linecap="round" /><circle r="6" fill="var(--fg)" /><path d="M0 52 V90" stroke="var(--fg)" stroke-width="3" /><path d="M-40 90 H40 L30 100 H-30 Z" fill="var(--fg)" /></g>
		<!-- lantai -->
		<rect y="840" width="1600" height="60" fill="var(--fg)" opacity="0.9" />
	</svg>
</template>
<script setup>
const BULBS = [[40, 112], [160, 160], [280, 196], [400, 208], [520, 198], [640, 170], [760, 134], [880, 120], [1000, 126], [1120, 138], [1240, 148], [1360, 152], [1480, 150]];
const ICE = [[16, 6, 12], [60, 20, -8], [110, 4, 20], [170, 22, 4], [230, 8, -14], [300, 24, 10], [350, 6, 26], [420, 24, -6], [470, 8, 12], [20, 150, 10], [236, 168, -12], [396, 172, 8], [470, 150, 22], [20, 190, -6], [120, 200, 14], [300, 204, -10]];
</script>
