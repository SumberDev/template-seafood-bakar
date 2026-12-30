<script setup>
import { computed } from 'vue';
import ManagePage from '../../lib/components/ManagePage.vue';
import Tile from '../../lib/components/Tile.vue';
import Badge from '../../lib/components/Badge.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import Spark from '../../lib/charts/Spark.vue';
import { t, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { formatRupiah, formatRupiahShort, formatDateTime } from '../../lib/utils/format.js';
import { makeReservations } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.reservations')} · ${t('brand.name')}`);
const rows = makeReservations();
const TONE = { confirmed: 'success', pending: 'warning', arrived: 'primary', cancelled: 'danger' };
const statusOptions = computed(() => ['confirmed', 'pending', 'arrived', 'cancelled'].map((s) => ({ value: s, label: t(`rstatus.${s}`) })));
const packOptions = computed(() => ['keluarga', 'rombongan', 'vip', 'alacarte'].map((s) => ({ value: s, label: t(`pack.${s}`) })));
const timeOptions = ['11:00', '12:00', '13:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30'].map((v) => ({ value: v, label: v }));
const columns = computed(() => [
	{ key: 'name', label: t('res.col.name'), sortable: true },
	{ key: 'at', label: t('res.col.at'), sortable: true },
	{ key: 'pax', label: t('res.col.pax'), sortable: true, align: 'right' },
	{ key: 'pack', label: t('res.col.pack'), hideBelow: 'md' },
	{ key: 'table', label: t('res.col.table'), hideBelow: 'lg' },
	{ key: 'dp', label: t('res.col.dp'), sortable: true, align: 'right', hideBelow: 'md' },
	{ key: 'status', label: t('res.col.status') }
]);
const fields = computed(() => [
	{ key: 'name', label: t('res.col.name'), required: true, span: true },
	{ key: 'phone', label: t('res.col.phone'), required: true },
	{ key: 'pax', label: t('res.col.pax'), type: 'number', required: true, min: 1 },
	{ key: 'date', label: t('res.field.date'), type: 'date', required: true },
	{ key: 'time', label: t('res.field.time'), type: 'select', options: timeOptions },
	{ key: 'pack', label: t('res.col.pack'), type: 'select', options: packOptions.value },
	{ key: 'dp', label: t('res.col.dp'), type: 'number', required: true },
	{ key: 'status', label: t('res.col.status'), type: 'select', options: statusOptions.value, span: true }
]);
const toDraft = (r) => ({ name: r.name, phone: r.phone, pax: r.pax, date: r.at.slice(0, 10), time: new Date(r.at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }), pack: r.pack, dp: r.dp, status: r.status });
const fromDraft = (d, old) => ({ ...d, at: new Date(`${d.date}T${d.time}:00+07:00`).toISOString(), day: old?.day ?? 0, table: old?.table ?? 'M12' });
const perDay = (rs) => Array.from({ length: 10 }, (_, d) => rs.filter((r) => r.day === d && r.status !== 'cancelled').reduce((s, r) => s + Number(r.pax), 0));
</script>

<template>
	<ManagePage
		:title="t('nav.reservations')"
		:meta="t('res.meta', { n: rows.length })"
		:rows="rows"
		:columns="columns"
		:search-keys="['name', 'id', 'table', 'phone']"
		:fields="fields"
		:filter="{ key: 'status', label: t('res.filter'), all: t('res.filterAll'), options: statusOptions }"
		:add-label="t('res.add')"
		id-prefix="RV"
		:blank="() => ({ name: '', phone: '', pax: 4, date: '2026-12-05', time: '19:00', pack: 'keluarga', dp: 100000, status: 'pending' })"
		:to-draft="toDraft"
		:from-draft="fromDraft"
	>
		<template #summary="{ rows: rs }">
			<Tile :label="t('res.tile.guests')" :value="`${perDay(rs).reduce((a, b) => a + b, 0)}`" :sub="t('res.tile.days')">
				<MiniBars :data="perDay(rs)" :labels="perDay(rs).map((_, i) => `+${i}`)" :mark="5" :label="t('res.tile.guestsAlt')" />
			</Tile>
			<Tile :label="t('res.tile.confirmed')">
				<div class="flex items-center gap-4"><Ring :value="rs.filter((r) => r.status === 'confirmed' || r.status === 'arrived').length / Math.max(1, rs.length)" tone="chart-1" :label="t('res.tile.confirmedAlt')">{{ rs.filter((r) => r.status === 'pending').length }}</Ring><p class="mono text-xs text-muted">{{ t('res.tile.pending', { n: rs.filter((r) => r.status === 'pending').length }) }}</p></div>
			</Tile>
			<Tile :label="t('res.tile.dp')" :value="formatRupiahShort(rs.reduce((s, r) => s + Number(r.dp), 0), i18n.intl)">
				<Spark :data="rs.map((r) => Number(r.dp)).slice(0, 14)" tone="chart-2" :label="t('res.tile.dpAlt')" />
			</Tile>
		</template>
		<template #cell="{ row, col }">
			<span v-if="col.key === 'name'" class="font-semibold">{{ row.name }}<span class="mono block text-[11px] font-normal text-muted">{{ row.id }} · {{ row.phone }}</span></span>
			<span v-else-if="col.key === 'at'" class="mono text-xs">{{ formatDateTime(row.at, i18n.intl) }}</span>
			<span v-else-if="col.key === 'pax'" class="mono font-semibold">{{ row.pax }}</span>
			<span v-else-if="col.key === 'pack'">{{ t(`pack.${row.pack}`) }}</span>
			<span v-else-if="col.key === 'dp'" class="mono">{{ row.dp ? formatRupiah(row.dp) : t('res.noDp') }}</span>
			<Badge v-else-if="col.key === 'status'" :tone="TONE[row.status]" dot>{{ t(`rstatus.${row.status}`) }}</Badge>
			<template v-else>{{ row[col.key] }}</template>
		</template>
	</ManagePage>
</template>
