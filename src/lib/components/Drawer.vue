<script setup>
/** Laci detail di kanan (dialog modal): Esc / klik latar menutup. */
import { ref, useId, watch, onMounted } from 'vue';
import { X } from '@lucide/vue';
import { t } from '../i18n/index.js';
const open = defineModel('open', { type: Boolean, default: false });
defineProps({ title: { type: String, required: true } });
const dialog = ref(null);
const titleId = useId();
function sync() {
	const d = dialog.value;
	if (!d) return;
	if (open.value && !d.open) d.showModal();
	else if (!open.value && d.open) d.close();
}
onMounted(sync);
watch(open, sync, { flush: 'post' });
</script>
<template>
	<dialog ref="dialog" :aria-labelledby="titleId" class="m-0 ml-auto h-dvh max-h-none w-[min(27rem,100%)] border-l border-fg bg-surface p-0 text-fg backdrop:bg-black/55" @close="open = false" @click="(e) => e.target === dialog && (open = false)">
		<div v-if="open" class="flex h-full flex-col">
			<header class="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
				<h2 :id="titleId" class="h-cond text-2xl">{{ title }}</h2>
				<button type="button" class="spring press grid size-11 shrink-0 place-items-center rounded-[3px] text-muted hover:text-fg" :aria-label="t('action.close')" @click="open = false"><X class="size-5" aria-hidden="true" /></button>
			</header>
			<div class="flex-1 overflow-y-auto px-5 py-4"><slot /></div>
			<footer v-if="$slots.footer" class="flex flex-wrap justify-end gap-2 border-t border-line px-5 py-3"><slot name="footer" /></footer>
		</div>
	</dialog>
</template>
