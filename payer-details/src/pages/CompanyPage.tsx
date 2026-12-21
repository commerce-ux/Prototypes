import {
  BreadcrumbItem,
  Breadcrumbs,
  Card,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  Link,
  LinkButton,
  Menu,
  MenuItem,
  MenuRoot,
  SearchField,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Badge,
} from '@cimpress-ui/react';
import {
  IconArrowRight,
  IconCheckCircleFill,
  IconMenuMoreVertical,
  IconUser,
  IconWarning,
} from '@cimpress-ui/react/icons';
import { useStore } from '../store';
import { ASSOCIATED_CUSTOMERS, COMPANY, fmtDate, fmtMoney, fmtUsd, formatAddress, ORDERS, payerTotals } from '../data';
import { Copy, KV, ProfileClassBadge, Stat, truncateMiddle } from '../ui';

export function PayerSummaryCard() {
  const { payer } = useStore();
  const t = payerTotals(payer);

  return (
    <Card>
      <CardHeader
        title={
          <Stack gap={4} direction="horizontal" align="center">
            <span>{payer.name}</span>
            <IconCheckCircleFill aria-label="Verified" tone="success" />
          </Stack>
        }
        description={<Copy>{payer.email}</Copy>}
        tools={
          <MenuRoot>
            <IconButton variant="tertiary" size="small" icon={<IconMenuMoreVertical />} aria-label="Payer actions" />
            <Menu aria-label="Payer actions" align="end">
              <MenuItem href="#/payer?tab=invoices">View payer details</MenuItem>
              <MenuItem href="#/payer?tab=address">View address and tax exemptions</MenuItem>
            </Menu>
          </MenuRoot>
        }
      />
      <CardContent>
        <Stack gap={12}>
          <div className="kv">
            <KV label="Payer ID:">
              <Copy>{payer.id}</Copy>
            </KV>
            <KV label="Profile class:">
              <ProfileClassBadge cls={payer.profileClass} />
            </KV>
            <KV label="Billing address:">
              {payer.address ? (
                formatAddress(payer.address)
              ) : (
                <Text as="span" variant="medium" tone="critical">
                  Missing
                </Text>
              )}
            </KV>
          </div>

          {t.pending.length > 0 && (
            <Link href="#/payer?tab=invoices" iconStart={<IconWarning />}>
              {`${t.pending.length} pending invoices${t.overdue.length ? ` (${t.overdue.length} overdue)` : ''}`}
            </Link>
          )}

          <Stack gap={8} direction="horizontal">
            <div className="panel-box" style={{ flex: 1 }}>
              <Stat label="Credit limit">{fmtUsd(payer.creditLimit)}</Stat>
            </div>
            <div className="panel-box" style={{ flex: 1 }}>
              <Stat label="Available credit">
                <Text as="span" variant="medium" tone={t.available < 0 ? 'critical' : 'base'}>
                  {fmtUsd(t.available)}
                </Text>
              </Stat>
            </div>
          </Stack>

          <LinkButton href="#/payer?tab=invoices" variant="secondary" fullWidth iconEnd={<IconArrowRight />}>
            View payer details
          </LinkButton>

          <Divider />
          <Stack gap={8} direction="horizontal" justify="space-between">
            <Text as="span" variant="small" tone="subtle">
              Created: {fmtDate(payer.createdOn)}
            </Text>
            <Text as="span" variant="small" tone="subtle">
              Last modified: {fmtDate(payer.modifiedOn)}
            </Text>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function CompanyCard() {
  return (
    <Card>
      <CardHeader
        title={
          <Stack gap={4} direction="horizontal" align="center">
            <span>{COMPANY.name}</span>
            <IconCheckCircleFill aria-label="Verified" tone="success" />
          </Stack>
        }
        tools={<IconButton variant="tertiary" size="small" icon={<IconMenuMoreVertical />} aria-label="Company actions" />}
      />
      <CardContent>
        <div className="kv">
          <KV label="Company ID:">
            <Copy>{truncateMiddle(COMPANY.id)}</Copy>
          </KV>
          <KV label="Primary contact:">{COMPANY.primaryContact}</KV>
          <KV label="Email:">
            <Copy>{COMPANY.email}</Copy>
          </KV>
        </div>
      </CardContent>
    </Card>
  );
}

function CustomerCard({ c }: { c: (typeof ASSOCIATED_CUSTOMERS)[number] }) {
  return (
    <Card>
      <CardHeader
        iconStart={<IconUser />}
        title={c.name}
        description={c.email}
        tools={<IconButton variant="tertiary" size="small" icon={<IconMenuMoreVertical />} aria-label="Customer actions" />}
      />
      <CardContent>
        <div className="kv">
          <KV label="Phone:">{c.phone}</KV>
          <KV label="Customer ID:">
            <Copy>{truncateMiddle(c.id, 10, 6)}</Copy>
          </KV>
        </div>
      </CardContent>
    </Card>
  );
}

function SectionLabel({ children }: { children: string }) {
  return (
    <Text as="h2" variant="small-semibold" tone="subtle" marginTop={8}>
      {children}
    </Text>
  );
}

function OrdersList() {
  return (
    <Stack gap={12}>
      <SearchField aria-label="Search orders" placeholder="Search" />
      {ORDERS.map((o) => (
        <Card key={o.id}>
          <CardHeader
            title={<Link href="#/company">{o.id}</Link>}
            description={`${o.items.length} item${o.items.length > 1 ? 's' : ''} · ${o.address} · ${fmtDate(o.date)}`}
            tools={
              <Text as="span" variant="medium-semibold">
                {fmtMoney(o.total, o.currency)}
              </Text>
            }
          />
          <CardContent>
            <Stack gap={12}>
              {o.items.map((it) => (
                <div key={it.sku} className="order-item">
                  <div className="thumb" aria-hidden />
                  <Stack gap={2}>
                    <Stack gap={8} direction="horizontal" align="center">
                      <Text as="span" variant="medium-semibold">
                        {it.name}
                      </Text>
                      <Badge size="small" tone={it.status === 'Delivered' ? 'success' : 'info'}>
                        {it.status}
                      </Badge>
                    </Stack>
                    <Text as="span" variant="small" tone="subtle">
                      {it.sku} · {it.qty} units
                    </Text>
                  </Stack>
                </div>
              ))}
            </Stack>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}

export function CompanyPage() {
  return (
    <div className="page">
      <Breadcrumbs>
        <BreadcrumbItem href="#/company">Dashboard</BreadcrumbItem>
        <BreadcrumbItem href="#/company">{COMPANY.name}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="layout">
        <div className="side-column">
          <SectionLabel>Company details</SectionLabel>
          <CompanyCard />
          <SectionLabel>Payer details</SectionLabel>
          <PayerSummaryCard />
          <SectionLabel>{`${ASSOCIATED_CUSTOMERS.length} Associated customers`}</SectionLabel>
          {ASSOCIATED_CUSTOMERS.map((c) => (
            <CustomerCard key={c.id} c={c} />
          ))}
        </div>

        <Tabs aria-label="Company sections" defaultSelectedKey="orders">
          <TabList>
            <Tab id="orders" badge={<Badge size="small">93</Badge>}>
              Orders
            </Tab>
            <Tab id="notes">Notes</Tab>
            <Tab id="quotes">Quotes</Tab>
            <Tab id="cases">Cases</Tab>
            <Tab id="addresses">Addresses</Tab>
          </TabList>
          <TabPanels>
            <TabPanel id="orders">
              <div className="tab-content">
                <OrdersList />
              </div>
            </TabPanel>
            {['notes', 'quotes', 'cases', 'addresses'].map((k) => (
              <TabPanel key={k} id={k}>
                <div className="tab-content">
                  <Text as="p" tone="subtle">
                    Not part of this prototype.
                  </Text>
                </div>
              </TabPanel>
            ))}
          </TabPanels>
        </Tabs>
      </div>
    </div>
  );
}
