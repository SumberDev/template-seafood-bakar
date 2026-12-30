/**
 * Adegan hero: meja baja dilihat dari atas (kamera ortografis).
 * Satu subjek: tag tangkapan kertas melengkung dengan cetakan detail, menempel di ikan kakap
 * yang terbaring di atas baki es. Parallax pointer lewat kemiringan kamera, render berhenti saat diam.
 * Hanya file di folder ini yang boleh mengimpor 'three'.
 */
import {
	WebGLRenderer,
	Scene,
	OrthographicCamera,
	Group,
	Mesh,
	InstancedMesh,
	PlaneGeometry,
	ExtrudeGeometry,
	TubeGeometry,
	TorusGeometry,
	SphereGeometry,
	Shape,
	Path,
	CatmullRomCurve3,
	Vector3,
	Object3D,
	MeshStandardMaterial,
	MeshBasicMaterial,
	CanvasTexture,
	RepeatWrapping,
	DirectionalLight,
	HemisphereLight,
	PMREMGenerator,
	ACESFilmicToneMapping,
	SRGBColorSpace,
	CylinderGeometry,
	PointLight,
	DoubleSide
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** Pseudo-acak deterministik. @param {number} seed */
function rnd(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Tekstur radial untuk bayangan kontak. */
function shadowTexture(alpha) {
	const c = document.createElement('canvas');
	c.width = c.height = 128;
	const g = c.getContext('2d');
	const grad = g.createRadialGradient(64, 64, 6, 64, 64, 62);
	grad.addColorStop(0, `rgba(0,0,0,${alpha})`);
	grad.addColorStop(0.6, `rgba(0,0,0,${alpha * 0.45})`);
	grad.addColorStop(1, 'rgba(0,0,0,0)');
	g.fillStyle = grad;
	g.fillRect(0, 0, 128, 128);
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	return tex;
}

/** Kulit kakap merah: punggung merah tua, sisi lebih terang, perut pucat, sisik halus, garis rusuk, ekor bergaris. */
function fishTexture() {
	const W = 1024;
	const H = 512;
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	const g = c.getContext('2d');
	const px = (X) => ((X + 2.45) / 5.1) * W;
	const py = (Y) => ((Y + 1.25) / 2.5) * H;
	const grad = g.createLinearGradient(0, 0, 0, H);
	grad.addColorStop(0, '#f0b49c');
	grad.addColorStop(0.18, '#d9472a');
	grad.addColorStop(0.5, '#a3200f');
	grad.addColorStop(0.82, '#d9472a');
	grad.addColorStop(1, '#f0b49c');
	g.fillStyle = grad;
	g.fillRect(0, 0, W, H);
	// sisik
	g.lineWidth = 2;
	for (let y = 0; y < H; y += 20) {
		for (let x = (y / 20) % 2 ? 10 : 0; x < W + 20; x += 20) {
			g.strokeStyle = 'rgba(255,200,170,0.28)';
			g.beginPath();
			g.arc(x, y, 11, 0.15 * Math.PI, 0.85 * Math.PI);
			g.stroke();
			g.strokeStyle = 'rgba(60,5,0,0.22)';
			g.beginPath();
			g.arc(x, y + 2, 11, 0.2 * Math.PI, 0.8 * Math.PI);
			g.stroke();
		}
	}
	// kepala lebih gelap
	const head = g.createLinearGradient(px(-2.3), 0, px(-1.0), 0);
	head.addColorStop(0, 'rgba(70,6,0,0.55)');
	head.addColorStop(1, 'rgba(70,6,0,0)');
	g.fillStyle = head;
	g.fillRect(0, 0, px(-1.0), H);
	// garis rusuk
	g.strokeStyle = 'rgba(255,225,205,0.55)';
	g.lineWidth = 3;
	g.beginPath();
	g.moveTo(px(-1.1), py(0.12));
	g.bezierCurveTo(px(-0.2), py(0.3), px(0.8), py(0.12), px(1.5), py(0));
	g.stroke();
	// tutup insang
	g.strokeStyle = 'rgba(50,4,0,0.6)';
	g.lineWidth = 6;
	g.beginPath();
	g.arc(px(-1.1), py(0), py(0.62) - py(0), -0.5 * Math.PI, 0.5 * Math.PI);
	g.stroke();
	// ekor: jari-jari sirip
	g.strokeStyle = 'rgba(60,5,0,0.5)';
	g.lineWidth = 3;
	for (let i = -6; i <= 6; i++) {
		g.beginPath();
		g.moveTo(px(1.5), py(i * 0.02));
		g.lineTo(px(2.4), py(i * 0.14));
		g.stroke();
	}
	const tex = new CanvasTexture(g.canvas);
	tex.colorSpace = SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

/** Cetakan tag kertas. */
function tagTexture() {
	const W = 768;
	const H = 1152;
	const c = document.createElement('canvas');
	c.width = W;
	c.height = H;
	const g = c.getContext('2d');
	const mono = '"JetBrains Mono Variable", ui-monospace, monospace';
	const sans = '"Red Hat Display Variable", Arial, sans-serif';
	g.fillStyle = '#f1efe6';
	g.fillRect(0, 0, W, H);
	// serat kertas
	g.strokeStyle = 'rgba(80,70,40,0.05)';
	for (let i = 0; i < 260; i++) {
		const y = (i * 37) % H;
		g.beginPath();
		g.moveTo(0, y);
		g.lineTo(W, y + ((i * 13) % 5));
		g.stroke();
	}
	// pita lime atas
	g.fillStyle = '#b6ef2c';
	g.fillRect(0, 0, W, 210);
	g.fillStyle = '#1b2410';
	g.font = `800 34px ${mono}`;
	g.fillText('TAG 017', 56, 150);
	g.textAlign = 'right';
	g.fillText('KENJERAN', W - 56, 150);
	g.textAlign = 'left';
	// lubang tali (digambar sebagai cincin gelap)
	g.fillStyle = '#d9d6c8';
	g.beginPath();
	g.arc(W / 2, 74, 30, 0, Math.PI * 2);
	g.fill();
	g.fillStyle = '#b9b5a4';
	g.beginPath();
	g.arc(W / 2, 74, 20, 0, Math.PI * 2);
	g.fill();
	// judul
	g.fillStyle = '#1b2410';
	g.font = `900 124px ${sans}`;
	g.fillText('KAKAP', 56, 360);
	g.fillText('MERAH', 56, 470);
	g.fillStyle = '#c84a1c';
	g.fillRect(56, 506, 120, 10);
	// baris data
	const rows = [
		['MASUK', '04:50'],
		['BERAT', '640 g'],
		['ES', 'BATOK 30%'],
		['MASAK', 'KECAP']
	];
	g.font = `500 30px ${mono}`;
	rows.forEach(([k, v], i) => {
		const y = 590 + i * 76;
		g.fillStyle = '#35342a';
		g.fillText(k, 56, y);
		g.fillStyle = '#1b2410';
		g.font = `800 40px ${mono}`;
		g.textAlign = 'right';
		g.fillText(v, W - 56, y);
		g.textAlign = 'left';
		g.font = `500 30px ${mono}`;
		g.strokeStyle = 'rgba(27,36,16,0.35)';
		g.setLineDash([3, 7]);
		g.beginPath();
		g.moveTo(190, y - 8);
		g.lineTo(W - 250, y - 8);
		g.stroke();
		g.setLineDash([]);
	});
	// harga
	g.fillStyle = '#1b2410';
	g.fillRect(0, 930, W, 222);
	g.fillStyle = '#b6ef2c';
	g.font = `800 38px ${mono}`;
	g.fillText('Rp 86.400', 56, 1010);
	g.fillStyle = '#f1efe6';
	g.font = `500 26px ${mono}`;
	g.fillText('13.500 / ons', 56, 1052);
	// kode batang
	g.fillStyle = '#f1efe6';
	let x = 400;
	const r = rnd(7);
	while (x < W - 50) {
		const w = 3 + Math.floor(r() * 7);
		g.fillRect(x, 968, w, 120);
		x += w + 3 + Math.floor(r() * 5);
	}
	const tex = new CanvasTexture(c);
	tex.colorSpace = SRGBColorSpace;
	tex.anisotropy = 4;
	return tex;
}

function ellipseShape(a, b, steps = 72) {
	const s = new Shape();
	for (let i = 0; i <= steps; i++) {
		const t = (i / steps) * Math.PI * 2;
		const x = Math.cos(t) * a;
		const y = Math.sin(t) * b;
		if (i === 0) s.moveTo(x, y);
		else s.lineTo(x, y);
	}
	return s;
}

function fishShape() {
	const s = new Shape();
	s.moveTo(-2.2, 0);
	s.bezierCurveTo(-1.9, 0.5, -1.1, 0.86, -0.1, 0.8);
	s.bezierCurveTo(0.7, 0.74, 1.2, 0.4, 1.45, 0.16);
	s.bezierCurveTo(1.7, 0.4, 2.0, 0.8, 2.35, 0.95);
	s.bezierCurveTo(2.2, 0.5, 2.1, 0.22, 2.12, 0);
	s.bezierCurveTo(2.1, -0.22, 2.2, -0.5, 2.35, -0.95);
	s.bezierCurveTo(2.0, -0.8, 1.7, -0.4, 1.45, -0.16);
	s.bezierCurveTo(1.2, -0.4, 0.7, -0.74, -0.1, -0.8);
	s.bezierCurveTo(-1.1, -0.86, -1.9, -0.5, -2.2, 0);
	return s;
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ context: WebGL2RenderingContext, width: number, height: number, dpr: number, colors: Record<string, number>, reducedMotion: boolean, invalidate?: () => void }} opts
 */
export default function createScene(canvas, { context, width, height, dpr, colors, reducedMotion, invalidate, software }) {
	const renderer = new WebGLRenderer({ canvas, context, antialias: !software, alpha: true });
	renderer.setPixelRatio(dpr);
	renderer.setSize(width, height, false);
	renderer.setClearColor(0x000000, 0);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.outputColorSpace = SRGBColorSpace;

	const scene = new Scene();
	// Tanpa GPU: lewati peta lingkungan (mahal), pakai cahaya langit saja.
	const pmrem = software ? null : new PMREMGenerator(renderer);
	const envRT = pmrem ? pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 128 }) : null;
	if (envRT) {
		scene.environment = envRT.texture;
		scene.environmentIntensity = 0.55;
	} else {
		scene.add(new HemisphereLight(0xffffff, 0x556058, 1.6));
	}

	const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 60);
	const target = new Vector3(0.3, 0, 0);
	const TILT = 0.085;
	const camDist = 18;
	/** Atur frustum agar baki selalu muat. */
	function frame(w, h) {
		const aspect = w / Math.max(1, h);
		let halfH = 4.6;
		let halfW = halfH * aspect;
		const wide = w >= 900;
		const needW = w < 520 ? 4.6 : wide ? 6.3 : 5.2;
		if (halfW < needW) {
			halfW = needW;
			halfH = halfW / aspect;
		}
		// Layar lebar: kartu teks menutup sisi kiri, geser baki ke kanan agar utuh terlihat.
		const shift = wide ? halfW * 0.3 : 0;
		camera.left = -halfW - shift;
		camera.right = halfW - shift;
		camera.top = halfH;
		camera.bottom = -halfH;
		camera.updateProjectionMatrix();
	}
	frame(width, height);

	const key = new DirectionalLight(0xfff3e0, 1.9);
	key.position.set(-6, 12, 4);
	scene.add(key);
	const rim = new DirectionalLight(0xffd9a0, 0.9);
	rim.position.set(7, 6, -6);
	scene.add(rim);

	const glint = new PointLight(0xffffff, software ? 18 : 26, 40, 1.4);
	glint.position.set(3, 9, 5);
	scene.add(glint);

	const world = new Group();
	scene.add(world);

	const shadows = [shadowTexture(0.42)];
	const shadowMat = new MeshBasicMaterial({ map: shadows[0], transparent: true, depthWrite: false, opacity: 0.9 });
	const addShadow = (x, z, sx, sz, y, rot = 0) => {
		const m = new Mesh(new PlaneGeometry(1, 1), shadowMat);
		m.rotation.x = -Math.PI / 2;
		m.rotation.z = rot;
		m.position.set(x, y, z);
		m.scale.set(sx, sz, 1);
		world.add(m);
	};

	// Baki oval baja: pelat dasar + bibir dengan bevel
	const steel = new MeshStandardMaterial({ color: 0xa7aeab, metalness: 0.9, roughness: 0.36 });
	const steelDark = new MeshStandardMaterial({ color: 0x6f7774, metalness: 0.9, roughness: 0.45 });
	addShadow(0.25, 0.2, 8.6, 5.9, 0.02);
	const baseGeo = new ExtrudeGeometry(ellipseShape(3.85, 2.45), { depth: 0.12, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 48 });
	const base = new Mesh(baseGeo, steelDark);
	base.rotation.x = -Math.PI / 2;
	base.position.y = 0.04;
	world.add(base);
	const rimShape = ellipseShape(3.85, 2.45);
	const hole = new Path();
	for (let i = 0; i <= 72; i++) {
		const t = -(i / 72) * Math.PI * 2;
		const x = Math.cos(t) * 3.5;
		const y = Math.sin(t) * 2.1;
		if (i === 0) hole.moveTo(x, y);
		else hole.lineTo(x, y);
	}
	rimShape.holes.push(hole);
	const rimMesh = new Mesh(new ExtrudeGeometry(rimShape, { depth: 0.38, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 48 }), steel);
	rimMesh.rotation.x = -Math.PI / 2;
	rimMesh.position.y = 0.1;
	world.add(rimMesh);

	// Es serut: kubus kecil tersebar
	const iceGeo = new RoundedBoxGeometry(0.36, 0.28, 0.32, software ? 2 : 3, 0.07);
	const iceMat = new MeshStandardMaterial({ color: 0xd8eef0, roughness: 0.1, metalness: 0.0, envMapIntensity: 1.4 });
	const COUNT = software ? 85 : 220;
	const ice = new InstancedMesh(iceGeo, iceMat, COUNT);
	const dummy = new Object3D();
	const r = rnd(33);
	for (let i = 0; i < COUNT; i++) {
		const a = r() * Math.PI * 2;
		const rad = Math.sqrt(r());
		dummy.position.set(Math.cos(a) * rad * 3.3, 0.3 + r() * 0.16, Math.sin(a) * rad * 1.95);
		dummy.rotation.set(r() * 1.2, r() * Math.PI, r() * 1.2);
		const s = 0.6 + r() * 0.8;
		dummy.scale.set(s, s * (0.7 + r() * 0.5), s);
		dummy.updateMatrix();
		ice.setMatrixAt(i, dummy.matrix);
	}
	world.add(ice);

	// Irisan lemon dan cabai sebagai penanda rasa
	const lemonRind = new MeshStandardMaterial({ color: 0xf0c020, roughness: 0.5 });
	const lemonFlesh = new MeshStandardMaterial({ color: 0xfff2a0, roughness: 0.4 });
	[[-2.85, 1.3, 0.2], [-0.1, 1.5, 0.5], [-1.5, -1.5, -0.4]].forEach(([x, z, rot]) => {
		const l = new Group();
		const rind = new Mesh(new CylinderGeometry(0.46, 0.46, 0.08, 28), lemonRind);
		const flesh = new Mesh(new CylinderGeometry(0.38, 0.38, 0.1, 28), lemonFlesh);
		l.add(rind, flesh);
		l.position.set(x, 0.52, z);
		l.rotation.set(0.1, rot, 0.08);
		world.add(l);
		addShadow(x + 0.05, z + 0.05, 1.2, 1.2, 0.34);
	});

	// Ikan kakap merah
	const fish = new Group();
	const bodyMat = new MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0.12, map: fishTexture() });
	const fishGeo = new ExtrudeGeometry(fishShape(), { depth: 0.3, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.3, bevelSegments: software ? 4 : 9, curveSegments: software ? 20 : 40 });
	{
		const p = fishGeo.attributes.position;
		const uv = fishGeo.attributes.uv;
		for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 2.45) / 5.1, (p.getY(i) + 1.25) / 2.5);
		uv.needsUpdate = true;
	}
	const body = new Mesh(fishGeo, bodyMat);
	body.rotation.x = -Math.PI / 2;
	fish.add(body);
	const finMat = new MeshStandardMaterial({ color: 0x8d1f12, roughness: 0.5, metalness: 0.05 });
	// sirip punggung
	const dorsal = new Shape();
	dorsal.moveTo(-0.9, 0);
	dorsal.bezierCurveTo(-0.5, 0.1, 0.3, 0.12, 1.1, 0);
	dorsal.bezierCurveTo(0.4, -0.1, -0.4, -0.1, -0.9, 0);
	const dMesh = new Mesh(new ExtrudeGeometry(dorsal, { depth: 0.07, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 16 }), finMat);
	dMesh.rotation.x = -Math.PI / 2;
	dMesh.position.set(0.1, 0.5, 0);
	fish.add(dMesh);
	// sirip dada
	for (const sg of [1, -1]) {
		const pf = new Shape();
		pf.moveTo(0, 0);
		pf.bezierCurveTo(0.2, 0.25 * sg, 0.7, 0.45 * sg, 0.95, 0.3 * sg);
		pf.bezierCurveTo(0.7, 0.1 * sg, 0.3, 0, 0, 0);
		const pm = new Mesh(new ExtrudeGeometry(pf, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 12 }), finMat);
		pm.rotation.x = -Math.PI / 2;
		pm.position.set(-1.0, 0.18, sg > 0 ? -0.72 : 0.72);
		fish.add(pm);
	}
	// tutup insang (busur)
	const gill = new CatmullRomCurve3([new Vector3(-1.2, 0.5, -0.5), new Vector3(-1.05, 0.52, 0), new Vector3(-1.2, 0.5, 0.5)]);
	const gillMesh = new Mesh(new TubeGeometry(gill, 20, 0.035, 8, false), new MeshStandardMaterial({ color: 0x7e1d12, roughness: 0.6 }));
	gillMesh.position.y = 0.04;
	fish.add(gillMesh);
	// mata
	for (const sg of [1, -1]) {
		const eye = new Mesh(new SphereGeometry(0.11, 20, 14), new MeshStandardMaterial({ color: 0xf6f3e8, roughness: 0.2 }));
		eye.position.set(-1.62, 0.64, 0.3 * sg);
		fish.add(eye);
		const pupil = new Mesh(new SphereGeometry(0.06, 14, 10), new MeshStandardMaterial({ color: 0x120a08, roughness: 0.15 }));
		pupil.position.set(-1.66, 0.69, 0.3 * sg);
		fish.add(pupil);
	}
	fish.position.set(-1.0, 0.28, 0.15);
	fish.rotation.y = 0.12;
	world.add(fish);
	addShadow(-0.85, 0.4, 5.2, 2.2, 0.3, 0.12);

	// Tag kertas melengkung (subjek utama)
	const tagGroup = new Group();
	const tagTex = tagTexture();
	const tagGeo = new PlaneGeometry(2.1, 3.15, 24, 36);
	const pos = tagGeo.attributes.position;
	for (let i = 0; i < pos.count; i++) {
		const x = pos.getX(i);
		const y = pos.getY(i);
		pos.setZ(i, 0.2 * (x * x) - 0.05 * y * 0.5 + 0.045 * Math.sin(y * 1.7));
	}
	tagGeo.computeVertexNormals();
	const tagMat = new MeshStandardMaterial({ map: tagTex, roughness: 0.82, metalness: 0, side: DoubleSide, envMapIntensity: 0.6 });
	const tag = new Mesh(tagGeo, tagMat);
	tagGroup.add(tag);
	// cincin lubang tali
	const eyelet = new Mesh(new TorusGeometry(0.1, 0.028, 10, 28), steel);
	eyelet.position.set(0, 1.375, 0.03);
	tagGroup.add(eyelet);
	tagGroup.position.set(2.75, 1.05, -0.2);
	tagGroup.rotation.set(-Math.PI / 2 + 0.1, 0, -0.26);
	world.add(tagGroup);
	addShadow(3.05, 0.1, 2.9, 3.9, 0.31, -0.26);

	// tali dari lubang tag ke insang ikan
	const holeWorld = new Vector3();
	tagGroup.updateMatrixWorld(true);
	eyelet.getWorldPosition(holeWorld);
	const stringCurve = new CatmullRomCurve3([
		holeWorld.clone(),
		new Vector3(holeWorld.x - 0.25, holeWorld.y - 0.35, holeWorld.z + 0.55),
		new Vector3(1.3, 0.7, -0.2),
		new Vector3(0.7, 0.78, 0.2)
	]);
	const strMesh = new Mesh(new TubeGeometry(stringCurve, 40, 0.02, 6, false), new MeshStandardMaterial({ color: 0xe8dfc6, roughness: 0.95 }));
	world.add(strMesh);

	// ===== gerak & lifecycle =====
	const now = () => performance.now() / 1000;
	let tx = 0;
	let ty = 0;
	let cx = 0;
	let cy = 0;
	let lastMove = now();
	const start = now();
	let drop = reducedMotion || software ? 1 : 0;
	const place = () => {
		const ax = cx * TILT;
		const ay = cy * TILT;
		camera.position.set(target.x + Math.sin(ax) * camDist, target.y + Math.cos(ax) * Math.cos(ay) * camDist, target.z + Math.sin(ay) * camDist);
		camera.up.set(0, 0, -1);
		camera.lookAt(target);
		const lift = (1 - drop) * 0.9;
		tagGroup.position.y = 1.05 + lift;
		tagGroup.rotation.z = -0.26 - (1 - drop) * 0.35;
	};
	place();

	const applyColors = (c) => {
		const lum = ((c.page >> 16) & 255) * 0.3 + ((c.page >> 8) & 255) * 0.59 + (c.page & 255) * 0.11;
		const dark = lum < 90;
		renderer.toneMappingExposure = dark ? 0.62 : 0.78;
		shadowMat.opacity = dark ? 1 : 0.85;
		key.intensity = dark ? 1.6 : 1.9;
	};
	applyColors(colors);
	// cetak tag memakai font aplikasi: gambar ulang setelah font siap
	if (document.fonts?.ready) {
		document.fonts.ready.then(() => {
			const fresh = tagTexture();
			tagMat.map.dispose();
			tagMat.map = fresh;
			tagMat.needsUpdate = true;
			invalidate?.();
		});
	}

	return {
		/** @returns {boolean} false = diam, wrapper boleh berhenti */
		render() {
			const t = now();
			if (drop < 1) {
				const k = Math.min(1, (t - start) / 1.1);
				drop = 1 - Math.pow(1 - k, 3);
			}
			cx += (tx - cx) * 0.08;
			cy += (ty - cy) * 0.08;
			place();
			renderer.render(scene, camera);
			const settled = Math.abs(tx - cx) < 0.002 && Math.abs(ty - cy) < 0.002;
			return !(drop >= 1 && settled && t - lastMove > 2);
		},
		resize(w, h) {
			renderer.setSize(w, h, false);
			frame(w, h);
		},
		setColors(c) {
			applyColors(c);
		},
		pointer(x, y) {
			tx = x;
			ty = y;
			lastMove = now();
		},
		dispose() {
			world.traverse((o) => {
				if (o.geometry) o.geometry.dispose();
			});
			[steel, steelDark, iceMat, bodyMat, finMat, tagMat, shadowMat, lemonRind, lemonFlesh].forEach((m) => {
				m.map?.dispose?.();
				m.dispose();
			});
			envRT?.dispose();
			pmrem?.dispose();
			renderer.dispose();
		}
	};
}
