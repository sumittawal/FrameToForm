export type InvoiceStatus = 'Processed' | 'Pending approval' | 'Exception' | 'Paid';

export interface Invoice {
  number: string;
  vendor: string;
  /** ISO date (yyyy-mm-dd), so string sort is date sort. */
  invoiceDate: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

export interface InvoiceFilters {
  /** PrimeNG range picker value; the end slot is null at runtime until picked. */
  dateRange: Date[] | null;
  vendor: string | null;
  statuses: InvoiceStatus[];
  search: string;
}

export const INVOICE_STATUSES: InvoiceStatus[] = ['Processed', 'Pending approval', 'Exception', 'Paid'];

export const STATUS_SEVERITY: Record<InvoiceStatus, 'success' | 'warn' | 'danger' | 'info'> = {
  Processed: 'success',
  'Pending approval': 'warn',
  Exception: 'danger',
  Paid: 'info',
};

/** Local-date ISO string; avoids toISOString() shifting the day across time zones. */
export function toIsoDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

/** Date range applies to invoice date; search is a case-insensitive partial match on invoice #. */
export function filterInvoices(invoices: Invoice[], filters: InvoiceFilters): Invoice[] {
  const [start, end] = filters.dateRange ?? [];
  const from = start ? toIsoDate(start) : null;
  // A half-picked range (start only) filters that single day.
  const to = end ? toIsoDate(end) : from;
  const search = filters.search.trim().toLowerCase();

  return invoices.filter(
    (inv) =>
      (!from || inv.invoiceDate >= from) &&
      (!to || inv.invoiceDate <= to) &&
      (!filters.vendor || inv.vendor === filters.vendor) &&
      (filters.statuses.length === 0 || filters.statuses.includes(inv.status)) &&
      (!search || inv.number.toLowerCase().includes(search)),
  );
}
