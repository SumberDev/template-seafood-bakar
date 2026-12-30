<script setup>
import { computed } from 'vue';
import ManagePage from '../../lib/components/ManagePage.vue';
import Tile from '../../lib/components/Tile.vue';
import Badge from '../../lib/components/Badge.vue';
import Ring from '../../lib/charts/Ring.vue';
import HBars from '../../lib/charts/HBars.vue';
import AreaLine from '../../lib/charts/AreaLine.vue';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { formatRupiah, formatRupiahShort } from '../../lib/utils/format.js';
import { makeReport, makeDashboard, SPECIES, SPECIES_BY_ID } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.reports')} · ${t('brand.name')}`);
const rows = makeReport();
const dash = makeDashboard();
const days14 = ['18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '01'];
const speciesOptions = SPECIES.map((s) => ({ value: s.id, label: s.name }));
const columns = computed(() => [
	{ key: 'name', label: t('rep.col.name'), sortable: true },
	{ key: 'cat', label: t('rep.col.cat'), hideBelow: 'lg' },
	{ key: 'soldKg', label: t('rep.col.sold'), sortable: true, align: 'right' },
	{ key: 'susutKg', label: t('rep.col.waste'), sortable: true, align: 'right', hideBelow: 'sm' },
	{ key: 'susutPct', label: t('rep.col.wastePct'), sortable: true, align: 'right', hideBelow: 'md' },
	{ key: 'omzet', label: t('rep.col.revenue'), sortable: true, align: 'right', hideBelow: 'sm' },
	{ key: 'margin', label: t('rep.col.margin'), sortable: true, align: 'right' }
]);
const fields = computed(() => [
	{ key: 'species', label: t('rep.field.species'), type: 'select', options: speciesOptions, span: true },
	{ key: 'soldKg', label: t('rep.col.sold'), type: 'number', required: true },
	{ key: 'susutKg', label: t('rep.col.waste'), type: 'number', required: true }
]);
const toDraft = (r) => ({ species: r.id, soldKg: r.soldKg, susutKg: r.susutKg });
function fromDraft(d) {
	const s = SPECIES_BY_ID[d.species];
	const sold = Number(d.soldKg);
	const waste = Number(d.susutKg);
	const omzet = Math.round(sold * 10 * s.ons);
	const cost = Math.round((sold + waste) * s.buy);
	return { id: s.id, name: s.name, cat: s.cat, soldKg: sold, susutKg: waste, susutPct: Math.round((waste / (sold + waste || 1)) * 1000) / 10, omzet, margin: Math.round(((omzet - cost) / (omzet || 1)) * 1000) / 10 };
}
const sum = (rs, k) => rs.reduce((s, r) => s + Number(r[k]), 0);
const marginTone = (m) => (m >= 30 ? 'success' : m >= 22 ? 'warning' : 'danger');
</script>

<template>
	<ManagePage
		:title="t('nav.reports')"
		:meta="t('rep.meta')"
		:rows="rows"
		:columns="columns"
		:search-keys="['name', 'cat']"
		:fields="fields"
		:add-label="t('rep.add')"
		id-prefix="LP"
		:page-size="12"
		:blank="() => ({ species: SPECIES[0].id, soldKg: 20, susutKg: 1 })"
		:to-draft="toDraft"
		:from-draft="fromDraft"
		:filter="{ key: 'cat', label: t('rep.filter'), all: t('rep.filterAll'), options: ['ikan', 'udang', 'cumi', 'kepiting', 'kerang'].map((c) => ({ value: c, label: t(`cat.${c}`) })) }"
	>
		<template #summary="{ rows: rs }">
			<Tile class="md:col-span-2" :label="t('rep.tile.revenue')" :value="formatRupiahShort(sum(rs, 'omzet'), i18n.intl)" :sub="t('rep.tile.revenueDelta')" tone="good">
				<AreaLine :categories="days14" :data="dash.area" :compare="dash.areaPrev" :label="t('rep.tile.revenueAlt')" :now-label="t('week.now')" :prev-label="t('week.prev')" />
			</Tile>
			<Tile :label="t('rep.tile.waste')">
				<div class="flex items-center gap-4"><Ring :value="sum(rs, 'susutKg') / Math.max(1, sum(rs, 'soldKg') + sum(rs, 'susutKg'))" tone="chart-5" :size="80" :label="t('rep.tile.wasteAlt')">{{ ((sum(rs, 'susutKg') / Math.max(1, sum(rs, 'soldKg') + sum(rs, 'susutKg'))) * 100).toFixed(1) }}%</Ring><p class="mono text-xs text-muted">{{ sum(rs, 'susutKg').toFixed(0) }} {{ t('unit.kg') }}</p></div>
				<div class="mt-4"><HBars :items="[...rs].sort((a, b) => b.susutPct - a.susutPct).slice(0, 3).map((r) => ({ label: r.name, value: r.susutPct, text: `${r.susutPct}%` }))" :label="t('rep.tile.marginAlt')" tone="chart-5" /></div>
			</Tile>
		</template>
		<template #cell="{ row, col }">
			<span v-if="col.key === 'name'" class="font-semibold">{{ row.name }}</span>
			<span v-else-if="col.key === 'cat'">{{ t(`cat.${row.cat}`) }}</span>
			<span v-else-if="col.key === 'soldKg'" class="mono">{{ row.soldKg }} {{ t('unit.kg') }}</span>
			<span v-else-if="col.key === 'susutKg'" class="mono">{{ row.susutKg }} {{ t('unit.kg') }}</span>
			<span v-else-if="col.key === 'susutPct'" :class="['mono', row.susutPct > 9 ? 'text-bad font-semibold' : '']">{{ row.susutPct }}%</span>
			<span v-else-if="col.key === 'omzet'" class="mono">{{ formatRupiah(row.omzet) }}</span>
			<Badge v-else-if="col.key === 'margin'" :tone="marginTone(row.margin)">{{ row.margin }}%</Badge>
			<template v-else>{{ row[col.key] }}</template>
		</template>
	</ManagePage>
</template>
