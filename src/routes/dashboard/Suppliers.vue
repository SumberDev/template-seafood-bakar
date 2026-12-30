<script setup>
import { computed } from 'vue';
import ManagePage from '../../lib/components/ManagePage.vue';
import Tile from '../../lib/components/Tile.vue';
import Badge from '../../lib/components/Badge.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { formatRupiah, formatRupiahShort, formatDateTime } from '../../lib/utils/format.js';
import { makeSuppliers, SPECIES, NOW } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.suppliers')} · ${t('brand.name')}`);
const rows = makeSuppliers();
const TONE = { lunas: 'success', berjalan: 'warning', 'jatuh-tempo': 'danger' };
const kindOptions = computed(() => ['nelayan', 'pengepul'].map((k) => ({ value: k, label: t(`kind.${k}`) })));
const statusOptions = computed(() => ['lunas', 'berjalan', 'jatuh-tempo'].map((k) => ({ value: k, label: t(`sstatus.${k}`) })));
const portOptions = ['Kenjeran', 'Brondong', 'Kamal, Madura', 'Pasuruan', 'Probolinggo', 'Tuban', 'Banyuwangi', 'Gresik'].map((p) => ({ value: p, label: p }));
const mainOptions = SPECIES.map((s) => ({ value: s.name, label: s.name }));
const columns = computed(() => [
	{ key: 'name', label: t('sup.col.name'), sortable: true },
	{ key: 'kind', label: t('sup.col.kind'), hideBelow: 'lg' },
	{ key: 'main', label: t('sup.col.main'), sortable: true, hideBelow: 'sm' },
	{ key: 'buy', label: t('sup.col.buy'), sortable: true, align: 'right', hideBelow: 'md' },
	{ key: 'next', label: t('sup.col.next'), sortable: true, hideBelow: 'md' },
	{ key: 'debt', label: t('sup.col.debt'), sortable: true, align: 'right' },
	{ key: 'status', label: t('sup.col.status') }
]);
const fields = computed(() => [
	{ key: 'name', label: t('sup.col.name'), required: true, span: true },
	{ key: 'kind', label: t('sup.col.kind'), type: 'select', options: kindOptions.value },
	{ key: 'port', label: t('sup.col.port'), type: 'select', options: portOptions },
	{ key: 'main', label: t('sup.col.main'), type: 'select', options: mainOptions },
	{ key: 'buy', label: t('sup.col.buy'), type: 'number', required: true },
	{ key: 'debt', label: t('sup.col.debt'), type: 'number', required: true },
	{ key: 'phone', label: t('sup.col.phone'), required: true }
]);
const fromDraft = (d, old) => {
	const debt = Number(d.debt);
	return { ...d, debt, status: debt === 0 ? 'lunas' : debt > 9000000 ? 'jatuh-tempo' : 'berjalan', next: old?.next ?? '2026-12-02T06:00:00+07:00' };
};
const nextDays = (rs) => Array.from({ length: 6 }, (_, d) => rs.filter((r) => Math.floor((new Date(r.next).getTime() - NOW.getTime() + 14 * 3600000) / 86400000) === d).length);
</script>

<template>
	<ManagePage
		:title="t('nav.suppliers')"
		:meta="t('sup.meta', { n: rows.length })"
		:rows="rows"
		:columns="columns"
		:search-keys="['name', 'main', 'port', 'id']"
		:fields="fields"
		:filter="{ key: 'status', label: t('sup.filter'), all: t('sup.filterAll'), options: statusOptions }"
		:add-label="t('sup.add')"
		id-prefix="PM"
		:blank="() => ({ name: '', kind: 'nelayan', port: 'Kenjeran', main: SPECIES[0].name, buy: 90000, debt: 0, phone: '' })"
		:from-draft="fromDraft"
	>
		<template #summary="{ rows: rs }">
			<Tile :label="t('sup.tile.debt')" :value="formatRupiahShort(rs.reduce((s, r) => s + r.debt, 0), i18n.intl)" :sub="t('sup.tile.late', { n: rs.filter((r) => r.status === 'jatuh-tempo').length })" tone="bad">
				<MiniBars :data="[...rs].sort((a, b) => b.debt - a.debt).slice(0, 14).map((r) => r.debt)" :labels="[...rs].sort((a, b) => b.debt - a.debt).slice(0, 14).map((r) => r.name)" :mark="0" :label="t('sup.tile.debtAlt')" />
			</Tile>
			<Tile :label="t('sup.tile.next')">
				<MiniBars :data="nextDays(rs)" :labels="nextDays(rs).map((_, i) => `+${i}`)" :mark="1" :label="t('sup.tile.nextAlt')" />
				<p class="mono mt-1 flex justify-between text-[10px] text-muted"><span v-for="i in 6" :key="i">{{ t('sup.tile.dayShort', { n: i - 1 }) }}</span></p>
			</Tile>
			<Tile :label="t('sup.tile.paid')">
				<div class="flex items-center gap-4"><Ring :value="rs.filter((r) => r.status === 'lunas').length / Math.max(1, rs.length)" tone="chart-1" :label="t('sup.tile.paidAlt')">{{ rs.filter((r) => r.status === 'lunas').length }}</Ring><p class="mono text-xs text-muted">{{ t('sup.tile.of', { n: rs.length }) }}</p></div>
			</Tile>
		</template>
		<template #cell="{ row, col }">
			<span v-if="col.key === 'name'" class="font-semibold">{{ row.name }}<span class="mono block text-[11px] font-normal text-muted">{{ row.port }} · {{ row.phone }}</span></span>
			<span v-else-if="col.key === 'kind'">{{ t(`kind.${row.kind}`) }}</span>
			<span v-else-if="col.key === 'buy'" class="mono">{{ formatRupiah(row.buy) }}</span>
			<span v-else-if="col.key === 'next'" class="mono text-xs">{{ formatDateTime(row.next, i18n.intl) }}</span>
			<span v-else-if="col.key === 'debt'" :class="['mono font-semibold', row.debt ? '' : 'text-muted']">{{ row.debt ? formatRupiah(row.debt) : t('sup.noDebt') }}</span>
			<Badge v-else-if="col.key === 'status'" :tone="TONE[row.status]" dot>{{ t(`sstatus.${row.status}`) }}</Badge>
			<template v-else>{{ row[col.key] }}</template>
		</template>
	</ManagePage>
</template>
