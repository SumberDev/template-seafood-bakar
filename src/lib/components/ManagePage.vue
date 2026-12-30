<script setup>
/**
 * Halaman manajemen generik: header + breadcrumb, strip ringkasan (slot summary), tabel (cari, filter, urut, paginasi),
 * form tambah/ubah di modal (validasi), konfirmasi hapus, toast. Dipakai oleh semua halaman manajemen dashboard.
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Plus, Pencil, Trash2 } from '@lucide/vue';
import PageHeader from './PageHeader.vue';
import DataTable from './DataTable.vue';
import Modal from './Modal.vue';
import Button from './Button.vue';
import Input from './Input.vue';
import Select from './Select.vue';
import { toast } from '../stores/toast.js';
import { t } from '../i18n/index.js';

const props = defineProps({
	title: { type: String, required: true },
	meta: { type: String, default: undefined },
	rows: { type: Array, required: true },
	columns: { type: Array, required: true },
	searchKeys: { type: Array, default: () => [] },
	/** @type {import('vue').PropType<{ key: string, label: string, type?: string, options?: {value:string,label:string}[], required?: boolean, min?: number, span?: boolean }[]>} */
	fields: { type: Array, default: () => [] },
	filter: { type: Object, default: undefined },
	addLabel: { type: String, default: undefined },
	idPrefix: { type: String, default: 'N' },
	blank: { type: Function, default: () => ({}) },
	toDraft: { type: Function, default: (r) => ({ ...r }) },
	fromDraft: { type: Function, default: (d) => d },
	pageSize: { type: Number, default: 10 },
	nameKey: { type: String, default: 'name' },
	openOnQuery: { type: Boolean, default: false }
});

const items = ref([...props.rows]);
const fval = ref('all');
const shown = computed(() => (props.filter && fval.value !== 'all' ? items.value.filter((r) => r[props.filter.key] === fval.value) : items.value));

const open = ref(false);
const editing = ref(/** @type {any} */ (null));
const draft = reactive(/** @type {Record<string, any>} */ ({}));
const errors = reactive(/** @type {Record<string, string>} */ ({}));
const del = ref(/** @type {any} */ (null));
const delOpen = ref(false);
const saving = ref(false);

function reset(obj) {
	for (const k of Object.keys(obj)) delete obj[k];
}
function openNew() {
	editing.value = null;
	reset(draft);
	reset(errors);
	Object.assign(draft, props.blank());
	open.value = true;
}
function openEdit(row) {
	editing.value = row;
	reset(draft);
	reset(errors);
	Object.assign(draft, props.toDraft(row));
	open.value = true;
}
function validate() {
	reset(errors);
	for (const f of props.fields) {
		const v = draft[f.key];
		if (f.required && (v === '' || v === undefined || v === null)) errors[f.key] = t('validation.required');
		else if (f.type === 'number' && v !== '' && (Number.isNaN(Number(v)) || Number(v) < (f.min ?? 0))) errors[f.key] = t('validation.number');
	}
	return Object.keys(errors).length === 0;
}
async function save() {
	if (!validate()) return;
	saving.value = true;
	await new Promise((r) => setTimeout(r, 250));
	saving.value = false;
	const out = { ...props.fromDraft({ ...draft }, editing.value) };
	for (const f of props.fields) if (f.type === 'number') out[f.key] = Number(out[f.key]);
	if (editing.value) {
		const i = items.value.findIndex((r) => r.id === editing.value.id);
		items.value[i] = { ...editing.value, ...out };
		toast.success(t('toast.updated'));
	} else {
		const next = items.value.length + 1;
		items.value = [{ id: `${props.idPrefix}-${String(next + 100).padStart(3, '0')}`, ...out }, ...items.value];
		toast.success(t('toast.added'));
	}
	open.value = false;
}
function askDelete(row) {
	del.value = row;
	delOpen.value = true;
}
function confirmDelete() {
	items.value = items.value.filter((r) => r.id !== del.value.id);
	delOpen.value = false;
	toast.success(t('toast.deleted'));
}
const route = useRoute();
onMounted(() => {
	if (props.openOnQuery && route.query.baru) openNew();
});
watch(
	() => route.query.baru,
	(v) => {
		if (props.openOnQuery && v) openNew();
	}
);
</script>

<template>
	<PageHeader :title="title" :description="meta">
		<template #actions>
			<Button data-testid="open-modal" @click="openNew"><Plus class="size-4" aria-hidden="true" />{{ addLabel ?? t('action.add') }}</Button>
		</template>
	</PageHeader>

	<div v-if="$slots.summary" class="mb-6 grid grid-cols-1 gap-3 md:grid-cols-3"><slot name="summary" :rows="items" :shown="shown" /></div>

	<DataTable :rows="shown" :columns="columns" :search-keys="searchKeys" :page-size="pageSize">
		<template v-if="filter" #toolbar>
			<Select v-model="fval" class="w-full sm:w-52" :aria-label="filter.label" :options="[{ value: 'all', label: filter.all }, ...filter.options]" />
		</template>
		<template #cell="s"><slot name="cell" v-bind="s">{{ s.row[s.col.key] }}</slot></template>
		<template #actions="{ row }">
			<button type="button" class="spring press inline-grid size-10 place-items-center rounded-[3px] text-muted hover:text-fg" :aria-label="`${t('action.edit')}: ${row[nameKey]}`" @click="openEdit(row)"><Pencil class="size-4" aria-hidden="true" /></button>
			<button type="button" class="spring press inline-grid size-10 place-items-center rounded-[3px] text-muted hover:text-bad" :aria-label="`${t('action.delete')}: ${row[nameKey]}`" @click="askDelete(row)"><Trash2 class="size-4" aria-hidden="true" /></button>
		</template>
	</DataTable>

	<Modal v-model:open="open" :title="editing ? t('action.edit') : (addLabel ?? t('action.add'))" size="md">
		<form id="manage-form" novalidate class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="save">
			<template v-for="f in fields" :key="f.key">
				<Select v-if="f.type === 'select'" v-model="draft[f.key]" :class="f.span ? 'sm:col-span-2' : ''" :label="f.label" :options="f.options" :error="errors[f.key]" />
				<Input v-else v-model="draft[f.key]" :class="f.span ? 'sm:col-span-2' : ''" :label="f.label" :type="f.type ?? 'text'" :required="f.required" :min="f.type === 'number' ? (f.min ?? 0) : undefined" :step="f.type === 'number' ? 'any' : undefined" :error="errors[f.key]" />
			</template>
		</form>
		<template #footer>
			<Button variant="outline" @click="open = false">{{ t('action.cancel') }}</Button>
			<Button type="submit" form="manage-form" :loading="saving">{{ t('action.save') }}</Button>
		</template>
	</Modal>

	<Modal v-model:open="delOpen" :title="t('action.confirmDelete')" size="sm">
		<p class="text-[15px]">{{ t('action.deleteText', { name: del ? del[nameKey] : '' }) }}</p>
		<template #footer>
			<Button variant="outline" @click="delOpen = false">{{ t('action.cancel') }}</Button>
			<Button variant="danger" @click="confirmDelete">{{ t('action.delete') }}</Button>
		</template>
	</Modal>
</template>
