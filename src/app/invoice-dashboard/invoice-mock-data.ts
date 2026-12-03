import { Invoice, INVOICE_STATUSES, InvoiceFilters, toIsoDate } from './invoice';

/** The 10 rows shown in the Figma frame (FTF-1). */
const DESIGN_ROWS: Invoice[] = [
  { number: 'INV-100248', vendor: 'Sysco Corporation', invoiceDate: '2026-11-28', dueDate: '2026-12-28', amount: 12480.5, status: 'Processed' },
  { number: 'INV-100247', vendor: 'US Foods', invoiceDate: '2026-11-28', dueDate: '2026-12-13', amount: 8215.0, status: 'Pending approval' },
  { number: 'INV-100246', vendor: 'Gordon Food Service', invoiceDate: '2026-11-27', dueDate: '2026-12-27', amount: 5642.75, status: 'Exception' },
  { number: 'INV-100245', vendor: 'Performance Food Group', invoiceDate: '2026-11-27', dueDate: '2026-12-12', amount: 3180.2, status: 'Paid' },
  { number: 'INV-100244', vendor: 'Ben E. Keith', invoiceDate: '2026-11-26', dueDate: '2026-12-26', amount: 1874.0, status: 'Processed' },
  { number: 'INV-100243', vendor: 'Shamrock Foods', invoiceDate: '2026-11-26', dueDate: '2026-12-11', amount: 9402.6, status: 'Pending approval' },
  { number: 'INV-100242', vendor: "Chef's Warehouse", invoiceDate: '2026-11-25', dueDate: '2026-12-25', amount: 2336.15, status: 'Processed' },
  { number: 'INV-100241', vendor: 'Reinhart Foodservice', invoiceDate: '2026-11-25', dueDate: '2026-12-10', amount: 6751.9, status: 'Paid' },
  { number: 'INV-100240', vendor: 'Cintas', invoiceDate: '2026-11-24', dueDate: '2026-12-24', amount: 642.3, status: 'Exception' },
  { number: 'INV-100239', vendor: 'Ecolab', invoiceDate: '2026-11-24', dueDate: '2026-12-24', amount: 1215.8, status: 'Processed' },
];

const VENDORS = [...new Set(DESIGN_ROWS.map((r) => r.vendor))];

// 40 more deterministic rows (two per day, Nov 4–23) so the paginator shows the design's 5 pages.
const EXTRA_ROWS: Invoice[] = Array.from({ length: 40 }, (_, i) => {
  const day = 23 - Math.floor(i / 2);
  const invoice = new Date(2026, 10, day);
  const due = new Date(2026, 10, day + (i % 2 ? 15 : 30));
  return {
    number: `INV-${100238 - i}`,
    vendor: VENDORS[i % VENDORS.length],
    invoiceDate: toIsoDate(invoice),
    dueDate: toIsoDate(due),
    amount: Math.round((((i * 7919) % 12000) + 400.25) * 100) / 100,
    status: INVOICE_STATUSES[i % INVOICE_STATUSES.length],
  };
});

export const MOCK_INVOICES: Invoice[] = [...DESIGN_ROWS, ...EXTRA_ROWS];
export const MOCK_VENDORS = VENDORS;

/** KPI values are fixed from the design (the mock table holds a 50-row sample, not all 1,248). */
export const MOCK_KPIS = {
  processed: 1248,
  processedChange: '+8.2% vs previous 30 days',
  pendingApproval: 86,
  exceptions: 23,
  totalAmount: 2846310.45,
};

export const DEFAULT_FILTERS: InvoiceFilters = {
  dateRange: [new Date(2026, 10, 1), new Date(2026, 10, 30)],
  vendor: null,
  statuses: [],
  search: '',
};
