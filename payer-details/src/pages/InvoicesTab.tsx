import { useMemo, useState, type ReactNode } from "react";
import {
  Badge,
  Button,
  Callout,
  DatePicker,
  Divider,
  Drawer,
  DrawerActions,
  DrawerBody,
  IconButton,
  Link,
  NumberField,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Table,
  TableAllRowsSelector,
  TableBody,
  TableBodyCell,
  TableBodyRow,
  TableContainer,
  TableEmptyState,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRowSelector,
  Text,
  TextField,
  Tooltip,
  toastQueue,
  UNSTABLE_VisuallyHidden,
} from "@cimpress-ui/react";
import type { CalendarDate } from '@cimpress-ui/react/date';
import { IconCopy, IconDownload, IconEmail, IconExternalLink, IconView } from '@cimpress-ui/react/icons';
import { useStore } from '../store';
import {
  addDays,
  CURRENT_AGENT,
  daysBetween,
  daysDueLabel,
  fmtDate,
  fmtDateTime,
  fmtMoney,
  fmtSigned,
  fmtUsd,
  FX_TO_USD,
  isPending,
  latestLink,
  linkState,
  STORES,
  storeLabel,
  TODAY,
  type Currency,
  type Invoice,
  type InvoiceStatus,
} from '../data';
import { InvoiceStatusBadge, KV, LedgerTypeBadge } from '../ui';

const STATUSES: InvoiceStatus[] = ['Open', 'Overdue', 'Paid', 'Refunded'];
const CURRENCIES: Currency[] = ['USD', 'EUR', 'GBP'];

type SortKey = 'issuedOn' | 'dueOn' | 'amount';

function downloadPdf(id: string) {
  toastQueue.info(`Downloading ${id}.pdf`, { timeout: 3000 });
}

function PaymentLinkCell({ inv, onShare }: { inv: Invoice; onShare: () => void }) {
  if (!isPending(inv)) {
    return (
      <Text as="span" variant="medium" tone="subtle">
        NA
      </Text>
    );
  }
  const state = linkState(inv);
  const l = latestLink(inv);
  if (state === 'active' && l) {
    return (
      <Stack gap={2}>
        <Text as="span" variant="medium">
          <span className="nowrap">{`Shared ${fmtDate(l.sharedOn)}`}</span>
        </Text>
        <Text as="span" variant="small" tone="subtle">
          {`Expires ${fmtDate(l.expiresOn)}`}
        </Text>
      </Stack>
    );
  }
  return (
    <Stack gap={2}>
      <Link href="#" onPress={onShare}>
        {state === 'expired' ? 'Share again' : 'Share'}
      </Link>
      {state === 'expired' && l && (
        <Text as="span" variant="small" tone="critical">
          <span className="nowrap">{`Expired ${fmtDate(l.expiresOn)}`}</span>
        </Text>
      )}
    </Stack>
  );
}

export function InvoicesTab() {
  const { payer } = useStore();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<string>('all');
  const [currency, setCurrency] = useState<string>('all');
  const [store, setStore] = useState<string>('all');
  const [from, setFrom] = useState<CalendarDate | null>(null);
  const [to, setTo] = useState<CalendarDate | null>(null);
  const [min, setMin] = useState<number | null>(null);
  const [max, setMax] = useState<number | null>(null);
  const [sort, setSort] = useState<{ key: SortKey; dir: 'ascending' | 'descending' }>({ key: 'issuedOn', dir: 'descending' });
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [linkDrawer, setLinkDrawer] = useState<string[] | null>(null);
  const [detail, setDetail] = useState<string | null>(null);

  const reset = () => {
    setQuery('');
    setStatus('all');
    setCurrency('all');
    setStore('all');
    setFrom(null);
    setTo(null);
    setMin(null);
    setMax(null);
  };
  const hasFilters = query || status !== 'all' || currency !== 'all' || store !== 'all' || from || to || min !== null || max !== null;

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = payer.invoices.filter((i) => {
      if (q && ![i.id, i.order, i.assignedAgent ?? 'unassigned'].some((v) => v.toLowerCase().includes(q))) return false;
      if (status !== 'all' && i.status !== status) return false;
      if (currency !== 'all' && i.currency !== currency) return false;
      if (store !== 'all' && i.store !== store) return false;
      if (from && i.issuedOn < from.toString()) return false;
      if (to && i.issuedOn > to.toString()) return false;
      if (min !== null && i.amount < min) return false;
      if (max !== null && i.amount > max) return false;
      return true;
    });
    const val = (i: Invoice) => (sort.key === 'amount' ? i.amount * FX_TO_USD[i.currency] : i[sort.key]);
    return filtered.sort((a, b) => {
      const r = val(a) < val(b) ? -1 : val(a) > val(b) ? 1 : 0;
      return sort.dir === 'ascending' ? r : -r;
    });
  }, [payer.invoices, query, status, currency, store, from, to, min, max, sort]);

  const selectable = rows.filter(isPending);
  const selectedInvoices = payer.invoices.filter((i) => selected.has(i.id));
  const allSelected = selectable.length > 0 && selectable.every((i) => selected.has(i.id));
  const someSelected = selectable.some((i) => selected.has(i.id));

  const toggleSort = (key: SortKey) =>
    setSort((s) => ({ key, dir: s.key === key && s.dir === 'descending' ? 'ascending' : 'descending' }));

  const toggle = (id: string, value?: boolean) =>
    setSelected((s) => {
      const n = new Set(s);
      if (value ?? !n.has(id)) n.add(id);
      else n.delete(id);
      return n;
    });

  const sendSelected = () => {
    const currencies = new Set(selectedInvoices.map((i) => i.currency));
    if (currencies.size > 1) {
      toastQueue.critical('Select invoices in the same currency to send a payment link.');
      return;
    }
    setLinkDrawer(selectedInvoices.map((i) => i.id));
  };

  const pendingAll = payer.invoices.filter(isPending);

  return (
    <Stack gap={16}>
      <div className="toolbar">
        <div className="grow">
          <SearchField aria-label="Search invoices" placeholder="Search by order, invoice or agent" value={query} onChange={setQuery} />
        </div>
        <Button
          variant="secondary"
          iconStart={<IconEmail />}
          isDisabled={pendingAll.length === 0 ? { reason: 'There are no pending invoices.' } : false}
          onPress={() => setLinkDrawer(pendingAll.map((i) => i.id))}
        >
          Send payment link for pending invoices
        </Button>
      </div>

      <div className="filters">
        <Select label="Status" value={status} onChange={(k) => setStatus(k as string)}>
          {[
            <SelectItem key="all" id="all">
              All
            </SelectItem>,
            ...STATUSES.map((s) => (
              <SelectItem key={s} id={s}>
                {s}
              </SelectItem>
            )),
          ]}
        </Select>
        <Select label="Currency" value={currency} onChange={(k) => setCurrency(k as string)}>
          {[
            <SelectItem key="all" id="all">
              All
            </SelectItem>,
            ...CURRENCIES.map((c) => (
              <SelectItem key={c} id={c}>
                {c}
              </SelectItem>
            )),
          ]}
        </Select>
        <Select label="Store" value={store} onChange={(k) => setStore(k as string)}>
          {[
            <SelectItem key="all" id="all">
              All stores
            </SelectItem>,
            ...STORES.map((s) => (
              <SelectItem key={s.id} id={s.id}>
                {s.label}
              </SelectItem>
            )),
          ]}
        </Select>
        <DatePicker label="Issued from" value={from} onChange={setFrom} maxValue={to} />
        <DatePicker label="Issued to" value={to} onChange={setTo} minValue={from} />
        <NumberField label="Min amount" value={min} onChange={setMin} minValue={0} />
        <NumberField label="Max amount" value={max} onChange={setMax} minValue={0} />
      </div>

      <Stack gap={8} direction="horizontal" justify="space-between" align="center">
        <Text as="span" variant="medium" tone="subtle">
          {`Showing ${rows.length} of ${payer.invoices.length} invoices`}
        </Text>
        <Button variant="tertiary" size="small" onPress={reset} isDisabled={!hasFilters}>
          Reset filters
        </Button>
      </Stack>

      <TableContainer>
        <Table
          aria-label="PoBA invoices"
          rowSelectionMode="multiple"
          areAllRowsSelected={allSelected}
          areSomeRowsSelected={someSelected && !allSelected}
          onAllRowsSelectionToggle={(v) =>
            setSelected((s) => {
              const n = new Set(s);
              const on = v ?? !allSelected;
              selectable.forEach((i) => (on ? n.add(i.id) : n.delete(i.id)));
              return n;
            })
          }
        >
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell columnKey="select" columnWidth={48}>
                <TableAllRowsSelector aria-label="Select all pending invoices" />
              </TableHeaderCell>
              <TableHeaderCell columnKey="invoice">Invoice</TableHeaderCell>
              <TableHeaderCell columnKey="order">Order</TableHeaderCell>
              <TableHeaderCell
                columnKey="issued"
                sortOrder={sort.key === 'issuedOn' ? sort.dir : undefined}
                onSortOrderToggle={() => toggleSort('issuedOn')}
              >
                Issued on
              </TableHeaderCell>
              <TableHeaderCell
                columnKey="due"
                sortOrder={sort.key === 'dueOn' ? sort.dir : undefined}
                onSortOrderToggle={() => toggleSort('dueOn')}
              >
                Days due
              </TableHeaderCell>
              <TableHeaderCell columnKey="store">Store</TableHeaderCell>
              <TableHeaderCell
                columnKey="amount"
                columnContentAlignment="end"
                sortOrder={sort.key === 'amount' ? sort.dir : undefined}
                onSortOrderToggle={() => toggleSort('amount')}
              >
                Amount
              </TableHeaderCell>
              <TableHeaderCell columnKey="status">Status</TableHeaderCell>
              <TableHeaderCell columnKey="agent">Assigned agent</TableHeaderCell>
              <TableHeaderCell columnKey="link">Payment link</TableHeaderCell>
              <TableHeaderCell columnKey="actions" columnWidth={56}>
                <UNSTABLE_VisuallyHidden>Actions</UNSTABLE_VisuallyHidden>
              </TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableEmptyState
                title="No invoices match the filters"
                description="Change or reset the filters to see more invoices."
                action={
                  <Button variant="secondary" size="small" onPress={reset}>
                    Reset filters
                  </Button>
                }
              />
            ) : (
              rows.map((inv) => {
                const pending = isPending(inv);
                const due = daysDueLabel(inv);
                return (
                  <TableBodyRow
                    key={inv.id}
                    isSelected={pending ? selected.has(inv.id) : undefined}
                    onSelectionToggle={pending ? (v) => toggle(inv.id, v) : undefined}
                  >
                    <TableBodyCell columnKey="select">
                      {pending ? <TableRowSelector aria-label={`Select ${inv.id}`} /> : null}
                    </TableBodyCell>
                    <TableBodyCell columnKey="invoice">
                      <Stack gap={4} direction="horizontal" align="center">
                        <span className="nowrap">
                          <Link href="#" onPress={() => setDetail(inv.id)}>
                            {inv.id}
                          </Link>
                        </span>
                        <Tooltip label="Download PDF">
                          <IconButton
                            variant="tertiary"
                            size="small"
                            icon={<IconDownload />}
                            aria-label={`Download ${inv.id} PDF`}
                            onPress={() => downloadPdf(inv.id)}
                          />
                        </Tooltip>
                      </Stack>
                    </TableBodyCell>
                    <TableBodyCell columnKey="order">
                      <span className="nowrap">
                        <Link href="#/company">{inv.order}</Link>
                      </span>
                    </TableBodyCell>
                    <TableBodyCell columnKey="issued">
                      <span className="nowrap">{fmtDate(inv.issuedOn)}</span>
                    </TableBodyCell>
                    <TableBodyCell columnKey="due">
                      <Stack gap={2}>
                        <Text as="span" variant={due.tone === 'critical' ? 'medium-semibold' : 'medium'} tone={due.tone}>
                          {due.label}
                        </Text>
                        <Text as="span" variant="small" tone="subtle">
                          {pending ? `Due ${fmtDate(inv.dueOn)}` : `${inv.status} ${fmtDate(inv.settledOn ?? inv.dueOn)}`}
                        </Text>
                      </Stack>
                    </TableBodyCell>
                    <TableBodyCell columnKey="store">
                      <span className="nowrap">{storeLabel(inv.store)}</span>
                    </TableBodyCell>
                    <TableBodyCell columnKey="amount">
                      <span className="nowrap">{fmtMoney(inv.amount, inv.currency)}</span>
                    </TableBodyCell>
                    <TableBodyCell columnKey="status">
                      <InvoiceStatusBadge status={inv.status} />
                    </TableBodyCell>
                    <TableBodyCell columnKey="agent">
                      {inv.assignedAgent ? (
                        <span className="nowrap">{inv.assignedAgent}</span>
                      ) : (
                        <Stack gap={2}>
                          <Text as="span" variant="medium" tone="subtle">
                            Unassigned
                          </Text>
                          <Text as="span" variant="small" tone="subtle">
                            No agent working
                          </Text>
                        </Stack>
                      )}
                    </TableBodyCell>
                    <TableBodyCell columnKey="link">
                      <PaymentLinkCell inv={inv} onShare={() => setLinkDrawer([inv.id])} />
                    </TableBodyCell>
                    <TableBodyCell columnKey="actions">
                      <Tooltip label="View details">
                        <IconButton
                          variant="tertiary"
                          size="small"
                          icon={<IconView />}
                          aria-label={`View ${inv.id} details`}
                          onPress={() => setDetail(inv.id)}
                        />
                      </Tooltip>
                    </TableBodyCell>
                  </TableBodyRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {selected.size > 0 && (
        <div className="selection-bar">
          <Stack gap={16} direction="horizontal" align="center">
            <Text as="span" variant="medium-semibold">
              {`${selected.size} of ${pendingAll.length} pending invoices selected`}
            </Text>
            <Button variant="tertiary" size="small" onPress={() => setSelected(new Set())}>
              Clear selection
            </Button>
          </Stack>
          <Button variant="primary" iconStart={<IconEmail />} onPress={sendSelected}>
            Send payment link
          </Button>
        </div>
      )}

      {linkDrawer && (
        <PaymentLinkDrawer
          invoiceIds={linkDrawer}
          onClose={() => setLinkDrawer(null)}
          onSent={() => {
            setSelected(new Set());
            setLinkDrawer(null);
          }}
        />
      )}
      {detail && (
        <InvoiceDrawer
          invoiceId={detail}
          onClose={() => setDetail(null)}
          onSendLink={(id) => {
            setDetail(null);
            setLinkDrawer([id]);
          }}
        />
      )}
    </Stack>
  );
}

function PaymentLinkDrawer({ invoiceIds, onClose, onSent }: { invoiceIds: string[]; onClose: () => void; onSent: () => void }) {
  const { payer, sendPaymentLink } = useStore();
  const candidates = payer.invoices.filter((i) => invoiceIds.includes(i.id));
  const currencies = [...new Set(candidates.map((i) => i.currency))];
  const [currency, setCurrency] = useState<string>(currencies[0]);
  const [to, setTo] = useState(payer.email);
  const [cc, setCc] = useState(CURRENT_AGENT.email);
  const [isLoading, setIsLoading] = useState(false);

  const attached = candidates.filter((i) => i.currency === currency);
  const total = attached.reduce((s, i) => s + i.amount, 0);
  const withActive = attached.filter((i) => linkState(i) === 'active');
  const emailValid = /.+@.+\..+/.test(to);

  const send = () => {
    setIsLoading(true);
    setTimeout(() => {
      sendPaymentLink(
        attached.map((i) => i.id),
        to,
        cc || undefined,
      );
      toastQueue.success(`Payment link shared successfully on customer email (${to})${cc ? ` with cc email (${cc})` : ''}.`);
      onSent();
    }, 800);
  };

  return (
    <Drawer title="Send payment link" isOpen onOpenChange={(o) => !o && onClose()} size="medium">
      <DrawerBody>
        <Stack gap={16}>
          {currencies.length > 1 && (
            <RadioGroup
              label="Currency"
              description="One payment link can only include invoices in the same currency."
              value={currency}
              onChange={setCurrency}
              direction="horizontal"
            >
              {currencies.map((c) => (
                <Radio key={c} value={c}>
                  {`${c} (${candidates.filter((i) => i.currency === c).length})`}
                </Radio>
              ))}
            </RadioGroup>
          )}

          <Text as="h3" variant="medium-semibold">
            {`Pending invoices attached (${attached.length})`}
          </Text>
          <div>
            {attached.map((i) => {
              const due = daysDueLabel(i);
              return (
                <div key={i.id} className="list-row">
                  <Stack gap={2}>
                    <Text as="span" variant="medium">
                      {i.id}
                    </Text>
                    <Text as="span" variant="small" tone={due.tone}>
                      {`${due.label} · ${i.order}`}
                    </Text>
                  </Stack>
                  <Text as="span" variant="medium">
                    {fmtMoney(i.amount, i.currency)}
                  </Text>
                </div>
              );
            })}
          </div>
          <div className="panel-box subtle">
            <Stack gap={8} direction="horizontal" justify="space-between" align="center">
              <Text as="span" variant="medium-semibold">
                Total payment
              </Text>
              <Text as="span" variant="title-6">
                {fmtMoney(total, currency as Currency)}
              </Text>
            </Stack>
          </div>
          <Text as="p" variant="small" tone="warning">
            Fixed amount. The customer can't change this amount on the payment page.
          </Text>

          {withActive.length > 0 && (
            <Callout tone="warning" title="Some invoices already have an active link">
              {`${withActive.map((i) => i.id).join(', ')} ${withActive.length > 1 ? 'have' : 'has'} a link that hasn't expired. Sending a new link replaces it.`}
            </Callout>
          )}

          <Divider />
          <TextField
            label="Send to"
            type="email"
            isRequired
            value={to}
            onChange={setTo}
            description="Payer contact email"
            error={emailValid ? undefined : 'Enter a valid email address.'}
            isInvalid={!emailValid}
          />
          <TextField label="CC" type="email" value={cc} onChange={setCc} />
          <Text as="p" variant="small" tone="subtle">
            {`The link expires on ${fmtDate(addDays(TODAY, 14))} (14 days). The email is saved in the payer's communications.`}
          </Text>
        </Stack>
      </DrawerBody>
      <DrawerActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button variant="primary" isDisabled={!attached.length || !emailValid} isLoading={isLoading} loadingLabel="Sending" onPress={send}>
          Create link and send email
        </Button>
      </DrawerActions>
    </Drawer>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Stack gap={12}>
      <Text as="h3" variant="title-6">
        {title}
      </Text>
      {children}
    </Stack>
  );
}

function InvoiceDrawer({ invoiceId, onClose, onSendLink }: { invoiceId: string; onClose: () => void; onSendLink: (id: string) => void }) {
  const { payer } = useStore();
  const inv = payer.invoices.find((i) => i.id === invoiceId)!;
  const due = daysDueLabel(inv);
  const pending = isPending(inv);
  const events = payer.ledger.filter((e) => e.invoice === inv.id).sort((a, b) => b.date.localeCompare(a.date));
  const comms = payer.communications.filter((c) => c.invoices.includes(inv.id)).sort((a, b) => b.date.localeCompare(a.date));
  const links = [...inv.paymentLinks].reverse();
  const state = linkState(inv);

  return (
    <Drawer title={inv.id} isOpen onOpenChange={(o) => !o && onClose()} size="large">
      <DrawerBody>
        <Stack gap={24}>
          <Stack gap={8}>
            <Stack gap={8} direction="horizontal" align="center">
              <InvoiceStatusBadge status={inv.status} />
              <Text as="span" variant="medium-semibold" tone={due.tone}>
                {due.label}
              </Text>
            </Stack>
            <Text as="p" variant="title-3">
              {fmtMoney(inv.amount, inv.currency)}
            </Text>
            {inv.currency !== 'USD' && (
              <Text as="p" variant="small" tone="subtle">
                {`${fmtUsd(inv.amount * FX_TO_USD[inv.currency])} counted against the credit limit`}
              </Text>
            )}
          </Stack>

          <div className="kv">
            <KV label="Order">
              <Link href="#/company" iconEnd={<IconExternalLink />}>
                {inv.order}
              </Link>
            </KV>
            <KV label="Store">{storeLabel(inv.store)}</KV>
            <KV label="Issued on">{fmtDate(inv.issuedOn)}</KV>
            <KV label="Due on">{fmtDate(inv.dueOn)}</KV>
            {inv.settledOn && <KV label={inv.status === 'Paid' ? 'Paid on' : 'Refunded on'}>{fmtDate(inv.settledOn)}</KV>}
            <KV label="Assigned agent">{inv.assignedAgent ?? 'Unassigned (no agent working)'}</KV>
            <KV label="Billing address">{payer.address ? `${payer.address.name}, ${payer.address.city}` : 'Missing'}</KV>
          </div>

          <Divider />

          <Section title="Payment link">
            {links.length === 0 ? (
              <Text as="p" variant="medium" tone="subtle">
                {pending ? 'No payment link has been sent for this invoice yet.' : 'No payment link was sent for this invoice.'}
              </Text>
            ) : (
              <div className="timeline">
                {links.map((l, idx) => {
                  const expired = daysBetween(TODAY, l.expiresOn) < 0;
                  const paidHere = !pending && idx === 0 && inv.status === 'Paid';
                  return (
                    <div key={l.url} className="timeline-item">
                      <Stack gap={4}>
                        <Stack gap={8} direction="horizontal" align="center">
                          <Text as="span" variant="medium-semibold">
                            {`Shared on ${fmtDate(l.sharedOn)}`}
                          </Text>
                          {paidHere ? (
                            <Badge tone="success" size="small">
                              Paid
                            </Badge>
                          ) : expired ? (
                            <Badge tone="critical" size="small">
                              Expired
                            </Badge>
                          ) : idx === 0 ? (
                            <Badge tone="info" size="small">
                              Active
                            </Badge>
                          ) : (
                            <Badge size="small">Replaced</Badge>
                          )}
                        </Stack>
                        <Text as="span" variant="small" tone="subtle">
                          {`By ${l.sharedBy} to ${l.sentTo}${l.cc ? `, cc ${l.cc}` : ''}`}
                        </Text>
                        <Text as="span" variant="small" tone={expired && !paidHere ? 'critical' : 'subtle'}>
                          {`${expired ? 'Expired' : 'Expires'} on ${fmtDate(l.expiresOn)}`}
                        </Text>
                      </Stack>
                    </div>
                  );
                })}
              </div>
            )}
            {pending && (
              <Stack gap={8} direction="horizontal">
                <Button variant="secondary" size="small" iconStart={<IconEmail />} onPress={() => onSendLink(inv.id)}>
                  {state === 'none' ? 'Send payment link' : 'Send new link'}
                </Button>
                {state === 'active' && (
                  <Button
                    variant="tertiary"
                    size="small"
                    iconStart={<IconCopy />}
                    onPress={() => {
                      navigator.clipboard?.writeText(latestLink(inv)!.url);
                      toastQueue.success('Payment link copied.');
                    }}
                  >
                    Copy link
                  </Button>
                )}
              </Stack>
            )}
          </Section>

          <Divider />

          <Section title="Balance changes">
            {events.length === 0 ? (
              <Text as="p" tone="subtle">
                No balance changes.
              </Text>
            ) : (
              <div>
                {events.map((e) => (
                  <div key={e.id} className="list-row">
                    <Stack gap={4}>
                      <Stack gap={8} direction="horizontal" align="center">
                        <LedgerTypeBadge type={e.type} />
                        <Text as="span" variant="medium">
                          {e.reason}
                        </Text>
                      </Stack>
                      <Text as="span" variant="small" tone="subtle">
                        {`${fmtDateTime(e.date)} · ${e.reference} · ${e.performedBy}`}
                      </Text>
                    </Stack>
                    <Text as="span" variant="medium-semibold" tone={e.amountUsd >= 0 ? 'success' : 'base'}>
                      {fmtSigned(e.amountUsd)}
                    </Text>
                  </div>
                ))}
              </div>
            )}
          </Section>

          <Divider />

          <Section title="Emails and letters">
            {comms.length === 0 ? (
              <Text as="p" tone="subtle">
                The customer hasn't been contacted about this invoice.
              </Text>
            ) : (
              <div>
                {comms.map((c) => (
                  <div key={c.id} className="list-row">
                    <Stack gap={4}>
                      <Text as="span" variant="medium">
                        {`${c.type} · ${c.channel}`}
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        {`${c.planned ? 'Planned for' : 'Sent'} ${fmtDateTime(c.date)} · to ${c.recipient}`}
                      </Text>
                    </Stack>
                    <CommStatusBadge status={c.status} />
                  </div>
                ))}
              </div>
            )}
          </Section>
        </Stack>
      </DrawerBody>
      <DrawerActions>
        <Button variant="secondary" iconStart={<IconDownload />} onPress={() => downloadPdf(inv.id)}>
          Download PDF
        </Button>
        {pending && (
          <Button variant="primary" iconStart={<IconEmail />} onPress={() => onSendLink(inv.id)}>
            Send payment link
          </Button>
        )}
      </DrawerActions>
    </Drawer>
  );
}

export function CommStatusBadge({ status }: { status: string }) {
  const tone =
    status === 'Opened' || status === 'Delivered'
      ? 'success'
      : status === 'Bounced'
        ? 'critical'
        : status === 'Link expired'
          ? 'warning'
          : 'info';
  return (
    <Badge tone={tone} size="small">
      {status}
    </Badge>
  );
}
