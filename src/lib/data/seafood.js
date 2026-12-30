/**
 * Data dummy Seafood Bakar Cak Rohim (deterministik, seeded).
 * Harga per ons = 100 gram. Waktu acuan hari demo: NOW.
 */
import { createRng } from './dummy.js';

export const NOW = new Date('2026-12-01T19:20:00+07:00');
const H = 3600000;
/** @param {Date} d */
const iso = (d) => d.toISOString();

export const CATS = ['ikan', 'udang', 'cumi', 'kepiting', 'kerang'];

/** Jenis seafood: id, nama, kategori, harga jual per ons, harga beli per kg. */
export const SPECIES = [
	['kakap-merah', 'Kakap merah', 'ikan', 13500, 98000],
	['kakap-putih', 'Kakap putih', 'ikan', 12500, 90000],
	['bawal-putih', 'Bawal putih', 'ikan', 11000, 78000],
	['bawal-hitam', 'Bawal hitam', 'ikan', 10000, 70000],
	['kerapu-macan', 'Kerapu macan', 'ikan', 17500, 135000],
	['baronang', 'Baronang', 'ikan', 9500, 66000],
	['tongkol', 'Tongkol', 'ikan', 7500, 46000],
	['tenggiri', 'Tenggiri', 'ikan', 9000, 62000],
	['bandeng', 'Bandeng', 'ikan', 6500, 38000],
	['kembung', 'Kembung', 'ikan', 6000, 36000],
	['cakalang', 'Cakalang', 'ikan', 8000, 52000],
	['udang-vaname', 'Udang vaname', 'udang', 14000, 98000],
	['udang-windu', 'Udang windu', 'udang', 19500, 140000],
	['udang-galah', 'Udang galah', 'udang', 21000, 150000],
	['cumi-cumi', 'Cumi-cumi', 'cumi', 11000, 74000],
	['sotong', 'Sotong', 'cumi', 10500, 70000],
	['kepiting-bakau', 'Kepiting bakau', 'kepiting', 28000, 195000],
	['rajungan', 'Rajungan', 'kepiting', 22000, 150000],
	['lobster-pasir', 'Lobster pasir', 'kepiting', 48000, 340000],
	['kerang-hijau', 'Kerang hijau', 'kerang', 5500, 28000],
	['kerang-dara', 'Kerang dara', 'kerang', 6500, 34000],
	['kerang-bambu', 'Kerang bambu', 'kerang', 7500, 44000],
	['remis', 'Remis', 'kerang', 5000, 26000],
	['tiram', 'Tiram', 'kerang', 9000, 60000],
	['kupang', 'Kupang', 'kerang', 5500, 29000],
	['simping', 'Simping', 'kerang', 8500, 54000]
].map(([id, name, cat, ons, buy]) => ({ id, name, cat, ons, buy }));

export const SPECIES_BY_ID = Object.fromEntries(SPECIES.map((s) => [s.id, s]));
export const METHODS = ['bakar-kecap', 'saus-padang', 'asam-manis', 'sambal-matah'];
export const METHOD_FEE = { 'bakar-kecap': 0, 'saus-padang': 6000, 'asam-manis': 6000, 'sambal-matah': 5000 };

const SUPPLIER_NAMES = [
	'Pak Slamet', 'Cak Mansur', 'Pak Darwis', 'Bu Hj. Marfuah', 'Cak Wahid', 'Pak Sutrisno', 'Pak Rohmat', 'Cak Sugeng',
	'Pak Ilyas', 'Bu Katmi', 'Pak Haryono', 'Cak Imron', 'Pak Dullah', 'Bu Siti Aminah', 'Pak Karyadi', 'Cak Mahfud',
	'Pak Supardi', 'Pak Nur Hadi', 'Bu Lilik', 'Cak Zainal', 'Pak Mistar', 'Pak Anwar', 'Bu Sumi', 'Pak Rahmat',
	'Cak Fauzi', 'Pak Teguh'
];
const PORTS = ['Kenjeran', 'Brondong', 'Kamal, Madura', 'Pasuruan', 'Probolinggo', 'Tuban', 'Banyuwangi', 'Gresik'];

export function makeStock() {
	const rng = createRng(101);
	return SPECIES.map((s, i) => {
		const hours = rng.int(2, 34);
		const kg = Math.round(rng.float(1.2, 24) * 10) / 10;
		const supplier = SUPPLIER_NAMES[(i * 3) % SUPPLIER_NAMES.length];
		const state = kg < 4 ? 'low' : hours >= 26 ? 'sell-now' : hours >= 12 ? 'good' : 'fresh';
		return {
			id: `ST-${String(i + 1).padStart(3, '0')}`,
			tag: `TAG-${String(214 + i * 7).padStart(3, '0')}`,
			name: s.name,
			cat: s.cat,
			kg,
			ons: s.ons,
			hours,
			arrived: iso(new Date(NOW.getTime() - hours * H)),
			port: PORTS[(i * 5) % PORTS.length],
			supplier,
			state,
			value: Math.round(kg * 10 * s.ons)
		};
	});
}

export function makeOrders() {
	const rng = createRng(202);
	const names = ['Keluarga Hartono', 'Bu Retno', 'Pak Anton', 'Mbak Dinda', 'Kantor Pajak KPP', 'Pak Yusuf', 'Bu Ningsih', 'Mas Bagas', 'Keluarga Santoso', 'Pak Hendro', 'Mbak Ayu', 'Pak Rizal', 'Bu Wati', 'Arisan Dasa Wisma', 'Mas Fahmi', 'Pak Budi', 'Mbak Lia', 'Pak Eko', 'Bu Ratna', 'Keluarga Wijaya'];
	const flow = ['masuk', 'dibakar', 'menunggu', 'selesai'];
	return Array.from({ length: 36 }, (_, i) => {
		const n = rng.int(1, 3);
		const items = Array.from({ length: n }, () => {
			const sp = rng.pick(SPECIES);
			return { id: sp.id, name: sp.name, g: Math.round(rng.int(250, 1400) / 10) * 10, ons: sp.ons };
		});
		const method = rng.weighted(METHODS, [5, 3, 2, 2]);
		const grams = items.reduce((s, x) => s + x.g, 0);
		const total = items.reduce((s, x) => s + Math.round((x.g / 100) * x.ons), 0) + METHOD_FEE[method] * n;
		const minsAgo = i < 6 ? rng.int(2, 15) : i < 14 ? rng.int(12, 40) : rng.int(30, 560);
		const status = i < 6 ? 'masuk' : i < 12 ? 'dibakar' : i < 16 ? 'menunggu' : 'selesai';
		void flow;
		return {
			id: `PS-${1201}${String(i + 1).padStart(2, '0')}`,
			customer: names[i % names.length],
			table: `M${String(rng.int(1, 24)).padStart(2, '0')}`,
			items,
			summary: items.map((x) => `${x.name} ${x.g} g`).join(', '),
			grams,
			method,
			total,
			status,
			at: iso(new Date(NOW.getTime() - minsAgo * 60000)),
			minsAgo,
			pay: rng.weighted(['qris', 'cash', 'transfer', 'card'], [5, 3, 1, 1])
		};
	});
}

export function makeSuppliers() {
	const rng = createRng(303);
	return SUPPLIER_NAMES.map((name, i) => {
		const sp = SPECIES[(i * 5 + 2) % SPECIES.length];
		const debt = rng.weighted([0, 1], [3, 7]) ? Math.round(rng.int(800000, 14500000) / 50000) * 50000 : 0;
		const days = rng.int(0, 5);
		return {
			id: `PM-${String(i + 1).padStart(3, '0')}`,
			name,
			kind: i % 3 === 0 ? 'pengepul' : 'nelayan',
			port: PORTS[(i * 3) % PORTS.length],
			main: sp.name,
			buy: Math.round(sp.buy * rng.float(0.94, 1.06) / 500) * 500,
			next: iso(new Date(NOW.getTime() + days * 86400000 + (5 + (i % 3)) * H - 14 * H)),
			phone: `0812-${rng.digits(4)}-${rng.digits(4)}`,
			debt,
			status: debt === 0 ? 'lunas' : debt > 9000000 ? 'jatuh-tempo' : 'berjalan'
		};
	});
}

export function makeReservations() {
	const rng = createRng(404);
	const names = ['Keluarga Hartono', 'Bu Retno Wulandari', 'Kantor Notaris Haryati', 'Pak Anton Susilo', 'Reuni SMA 7 Surabaya', 'Mbak Dinda Pratiwi', 'Arisan RW 05 Rungkut', 'Pak Yusuf Alamsyah', 'Ultah Kenzo', 'Tim Gudang Rungkut', 'Bu Ningsih', 'Keluarga Santoso', 'Pak Hendro', 'Syukuran Bu Wati', 'Komunitas Sepeda Kenjeran'];
	const packs = ['keluarga', 'rombongan', 'vip', 'alacarte'];
	return Array.from({ length: 30 }, (_, i) => {
		const pack = rng.pick(packs);
		const pax = pack === 'rombongan' ? rng.int(14, 40) : pack === 'keluarga' ? rng.int(4, 8) : pack === 'vip' ? rng.int(6, 12) : rng.int(2, 5);
		const day = rng.int(0, 9);
		const hour = rng.pick([11, 12, 13, 18, 19, 19, 20]);
		const at = new Date(Date.parse('2026-12-01T00:00:00+07:00') + day * 86400000 + hour * H + rng.pick([0, 30]) * 60000);
		const status = day === 0 && at < NOW ? 'arrived' : rng.weighted(['confirmed', 'pending', 'cancelled'], [6, 3, 1]);
		return {
			id: `RV-${String(i + 1).padStart(3, '0')}`,
			name: names[i % names.length],
			phone: `0813-${rng.digits(4)}-${rng.digits(4)}`,
			at: iso(at),
			day,
			pax,
			pack,
			dp: pack === 'alacarte' ? 0 : Math.round((pax * 25000) / 50000) * 50000,
			table: pack === 'rombongan' ? 'Lesehan 1-3' : pack === 'vip' ? 'Saung V1' : `M${String(rng.int(1, 24)).padStart(2, '0')}`,
			status
		};
	});
}

export function makeReport() {
	const rng = createRng(505);
	return SPECIES.map((s) => {
		const soldKg = Math.round(rng.float(8, 96) * 10) / 10;
		const susutKg = Math.round(soldKg * rng.float(0.015, 0.13) * 10) / 10;
		const omzet = Math.round(soldKg * 10 * s.ons);
		const cost = Math.round((soldKg + susutKg) * s.buy);
		return { id: s.id, name: s.name, cat: s.cat, soldKg, susutKg, susutPct: Math.round((susutKg / (soldKg + susutKg)) * 1000) / 10, omzet, margin: Math.round(((omzet - cost) / omzet) * 1000) / 10 };
	});
}

/** Seri dashboard. */
export const DAYS7 = ['sen', 'sel', 'rab', 'kam', 'jum', 'sab', 'min'];
export const HOURS = [10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];

export function makeDashboard() {
	const rng = createRng(606);
	const perHour = [4, 9, 16, 14, 6, 5, 7, 12, 21, 27, 19, 11, 5];
	const wait = [6, 8, 13, 16, 9, 7, 8, 12, 18, 23, 17, 12, 8];
	const money = perHour.map((n, i) => n * Math.round((92 + ((i * 7) % 24)) * 1000));
	const stack = DAYS7.map((_, d) => {
		const w = [0.8, 0.82, 0.9, 0.95, 1.15, 1.6, 1.55][d];
		return {
			ikan: Math.round(rng.float(3.4, 4.4) * w * 1e6 / 1e5) * 1e5,
			udang: Math.round(rng.float(1.6, 2.2) * w * 1e6 / 1e5) * 1e5,
			cumi: Math.round(rng.float(0.8, 1.2) * w * 1e6 / 1e5) * 1e5,
			kepiting: Math.round(rng.float(1.8, 3.1) * w * 1e6 / 1e5) * 1e5,
			kerang: Math.round(rng.float(0.4, 0.8) * w * 1e6 / 1e5) * 1e5
		};
	});
	const heat = DAYS7.map((_, d) => HOURS.map((h) => Math.round(Math.max(0, ((h >= 18 && h <= 20 ? 24 : h >= 12 && h <= 13 ? 15 : 6) + rng.float(-3, 5)) * [0.7, 0.72, 0.8, 0.9, 1.1, 1.6, 1.5][d]))));
	const area = Array.from({ length: 14 }, (_, i) => Math.round((9.5 + Math.sin(i * 0.9) * 1.4 + (i % 7 > 4 ? 4.2 : 0) + i * 0.12) * 1e6 / 1e5) * 1e5);
	const areaPrev = area.map((v, i) => Math.round(v * (0.84 + 0.1 * Math.sin(i * 1.7 + 1)) / 1e5) * 1e5);
	return { perHour, wait, money, stack, heat, area, areaPrev };
}
