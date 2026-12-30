<script setup>
import { computed } from 'vue';
import ManagePage from '../../lib/components/ManagePage.vue';
import Tile from '../../lib/components/Tile.vue';
import Badge from '../../lib/components/Badge.vue';
import HBars from '../../lib/charts/HBars.vue';
import Spark from '../../lib/charts/Spark.vue';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { formatRupiah, formatRupiahShort, formatDateTime } from '../../lib/utils/format.js';
import { makeOrders, METHODS, METHOD_FEE, SPECIES } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.orders')} · ${t('brand.name')}`);
const rows = makeOrders();
const STATUSES = ['masuk', 'dibakar', 'menunggu', 'selesai'];
const TONE = { masuk: 'neutral', dibakar: 'accent', menunggu: 'warning', selesai: 'success' };
const statusOptions = computed(() => STATUSES.map((s) => ({ value: s, label: t(`board.col.${s}`) })));
const methodOptions = computed(() => METHODS.map((m) => ({ value: m, label: t(`method.${m}`) })));
const speciesOptions = SPECIES.map((s) => ({ value: s.id, label: s.name }));
const columns = computed(() => [
	{ key: 'id', label: t('orders.col.id'), sortable: true, hideBelow: 'md' },
	{ key: 'customer', label: t('orders.col.customer'), sortable: true },
	{ key: 'table', label: t('orders.col.table'), sortable: true },
	{ key: 'summary', label: t('orders.col.items'), hideBelow: 'lg' },
	{ key: 'grams', label: t('orders.col.grams'), sortable: true, align: 'right', hideBelow: 'sm' },
	{ key: 'method', label: t('orders.col.method'), hideBelow: 'md' },
	{ key: 'total', label: t('orders.col.total'), sortable: true, align: 'right' },
	{ key: 'status', label: t('orders.col.status') }
]);
const fields = computed(() => [
	{ key: 'customer', label: t('orders.col.customer'), required: true, span: true },
	{ key: 'table', label: t('orders.col.table'), required: true },
	{ key: 'species', label: t('orders.field.fish'), type: 'select', options: speciesOptions },
	{ key: 'g', label: t('orders.field.weight'), type: 'number', required: true, min: 50 },
	{ key: 'method', label: t('orders.col.method'), type: 'select', options: methodOptions.value },
	{ key: 'status', label: t('orders.col.status'), type: 'select', options: statusOptions.value, span: true }
]);
const toDraft = (r) => ({ customer: r.customer, table: r.table, species: r.items[0].id, g: r.grams, method: r.method, status: r.status });
function fromDraft(d, old) {
	const sp = SPECIES.find((s) => s.id === d.species);
	const g = Number(d.g);
	return {
		customer: d.customer,
		table: d.table,
		items: [{ id: sp.id, name: sp.name, g, ons: sp.ons }],
		summary: `${sp.name} ${g} g`,
		grams: g,
		method: d.method,
		status: d.status,
		total: Math.round((g / 100) * sp.ons) + METHOD_FEE[d.method],
		at: old?.at ?? '2026-12-01T19:20:00+07:00',
		minsAgo: old?.minsAgo ?? 0,
		pay: old?.pay ?? 'qris'
	};
}
const sum = (rs, k) => rs.reduce((s, r) => s + Number(r[k]), 0);
</script>

<template>
	<ManagePage
		:title="t('nav.orders')"
		:meta="t('orders.meta', { n: rows.length })"
		:rows="rows"
		:columns="columns"
		:search-keys="['id', 'customer', 'table', 'summary']"
		:fields="fields"
		:filter="{ key: 'status', label: t('orders.filter'), all: t('orders.filterAll'), options: statusOptions }"
		:add-label="t('orders.add')"
		id-prefix="PS"
		name-key="customer"
		open-on-query
		:blank="() => ({ customer: '', table: '', species: SPECIES[0].id, g: 600, method: 'bakar-kecap', status: 'masuk' })"
		:to-draft="toDraft"
		:from-draft="fromDraft"
	>
		<template #summary="{ rows: rs }">
			<Tile :label="t('orders.tile.status')" :value="`${rs.length}`">
				<HBars :items="STATUSES.map((st) => { const n = rs.filter((r) => r.status === st).length; return { label: t(`board.col.${st}`), value: n, text: String(n) }; })" :label="t('orders.tile.statusAlt')" />
			</Tile>
			<Tile :label="t('orders.tile.method')">
				<HBars :items="METHODS.map((m) => ({ label: t(`method.${m}`), value: rs.filter((r) => r.method === m).length, text: String(rs.filter((r) => r.method === m).length) }))" :label="t('orders.tile.methodAlt')" />
			</Tile>
			<Tile :label="t('orders.tile.value')" :value="formatRupiahShort(sum(rs, 'total'), i18n.intl)" :sub="`${(sum(rs, 'grams') / 1000).toFixed(1)} kg`">
				<Spark :data="rs.map((r) => r.total)" tone="chart-1" :label="t('orders.tile.valueAlt')" />
			</Tile>
		</template>
		<template #cell="{ row, col }">
			<span v-if="col.key === 'id'" class="mono text-xs text-muted">{{ row.id }}</span>
			<span v-else-if="col.key === 'customer'" class="font-semibold">{{ row.customer }}<span class="mono block text-[11px] font-normal text-muted">{{ formatDateTime(row.at, i18n.intl) }}</span></span>
			<span v-else-if="col.key === 'table'" class="tag">{{ row.table }}</span>
			<span v-else-if="col.key === 'summary'" class="block max-w-64 truncate text-muted" :title="row.summary">{{ row.summary }}</span>
			<span v-else-if="col.key === 'grams'" class="mono">{{ row.grams }} g</span>
			<span v-else-if="col.key === 'method'">{{ t(`method.${row.method}`) }}</span>
			<span v-else-if="col.key === 'total'" class="mono font-semibold">{{ formatRupiah(row.total) }}</span>
			<Badge v-else-if="col.key === 'status'" :tone="TONE[row.status]" dot>{{ t(`board.col.${row.status}`) }}</Badge>
			<template v-else>{{ row[col.key] }}</template>
		</template>
	</ManagePage>
</template>
