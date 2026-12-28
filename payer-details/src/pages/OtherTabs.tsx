import { useMemo, useState } from 'react';
import {
  Badge,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  Disclosure,
  IconButton,
  Menu,
  MenuItem,
  MenuRoot,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Table,
  TableBody,
  TableBodyCell,
  TableBodyRow,
  TableContainer,
  TableEmptyState,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  Text,
  ToggleButton,
  ToggleButtonGroup,
} from '@cimpress-ui/react';
import { IconAdd, IconCheckCircleFill, IconGlobe, IconMenuMoreVertical, IconPencil, IconPinMap, IconWarning } from '@cimpress-ui/react/icons';
import { useStore } from '../store';
import {
  daysBetween,
  fmtDate,
  fmtDateTime,
  fmtSigned,
  fmtUsd,
  ledgerWithBalance,
  TODAY,
  type ChangeArea,
  type LedgerType,
} from '../data';
import { LedgerTypeBadge } from '../ui';
import { CommStatusBadge } from './InvoicesTab';
import type { DialogId } from './dialogs';

type Open = (d: DialogId) => void;

const LEDGER_TYPES: LedgerType[] = ['Consumed', 'Credited', 'Updated', 'Refunded'];

export function LedgerTab() {
  const { payer } = useStore();
  const [types, setTypes] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState('');
  const all = useMemo(() => ledgerWithBalance(payer), [payer]);
  const rows = all.filter(
    (e) =>
      (types.size === 0 || types.has(e.type)) &&
      (!query || [e.reference, e.invoice ?? '', e.reason, e.performedBy].some((v) => v.toLowerCase().includes(query.toLowerCase()))),
  );

  return (
    <Stack gap={16}>
      <div className="toolbar">
        <div className="grow">
          <SearchField aria-label="Search ledger" placeholder="Search by order, invoice, reference or agent" value={query} onChange={setQuery} />
        </div>
        <ToggleButtonGroup
          aria-label="Event type"
          selectionMode="multiple"
          selectedKeys={types}
          onSelectionChange={(k) => setTypes(new Set([...k].map(String)))}
        >
          {LEDGER_TYPES.map((t) => (
            <ToggleButton key={t} value={t}>
              {`${t} (${all.filter((e) => e.type === t).length})`}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
      </div>

      <TableContainer>
        <Table aria-label="Balance ledger">
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell columnKey="date">Date</TableHeaderCell>
              <TableHeaderCell columnKey="type">Event</TableHeaderCell>
              <TableHeaderCell columnKey="ref">Reference</TableHeaderCell>
              <TableHeaderCell columnKey="store">Store</TableHeaderCell>
              <TableHeaderCell columnKey="reason">Reason</TableHeaderCell>
              <TableHeaderCell columnKey="by">Performed by</TableHeaderCell>
              <TableHeaderCell columnKey="amount" columnContentAlignment="end">
                Change (USD)
              </TableHeaderCell>
              <TableHeaderCell columnKey="balance" columnContentAlignment="end">
                Available after
              </TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableEmptyState title="No balance changes found" description="Change the search or event type filter." />
            ) : (
              rows.map((e) => (
                <TableBodyRow key={e.id}>
                  <TableBodyCell columnKey="date">
                    <span className="nowrap">{fmtDateTime(e.date)}</span>
                  </TableBodyCell>
                  <TableBodyCell columnKey="type">
                    <LedgerTypeBadge type={e.type} />
                  </TableBodyCell>
                  <TableBodyCell columnKey="ref">
                    <Stack gap={2}>
                      <Text as="span" variant="medium">
                        <span className="nowrap">{e.invoice ?? e.reference}</span>
                      </Text>
                      {e.invoice && (
                        <Text as="span" variant="small" tone="subtle">
                          {e.reference}
                        </Text>
                      )}
                    </Stack>
                  </TableBodyCell>
                  <TableBodyCell columnKey="store">
                    <span className="nowrap">{e.store}</span>
                  </TableBodyCell>
                  <TableBodyCell columnKey="reason">
                    <Stack gap={2}>
                      <Text as="span" variant="medium">
                        {e.reason}
                      </Text>
                      {e.original && (
                        <Text as="span" variant="small" tone="subtle">
                          {`Original amount ${e.original}`}
                        </Text>
                      )}
                    </Stack>
                  </TableBodyCell>
                  <TableBodyCell columnKey="by">{e.performedBy}</TableBodyCell>
                  <TableBodyCell columnKey="amount">
                    <Text as="span" variant="medium-semibold" tone={e.amountUsd >= 0 ? 'success' : 'base'}>
                      <span className="nowrap">{fmtSigned(e.amountUsd)}</span>
                    </Text>
                  </TableBodyCell>
                  <TableBodyCell columnKey="balance">
                    <Text as="span" variant="medium" tone={e.balanceAfter < 0 ? 'critical' : 'base'}>
                      <span className="nowrap">{fmtUsd(e.balanceAfter)}</span>
                    </Text>
                  </TableBodyCell>
                </TableBodyRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Text as="p" variant="small" tone="subtle">
        Amounts in other currencies are converted to USD at the rate on the day of the event.
      </Text>
    </Stack>
  );
}

function ChangeHistory({ area }: { area: ChangeArea }) {
  const { payer } = useStore();
  const rows = payer.changeLog.filter((c) => c.area === area);
  return (
    <Disclosure title={`Change history (${rows.length})`} variant="subtle">
      {rows.length === 0 ? (
        <Text as="p" tone="subtle">
          No changes yet.
        </Text>
      ) : (
        <div className="timeline">
          {rows.map((r) => (
            <div key={r.id} className="timeline-item">
              <Stack gap={2}>
                <Text as="span" variant="small" tone="subtle">
                  {`${fmtDateTime(r.date)} · ${r.by}`}
                </Text>
                <Text as="span" variant="medium">
                  {r.to}
                </Text>
                {r.from !== '–' && (
                  <Text as="span" variant="small" tone="subtle" textDecoration="strikethrough">
                    {r.from}
                  </Text>
                )}
                <Text as="span" variant="small" tone="subtle">
                  {`Reason: ${r.reason}`}
                </Text>
              </Stack>
            </div>
          ))}
        </div>
      )}
    </Disclosure>
  );
}

export function AddressTaxTab({ open }: { open: Open }) {
  const { payer } = useStore();
  const a = payer.address;

  return (
    <div className="two-cards">
      <Card>
        <CardHeader
          iconStart={<IconPinMap />}
          title="Payer address"
          description="Used as the billing address on all PoBA invoices"
          tools={
            a ? (
              <Button variant="secondary" size="small" iconStart={<IconPencil />} onPress={() => open('address')}>
                Edit
              </Button>
            ) : null
          }
        />
        <CardContent>
          <Stack gap={16}>
            {a ? (
              <>
                <div className="panel-box">
                  <Stack gap={8}>
                    <Stack gap={8} direction="horizontal" justify="space-between" align="center">
                      <Badge tone="success" size="small" iconStart={<IconCheckCircleFill />}>
                        Verified
                      </Badge>
                      {payer.addressVerifiedOn && (
                        <Text as="span" variant="small" tone="subtle">
                          {`Last verified ${fmtDate(payer.addressVerifiedOn)}`}
                        </Text>
                      )}
                    </Stack>
                    <Text as="p" variant="body-semibold">
                      {a.name}
                    </Text>
                    <Text as="p">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ''}
                      <br />
                      {`${a.city}, ${a.region} ${a.postalCode}`}
                      <br />
                      {a.country}
                    </Text>
                    <Text as="p" variant="medium">
                      <Text as="span" variant="medium" tone="subtle">
                        Payer email:{' '}
                      </Text>
                      {payer.email}
                    </Text>
                  </Stack>
                </div>
                <Callout tone="info">
                  PoBA orders always use this address as the billing address. Customers can't change it at checkout.
                </Callout>
              </>
            ) : (
              <>
              <Text as="p" variant="medium">
                <Text as="span" variant="medium" tone="subtle">
                  Payer email:{' '}
                </Text>
                {payer.email}
              </Text>
              <Callout
                tone="critical"
                title="Payer address is missing"
                actions={
                  <Button size="small" iconStart={<IconAdd />} onPress={() => open('address')}>
                    Add address
                  </Button>
                }
              >
                PoBA invoices need a payer address as the billing address. Add one so new invoices can be created correctly.
              </Callout>
              </>
            )}
            <ChangeHistory area="Address" />
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          iconStart={<IconGlobe />}
          title="Tax exemptions"
          description="0% tax is applied on orders from these regions"
          tools={
            <Button variant="secondary" size="small" iconStart={<IconAdd />} onPress={() => open('tax-new')}>
              Add exemption
            </Button>
          }
        />
        <CardContent>
          <Stack gap={16}>
            {payer.taxExemptions.length === 0 ? (
              <Text as="p" tone="subtle">
                This payer has no tax exemptions.
              </Text>
            ) : (
              <div>
                {payer.taxExemptions.map((t) => {
                  const days = daysBetween(TODAY, t.expiresOn);
                  const expiring = days <= 90;
                  return (
                    <div key={t.id} className="list-row">
                      <Stack gap={4}>
                        <Stack gap={8} direction="horizontal" align="center">
                          <Text as="span" variant="body-semibold">
                            {t.region}
                          </Text>
                          {days < 0 ? (
                            <Badge tone="critical" size="small">
                              Expired
                            </Badge>
                          ) : expiring ? (
                            <Badge tone="warning" size="small" iconStart={<IconWarning />}>
                              Expires soon
                            </Badge>
                          ) : (
                            <Badge tone="success" size="small">
                              Active
                            </Badge>
                          )}
                        </Stack>
                        <Text as="span" variant="medium">
                          {t.type}
                        </Text>
                        <Text as="span" variant="small" tone="subtle">
                          {`Certificate ${t.certificate} · Expires ${fmtDate(t.expiresOn)}`}
                        </Text>
                      </Stack>
                      <MenuRoot>
                        <IconButton variant="tertiary" size="small" icon={<IconMenuMoreVertical />} aria-label={`${t.region} exemption actions`} />
                        <Menu aria-label="Exemption actions" align="end">
                          <MenuItem onAction={() => open(`tax-edit:${t.id}`)}>Update</MenuItem>
                          <MenuItem onAction={() => open(`tax-remove:${t.id}`)}>Remove</MenuItem>
                        </Menu>
                      </MenuRoot>
                    </div>
                  );
                })}
              </div>
            )}
            <ChangeHistory area="Tax exemption" />
          </Stack>
        </CardContent>
      </Card>
    </div>
  );
}

export function CommunicationsTab() {
  const { payer } = useStore();
  const [type, setType] = useState<string>('all');
  const types = [...new Set(payer.communications.map((c) => c.type))];
  const filtered = payer.communications.filter((c) => type === 'all' || c.type === type);
  const upcoming = filtered.filter((c) => c.planned).sort((a, b) => a.date.localeCompare(b.date));
  const past = filtered.filter((c) => !c.planned).sort((a, b) => b.date.localeCompare(a.date));

  const table = (rows: typeof past, label: string, planned: boolean) => (
    <TableContainer>
      <Table aria-label={label}>
        <TableHeader>
          <TableHeaderRow>
            <TableHeaderCell columnKey="date">{planned ? 'Planned for' : 'Sent on'}</TableHeaderCell>
            <TableHeaderCell columnKey="type">Type</TableHeaderCell>
            <TableHeaderCell columnKey="channel">Channel</TableHeaderCell>
            <TableHeaderCell columnKey="to">Recipient</TableHeaderCell>
            <TableHeaderCell columnKey="inv">Invoices</TableHeaderCell>
            <TableHeaderCell columnKey="by">Sent by</TableHeaderCell>
            <TableHeaderCell columnKey="status">Status</TableHeaderCell>
          </TableHeaderRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableEmptyState title={planned ? 'Nothing planned' : 'No communications yet'} description="Emails and letters to the payer will show here." />
          ) : (
            rows.map((c) => (
              <TableBodyRow key={c.id}>
                <TableBodyCell columnKey="date">
                  <span className="nowrap">{fmtDateTime(c.date)}</span>
                </TableBodyCell>
                <TableBodyCell columnKey="type">{c.type}</TableBodyCell>
                <TableBodyCell columnKey="channel">{c.channel}</TableBodyCell>
                <TableBodyCell columnKey="to">{c.recipient}</TableBodyCell>
                <TableBodyCell columnKey="inv">{c.invoices.length ? c.invoices.join(', ') : '–'}</TableBodyCell>
                <TableBodyCell columnKey="by">{c.sentBy}</TableBodyCell>
                <TableBodyCell columnKey="status">
                  <CommStatusBadge status={c.status} />
                </TableBodyCell>
              </TableBodyRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );

  return (
    <Stack gap={24}>
      <div className="toolbar">
        <Select label="Type" value={type} onChange={(k) => setType(k as string)}>
          {[
            <SelectItem key="all" id="all">
              All types
            </SelectItem>,
            ...types.map((t) => (
              <SelectItem key={t} id={t}>
                {t}
              </SelectItem>
            )),
          ]}
        </Select>
      </div>
      <Stack gap={12}>
        <Text as="h3" variant="title-6">
          {`Upcoming (${upcoming.length})`}
        </Text>
        {table(upcoming, 'Upcoming communications', true)}
      </Stack>
      <Stack gap={12}>
        <Text as="h3" variant="title-6">
          {`Past (${past.length})`}
        </Text>
        {table(past, 'Past communications', false)}
      </Stack>
    </Stack>
  );
}

const AREAS: ChangeArea[] = ['Credit limit', 'Discretionary credit', 'Profile class', 'Address', 'Tax exemption'];

export function ActivityTab() {
  const { payer } = useStore();
  const [area, setArea] = useState<string>('all');
  const rows = payer.changeLog.filter((c) => area === 'all' || c.area === area);
  return (
    <Stack gap={16}>
      <div className="toolbar">
        <Select label="Change" value={area} onChange={(k) => setArea(k as string)}>
          {[
            <SelectItem key="all" id="all">
              All changes
            </SelectItem>,
            ...AREAS.map((a) => (
              <SelectItem key={a} id={a}>
                {a}
              </SelectItem>
            )),
          ]}
        </Select>
      </div>
      <TableContainer>
        <Table aria-label="Activity log">
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell columnKey="date">Date</TableHeaderCell>
              <TableHeaderCell columnKey="area">Change</TableHeaderCell>
              <TableHeaderCell columnKey="from">Old value</TableHeaderCell>
              <TableHeaderCell columnKey="to">New value</TableHeaderCell>
              <TableHeaderCell columnKey="reason">Reason</TableHeaderCell>
              <TableHeaderCell columnKey="by">Changed by</TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableEmptyState title="No changes found" description="Choose another change type." />
            ) : (
              rows.map((r) => (
                <TableBodyRow key={r.id}>
                  <TableBodyCell columnKey="date">
                    <span className="nowrap">{fmtDateTime(r.date)}</span>
                  </TableBodyCell>
                  <TableBodyCell columnKey="area">{r.area}</TableBodyCell>
                  <TableBodyCell columnKey="from">{r.from}</TableBodyCell>
                  <TableBodyCell columnKey="to">{r.to}</TableBodyCell>
                  <TableBodyCell columnKey="reason">{r.reason}</TableBodyCell>
                  <TableBodyCell columnKey="by">{r.by}</TableBodyCell>
                </TableBodyRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
      <Text as="p" variant="small" tone="subtle">
        Only credit agents can make these changes. Every change is saved with the agent's name and reason.
      </Text>
    </Stack>
  );
}
