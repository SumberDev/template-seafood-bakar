<script setup>
import Breadcrumb from '../layout/Breadcrumb.vue';
/** Judul halaman dashboard + breadcrumb + aksi. Teks dari i18n lewat prop title dan description. */
defineProps({
	title: { type: String, required: true },
	description: { type: String, default: undefined }
});
</script>

<template>
	<div class="mb-6"><Breadcrumb class="mb-4" /><div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
		<div class="min-w-0">
			<h1 class="h-cond text-4xl text-fg sm:text-5xl">{{ title }}</h1>
			<p v-if="description" class="mono mt-2 text-xs text-muted">{{ description }}</p>
		</div>
		<div v-if="$slots.actions" class="flex flex-wrap items-center gap-2"><slot name="actions" /></div>
	</div></div>
</template>
