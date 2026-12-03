import { filterInvoices, InvoiceFilters } from './invoice';
import { DEFAULT_FILTERS, MOCK_INVOICES } from './invoice-mock-data';

const none: InvoiceFilters = { dateRange: null, vendor: null, statuses: [], search: '' };

describe('filterInvoices', () => {
  it('returns everything with no filters', () => {
    expect(filterInvoices(MOCK_INVOICES, none)).toHaveLength(50);
  });

  it('default November range keeps all 50 rows (5 pages)', () => {
    expect(filterInvoices(MOCK_INVOICES, DEFAULT_FILTERS)).toHaveLength(50);
  });

  it('date range is inclusive on invoice date', () => {
    const rows = filterInvoices(MOCK_INVOICES, { ...none, dateRange: [new Date(2026, 10, 27), new Date(2026, 10, 28)] });
    expect(rows.map((r) => r.number)).toEqual(['INV-100248', 'INV-100247', 'INV-100246', 'INV-100245']);
  });

  it('start-only range filters that single day', () => {
    const rows = filterInvoices(MOCK_INVOICES, { ...none, dateRange: [new Date(2026, 10, 24), null as unknown as Date] });
    expect(rows.map((r) => r.number)).toEqual(['INV-100240', 'INV-100239']);
  });

  it('filters by vendor and statuses together', () => {
    const rows = filterInvoices(MOCK_INVOICES, { ...none, vendor: 'Sysco Corporation', statuses: ['Processed'] });
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.every((r) => r.vendor === 'Sysco Corporation' && r.status === 'Processed')).toBe(true);
  });

  it('search is a case-insensitive partial match on invoice #', () => {
    expect(filterInvoices(MOCK_INVOICES, { ...none, search: ' inv-10024 ' })).toHaveLength(9);
  });
});
