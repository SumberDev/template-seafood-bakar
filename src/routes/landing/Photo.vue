<script setup>
/** Foto stok dengan srcset 800/1280, rasio asli (cegah layout shift). */
import { computed } from 'vue';
import { asset } from '../../lib/utils/paths.js';
const DIMS = { 1: [1280, 853], 2: [1280, 930], 4: [1280, 853], 5: [1280, 865], 7: [1280, 848], 8: [1280, 850], 9: [853, 1280] };
const props = defineProps({
	n: { type: Number, required: true },
	alt: { type: String, required: true },
	sizes: { type: String, default: '(min-width: 1024px) 50vw, 100vw' },
	eager: { type: Boolean, default: false },
	pos: { type: String, default: 'center' },
	zoom: { type: Number, default: 1 },
	blend: { type: Boolean, default: false }
});
const id = computed(() => String(props.n).padStart(2, '0'));
const dim = computed(() => DIMS[props.n]);
const w800 = computed(() => 800);
</script>
<template>
	<img
		:class="['photo size-full object-cover', blend ? 'mix-blend-multiply' : '']"
		:src="asset(`/photos/foto-${id}.webp`)"
		:srcset="`${asset(`/photos/foto-${id}-800.webp`)} ${w800}w, ${asset(`/photos/foto-${id}.webp`)} ${dim[0]}w`"
		:sizes="sizes"
		:width="dim[0]"
		:height="dim[1]"
		:alt="alt"
		:loading="eager ? 'eager' : 'lazy'"
		:fetchpriority="eager ? 'high' : undefined"
		decoding="async"
		:style="{ objectPosition: pos, transformOrigin: pos, transform: zoom > 1 ? `scale(${zoom})` : undefined }"
	/>
</template>
