import { useState, type ReactNode } from "react";
import {
  Badge,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  IconButton,
  Link,
  Menu,
  MenuItem,
  MenuRoot,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
} from '@cimpress-ui/react';
import {
  IconCheckCircleFill,
  IconClockHistory,
  IconMenuMoreVertical,
  IconPencil,
  IconShop,
} from '@cimpress-ui/react/icons';
import { useStore } from '../store';
import { COMPANY, fmtDate, fmtDateTime, fmtUsd, formatAddress, payerTotals, PROFILE_CLASSES } from '../data';
import { Copy, KV, ProfileClassBadge } from '../ui';
import { InvoicesTab } from './InvoicesTab';
import { ActivityTab, AddressTaxTab, CommunicationsTab, LedgerTab } from './OtherTabs';
import {
  AddressDialog,
  CreditLimitDialog,
  ProfileClassDialog,
  ProfileHistoryDialog,
  RemoveExemptionDialog,
  StatementDialog,
  TaxExemptionDialog,
  type DialogId,
} from './dialogs';

const TABS = ['invoices', 'ledger', 'address', 'communications', 'activity'] as const;

function Metric({
  label,
  value,
  tone,
  children,
  footer,
}: {
  label: string;
  value: string;
  tone?: 'critical' | 'success' | 'base';
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card>
      <CardContent>
        <div className="metric">
          <Text as="span" variant="small-semibold" tone="subtle">
            {label}
          </Text>
          <Text as="span" variant="title-4" tone={tone ?? 'base'}>
            {value}
          </Text>
          {children}
          {footer && <div className="metric-footer">{footer}</div>}
        </div>
      </CardContent>
    </Card>
  );
}

function SummaryStrip() {
  const { payer } = useStore();
  const t = payerTotals(payer);

  return (
    <div className="summary-strip">
      <Metric label="Credit limit" value={fmtUsd(t.available)} tone={t.available < 0 ? 'critical' : 'base'}>
        <Text as="span" variant="small" tone="subtle">
          {`available of ${fmtUsd(payer.creditLimit)}`}
        </Text>
      </Metric>

      <Metric label="Unpaid invoices total" value={fmtUsd(t.openBalance)}>
        <Text as="span" variant="small" tone="subtle">
          {`${t.pending.length} pending invoices`}
        </Text>
        {t.overdue.length > 0 && (
          <Text as="span" variant="small-semibold" tone="critical">
            {`${fmtUsd(t.overdueBalance)} overdue (${t.overdue.length})`}
          </Text>
        )}
      </Metric>

      <Metric label="Discretionary balance" value={fmtUsd(t.discretionaryLeft)}>
        <Text as="span" variant="small" tone="subtle">
          {payer.discretionaryLimit > 0
            ? `${fmtUsd(t.discretionaryUsed)} used of ${fmtUsd(payer.discretionaryLimit)} approved above the limit`
            : 'No extra credit approved above the limit'}
        </Text>
      </Metric>

      <Metric label="Paid and refunded" value={fmtUsd(t.creditedTotal)}>
        <Text as="span" variant="small" tone="subtle">
          {`Refunded: ${fmtUsd(t.refundedTotal)}`}
        </Text>
      </Metric>
    </div>
  );
}

function PayerSidebar({ open, goTo }: { open: (d: DialogId) => void; goTo: (t: string) => void }) {
  const { payer } = useStore();
  const cls = PROFILE_CLASSES.find((c) => c.id === payer.profileClass)!;
  const classChanges = payer.changeLog.filter((c) => c.area === 'Profile class');

  return (
    <div className="side-column">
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
                <MenuItem onAction={() => open('statement')}>Get account statement</MenuItem>
                <MenuItem onAction={() => open('credit-limit')}>Edit credit limit</MenuItem>
                <MenuItem onAction={() => open('profile-class')}>Change profile class</MenuItem>
                <MenuItem onAction={() => open('address')}>{payer.address ? 'Edit payer address' : 'Add payer address'}</MenuItem>
                <MenuItem onAction={() => open('tax-new')}>Add tax exemption</MenuItem>
              </Menu>
            </MenuRoot>
          }
        />
        <CardContent>
          <div className="kv">
            <KV label="Payer ID:">
              <Copy>{payer.id}</Copy>
            </KV>
            <KV label="Status:">
              <Badge tone="success" size="small">
                {payer.status}
              </Badge>
            </KV>
            <KV label="Created:">{fmtDate(payer.createdOn)}</KV>
            <KV label="Last modified:">{fmtDate(payer.modifiedOn)}</KV>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Profile class"
          tools={
            <Tooltip label="Profile class history">
              <IconButton
                variant="tertiary"
                size="small"
                icon={<IconClockHistory />}
                aria-label="Profile class history"
                onPress={() => open('profile-history')}
              />
            </Tooltip>
          }
        />
        <CardContent>
          <Stack gap={8}>
            <div>
              <ProfileClassBadge cls={payer.profileClass} size="medium" />
            </div>
            <Text as="p" variant="medium">
              {cls.definition}
            </Text>
            <Text as="p" variant="small" tone="subtle">
              {cls.effect}
            </Text>
            {classChanges[0] && (
              <Text as="p" variant="small" tone="subtle">
                {`Changed ${fmtDateTime(classChanges[0].date)} by ${classChanges[0].by}`}
              </Text>
            )}
            <div>
              <Button variant="secondary" size="small" iconStart={<IconPencil />} onPress={() => open('profile-class')}>
                Change class
              </Button>
            </div>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Payer address" />
        <CardContent>
          <Stack gap={8}>
            {payer.address ? (
              <Text as="p" variant="medium">
                {formatAddress(payer.address)}
              </Text>
            ) : (
              <Text as="p" variant="medium" tone="critical">
                Missing. PoBA invoices need a payer address.
              </Text>
            )}
            <Link href="#" onPress={() => goTo('address')}>
              {payer.address ? 'View address and tax exemptions' : 'Add address'}
            </Link>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardHeader title="Associated companies (1)" />
        <CardContent>
          <Stack gap={8} direction="horizontal" align="center">
            <IconShop tone="subtle" />
            <Link href="#/company">{COMPANY.name}</Link>
          </Stack>
        </CardContent>
      </Card>
    </div>
  );
}

export function PayerPage({ tab }: { tab: string }) {
  const { payer } = useStore();
  const t = payerTotals(payer);
  const [dialog, setDialog] = useState<DialogId | null>(null);
  const selectedTab = (TABS as readonly string[]).includes(tab) ? tab : 'invoices';
  const goTo = (k: string) => {
    window.location.hash = `/payer?tab=${k}`;
  };
  const close = () => setDialog(null);
  const exemptionId = dialog?.startsWith('tax-') ? dialog.split(':')[1] : undefined;
  const exemption = payer.taxExemptions.find((x) => x.id === exemptionId);

  return (
    <div className="page">
      <Breadcrumbs>
        <BreadcrumbItem href="#/company">Dashboard</BreadcrumbItem>
        <BreadcrumbItem href="#/company">{COMPANY.name}</BreadcrumbItem>
        <BreadcrumbItem href="#/payer">{payer.name}</BreadcrumbItem>
      </Breadcrumbs>

      <div className="layout narrow">
        <PayerSidebar open={setDialog} goTo={goTo} />

        <Stack gap={16}>
          {!payer.address && (
            <Callout
              tone="critical"
              title="Payer address is missing"
              actions={
                <Button size="small" onPress={() => setDialog('address')}>
                  Add address
                </Button>
              }
            >
              PoBA invoices use the payer address as the billing address. Add it before the next PoBA order is invoiced.
            </Callout>
          )}
          {t.available < 0 && (
            <Callout
              tone="warning"
              title="Credit limit exceeded"
              actions={
                <Button size="small" variant="secondary" onPress={() => setDialog('credit-limit')}>
                  Edit credit limit
                </Button>
              }
            >
              {`Unpaid invoices total is ${fmtUsd(-t.available)} over the limit. ${fmtUsd(t.discretionaryUsed)} of discretionary credit is in use. New PoBA orders need credit approval.`}
            </Callout>
          )}

          <SummaryStrip />

          <Tabs aria-label="Payer sections" selectedKey={selectedTab} onSelectionChange={(k) => goTo(String(k))}>
            <TabList>
              <Tab id="invoices" badge={<Badge size="small">{t.pending.length}</Badge>}>
                Invoices
              </Tab>
              <Tab id="ledger" badge={<Badge size="small">{payer.ledger.length}</Badge>}>
                Balance ledger
              </Tab>
              <Tab id="address">Address and tax exemptions</Tab>
              <Tab id="communications">Communications</Tab>
              <Tab id="activity">Activity log</Tab>
            </TabList>
            <TabPanels>
              <TabPanel id="invoices">
                <div className="tab-content">
                  <InvoicesTab />
                </div>
              </TabPanel>
              <TabPanel id="ledger">
                <div className="tab-content">
                  <LedgerTab />
                </div>
              </TabPanel>
              <TabPanel id="address">
                <div className="tab-content">
                  <AddressTaxTab open={setDialog} />
                </div>
              </TabPanel>
              <TabPanel id="communications">
                <div className="tab-content">
                  <CommunicationsTab />
                </div>
              </TabPanel>
              <TabPanel id="activity">
                <div className="tab-content">
                  <ActivityTab />
                </div>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </Stack>
      </div>

      {dialog === 'credit-limit' && <CreditLimitDialog isOpen onClose={close} />}
      {dialog === 'profile-class' && <ProfileClassDialog isOpen onClose={close} />}
      {dialog === 'profile-history' && <ProfileHistoryDialog isOpen onClose={close} />}
      {dialog === 'address' && <AddressDialog isOpen onClose={close} />}
      {dialog === 'statement' && <StatementDialog isOpen onClose={close} />}
      {(dialog === 'tax-new' || dialog?.startsWith('tax-edit:')) && (
        <TaxExemptionDialog isOpen onClose={close} exemption={dialog === 'tax-new' ? undefined : exemption} />
      )}
      {dialog?.startsWith('tax-remove:') && <RemoveExemptionDialog isOpen onClose={close} exemption={exemption} />}
    </div>
  );
}
