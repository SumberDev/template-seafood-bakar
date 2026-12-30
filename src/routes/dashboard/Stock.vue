<script setup>
import { computed } from 'vue';
import ManagePage from '../../lib/components/ManagePage.vue';
import Tile from '../../lib/components/Tile.vue';
import Badge from '../../lib/components/Badge.vue';
import HBars from '../../lib/charts/HBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { formatRupiah, formatRupiahShort, formatDateTime } from '../../lib/utils/format.js';
import { makeStock, CATS, SPECIES } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.stock')} · ${t('brand.name')}`);
const rows = makeStock();
const TONE = { fresh: 'success', good: 'primary', 'sell-now': 'warning', low: 'danger' };
const catOptions = computed(() => CATS.map((c) => ({ value: c, label: t(`cat.${c}`) })));
const stateOptions = computed(() => ['fresh', 'good', 'sell-now', 'low'].map((s) => ({ value: s, label: t(`state.${s}`) })));
const columns = computed(() => [
	{ key: 'tag', label: t('stock.col.tag'), sortable: true, hideBelow: 'md' },
	{ key: 'name', label: t('stock.col.name'), sortable: true },
	{ key: 'cat', label: t('stock.col.cat'), hideBelow: 'lg' },
	{ key: 'kg', label: t('stock.col.kg'), sortable: true, align: 'right' },
	{ key: 'ons', label: t('stock.col.ons'), sortable: true, align: 'right', hideBelow: 'sm' },
	{ key: 'hours', label: t('stock.col.hours'), sortable: true, hideBelow: 'md' },
	{ key: 'state', label: t('stock.col.state') }
]);
const fields = computed(() => [
	{ key: 'name', label: t('stock.col.name'), required: true, span: true },
	{ key: 'cat', label: t('stock.col.cat'), type: 'select', options: catOptions.value },
	{ key: 'supplier', label: t('stock.col.supplier'), required: true },
	{ key: 'kg', label: t('stock.col.kg'), type: 'number', required: true },
	{ key: 'ons', label: t('stock.col.ons'), type: 'number', required: true },
	{ key: 'hours', label: t('stock.col.hours'), type: 'number', required: true }
]);
const stateOf = (d) => (Number(d.kg) < 4 ? 'low' : Number(d.hours) >= 26 ? 'sell-now' : Number(d.hours) >= 12 ? 'good' : 'fresh');
const fromDraft = (d) => ({ ...d, state: stateOf(d), tag: d.tag ?? `TAG-${String(300 + Math.floor(Number(d.kg) * 3)).padStart(3, '0')}`, port: d.port ?? 'Kenjeran' });
const sum = (rs, k) => rs.reduce((s, r) => s + Number(r[k]), 0);
</script>

<template>
	<ManagePage
		:title="t('nav.stock')"
		:meta="t('stock.meta', { n: rows.length })"
		:rows="rows"
		:columns="columns"
		:search-keys="['name', 'tag', 'supplier', 'port']"
		:fields="fields"
		:filter="{ key: 'state', label: t('stock.filter'), all: t('stock.filterAll'), options: stateOptions }"
		:add-label="t('stock.add')"
		id-prefix="ST"
		:blank="() => ({ name: '', cat: 'ikan', supplier: '', kg: '', ons: SPECIES[0].ons, hours: 2 })"
		:from-draft="fromDraft"
	>
		<template #summary="{ rows: rs }">
			<Tile :label="t('stock.tile.kg')" :value="`${Math.round(sum(rs, 'kg'))} kg`">
				<HBars :items="CATS.map((c) => { const kg = Math.round(rs.filter((r) => r.cat === c).reduce((a, r) => a + Number(r.kg), 0)); return { label: t(`cat.${c}`), value: kg, text: `${kg}` }; })" :label="t('stock.tile.kgAlt')" />
			</Tile>
			<Tile :label="t('stock.tile.fresh')" :sub="t('stock.tile.sellNow', { n: rs.filter((r) => r.state === 'sell-now').length })" tone="warn">
				<div class="flex items-center gap-4"><Ring :value="rs.filter((r) => r.state === 'fresh' || r.state === 'good').length / Math.max(1, rs.length)" tone="chart-1" :label="t('stock.tile.freshAlt')">{{ Math.round((rs.filter((r) => r.state === 'fresh' || r.state === 'good').length / Math.max(1, rs.length)) * 100) }}%</Ring><p class="mono text-xs text-muted">{{ t('stock.tile.low', { n: rs.filter((r) => r.state === 'low').length }) }}</p></div>
			</Tile>
			<Tile :label="t('stock.tile.value')" :value="formatRupiahShort(sum(rs, 'value'), i18n.intl)">
				<Spark :data="[...rs].map((r) => Number(r.value)).sort((a, b) => a - b)" tone="chart-2" :label="t('stock.tile.valueAlt')" />
			</Tile>
		</template>
		<template #cell="{ row, col }">
			<span v-if="col.key === 'tag'" class="mono text-xs text-muted">{{ row.tag }}</span>
			<span v-else-if="col.key === 'name'" class="font-semibold">{{ row.name }}<span class="mono block text-[11px] font-normal text-muted">{{ row.port }} · {{ formatDateTime(row.arrived, i18n.intl) }}</span></span>
			<span v-else-if="col.key === 'cat'">{{ t(`cat.${row.cat}`) }}</span>
			<span v-else-if="col.key === 'kg'" class="mono font-semibold">{{ row.kg }}</span>
			<span v-else-if="col.key === 'ons'" class="mono">{{ formatRupiah(row.ons) }}</span>
			<span v-else-if="col.key === 'hours'" class="flex items-center gap-2"><span class="h-1.5 w-16 bg-surface-2"><span class="block h-full" :style="{ width: `${Math.min(100, (row.hours / 36) * 100)}%`, background: row.hours >= 26 ? 'var(--chart-5)' : row.hours >= 12 ? 'var(--chart-2)' : 'var(--chart-1)' }"></span></span><span class="mono text-xs">{{ row.hours }} {{ t('board.unit.hour') }}</span></span>
			<Badge v-else-if="col.key === 'state'" :tone="TONE[row.state]" dot>{{ t(`state.${row.state}`) }}</Badge>
			<template v-else>{{ row[col.key] }}</template>
		</template>
	</ManagePage>
</template>
