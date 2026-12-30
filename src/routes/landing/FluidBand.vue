<script setup>
/**
 * Kursor cair: jejak warna lembut mengikuti pointer (Canvas 2D beresolusi rendah, hanya digambar saat ada gerakan).
 * Reduced motion dan layar sentuh kasar: gradien statis. Berhenti saat di luar layar.
 */
import { onBeforeUnmount, onMounted, ref } from 'vue';
const cv = ref(null);
const box = ref(null);
let cleanup = () => {};
onMounted(() => {
	const canvas = cv.value;
	const host = box.value;
	if (!canvas || !host) return;
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return;
	const ctx = canvas.getContext('2d');
	if (!ctx) return;
	let w = 0;
	let h = 0;
	const SCALE = 0.5;
	const blobs = [];
	let raf = 0;
	let inView = false;
	let last = null;
	const size = () => {
		w = Math.max(2, Math.round(host.clientWidth * SCALE));
		h = Math.max(2, Math.round(host.clientHeight * SCALE));
		canvas.width = w;
		canvas.height = h;
	};
	size();
	const ro = new ResizeObserver(size);
	ro.observe(host);
	const dark = () => document.documentElement.classList.contains('dark');
	const tick = () => {
		raf = 0;
		ctx.globalCompositeOperation = 'destination-out';
		ctx.fillStyle = 'rgba(0,0,0,0.06)';
		ctx.fillRect(0, 0, w, h);
		ctx.globalCompositeOperation = 'source-over';
		const isDark = dark();
		for (const b of blobs) {
			b.life -= 0.012;
			b.x += b.vx;
			b.y += b.vy;
			b.vx *= 0.97;
			b.vy *= 0.97;
			const a = Math.max(0, b.life) * (isDark ? 0.34 : 0.4);
			const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
			const col = b.hot ? '255,176,56' : isDark ? '190,242,80' : '120,170,20';
			g.addColorStop(0, `rgba(${col},${a})`);
			g.addColorStop(1, `rgba(${col},0)`);
			ctx.fillStyle = g;
			ctx.beginPath();
			ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
			ctx.fill();
		}
		for (let i = blobs.length - 1; i >= 0; i--) if (blobs[i].life <= 0) blobs.splice(i, 1);
		if (blobs.length && inView) raf = requestAnimationFrame(tick);
	};
	const wake = () => {
		if (!raf && inView) raf = requestAnimationFrame(tick);
	};
	const onMove = (e) => {
		const r = host.getBoundingClientRect();
		const x = (e.clientX - r.left) * SCALE;
		const y = (e.clientY - r.top) * SCALE;
		if (last) {
			const dx = x - last[0];
			const dy = y - last[1];
			const d = Math.hypot(dx, dy);
			const n = Math.min(4, Math.ceil(d / 14));
			for (let i = 0; i < n; i++) {
				blobs.push({ x: last[0] + (dx * i) / n, y: last[1] + (dy * i) / n, vx: dx * 0.04, vy: dy * 0.04, r: 26 + Math.min(d, 40) * 0.8, life: 1, hot: (blobs.length + i) % 3 === 0 });
			}
			if (blobs.length > 90) blobs.splice(0, blobs.length - 90);
		}
		last = [x, y];
		wake();
	};
	const onLeave = () => (last = null);
	host.addEventListener('pointermove', onMove);
	host.addEventListener('pointerleave', onLeave);
	const io = new IntersectionObserver(([en]) => {
		inView = en.isIntersecting;
		if (!inView && raf) {
			cancelAnimationFrame(raf);
			raf = 0;
		}
	});
	io.observe(host);
	cleanup = () => {
		host.removeEventListener('pointermove', onMove);
		host.removeEventListener('pointerleave', onLeave);
		io.disconnect();
		ro.disconnect();
		cancelAnimationFrame(raf);
	};
});
onBeforeUnmount(() => cleanup());
</script>
<template>
	<div ref="box" class="relative isolate overflow-hidden">
		<div class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_85%_20%,color-mix(in_oklch,var(--signal)_22%,transparent),transparent),radial-gradient(40%_70%_at_15%_90%,color-mix(in_oklch,var(--accent)_20%,transparent),transparent)]"></div>
		<canvas ref="cv" class="pointer-events-none absolute inset-0 -z-10 size-full" aria-hidden="true"></canvas>
		<slot />
	</div>
</template>
