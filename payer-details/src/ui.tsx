import { Badge, CopyInline, Text } from '@cimpress-ui/react';
import type { ReactNode } from 'react';
import type { InvoiceStatus, LedgerType, ProfileClass } from './data';

export function KV({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <Text as="span" variant="medium" tone="subtle">
        {label}
      </Text>
      <Text as="span" variant="medium">
        {children}
      </Text>
    </>
  );
}

export function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="kv-stacked">
      <Text as="span" variant="small" tone="subtle">
        {label}
      </Text>
      <Text as="span" variant="medium">
        {children}
      </Text>
    </div>
  );
}

export function Copy({ children }: { children: string }) {
  return <CopyInline>{children}</CopyInline>;
}

export function truncateMiddle(s: string, head = 6, tail = 5) {
  return s.length <= head + tail + 3 ? s : `${s.slice(0, head)}…${s.slice(-tail)}`;
}

const INVOICE_TONE: Record<InvoiceStatus, 'info' | 'critical' | 'success' | 'purple'> = {
  Open: 'info',
  Overdue: 'critical',
  Paid: 'success',
  Refunded: 'purple',
};

export function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <Badge tone={INVOICE_TONE[status]} size="small">
      {status}
    </Badge>
  );
}

const CLASS_TONE: Record<ProfileClass, 'indigo' | 'success' | 'warning' | 'critical' | 'pink'> = {
  New: 'indigo',
  Default: 'success',
  Caution: 'warning',
  'High risk': 'critical',
  Fraud: 'pink',
};

export function ProfileClassBadge({ cls, size = 'small' }: { cls: ProfileClass; size?: 'small' | 'medium' }) {
  return (
    <Badge tone={CLASS_TONE[cls]} size={size}>
      {cls}
    </Badge>
  );
}

const LEDGER_TONE: Record<LedgerType, 'base' | 'success' | 'info' | 'purple'> = {
  Consumed: 'base',
  Credited: 'success',
  Updated: 'info',
  Refunded: 'purple',
};

export function LedgerTypeBadge({ type }: { type: LedgerType }) {
  return (
    <Badge tone={LEDGER_TONE[type]} size="small">
      {type}
    </Badge>
  );
}
