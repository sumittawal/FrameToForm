import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { Button } from 'primeng/button';
import { Card } from 'primeng/card';
import { DatePicker } from 'primeng/datepicker';
import { MultiSelect } from 'primeng/multiselect';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { SatDatePicker, SatInputText, SatLabel, SatMultiSelect, SatSelect } from 'sat-prime/ui';
import { filterInvoices, INVOICE_STATUSES, InvoiceFilters, InvoiceStatus, STATUS_SEVERITY } from './invoice';
import { DEFAULT_FILTERS, MOCK_INVOICES, MOCK_KPIS, MOCK_VENDORS } from './invoice-mock-data';

@Component({
  selector: 'app-invoice-dashboard',
  imports: [
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    FormField,
    Button,
    Card,
    DatePicker,
    MultiSelect,
    Select,
    TableModule,
    Tag,
    SatDatePicker,
    SatInputText,
    SatLabel,
    SatMultiSelect,
    SatSelect,
  ],
  templateUrl: './invoice-dashboard.html',
})
export class InvoiceDashboard {
  protected readonly kpis = MOCK_KPIS;
  protected readonly vendors = MOCK_VENDORS;
  protected readonly statuses = INVOICE_STATUSES;

  /** Draft values bound to the filter bar; only take effect on Apply. */
  private readonly draft = signal<InvoiceFilters>({ ...DEFAULT_FILTERS });
  protected readonly filterForm = form(this.draft);

  private readonly applied = signal<InvoiceFilters>({ ...DEFAULT_FILTERS });
  protected readonly invoices = computed(() => filterInvoices(MOCK_INVOICES, this.applied()));

  protected severityOf(status: InvoiceStatus) {
    return STATUS_SEVERITY[status];
  }

  protected apply(event: Event): void {
    event.preventDefault();
    this.applied.set({ ...this.draft() });
  }

  protected reset(): void {
    this.draft.set({ ...DEFAULT_FILTERS });
    this.applied.set({ ...DEFAULT_FILTERS });
  }
}
