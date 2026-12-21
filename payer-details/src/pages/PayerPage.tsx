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
  ProgressBar,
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
  IconFileText,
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

function SummaryStrip({ open, goTo }: { open: (d: DialogId) => void; goTo: (t: string) => void }) {
  const { payer } = useStore();
  const t = payerTotals(payer);
  const usedPct = Math.min(100, Math.round((t.openBalance / payer.creditLimit) * 100));
  const lastLimitChange = payer.changeLog.find((c) => c.area === 'Credit limit');

  return (
    <div className="summary-strip">
      <Metric
        label="Credit limit"
        value={fmtUsd(payer.creditLimit)}
        footer={
          <Stack gap={4}>
            {lastLimitChange && (
              <Text as="span" variant="small" tone="subtle">
                {`Changed ${fmtDate(lastLimitChange.date)} by ${lastLimitChange.by}`}
              </Text>
            )}
            <div>
              <Button variant="tertiary" size="small" iconStart={<IconPencil />} onPress={() => open('credit-limit')}>
                Edit limit
              </Button>
            </div>
          </Stack>
        }
      >
        <Text as="span" variant="small" tone="subtle">
          Shared across all stores
        </Text>
      </Metric>

      <Metric label="Available credit" value={fmtUsd(t.available)} tone={t.available < 0 ? 'critical' : 'success'}>
        <ProgressBar
          aria-label="Credit used"
          value={usedPct}
          tone={usedPct >= 100 ? 'critical' : usedPct >= 80 ? 'warning' : 'success'}
          showValue={false}
          marginTop={4}
        />
        <Text as="span" variant="small" tone="subtle">
          {t.available < 0 ? `${fmtUsd(-t.available)} over the limit` : `${usedPct}% of the limit used`}
        </Text>
      </Metric>

      <Metric
        label="Open balance"
        value={fmtUsd(t.openBalance)}
        footer={
          <Link href="#" onPress={() => goTo('invoices')}>
            View invoices
          </Link>
        }
      >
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

      <Metric
        label="Paid and refunded"
        value={fmtUsd(t.creditedTotal)}
        tone="base"
        footer={
          <Link href="#" onPress={() => goTo('ledger')}>
            View balance ledger
          </Link>
        }
      >
        <Text as="span" variant="small" tone="subtle">
          {`Paid across ${t.creditedCount} ledger event${t.creditedCount === 1 ? '' : 's'}`}
        </Text>
        <Text as="span" variant="small" tone="subtle">
          {`${fmtUsd(t.refundedTotal)} refunded across ${t.refundedCount} event${t.refundedCount === 1 ? '' : 's'}`}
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

      <Stack gap={16} marginTop={16}>
        <Stack gap={16} direction="horizontal" justify="space-between" align="center">
          <Stack gap={4}>
            <Stack gap={8} direction="horizontal" align="center">
              <Text as="h1" variant="title-3">
                {payer.name}
              </Text>
              <ProfileClassBadge cls={payer.profileClass} size="medium" />
            </Stack>
            <Text as="p" variant="medium" tone="subtle">
              {`Pay on billing account (PoBA) payer · ${payer.id}`}
            </Text>
          </Stack>
          <Stack gap={8} direction="horizontal" align="center">
            <Button variant="secondary" iconStart={<IconFileText />} onPress={() => setDialog('statement')}>
              Get account statement
            </Button>
            <MenuRoot>
              <IconButton variant="secondary" icon={<IconMenuMoreVertical />} aria-label="More payer actions" />
              <Menu aria-label="More payer actions" align="end">
                <MenuItem onAction={() => setDialog('credit-limit')}>Edit credit limit</MenuItem>
                <MenuItem onAction={() => setDialog('profile-class')}>Change profile class</MenuItem>
                <MenuItem onAction={() => setDialog('address')}>{payer.address ? 'Edit payer address' : 'Add payer address'}</MenuItem>
                <MenuItem onAction={() => setDialog('tax-new')}>Add tax exemption</MenuItem>
              </Menu>
            </MenuRoot>
          </Stack>
        </Stack>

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
            {`The open balance is ${fmtUsd(-t.available)} over the limit. ${fmtUsd(t.discretionaryUsed)} of discretionary credit is in use. New PoBA orders need credit approval.`}
          </Callout>
        )}

        <SummaryStrip open={setDialog} goTo={goTo} />
      </Stack>

      <div className="layout narrow">
        <PayerSidebar open={setDialog} goTo={goTo} />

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
