/**
 * Menu sidebar dashboard. `label` = KUNCI i18n. `href` tanpa base path. `count` = angka di kanan (dari data dummy), `abbr` = kode saat sidebar diciutkan.
 */
import { makeStock, makeOrders, makeSuppliers, makeReservations } from '../data/seafood.js';

/** @typedef {{ href: string, label: string, abbr: string, count?: number }} NavItem */

const orders = makeOrders();

/** @type {NavItem[]} */
export const NAV = [
	{ href: '/dashboard', label: 'nav.board', abbr: 'PA', count: orders.filter((o) => o.status !== 'selesai').length },
	{ href: '/dashboard/etalase-segar', label: 'nav.stock', abbr: 'ES', count: makeStock().length },
	{ href: '/dashboard/pesanan', label: 'nav.orders', abbr: 'PT', count: orders.length },
	{ href: '/dashboard/pemasok', label: 'nav.suppliers', abbr: 'PN', count: makeSuppliers().length },
	{ href: '/dashboard/reservasi', label: 'nav.reservations', abbr: 'RV', count: makeReservations().filter((r) => r.status === 'pending').length },
	{ href: '/dashboard/laporan', label: 'nav.reports', abbr: 'LP' }
];

/** Peta href -> kunci label, dipakai breadcrumb. */
export const NAV_LABELS = Object.fromEntries(NAV.map((i) => [i.href, i.label]));
