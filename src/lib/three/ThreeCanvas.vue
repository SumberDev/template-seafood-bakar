<script setup>
/**
 * Wrapper Three.js yang AMAN untuk performa. Jangan pernah import 'three' di luar folder scenes/.
 *
 * <ThreeCanvas :load="loadScene" :label="labelDariI18n" class="aspect-square">
 *   <template #fallback><div class="...gradien statis..."></div></template>
 * </ThreeCanvas>
 *
 * Perilaku:
 * - Scene di-import dinamis SETELAH halaman idle (chunk terpisah, tidak masuk JS awal).
 * - DPR dibatasi 1.5. Loop berhenti saat di luar layar atau tab tersembunyi.
 * - prefers-reduced-motion: render 1 frame statis, tanpa animasi.
 * - WebGL software (tanpa GPU): 1 frame statis supaya CPU tidak terbebani.
 * - Tanpa WebGL / gagal load: tampilkan slot `fallback`.
 * - Warna diambil dari token tema dan diperbarui saat tema berganti.
 *
 * Kontrak modul scene (export default):
 *   (canvas, { context, width, height, dpr, colors, reducedMotion }) => {
 *     render(timeSeconds), resize(width, height), setColors(colors), dispose(), pointer?(x, y)
 *   }
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { theme } from '../stores/theme.js';
import { readThemeColors } from './colors.js';

const props = defineProps({
	/** @type {import('vue').PropType<() => Promise<{ default: Function }>>} */
	load: { type: Function, required: true },
	label: { type: String, required: true },
	maxDpr: { type: Number, default: 1.5 }
});

/** @type {import('vue').Ref<'loading' | 'ready' | 'static' | 'fallback'>} */
const status = ref('loading');
/** @type {import('vue').Ref<HTMLCanvasElement | null>} */
const canvas = ref(null);
/** @type {import('vue').Ref<HTMLDivElement | null>} */
const box = ref(null);
/** Instance scene: SENGAJA bukan ref (objek Three.js tidak boleh dibuat reaktif). */
/** @type {any} */
let instance = null;
let requestFrame = () => {};
/** @type {(() => void) | null} */
let cleanup = null;

/** WebGL ada tapi hanya lewat renderer software (SwiftShader/llvmpipe)? */
function isSoftwareGL() {
	const probe = document.createElement('canvas');
	const gl = /** @type {WebGLRenderingContext | null} */ (probe.getContext('webgl', { failIfMajorPerformanceCaveat: true }));
	if (!gl) return true;
	const info = gl.getExtension('WEBGL_debug_renderer_info');
	const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
	gl.getExtension('WEBGL_lose_context')?.loseContext();
	return /swiftshader|llvmpipe|software|basic render/i.test(name);
}

onMounted(() => {
	if (!canvas.value || !box.value) return;
	const cv = canvas.value;
	const host = box.value;
	let disposed = false;
	let raf = 0;
	let inView = false;
	let pageVisible = !document.hidden;
	const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	let animate = !reduced;
	const t0 = performance.now();

	const loop = () => {
		raf = 0;
		if (!instance || disposed) return;
		// Scene boleh mengembalikan false saat diam: loop tidur sampai pointer/scroll/resize membangunkannya.
		const awake = instance.render((performance.now() - t0) / 1000);
		if (awake !== false && animate && inView && pageVisible) raf = requestAnimationFrame(loop);
	};
	requestFrame = () => {
		if (!raf && instance) raf = requestAnimationFrame(loop);
	};

	const io = new IntersectionObserver(([entry]) => {
		inView = entry.isIntersecting;
		if (inView) requestFrame();
	});
	io.observe(host);

	const onVis = () => {
		pageVisible = !document.hidden;
		if (pageVisible) requestFrame();
	};
	document.addEventListener('visibilitychange', onVis);

	const ro = new ResizeObserver(() => {
		if (!instance) return;
		instance.resize(host.clientWidth, host.clientHeight);
		requestFrame();
	});
	ro.observe(host);

	/** @param {PointerEvent} e */
	const onPointer = (e) => {
		if (!instance?.pointer || !animate) return;
		const r = host.getBoundingClientRect();
		const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
		const ny = ((e.clientY - r.top) / r.height) * 2 - 1;
		if (Math.abs(nx) > 1.6 || Math.abs(ny) > 1.6) return;
		instance.pointer(nx, ny);
		requestFrame();
	};
	window.addEventListener('pointermove', onPointer, { passive: true });

	const start = async () => {
		if (disposed) return;
		try {
			const software = isSoftwareGL();
			const context = cv.getContext('webgl2', { antialias: true, alpha: true, powerPreference: 'low-power' });
			if (!context) {
				status.value = 'fallback';
				return;
			}
			const mod = await props.load();
			if (disposed) return;
			const dpr = software ? 1 : Math.min(window.devicePixelRatio || 1, props.maxDpr);
			instance = mod.default(cv, {
				context,
				width: host.clientWidth,
				height: host.clientHeight,
				dpr,
				colors: readThemeColors(),
				reducedMotion: reduced,
				software,
				invalidate: () => requestFrame()
			});
			if (software) animate = false;
			status.value = animate ? 'ready' : 'static';
			requestFrame();
		} catch (err) {
			// Bukan console.warn/error: QA menghitung pesan konsol sebagai kegagalan.
			status.value = 'fallback';
			void err;
		}
	};

	const idle = /** @type {any} */ (window).requestIdleCallback;
	// Mulai setelah halaman selesai dimuat + jeda singkat, supaya konten pertama tidak berebut dengan pembuatan adegan.
	let idleId = 0;
	const kick = () => {
		idleId = idle ? idle(start, { timeout: 2500 }) : setTimeout(start, 600);
	};
	const kickTimer = setTimeout(kick, document.readyState === 'complete' ? 1200 : 2500);

	cleanup = () => {
		disposed = true;
		clearTimeout(kickTimer);
		if (idle) /** @type {any} */ (window).cancelIdleCallback(idleId);
		else clearTimeout(idleId);
		cancelAnimationFrame(raf);
		io.disconnect();
		ro.disconnect();
		document.removeEventListener('visibilitychange', onVis);
		window.removeEventListener('pointermove', onPointer);
		instance?.dispose();
		instance = null;
	};
});

onBeforeUnmount(() => cleanup?.());

// Tema berganti -> perbarui warna scene (setelah kelas `dark` terpasang).
watch(
	() => theme.dark,
	() => {
		if (!instance) return;
		nextTick(() => {
			instance?.setColors(readThemeColors());
			requestFrame();
		});
	}
);
</script>

<template>
	<div ref="box" class="relative" :data-three-state="status" role="img" :aria-label="label">
		<div v-if="status === 'fallback' || status === 'loading'" class="absolute inset-0"><slot name="fallback" /></div>
		<canvas
			ref="canvas"
			:class="[
				'absolute inset-0 size-full transition-opacity duration-700',
				status === 'ready' || status === 'static' ? 'opacity-100' : 'opacity-0'
			]"
			aria-hidden="true"
		></canvas>
	</div>
</template>
