<script setup>
import { computed, ref } from 'vue';
import { ChevronRight, GripVertical } from '@lucide/vue';
import PageHeader from '../../lib/components/PageHeader.vue';
import Tile from '../../lib/components/Tile.vue';
import Card from '../../lib/components/Card.vue';
import Drawer from '../../lib/components/Drawer.vue';
import Button from '../../lib/components/Button.vue';
import Badge from '../../lib/components/Badge.vue';
import Spark from '../../lib/charts/Spark.vue';
import MiniBars from '../../lib/charts/MiniBars.vue';
import Ring from '../../lib/charts/Ring.vue';
import StackBars from '../../lib/charts/StackBars.vue';
import Donut from '../../lib/charts/Donut.vue';
import Heat from '../../lib/charts/Heat.vue';
import HBars from '../../lib/charts/HBars.vue';
import AreaLine from '../../lib/charts/AreaLine.vue';
import { t, tm, i18n } from '../../lib/i18n/index.js';
import { useTitle } from '../../lib/utils/head.js';
import { toast } from '../../lib/stores/toast.js';
import { formatRupiah, formatRupiahShort, formatDate } from '../../lib/utils/format.js';
import { makeOrders, makeDashboard, makeReport, makeStock, HOURS, NOW } from '../../lib/data/seafood.js';

useTitle(() => `${t('nav.board')} · ${t('brand.name')}`);

const dash = makeDashboard();
const orders = ref(makeOrders());
const cols = ['masuk', 'dibakar', 'menunggu', 'selesai'];
const DONE_TODAY = 142;
const TARGET = 180;
const byCol = (c) => orders.value.filter((o) => o.status === c);
const colRows = (c) => (c === 'selesai' ? byCol(c).slice(0, 5) : byCol(c));
const colCount = (c) => (c === 'selesai' ? DONE_TODAY : byCol(c).length);

function move(o, dir = 1) {
	const i = cols.indexOf(o.status) + dir;
	if (i < 0 || i >= cols.length) return;
	o.status = cols[i];
	toast.success(t('board.moved', { id: o.id, to: t(`board.col.${o.status}`) }));
}
const dragId = ref(null);
const over = ref(null);
function drop(c) {
	const o = orders.value.find((x) => x.id === dragId.value);
	over.value = null;
	if (o && o.status !== c) {
		o.status = c;
		toast.success(t('board.moved', { id: o.id, to: t(`board.col.${c}`) }));
	}
	dragId.value = null;
}
const sel = ref(null);
const drawerOpen = ref(false);
function openCard(o) {
	sel.value = o;
	drawerOpen.value = true;
}
const hhmm = (iso) => new Intl.DateTimeFormat(i18n.intl, { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso));
const waitTone = (m) => (m > 25 ? 'text-bad' : m > 15 ? 'text-warn' : 'text-muted');

/* ---- grafik ---- */
const hourLabels = HOURS.map((h) => `${String(h).padStart(2, '0')}`);
const peak = dash.perHour.indexOf(Math.max(...dash.perHour));
const days = computed(() => tm('chart.days'));
const catList = ['ikan', 'udang', 'cumi', 'kepiting', 'kerang'];
const catColor = { ikan: 'var(--chart-1)', udang: 'var(--chart-2)', cumi: 'var(--chart-3)', kepiting: 'var(--chart-5)', kerang: 'var(--chart-4)' };
const series = computed(() => catList.map((k) => ({ key: k, label: t(`cat.${k}`), color: catColor[k], values: dash.stack.map((d) => d[k]) })));
const weekTotal = dash.stack.reduce((s, d) => s + Object.values(d).reduce((a, b) => a + b, 0), 0);
const pay = computed(() => {
	const c = {};
	for (const o of orders.value) c[o.pay] = (c[o.pay] ?? 0) + 1;
	const colors = { qris: 'var(--chart-1)', cash: 'var(--chart-2)', transfer: 'var(--chart-3)', card: 'var(--chart-5)' };
	return Object.entries(c).map(([k, v]) => ({ label: t(`pay.${k}`), value: v, color: colors[k] }));
});
const heatRows = computed(() => dash.heat.map((v, i) => ({ label: days.value[i], values: v })));
const top = makeReport().sort((a, b) => b.soldKg - a.soldKg).slice(0, 6);
const topItems = top.map((r) => ({ label: r.name, value: r.soldKg, text: `${r.soldKg} kg` }));
const fresh = (() => {
	const c = { fresh: 0, good: 0, 'sell-now': 0, low: 0 };
	for (const s of makeStock()) c[s.state]++;
	return c;
})();
const freshItems = computed(() => Object.entries(fresh).map(([k, v]) => ({ label: t(`state.${k}`), value: v, text: String(v) })));
const days14 = ['18', '19', '20', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30', '01'];
const moneyToday = dash.money.reduce((a, b) => a + b, 0);
const waitAvg = Math.round(dash.wait.reduce((a, b) => a + b, 0) / dash.wait.length);
</script>

<template>
	<PageHeader :title="t('nav.board')" :description="`${formatDate(NOW, 'full', i18n.intl)} · ${t('shell.branches.kenjeran')}`" />

	<!-- pita grafik ringkas -->
	<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
		<Tile :label="t('board.tile.inflow')" :value="`${Math.max(...dash.perHour)} ${t('board.unit.orders')}`" :sub="t('board.tile.peak', { h: hourLabels[peak] })" tone="warn">
			<MiniBars :data="dash.perHour" :labels="hourLabels" :mark="peak" :label="t('board.tile.inflowAlt')" />
			<p class="mono mt-1 flex justify-between text-[10px] text-muted"><span>{{ hourLabels[0] }}</span><span>{{ hourLabels[hourLabels.length - 1] }}</span></p>
		</Tile>
		<Tile :label="t('board.tile.wait')" :value="`${waitAvg} ${t('board.unit.min')}`" :sub="t('board.tile.waitDelta')" tone="bad">
			<Spark :data="dash.wait" tone="chart-2" :label="t('board.tile.waitAlt')" />
		</Tile>
		<Tile :label="t('board.tile.done')" :sub="t('board.tile.target', { n: TARGET })">
			<div class="flex items-center gap-4">
				<Ring :value="DONE_TODAY / TARGET" :size="76" :label="t('board.tile.doneAlt')">{{ Math.round((DONE_TODAY / TARGET) * 100) }}%</Ring>
				<p class="mono text-2xl font-bold">{{ DONE_TODAY }}<span class="text-sm font-medium text-muted"> / {{ TARGET }}</span></p>
			</div>
		</Tile>
		<Tile :label="t('board.tile.value')" :value="formatRupiahShort(moneyToday, i18n.intl)" :sub="t('board.tile.valueDelta')" tone="good">
			<Spark :data="dash.money" tone="chart-1" :label="t('board.tile.valueAlt')" />
		</Tile>
	</div>

	<!-- papan antrean -->
	<section class="mt-8" :aria-label="t('board.title')">
		<div class="mb-3 flex items-center gap-3"><h2 class="h-cond text-3xl">{{ t('board.title') }}</h2><span class="h-px flex-1 bg-line"></span><span class="label-mono hidden text-muted sm:inline">{{ t('board.hint') }}</span></div>
		<div class="-mx-3 flex snap-x snap-mandatory gap-3 overflow-x-auto px-3 pb-3 sm:mx-0 sm:px-0 xl:grid xl:grid-cols-4 xl:overflow-visible">
			<div
				v-for="c in cols"
				:key="c"
				:class="['flex min-h-64 w-[17.5rem] shrink-0 snap-start flex-col border bg-surface/70 xl:w-auto', over === c ? 'border-signal' : 'border-line']"
				@dragover.prevent="over = c"
				@dragleave="over = null"
				@drop.prevent="drop(c)"
			>
				<header class="flex items-center justify-between gap-2 border-b border-fg/50 px-3 py-2.5">
					<h3 class="label-mono text-fg">{{ t(`board.col.${c}`) }}</h3>
					<span class="mono border border-line px-1.5 text-xs font-bold">{{ colCount(c) }}</span>
				</header>
				<ul class="grid grid-cols-1 gap-2 p-2">
					<li v-for="o in colRows(c)" :key="o.id">
						<article class="cut spring lift bg-surface p-3" draggable="true" @dragstart="dragId = o.id" @dragend="over = null">
							<div class="flex items-center justify-between gap-2">
								<span class="tag">{{ o.table }}</span>
								<span v-if="c !== 'selesai'" :class="['mono text-xs font-bold', waitTone(o.minsAgo)]">{{ o.minsAgo }} {{ t('board.unit.min') }}</span>
								<span v-else class="mono text-xs text-muted">{{ hhmm(o.at) }}</span>
							</div>
							<button type="button" class="mt-2 block w-full text-left" @click="openCard(o)">
								<span class="block truncate text-[15px] font-bold">{{ o.customer }}</span>
								<span class="mono mt-0.5 block text-[11px] text-muted">{{ o.id }} · {{ o.grams }} g · {{ t(`method.${o.method}`) }}</span>
								<span class="mt-1.5 block text-[13px] leading-snug text-muted [display:-webkit-box] [-webkit-box-orient:vertical] [-webkit-line-clamp:2] overflow-hidden">{{ o.summary }}</span>
							</button>
							<div class="mt-2 flex items-center justify-between gap-2 border-t border-line-soft pt-2">
								<span class="mono text-sm font-bold">{{ formatRupiah(o.total) }}</span>
								<span class="flex items-center">
									<GripVertical class="hidden size-4 text-muted xl:block" aria-hidden="true" />
									<button v-if="c !== 'selesai'" type="button" class="spring press inline-flex min-h-10 items-center gap-1 px-2 text-xs font-bold text-primary hover:underline" :aria-label="t('board.advance', { id: o.id })" @click="move(o)">{{ t('board.advanceShort') }}<ChevronRight class="size-3.5" aria-hidden="true" /></button>
								</span>
							</div>
						</article>
					</li>
					<li v-if="!colRows(c).length" class="mono border border-dashed border-line p-4 text-center text-xs text-muted">{{ t('board.empty') }}</li>
				</ul>
			</div>
		</div>
	</section>

	<!-- tren mingguan -->
	<div class="mt-8 grid grid-cols-1 gap-3 xl:grid-cols-3">
		<Tile class="xl:col-span-2" :label="t('week.revenue')" :value="formatRupiahShort(weekTotal, i18n.intl)" :sub="t('week.revenueDelta')" tone="good">
			<StackBars :categories="days" :series="series" :label="t('week.revenueAlt')" />
		</Tile>
		<Tile :label="t('week.pay')">
			<Donut :data="pay" :label="t('week.payAlt')" :center="String(orders.length)" :center-label="t('board.unit.orders')" />
		</Tile>
		<Tile class="xl:col-span-2" :label="t('week.busy')">
			<Heat :rows="heatRows" :cols="hourLabels" :label="t('week.busyAlt')" :unit="t('board.unit.orders')" :less-label="t('week.less')" :more-label="t('week.more')" />
		</Tile>
		<Tile :label="t('week.top')">
			<HBars :items="topItems" :label="t('week.topAlt')" />
		</Tile>
		<Tile class="xl:col-span-2" :label="t('week.compare')" :sub="t('week.compareDelta')" tone="good">
			<AreaLine :categories="days14" :data="dash.area" :compare="dash.areaPrev" :label="t('week.compareAlt')" :now-label="t('week.now')" :prev-label="t('week.prev')" />
		</Tile>
		<Tile :label="t('week.fresh')">
			<HBars :items="freshItems" :label="t('week.freshAlt')" tone="chart-2" />
		</Tile>
	</div>

	<Drawer v-model:open="drawerOpen" :title="sel ? sel.id : ''">
		<template v-if="sel">
			<div class="flex flex-wrap items-center gap-2"><span class="tag">{{ sel.table }}</span><Badge :tone="sel.status === 'selesai' ? 'success' : sel.status === 'menunggu' ? 'warning' : 'primary'" dot>{{ t(`board.col.${sel.status}`) }}</Badge></div>
			<p class="h-cond mt-4 text-3xl">{{ sel.customer }}</p>
			<ul class="mt-5 border-t border-fg/60">
				<li v-for="it in sel.items" :key="it.id" class="flex items-baseline justify-between gap-3 border-b border-line py-3">
					<span class="font-semibold">{{ it.name }}</span><span class="mono text-sm">{{ it.g }} g · {{ formatRupiah(Math.round((it.g / 100) * it.ons)) }}</span>
				</li>
			</ul>
			<p class="mono mt-4 flex justify-between text-sm"><span class="text-muted">{{ t('board.method') }}</span><span>{{ t(`method.${sel.method}`) }}</span></p>
			<p class="mono mt-2 flex justify-between text-sm"><span class="text-muted">{{ t('board.pay') }}</span><span>{{ t(`pay.${sel.pay}`) }}</span></p>
			<p class="mono mt-2 flex justify-between text-lg font-bold"><span>{{ t('board.total') }}</span><span>{{ formatRupiah(sel.total) }}</span></p>
		</template>
		<template #footer>
			<Button variant="outline" @click="drawerOpen = false">{{ t('action.close') }}</Button>
			<Button v-if="sel && sel.status !== 'selesai'" @click="move(sel)">{{ t('board.advanceShort') }}</Button>
		</template>
	</Drawer>
</template>
