<script setup>
/**
 * Kartu konten. title/description berupa teks yang sudah diterjemahkan.
 * <Card :title="judul" :description="deskripsi"><template #actions>...</template> isi </Card>
 */
defineProps({
	title: { type: String, default: undefined },
	description: { type: String, default: undefined },
	padded: { type: Boolean, default: true }
});
</script>

<template>
	<section class="cut min-w-0 bg-surface">
		<header
			v-if="title || $slots.actions"
			:class="['flex flex-wrap items-start justify-between gap-3 px-5 pt-5', padded ? '' : 'pb-4']"
		>
			<div class="min-w-0">
				<h2 v-if="title" class="label-mono text-fg">{{ title }}</h2>
				<p v-if="description" class="mono mt-0.5 text-xs text-muted">{{ description }}</p>
			</div>
			<div v-if="$slots.actions" class="flex shrink-0 items-center gap-2"><slot name="actions" /></div>
		</header>
		<div :class="padded ? 'p-5' : ''">
			<slot />
		</div>
	</section>
</template>
