<script setup>
import { computed, ref } from 'vue';
import { Phone, Copy, ArrowDown, ChevronLeft, ChevronRight, Plus, MapPin, Clock } from '@lucide/vue';
import SiteHeader from './landing/SiteHeader.vue';
import Photo from './landing/Photo.vue';
import ScaleSvg from './landing/ScaleSvg.vue';
import MapSvg from './landing/MapSvg.vue';
import FluidBand from './landing/FluidBand.vue';
import HeroFallback from './landing/HeroFallback.vue';
import ThreeCanvas from '../lib/three/ThreeCanvas.vue';
import Input from '../lib/components/Input.vue';
import Select from '../lib/components/Select.vue';
import Textarea from '../lib/components/Textarea.vue';
import Modal from '../lib/components/Modal.vue';
import Button from '../lib/components/Button.vue';
import { t, tm } from '../lib/i18n/index.js';
import { useTitle } from '../lib/utils/head.js';
import { link } from '../lib/utils/paths.js';
import { formatRupiah } from '../lib/utils/format.js';
import { toast } from '../lib/stores/toast.js';
import { SPECIES, METHOD_FEE, METHODS } from '../lib/data/seafood.js';

useTitle(() => t('meta.title'));
const loadScene = () => import('../lib/three/scenes/meja.js');

/* ---------- tangkapan (bento) ---------- */
const catchItems = computed(() => tm('landing.catch.items'));
const BENTO = [
	{ n: 1, cls: 'col-span-2 sm:col-span-2 lg:col-span-4 lg:row-span-3 aspect-[16/10] lg:aspect-auto', pos: '50% 50%' },
	{ n: 7, cls: 'col-span-2 lg:col-span-2 lg:row-span-3 aspect-[4/3] lg:aspect-auto', pos: '50% 50%' },
	{ n: 4, cls: 'col-span-1 lg:col-span-2 lg:row-span-3 aspect-[3/4] lg:aspect-auto', pos: '35% 50%' },
	{ n: 2, cls: 'col-span-1 lg:col-span-2 lg:row-span-3 aspect-[3/4] lg:aspect-auto bg-[#c4ccc7]', pos: '88% 78%', zoom: 1.9, blend: true },
	{ n: 9, cls: 'col-span-2 lg:col-span-2 lg:row-span-3 aspect-[16/9] lg:aspect-auto', pos: '60% 72%', zoom: 1.45 }
];

/* ---------- harga ---------- */
const tab = ref('ikan');
const tabs = computed(() => tm('landing.price.tabs'));
const sides = computed(() => tm('landing.price.sides'));
const GROUPS = { ikan: ['ikan'], udang: ['udang', 'cumi'], kepiting: ['kepiting'], kerang: ['kerang'] };
const rows = computed(() => (tab.value === 'sides' ? [] : SPECIES.filter((s) => GROUPS[tab.value].includes(s.cat)).slice(0, 7)));
const methods = computed(() => tm('landing.price.methods'));

const calcSpecies = ref('kakap-merah');
const calcGrams = ref(640);
const calcMethod = ref('bakar-kecap');
const speciesOptions = computed(() => SPECIES.slice(0, 20).map((s) => ({ value: s.id, label: s.name })));
const methodOptions = computed(() => methods.value.map((m, i) => ({ value: METHODS[i], label: m.name })));
const calcFish = computed(() => Math.round((calcGrams.value / 100) * SPECIES.find((s) => s.id === calcSpecies.value).ons));
const calcFee = computed(() => METHOD_FEE[calcMethod.value]);

/* ---------- ulasan ---------- */
const reviews = computed(() => tm('landing.reviews.items'));
const ri = ref(0);
const go = (d) => (ri.value = (ri.value + d + reviews.value.length) % reviews.value.length);

/* ---------- cerita ---------- */
const crew = computed(() => tm('landing.story.crew'));

/* ---------- reservasi ---------- */
const form = ref({ name: '', phone: '', date: '', time: '19:00', pax: 4, pack: 'keluarga', note: '' });
const errors = ref({});
const sent = ref(false);
const timeOptions = ['11:00', '12:00', '13:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00'].map((v) => ({ value: v, label: v }));
const packOptions = computed(() => tm('landing.reserve.packs'));
function submit() {
	const f = form.value;
	const e = {};
	if (f.name.trim().length < 3) e.name = t('landing.reserve.err.name');
	if (!/^0\d{9,12}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = t('landing.reserve.err.phone');
	if (!f.date) e.date = t('landing.reserve.err.date');
	if (!(Number(f.pax) >= 1 && Number(f.pax) <= 60)) e.pax = t('landing.reserve.err.pax');
	errors.value = e;
	if (Object.keys(e).length) return;
	sent.value = true;
	toast.success(t('landing.reserve.toast'));
}
const packLabel = computed(() => packOptions.value.find((p) => p.value === form.value.pack)?.label ?? '');

/* ---------- FAQ & lokasi ---------- */
const faqs = computed(() => tm('landing.faq.items'));
const hours = computed(() => tm('landing.where.hours'));
async function copyAddress() {
	try {
		await navigator.clipboard.writeText(t('landing.where.address'));
	} catch {
		/* abaikan */
	}
	toast.success(t('landing.where.copied'));
}
const onsFmt = (n) => formatRupiah(n);
const year = 2026;
</script>

<template>
	<a href="#main" class="sr-only z-[60] bg-signal px-4 py-2 font-bold text-signal-fg focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{{ t('a11y.skipToContent') }}</a>
	<SiteHeader />

	<main id="main">
		<!-- ================= HERO: meja baja dilihat dari atas ================= -->
		<section class="relative overflow-hidden border-b border-fg/30" aria-labelledby="hero-title">
			<div class="ruler-x pointer-events-none absolute inset-x-0 top-0 h-3"></div>
			<div class="coord-grid pointer-events-none absolute inset-0 opacity-25"></div>
			<div class="relative mx-auto max-w-[1440px] lg:h-[min(800px,calc(100svh-4rem))] lg:min-h-[640px]">
				<ThreeCanvas :load="loadScene" :label="t('landing.hero.sceneAlt')" class="relative h-[290px] w-full sm:h-[400px] lg:absolute lg:inset-y-0 lg:right-0 lg:h-full lg:w-[76%]">
					<template #fallback><HeroFallback /></template>
				</ThreeCanvas>
				<p class="tag absolute top-5 right-3 hidden sm:inline-flex lg:right-8"><span class="live-dot"></span>{{ t('landing.hero.coord') }}</p>
				<div class="relative z-10 -mt-12 px-3 pb-10 sm:px-6 lg:absolute lg:bottom-10 lg:left-8 lg:mt-0 lg:w-[640px] lg:p-0">
					<div class="cut bg-surface p-5 sm:p-8">
						<p class="label-mono flex flex-wrap items-center gap-x-3 gap-y-1 text-muted"><span class="live-dot"></span>{{ t('landing.hero.kicker') }}</p>
						<h1 id="hero-title" class="h-cond mt-4 text-[clamp(3.6rem,17vw,5rem)] text-fg sm:text-[6rem] lg:text-[6.6rem]">
							<span class="block">{{ t('landing.hero.l1') }}</span>
							<span class="block">{{ t('landing.hero.l2') }}</span>
							<span class="block text-[0.64em] text-primary">{{ t('landing.hero.l3') }}</span>
						</h1>
						<p class="mt-5 max-w-[32rem] text-[1.0625rem] leading-relaxed text-fg">{{ t('landing.hero.lead') }}</p>
						<div class="mt-6 flex flex-wrap gap-3">
							<Button href="#reservasi" size="lg">{{ t('landing.hero.cta') }}</Button>
							<Button href="#harga" variant="outline" size="lg">{{ t('landing.hero.cta2') }}<ArrowDown class="size-4" aria-hidden="true" /></Button>
						</div>
					</div>
				</div>
			</div>
		</section>

		<!-- ================= TAG 01 tangkapan hari ini (bento) ================= -->
		<section id="tangkapan" class="mx-auto max-w-[1200px] px-3 py-16 sm:px-6 sm:py-24" aria-labelledby="catch-title">
			<div class="mb-8 flex items-center gap-3"><span class="tag">{{ t('landing.catch.tag') }}</span><span class="h-px flex-1 bg-line"></span><span class="label-mono hidden text-muted sm:inline">{{ t('landing.catch.note') }}</span></div>
			<h2 id="catch-title" class="h-cond max-w-3xl text-[clamp(2.6rem,9vw,4.75rem)]">{{ t('landing.catch.title') }}</h2>
			<div class="mt-10 grid grid-cols-2 gap-2 sm:gap-3 lg:auto-rows-[9rem] lg:grid-cols-6">
				<figure v-for="(it, i) in catchItems" :key="it.name" :class="['group relative isolate m-0 overflow-hidden border border-line bg-surface-2', BENTO[i].cls]">
					<Photo :n="BENTO[i].n" :alt="it.alt" :pos="BENTO[i].pos" :zoom="BENTO[i].zoom || 1" :blend="!!BENTO[i].blend" :sizes="i === 0 ? '(min-width: 1024px) 66vw, 100vw' : '(min-width: 1024px) 33vw, 50vw'" :eager="false" class="transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
					<figcaption class="spring absolute bottom-0 left-0 m-1.5 max-w-[calc(100%-0.75rem)] border border-fg/60 bg-surface p-2.5 group-hover:-translate-y-1 sm:m-3 sm:p-3" :class="i === 0 ? 'sm:max-w-md sm:p-4' : 'sm:max-w-[17rem]'">
						<p class="label-mono truncate text-muted" :class="i > 1 ? 'hidden sm:block' : ''">{{ it.tag }}</p>
						<p class="h-cond text-[1.05rem] leading-[0.95] sm:mt-1.5" :class="i === 0 ? 'sm:text-[1.6rem]' : 'sm:text-[1.3rem]'">{{ it.name }}</p>
						<p class="mono mt-1.5 text-[12px] font-bold text-primary sm:text-[13px]">{{ it.price }}</p>
						<p v-if="i < 2" class="mt-2 hidden text-sm text-muted sm:block">{{ it.note }}</p>
					</figcaption>
				</figure>
			</div>
			<div class="mt-2 flex flex-col gap-1 border border-dashed border-fg/50 px-4 py-3 sm:mt-3 sm:flex-row sm:items-baseline sm:gap-6">
					<p class="label-mono shrink-0 text-muted">{{ t('landing.catch.sideTag') }}</p>
					<p class="text-[15px] leading-snug">{{ t('landing.catch.sideText') }}</p>
				</div>
		</section>

		<!-- ================= TAG 02 harga per ons ================= -->
		<section id="harga" class="border-y border-fg/30 bg-surface/60" aria-labelledby="price-title">
			<div class="mx-auto max-w-[44rem] px-4 py-16 sm:py-24">
				<div class="mb-8 flex items-center gap-3"><span class="tag">{{ t('landing.price.tag') }}</span><span class="h-px flex-1 bg-line"></span></div>
				<h2 id="price-title" class="h-cond text-[clamp(2.6rem,9vw,4.5rem)]">{{ t('landing.price.title') }}</h2>
				<p class="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-muted">{{ t('landing.price.lead') }}</p>

				<div class="mt-8 flex flex-wrap gap-2" role="group" :aria-label="t('landing.price.tabsLabel')">
					<button v-for="x in tabs" :key="x.id" type="button" :aria-pressed="tab === x.id" :class="['spring press mono h-11 border px-3.5 text-[12px] font-semibold tracking-wide uppercase', tab === x.id ? 'border-signal bg-signal text-signal-fg' : 'border-line text-fg hover:border-fg']" @click="tab = x.id">{{ x.label }}</button>
				</div>

				<ul class="mt-4 border-t border-fg/60">
					<template v-if="tab !== 'sides'">
						<li v-for="s in rows" :key="s.id" class="flex items-baseline gap-2 border-b border-line py-3.5">
							<span class="text-[1.0625rem] font-semibold">{{ s.name }}</span>
							<span class="min-w-4 flex-1 -translate-y-1 border-b-2 border-dotted border-fg/35" aria-hidden="true"></span>
							<span class="mono text-[1.0625rem] font-bold">{{ onsFmt(s.ons) }}</span><span class="mono w-10 text-xs text-muted">{{ t('landing.price.perOns') }}</span>
						</li>
					</template>
					<template v-else>
						<li v-for="s in sides" :key="s.name" class="flex items-baseline gap-2 border-b border-line py-3.5">
							<span class="text-[1.0625rem] font-semibold">{{ s.name }}</span>
							<span class="min-w-4 flex-1 -translate-y-1 border-b-2 border-dotted border-fg/35" aria-hidden="true"></span>
							<span class="mono text-[1.0625rem] font-bold">{{ s.price ? onsFmt(s.price) : t('landing.price.free') }}</span>
						</li>
					</template>
				</ul>

				<h3 class="label-mono mt-10 text-muted">{{ t('landing.price.methodsTitle') }}</h3>
				<ul class="mt-3 grid grid-cols-1 border-t border-fg/60 sm:grid-cols-2">
					<li v-for="(m, i) in methods" :key="m.name" class="border-b border-line py-3 sm:odd:pr-4 sm:even:border-l sm:even:pl-4">
						<div class="flex items-baseline justify-between gap-3"><span class="font-bold">{{ m.name }}</span><span class="mono text-xs font-bold text-primary">{{ METHOD_FEE[METHODS[i]] ? `+${onsFmt(METHOD_FEE[METHODS[i]])}` : t('landing.price.included') }}</span></div>
						<p class="mt-1 text-sm text-muted">{{ m.desc }}</p>
					</li>
				</ul>

				<div class="cut mt-12 bg-surface p-5 sm:p-7">
					<p class="label-mono text-muted">{{ t('landing.calc.tag') }}</p>
					<div class="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
						<Select v-model="calcSpecies" :label="t('landing.calc.fish')" :options="speciesOptions" />
						<Select v-model="calcMethod" :label="t('landing.calc.method')" :options="methodOptions" />
					</div>
					<label for="calc-g" class="label-mono mt-5 flex justify-between text-fg"><span>{{ t('landing.calc.weight') }}</span><span class="mono text-sm font-bold">{{ calcGrams }} g</span></label>
					<input id="calc-g" v-model.number="calcGrams" type="range" min="200" max="1500" step="50" class="mt-3 h-8 w-full cursor-pointer accent-[var(--primary)]" />
					<div class="mt-4 grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-t border-fg/50 pt-4 text-sm">
						<span class="text-muted">{{ t('landing.calc.fishCost') }}</span><span class="mono text-right">{{ onsFmt(calcFish) }}</span>
						<span class="text-muted">{{ t('landing.calc.fee') }}</span><span class="mono text-right">{{ calcFee ? onsFmt(calcFee) : t('landing.price.included') }}</span>
						<span class="h-cond pt-2 text-2xl">{{ t('landing.calc.total') }}</span><span class="mono pt-2 text-right text-2xl font-bold">{{ onsFmt(calcFish + calcFee) }}</span>
					</div>
					<p class="mt-3 text-xs text-muted">{{ t('landing.calc.note') }}</p>
				</div>
			</div>
		</section>

		<!-- ================= TAG 03 cerita + timbangan ================= -->
		<section id="cerita" class="mx-auto max-w-[44rem] px-4 py-16 sm:py-24" aria-labelledby="story-title">
			<div class="mb-8 flex items-center gap-3"><span class="tag">{{ t('landing.story.tag') }}</span><span class="h-px flex-1 bg-line"></span></div>
			<h2 id="story-title" class="h-cond text-[clamp(2.6rem,9vw,4.5rem)]">{{ t('landing.story.title') }}</h2>
			<div class="mt-8 grid grid-cols-1 items-center gap-8 sm:grid-cols-[1fr_15rem]">
				<div class="space-y-4 text-[1.0625rem] leading-relaxed">
					<p>{{ t('landing.story.p1') }}</p>
					<p>{{ t('landing.story.p2') }}</p>
				</div>
				<ScaleSvg :grams="calcGrams" />
			</div>
			<h3 class="label-mono mt-12 text-muted">{{ t('landing.story.crewTitle') }}</h3>
			<ul class="mt-3 border-t border-fg/60">
				<li v-for="c in crew" :key="c.name" class="grid grid-cols-[1fr_auto] items-baseline gap-x-4 border-b border-line py-3.5 sm:grid-cols-[11rem_1fr_auto]">
					<span class="text-lg font-bold">{{ c.name }}</span>
					<span class="col-span-2 row-start-2 text-sm text-muted sm:col-span-1 sm:row-start-auto">{{ c.role }}</span>
					<span class="mono text-xs text-muted">{{ c.since }}</span>
				</li>
			</ul>
		</section>

		<!-- jeda penuh lebar: foto tongkol -->
		<figure class="relative m-0 h-[44vh] min-h-[260px] max-h-[460px] overflow-hidden border-y border-fg/30">
			<Photo :n="5" :alt="t('landing.story.photoAlt')" sizes="100vw" pos="50% 42%" />
			<figcaption class="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] border border-fg/60 bg-surface p-3 sm:bottom-6 sm:left-8 sm:max-w-md sm:p-4">
				<p class="label-mono text-muted">{{ t('landing.story.photoTag') }}</p>
				<p class="mt-1 text-sm font-semibold sm:text-base">{{ t('landing.story.photoCap') }}</p>
			</figcaption>
		</figure>

		<!-- ================= TAG 04 ulasan ================= -->
		<section id="ulasan" class="mx-auto max-w-[1100px] px-3 py-16 sm:px-6 sm:py-24" aria-labelledby="rev-title">
			<div class="mb-8 flex items-center gap-3"><h2 id="rev-title" class="tag">{{ t('landing.reviews.tag') }}</h2><span class="h-px flex-1 bg-line"></span></div>
			<div class="grid grid-cols-1 gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-10">
				<div class="relative aspect-[4/3] overflow-hidden border border-line md:aspect-auto md:min-h-[22rem]"><Photo :n="8" :alt="t('landing.reviews.photoAlt')" sizes="(min-width: 768px) 40vw, 100vw" /></div>
				<div class="flex flex-col justify-between gap-8">
					<blockquote class="m-0" aria-live="polite">
						<p class="text-[clamp(1.5rem,4.2vw,2.25rem)] leading-[1.18] font-extrabold tracking-tight text-balance">&ldquo;{{ reviews[ri].quote }}&rdquo;</p>
						<footer class="mono mt-5 text-sm"><span class="font-bold">{{ reviews[ri].who }}</span><span class="text-muted"> · {{ reviews[ri].where }}</span></footer>
					</blockquote>
					<div class="flex items-center gap-3 border-t border-fg/60 pt-4">
						<button type="button" class="spring press grid size-11 place-items-center border border-line hover:border-fg" :aria-label="t('landing.reviews.prev')" @click="go(-1)"><ChevronLeft class="size-5" aria-hidden="true" /></button>
						<button type="button" class="spring press grid size-11 place-items-center border border-line hover:border-fg" :aria-label="t('landing.reviews.next')" @click="go(1)"><ChevronRight class="size-5" aria-hidden="true" /></button>
						<span class="mono ml-auto text-sm text-muted">{{ String(ri + 1).padStart(2, '0') }} / {{ String(reviews.length).padStart(2, '0') }}</span>
					</div>
				</div>
			</div>
		</section>

		<!-- ================= TAG 05 reservasi + kursor cair ================= -->
		<section id="reservasi" class="border-t border-fg/30" aria-labelledby="res-title">
			<FluidBand class="border-b border-fg/30">
				<div class="mx-auto flex max-w-[1200px] flex-col gap-6 px-3 py-14 sm:px-6 sm:py-20 md:min-h-[22rem] md:justify-center">
					<div class="cut max-w-xl bg-surface p-5 sm:p-7">
						<span class="tag">{{ t('landing.reserve.tag') }}</span>
						<h2 id="res-title" class="h-cond mt-4 text-[clamp(2.4rem,8vw,4rem)]">{{ t('landing.reserve.title') }}</h2>
						<p class="mt-3 text-[1.0625rem] leading-relaxed">{{ t('landing.reserve.lead') }}</p>
						<p class="mono mt-4 hidden text-xs text-muted [@media(pointer:fine)]:block">{{ t('landing.reserve.hint') }}</p>
					</div>
				</div>
			</FluidBand>
			<div class="mx-auto max-w-[44rem] px-4 py-14 sm:py-20">
				<form novalidate class="grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="submit">
					<Input v-model="form.name" class="sm:col-span-2" :label="t('landing.reserve.name')" autocomplete="name" required :error="errors.name" />
					<Input v-model="form.phone" type="tel" :label="t('landing.reserve.phone')" autocomplete="tel" inputmode="tel" required :placeholder="t('landing.reserve.phoneHint')" :error="errors.phone" />
					<Input v-model="form.pax" type="number" min="1" max="60" :label="t('landing.reserve.pax')" required :error="errors.pax" />
					<Input v-model="form.date" type="date" :label="t('landing.reserve.date')" required min="2026-12-01" :error="errors.date" />
					<Select v-model="form.time" :label="t('landing.reserve.time')" :options="timeOptions" />
					<Select v-model="form.pack" class="sm:col-span-2" :label="t('landing.reserve.pack')" :options="packOptions" />
					<Textarea v-model="form.note" class="sm:col-span-2" :label="t('landing.reserve.note')" rows="3" />
					<div class="flex flex-wrap items-center gap-4 sm:col-span-2">
						<Button type="submit" size="lg">{{ t('landing.reserve.submit') }}</Button>
						<p class="mono max-w-xs text-xs text-muted">{{ t('landing.reserve.demo') }}</p>
					</div>
				</form>
			</div>
		</section>
		<Modal v-model:open="sent" :title="t('landing.reserve.okTitle')" size="sm">
			<p class="text-[15px] leading-relaxed">{{ t('landing.reserve.okText', { name: form.name, pax: form.pax, date: form.date, time: form.time }) }}</p>
			<p class="mono mt-3 text-xs text-muted">{{ packLabel }}</p>
			<template #footer><Button @click="sent = false">{{ t('action.close') }}</Button></template>
		</Modal>

		<!-- ================= TAG 06 tanya jawab ================= -->
		<section id="tanya" class="mx-auto max-w-[44rem] px-4 pb-16 sm:pb-24" aria-labelledby="faq-title">
			<div class="mb-8 flex items-center gap-3"><span class="tag">{{ t('landing.faq.tag') }}</span><span class="h-px flex-1 bg-line"></span></div>
			<h2 id="faq-title" class="h-cond text-[clamp(2.6rem,9vw,4.5rem)]">{{ t('landing.faq.title') }}</h2>
			<div class="mt-8 border-t border-fg/60">
				<details v-for="f in faqs" :key="f.q" class="faq border-b border-line">
					<summary class="flex min-h-14 cursor-pointer items-center justify-between gap-4 py-3 text-[1.0625rem] font-bold">
						{{ f.q }}<Plus class="faq-plus spring size-5 shrink-0" aria-hidden="true" />
					</summary>
					<p class="pb-5 text-[1.0625rem] leading-relaxed text-muted">{{ f.a }}</p>
				</details>
			</div>
		</section>

		<!-- ================= TAG 07 lokasi (penutup) ================= -->
		<section id="lokasi" class="border-t border-fg/30 bg-surface/60" aria-labelledby="where-title">
			<div class="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-3 py-16 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
				<div>
					<div class="mb-8 flex items-center gap-3"><span class="tag">{{ t('landing.where.tag') }}</span><span class="h-px flex-1 bg-line"></span></div>
					<h2 id="where-title" class="h-cond text-[clamp(2.6rem,9vw,4.5rem)]">{{ t('landing.where.title') }}</h2>
					<p class="mt-5 flex gap-2 text-[1.0625rem] leading-relaxed"><MapPin class="mt-1 size-5 shrink-0" aria-hidden="true" /><span>{{ t('landing.where.address') }}</span></p>
					<p class="mono mt-2 flex gap-2 text-[15px]"><Phone class="mt-0.5 size-5 shrink-0" aria-hidden="true" /><a href="tel:081135500188" class="inline-block py-1.5 font-bold underline-offset-4 hover:underline">0811-3550-0188</a></p>
					<h3 class="label-mono mt-8 flex items-center gap-2 text-muted"><Clock class="size-4" aria-hidden="true" />{{ t('landing.where.hoursTitle') }}</h3>
					<ul class="mt-3 border-t border-fg/60">
						<li v-for="h in hours" :key="h.d" class="flex justify-between gap-3 border-b border-line py-2.5"><span class="font-semibold">{{ h.d }}</span><span class="mono text-sm">{{ h.t }}</span></li>
					</ul>
					<p class="mt-4 text-sm text-muted">{{ t('landing.where.parking') }}</p>
					<div class="mt-6 flex flex-wrap gap-3">
						<Button href="tel:081135500188">{{ t('landing.where.call') }}</Button>
						<Button variant="outline" @click="copyAddress"><Copy class="size-4" aria-hidden="true" />{{ t('landing.where.copy') }}</Button>
					</div>
				</div>
				<div class="cut self-start overflow-hidden"><MapSvg /></div>
			</div>
		</section>
	</main>

	<footer class="border-t border-fg bg-page">
		<div class="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 px-3 py-12 sm:grid-cols-[1.3fr_1fr_1fr] sm:px-6">
			<div>
				<p class="h-cond text-3xl">{{ t('brand.name') }}</p>
				<p class="mt-3 max-w-xs text-sm text-muted">{{ t('landing.footer.tagline') }}</p>
			</div>
			<div class="text-sm">
				<p class="label-mono text-muted">{{ t('landing.footer.visit') }}</p>
				<p class="mt-2">{{ t('landing.where.address') }}</p>
				<p class="mono mt-1">0811-3550-0188</p>
				<p class="mono mt-1 text-muted">{{ t('landing.footer.social') }}</p>
			</div>
			<div class="text-sm">
				<p class="label-mono text-muted">{{ t('landing.footer.open') }}</p>
				<p class="mono mt-2">{{ t('landing.footer.hours') }}</p>
				<a :href="link('/login')" class="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">{{ t('landing.nav.staff') }}</a>
			</div>
		</div>
		<div class="border-t border-line">
			<p class="mono mx-auto flex max-w-[1200px] flex-wrap justify-between gap-2 px-3 py-4 text-xs text-muted sm:px-6"><span>© {{ year }} {{ t('brand.name') }}</span><a href="https://sumberdev.com" class="inline-flex min-h-8 items-center underline underline-offset-4 hover:text-fg">{{ t('landing.footer.credit') }}</a></p>
		</div>
	</footer>
</template>
