export type Currency = 'USD' | 'EUR' | 'GBP';
export type InvoiceStatus = 'Open' | 'Overdue' | 'Paid' | 'Refunded';
export type LedgerType = 'Consumed' | 'Credited' | 'Updated' | 'Refunded';
export type ProfileClass = 'New' | 'Default' | 'Caution' | 'High risk' | 'Fraud';
export type ChangeArea = 'Credit limit' | 'Profile class' | 'Address' | 'Tax exemption' | 'Discretionary credit';

export const TODAY = '2026-12-21';
export const CURRENT_AGENT = { name: 'Tanishq Bhatia', email: 'tanishq.bhatia@cimpress.com', role: 'Credit agent' };

export const FX_TO_USD: Record<Currency, number> = { USD: 1, EUR: 1.08, GBP: 1.27 };

export const PROFILE_CLASSES: { id: ProfileClass; definition: string; effect: string }[] = [
  { id: 'New', definition: 'Recently onboarded payer with no payment history yet', effect: 'PoBA allowed within the credit limit' },
  { id: 'Default', definition: 'Active and paying customer', effect: 'PoBA allowed within the credit limit' },
  { id: 'Caution', definition: 'Late payments in the last 90 days', effect: 'PoBA allowed, payer is monitored by the credit team' },
  { id: 'High risk', definition: 'Repeated overdue invoices or credit limit exceeded', effect: 'New PoBA orders need credit approval' },
  { id: 'Fraud', definition: 'Suspected or confirmed fraud', effect: 'PoBA is blocked for this payer' },
];

export const STORES = [
  { id: 'US', label: 'United States' },
  { id: 'DE', label: 'Germany' },
  { id: 'GB', label: 'United Kingdom' },
] as const;
export type StoreId = (typeof STORES)[number]['id'];

export interface PaymentLink {
  sharedOn: string;
  expiresOn: string;
  sentTo: string;
  cc?: string;
  sharedBy: string;
  url: string;
}

export interface Invoice {
  id: string;
  order: string;
  store: StoreId;
  amount: number;
  currency: Currency;
  issuedOn: string;
  dueOn: string;
  status: InvoiceStatus;
  settledOn?: string;
  assignedAgent?: string;
  paymentLinks: PaymentLink[];
}

export interface LedgerEvent {
  id: string;
  date: string;
  type: LedgerType;
  reference: string;
  invoice?: string;
  store: string;
  amountUsd: number;
  original?: string;
  performedBy: string;
  reason: string;
}

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region: string;
  postalCode: string;
  country: string;
}

export interface TaxExemption {
  id: string;
  region: string;
  type: string;
  certificate: string;
  expiresOn: string;
}

export interface Communication {
  id: string;
  date: string;
  type: 'Payment link' | 'Payment reminder' | 'Dunning letter' | 'Account statement' | 'Due date reminder';
  channel: 'Email' | 'Letter';
  recipient: string;
  invoices: string[];
  status: 'Delivered' | 'Opened' | 'Bounced' | 'Scheduled' | 'Link expired';
  sentBy: string;
  planned?: boolean;
}

export interface ChangeLogEntry {
  id: string;
  date: string;
  area: ChangeArea;
  from: string;
  to: string;
  reason: string;
  by: string;
}

export interface Payer {
  id: string;
  name: string;
  email: string;
  status: 'Active' | 'Suspended';
  creditLimit: number;
  discretionaryLimit: number;
  profileClass: ProfileClass;
  address: Address | null;
  addressVerifiedOn?: string;
  createdOn: string;
  modifiedOn: string;
  invoices: Invoice[];
  ledger: LedgerEvent[];
  taxExemptions: TaxExemption[];
  communications: Communication[];
  changeLog: ChangeLogEntry[];
}

export const COMPANY = {
  name: 'Brightline Events Ltd',
  id: 'org_01M1K7Q4E2FAJ05ZVG',
  primaryContact: 'Sammy Adams',
  email: 'sammy.adams@brightline-events.com',
};

export const ASSOCIATED_CUSTOMERS = [
  { name: 'Sammy Adams', email: 'sammy.adams@brightline-events.com', phone: '+1 415 555 0142', id: 'nVke2QV2-6f6eff4e-362d-44e1-84ba-a72329276837' },
  { name: 'Jordan Lee', email: 'jordan.lee@brightline-events.com', phone: '+1 415 555 0178', id: 'aP3x9KQ1-2d1c7e8a-91b0-4c2f-a6de-5b7f02c83a19' },
];

export const ORDERS = [
  { id: 'NP-586231220', date: '2026-12-08', items: [{ name: 'Zoom® Grid 15 TSA-Friendly Computer Backpack', sku: 'PRD 123456', status: 'In production', qty: 100, total: 4250 }], total: 4250, currency: 'USD' as Currency, address: '450 Mission Street, San Francisco, CA' },
  { id: 'NP-927364810', date: '2026-10-28', items: [{ name: 'Premium ball pen', sku: 'PRD 5567788', status: 'Delivered', qty: 1000, total: 2630 }], total: 2630, currency: 'EUR' as Currency, address: 'Friedrichstraße 68, 10117 Berlin' },
  { id: 'NP-592837401', date: '2026-11-20', items: [{ name: 'Standard pencil case – grey zipper', sku: 'PRD 332288', status: 'Delivered', qty: 250, total: 1620 }, { name: 'Kids printed backpack', sku: 'PRD 002287', status: 'Delivered', qty: 100, total: 1500 }], total: 3120, currency: 'USD' as Currency, address: '450 Mission Street, San Francisco, CA' },
];

const BASE_ADDRESS: Address = {
  name: 'Brightline Events Ltd – Accounts Payable',
  line1: '450 Mission Street',
  line2: 'Suite 1200',
  city: 'San Francisco',
  region: 'CA',
  postalCode: '94105',
  country: 'United States',
};

const PAYER_EMAIL = 'ap@brightline-events.com';

function link(sharedOn: string, expiresOn: string, by: string): PaymentLink {
  return {
    sharedOn,
    expiresOn,
    sentTo: PAYER_EMAIL,
    cc: 'sammy.adams@brightline-events.com',
    sharedBy: by,
    url: `https://pay.nationalpen.com/l/${Math.random().toString(36).slice(2, 10)}`,
  };
}

const INVOICES: Invoice[] = [
  { id: 'INV-2026-4415', order: 'NP-586231245', store: 'GB', amount: 640, currency: 'GBP', issuedOn: '2026-12-10', dueOn: '2027-01-15', status: 'Open', assignedAgent: undefined, paymentLinks: [] },
  { id: 'INV-2026-4410', order: 'NP-586231220', store: 'US', amount: 4250, currency: 'USD', issuedOn: '2026-12-08', dueOn: '2027-01-07', status: 'Open', assignedAgent: 'Priya Nair', paymentLinks: [] },
  { id: 'INV-2026-4402', order: 'NP-592837401', store: 'US', amount: 3120, currency: 'USD', issuedOn: '2026-11-20', dueOn: '2026-12-30', status: 'Open', assignedAgent: 'Priya Nair', paymentLinks: [] },
  { id: 'INV-2026-4391', order: 'NP-927364811', store: 'DE', amount: 1180, currency: 'EUR', issuedOn: '2026-11-02', dueOn: '2026-12-02', status: 'Overdue', assignedAgent: 'Elena Rostova', paymentLinks: [link('2026-12-02', '2026-12-16', 'Elena Rostova')] },
  { id: 'INV-2026-4388', order: 'NP-927364810', store: 'DE', amount: 2630, currency: 'EUR', issuedOn: '2026-10-28', dueOn: '2026-11-27', status: 'Overdue', assignedAgent: undefined, paymentLinks: [link('2026-12-12', '2026-12-26', 'Marcus Vance')] },
  { id: 'INV-2026-4120', order: 'NP-748291036', store: 'US', amount: 1275.5, currency: 'USD', issuedOn: '2026-09-10', dueOn: '2026-10-10', status: 'Paid', settledOn: '2026-10-15', assignedAgent: 'Elena Rostova', paymentLinks: [] },
  { id: 'INV-2026-4105', order: 'NP-748291011', store: 'US', amount: 4850, currency: 'USD', issuedOn: '2026-09-02', dueOn: '2026-10-02', status: 'Paid', settledOn: '2026-11-01', assignedAgent: 'Elena Rostova', paymentLinks: [link('2026-10-20', '2026-11-03', 'Elena Rostova')] },
  { id: 'INV-2026-3990', order: 'NP-748290877', store: 'GB', amount: 330, currency: 'GBP', issuedOn: '2026-08-14', dueOn: '2026-09-13', status: 'Refunded', settledOn: '2026-09-26', assignedAgent: 'Priya Nair', paymentLinks: [] },
];

function ledger(initialLimit: number): LedgerEvent[] {
  const r = (n: number) => Math.round(n * 100) / 100;
  return [
    { id: 'L-13', date: '2026-12-10T09:12', type: 'Consumed', reference: 'NP-586231245', invoice: 'INV-2026-4415', store: 'United Kingdom', amountUsd: -r(640 * FX_TO_USD.GBP), original: '640.00 GBP', performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-12', date: '2026-12-08T15:10', type: 'Consumed', reference: 'NP-586231220', invoice: 'INV-2026-4410', store: 'United States', amountUsd: -4250, performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-11', date: '2026-11-20T11:42', type: 'Consumed', reference: 'NP-592837401', invoice: 'INV-2026-4402', store: 'United States', amountUsd: -3120, performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-10', date: '2026-11-02T10:05', type: 'Consumed', reference: 'NP-927364811', invoice: 'INV-2026-4391', store: 'Germany', amountUsd: -r(1180 * FX_TO_USD.EUR), original: '1,180.00 EUR', performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-09', date: '2026-11-01T16:40', type: 'Credited', reference: 'ACH-99201', invoice: 'INV-2026-4105', store: 'United States', amountUsd: 4850, performedBy: 'Payment service', reason: 'Payment received through payment link' },
    { id: 'L-08', date: '2026-10-28T10:05', type: 'Consumed', reference: 'NP-927364810', invoice: 'INV-2026-4388', store: 'Germany', amountUsd: -r(2630 * FX_TO_USD.EUR), original: '2,630.00 EUR', performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-07', date: '2026-10-15T08:30', type: 'Credited', reference: 'WIRE-77310', invoice: 'INV-2026-4120', store: 'United States', amountUsd: 1275.5, performedBy: 'Payment service', reason: 'Bank transfer reconciled' },
    { id: 'L-06', date: '2026-10-12T09:30', type: 'Updated', reference: 'CR-ADJ-552', store: 'All stores', amountUsd: 5000, performedBy: 'Marcus Vance', reason: `Credit limit changed from ${fmtUsd(initialLimit)} to ${fmtUsd(initialLimit + 5000)} – annual review` },
    { id: 'L-05', date: '2026-09-26T11:15', type: 'Refunded', reference: 'RMA-402', invoice: 'INV-2026-3990', store: 'United Kingdom', amountUsd: r(330 * FX_TO_USD.GBP), original: '330.00 GBP', performedBy: 'Priya Nair', reason: 'Order returned, credit given back' },
    { id: 'L-04', date: '2026-09-10T13:20', type: 'Consumed', reference: 'NP-748291036', invoice: 'INV-2026-4120', store: 'United States', amountUsd: -1275.5, performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-03', date: '2026-09-02T17:02', type: 'Consumed', reference: 'NP-748291011', invoice: 'INV-2026-4105', store: 'United States', amountUsd: -4850, performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-02', date: '2026-08-14T12:48', type: 'Consumed', reference: 'NP-748290877', invoice: 'INV-2026-3990', store: 'United Kingdom', amountUsd: -r(330 * FX_TO_USD.GBP), original: '330.00 GBP', performedBy: 'Checkout', reason: 'PoBA order placed' },
    { id: 'L-01', date: '2026-06-01T10:00', type: 'Updated', reference: 'CR-NEW-118', store: 'All stores', amountUsd: initialLimit, performedBy: 'Marcus Vance', reason: `Initial credit limit set to ${fmtUsd(initialLimit)}` },
  ];
}

const COMMUNICATIONS: Communication[] = [
  { id: 'C-10', date: '2027-01-01T08:00', type: 'Account statement', channel: 'Email', recipient: PAYER_EMAIL, invoices: [], status: 'Scheduled', sentBy: 'Billing', planned: true },
  { id: 'C-09', date: '2026-12-28T08:00', type: 'Dunning letter', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4388', 'INV-2026-4391'], status: 'Scheduled', sentBy: 'Billing', planned: true },
  { id: 'C-08', date: '2026-12-27T08:00', type: 'Due date reminder', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4402'], status: 'Scheduled', sentBy: 'Billing', planned: true },
  { id: 'C-07', date: '2026-12-12T14:22', type: 'Payment link', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4388'], status: 'Opened', sentBy: 'Marcus Vance' },
  { id: 'C-06', date: '2026-12-09T08:00', type: 'Payment reminder', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4391'], status: 'Delivered', sentBy: 'Billing' },
  { id: 'C-05', date: '2026-12-02T10:31', type: 'Payment link', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4391'], status: 'Link expired', sentBy: 'Elena Rostova' },
  { id: 'C-04', date: '2026-12-01T08:00', type: 'Account statement', channel: 'Email', recipient: PAYER_EMAIL, invoices: [], status: 'Opened', sentBy: 'Billing' },
  { id: 'C-03', date: '2026-11-28T08:00', type: 'Payment reminder', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4388'], status: 'Bounced', sentBy: 'Billing' },
  { id: 'C-02', date: '2026-10-20T09:15', type: 'Payment link', channel: 'Email', recipient: PAYER_EMAIL, invoices: ['INV-2026-4105'], status: 'Opened', sentBy: 'Elena Rostova' },
  { id: 'C-01', date: '2026-10-05T08:00', type: 'Dunning letter', channel: 'Letter', recipient: '450 Mission Street, San Francisco', invoices: ['INV-2026-4105'], status: 'Delivered', sentBy: 'Billing' },
];

function changeLog(initialLimit: number): ChangeLogEntry[] {
  return [
    { id: 'A-05', date: '2026-10-12T09:30', area: 'Credit limit', from: fmtUsd(initialLimit), to: fmtUsd(initialLimit + 5000), reason: 'Annual review – good payment history', by: 'Marcus Vance' },
    { id: 'A-04', date: '2026-09-05T14:02', area: 'Profile class', from: 'New', to: 'Default', reason: 'First invoices paid on time', by: 'Marcus Vance' },
    { id: 'A-03', date: '2026-08-14T10:11', area: 'Address', from: '450 Mission St, San Francisco, CA 94105', to: '450 Mission Street, Suite 1200, San Francisco, CA 94105', reason: 'Suite number added at customer request', by: 'Elena Rostova' },
    { id: 'A-02', date: '2026-07-01T16:45', area: 'Tax exemption', from: '–', to: 'Germany – Intra-EU reverse charge (DE-VAT-299104812)', reason: 'VAT ID verified', by: 'Marcus Vance' },
    { id: 'A-01', date: '2026-06-01T10:00', area: 'Tax exemption', from: '–', to: 'United States – Reseller (US-RESALE-884920)', reason: 'Resale certificate received', by: 'Marcus Vance' },
  ];
}

export type ScenarioId = 'healthy' | 'over-limit' | 'missing-address';
export const SCENARIOS: { id: ScenarioId; label: string }[] = [
  { id: 'healthy', label: 'Healthy payer' },
  { id: 'over-limit', label: 'Over credit limit' },
  { id: 'missing-address', label: 'Missing payer address' },
];

export function buildPayer(scenario: ScenarioId): Payer {
  const finalLimit = scenario === 'over-limit' ? 10000 : 25000;
  const initialLimit = finalLimit - 5000;
  return {
    id: 'PAY-9100-01528',
    name: 'Brightline Events AP',
    email: PAYER_EMAIL,
    status: 'Active',
    creditLimit: finalLimit,
    discretionaryLimit: scenario === 'over-limit' ? 2500 : 0,
    profileClass: scenario === 'over-limit' ? 'High risk' : 'Default',
    address: scenario === 'missing-address' ? null : { ...BASE_ADDRESS },
    addressVerifiedOn: scenario === 'missing-address' ? undefined : '2026-08-14',
    createdOn: '2026-06-01',
    modifiedOn: '2026-10-12',
    invoices: INVOICES.map((i) => ({ ...i, paymentLinks: [...i.paymentLinks] })),
    ledger: ledger(initialLimit),
    taxExemptions: [
      { id: 'TX-1', region: 'United States', type: 'State sales tax exempt (reseller)', certificate: 'US-RESALE-884920', expiresOn: '2027-12-31' },
      { id: 'TX-2', region: 'Germany', type: 'Intra-EU reverse charge VAT', certificate: 'DE-VAT-299104812', expiresOn: '2027-06-30' },
    ],
    communications: COMMUNICATIONS.map((c) => ({ ...c })),
    changeLog: [
      ...(scenario === 'over-limit'
        ? [
            { id: 'A-07', date: '2026-12-11T09:05', area: 'Discretionary credit' as ChangeArea, from: fmtUsd(0), to: fmtUsd(2500), reason: 'Approved order NP-586231245 above limit', by: 'Marcus Vance' },
            { id: 'A-06', date: '2026-12-03T11:20', area: 'Profile class' as ChangeArea, from: 'Default', to: 'High risk', reason: 'Two invoices overdue, credit limit exceeded', by: 'Marcus Vance' },
          ]
        : []),
      ...changeLog(initialLimit),
    ],
  };
}

// ---------- helpers ----------

export function fmtMoney(amount: number, currency: Currency = 'USD') {
  return `${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
}

export function fmtUsd(amount: number) {
  return fmtMoney(amount, 'USD');
}

export function fmtSigned(amount: number) {
  return `${amount >= 0 ? '+' : '−'}${fmtUsd(Math.abs(amount))}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function fmtDate(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function fmtDateTime(iso: string) {
  const time = iso.slice(11, 16);
  if (!time) return fmtDate(iso);
  const [h, min] = time.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${fmtDate(iso)}, ${h12}:${String(min).padStart(2, '0')} ${suffix}`;
}

export function daysBetween(fromIso: string, toIso: string) {
  const a = Date.UTC(...(fromIso.slice(0, 10).split('-').map(Number) as [number, number, number]));
  const b = Date.UTC(...(toIso.slice(0, 10).split('-').map(Number) as [number, number, number]));
  return Math.round((b - a) / 86400000);
}

export function addDays(iso: string, days: number) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function isPending(inv: Invoice) {
  return inv.status === 'Open' || inv.status === 'Overdue';
}

export function daysDueLabel(inv: Invoice): { label: string; tone: 'critical' | 'base' | 'subtle' } {
  if (!isPending(inv)) return { label: 'NA', tone: 'subtle' };
  const diff = daysBetween(TODAY, inv.dueOn);
  if (diff < 0) return { label: `${-diff} days overdue`, tone: 'critical' };
  if (diff === 0) return { label: 'Due today', tone: 'base' };
  return { label: `Due in ${diff} days`, tone: 'base' };
}

export function latestLink(inv: Invoice) {
  return inv.paymentLinks.length ? inv.paymentLinks[inv.paymentLinks.length - 1] : undefined;
}

export function linkState(inv: Invoice): 'none' | 'active' | 'expired' {
  const l = latestLink(inv);
  if (!l) return 'none';
  return daysBetween(TODAY, l.expiresOn) < 0 ? 'expired' : 'active';
}

export function storeLabel(id: StoreId) {
  return STORES.find((s) => s.id === id)?.label ?? id;
}

export function payerTotals(p: Payer) {
  const pending = p.invoices.filter(isPending);
  const openBalance = pending.reduce((s, i) => s + i.amount * FX_TO_USD[i.currency], 0);
  const overdue = p.invoices.filter((i) => i.status === 'Overdue');
  const overdueBalance = overdue.reduce((s, i) => s + i.amount * FX_TO_USD[i.currency], 0);
  const credited = p.ledger.filter((l) => l.type === 'Credited');
  const refunded = p.ledger.filter((l) => l.type === 'Refunded');
  const available = p.creditLimit - openBalance;
  const discretionaryUsed = available < 0 ? Math.min(-available, p.discretionaryLimit) : 0;
  return {
    pending,
    openBalance,
    overdue,
    overdueBalance,
    available,
    discretionaryUsed,
    discretionaryLeft: p.discretionaryLimit - discretionaryUsed,
    creditedTotal: credited.reduce((s, l) => s + l.amountUsd, 0),
    creditedCount: credited.length,
    refundedTotal: refunded.reduce((s, l) => s + l.amountUsd, 0),
    refundedCount: refunded.length,
  };
}

/** Ledger sorted newest first, with the available balance after each event. */
export function ledgerWithBalance(p: Payer) {
  const asc = [...p.ledger].sort((a, b) => a.date.localeCompare(b.date));
  let bal = 0;
  const withBal = asc.map((e) => {
    bal = Math.round((bal + e.amountUsd) * 100) / 100;
    return { ...e, balanceAfter: bal };
  });
  return withBal.reverse();
}

export function formatAddress(a: Address) {
  return [a.line1, a.line2, `${a.city}, ${a.region} ${a.postalCode}`, a.country].filter(Boolean).join(', ');
}

export function nowIso() {
  const t = new Date();
  return `${TODAY}T${String(t.getHours()).padStart(2, '0')}:${String(t.getMinutes()).padStart(2, '0')}`;
}
