import { useState } from 'react';
import {
  Button,
  Callout,
  Checkbox,
  CheckboxGroup,
  DatePicker,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  NumberField,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  Stack,
  Table,
  TableBody,
  TableBodyCell,
  TableBodyRow,
  TableContainer,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  Text,
  TextArea,
  TextField,
  toastQueue,
} from '@cimpress-ui/react';
import { parseDate, type CalendarDate } from '@cimpress-ui/react/date';
import { useStore } from '../store';
import {
  CURRENT_AGENT,
  fmtDate,
  fmtDateTime,
  fmtUsd,
  payerTotals,
  PROFILE_CLASSES,
  TODAY,
  type Address,
  type ProfileClass,
  type TaxExemption,
} from '../data';
import { ProfileClassBadge, Stat } from '../ui';

export type DialogId =
  | 'credit-limit'
  | 'profile-class'
  | 'profile-history'
  | 'address'
  | 'tax-new'
  | `tax-edit:${string}`
  | `tax-remove:${string}`
  | 'statement';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const LIMIT_REASONS = ['Annual review', 'Good payment history', 'Customer request', 'Risk reduction', 'Overdue invoices', 'Other'];

export function CreditLimitDialog({ isOpen, onClose }: DialogProps) {
  const { payer, updateCreditLimit } = useStore();
  const t = payerTotals(payer);
  const [limit, setLimit] = useState<number | null>(payer.creditLimit);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const newAvailable = (limit ?? 0) - t.openBalance;
  const unchanged = limit === payer.creditLimit;

  return (
    <ModalDialog title="Edit credit limit" isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="medium">
      <ModalDialogBody>
        <Stack gap={16}>
          <Stack gap={24} direction="horizontal">
            <Stat label="Current limit">{fmtUsd(payer.creditLimit)}</Stat>
            <Stat label="Unpaid invoices total">{fmtUsd(t.openBalance)}</Stat>
            <Stat label="Available after change">
              <Text as="span" variant="medium-semibold" tone={newAvailable < 0 ? 'critical' : 'success'}>
                {fmtUsd(newAvailable)}
              </Text>
            </Stat>
          </Stack>
          <NumberField
            label="New credit limit"
            isRequired
            value={limit}
            onChange={setLimit}
            minValue={0}
            step={500}
            formatOptions={{ style: 'currency', currency: 'USD' }}
            description="The limit applies across all stores. Invoices in other currencies count at their USD value."
          />
          {limit !== null && limit < t.openBalance && (
            <Callout tone="warning" title="New limit is lower than the unpaid invoices total">
              New PoBA orders from this payer will need credit approval until the balance is below the limit.
            </Callout>
          )}
          <Select label="Reason" isRequired value={reason} onChange={(k) => setReason(k as string)} placeholder="Select a reason">
            {LIMIT_REASONS.map((r) => (
              <SelectItem key={r} id={r}>
                {r}
              </SelectItem>
            ))}
          </Select>
          <TextArea label="Note" value={note} onChange={setNote} placeholder="Add details for the activity log" rows={3} />
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          isDisabled={limit === null || !reason || unchanged}
          onPress={() => {
            updateCreditLimit(limit!, note ? `${reason} – ${note}` : reason!);
            toastQueue.success(`Credit limit changed to ${fmtUsd(limit!)}.`);
            onClose();
          }}
        >
          Save limit
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

export function ProfileClassDialog({ isOpen, onClose }: DialogProps) {
  const { payer, changeProfileClass } = useStore();
  const [cls, setCls] = useState<string>(payer.profileClass);
  const [reason, setReason] = useState('');
  const selected = PROFILE_CLASSES.find((c) => c.id === cls);

  return (
    <ModalDialog title="Change profile class" isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="medium">
      <ModalDialogBody>
        <Stack gap={16}>
          <Text as="p" variant="medium" tone="subtle">
            The profile class is stored in Billing and controls how PoBA orders from this payer are handled.
          </Text>
          <RadioGroup label="Profile class" value={cls} onChange={setCls} isRequired>
            {PROFILE_CLASSES.map((c) => (
              <Radio key={c.id} value={c.id}>
                {`${c.id}${c.id === payer.profileClass ? ' (current)' : ''} – ${c.definition}`}
              </Radio>
            ))}
          </RadioGroup>
          {selected && (
            <Callout tone={cls === 'Fraud' || cls === 'High risk' ? 'warning' : 'info'} title={`Effect: ${selected.effect}`}>
              {cls === 'Fraud'
                ? 'The payer will not be able to place new PoBA orders. Open invoices are not affected.'
                : 'The change applies to new orders straight away.'}
            </Callout>
          )}
          <TextArea label="Reason" isRequired value={reason} onChange={setReason} rows={3} placeholder="Why is the class changing?" />
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          isDisabled={cls === payer.profileClass || !reason.trim()}
          onPress={() => {
            changeProfileClass(cls as ProfileClass, reason.trim());
            toastQueue.success(`Profile class changed to ${cls}.`);
            onClose();
          }}
        >
          Change class
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

export function ProfileHistoryDialog({ isOpen, onClose }: DialogProps) {
  const { payer } = useStore();
  const rows = payer.changeLog.filter((c) => c.area === 'Profile class');
  return (
    <ModalDialog title="Profile class history" isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="large">
      <ModalDialogBody>
        <TableContainer>
          <Table aria-label="Profile class history">
            <TableHeader>
              <TableHeaderRow>
                <TableHeaderCell columnKey="date">Date</TableHeaderCell>
                <TableHeaderCell columnKey="from">Old class</TableHeaderCell>
                <TableHeaderCell columnKey="to">New class</TableHeaderCell>
                <TableHeaderCell columnKey="reason">Reason</TableHeaderCell>
                <TableHeaderCell columnKey="by">Changed by</TableHeaderCell>
              </TableHeaderRow>
            </TableHeader>
            <TableBody>
              {rows.map((r) => (
                <TableBodyRow key={r.id}>
                  <TableBodyCell columnKey="date">{fmtDateTime(r.date)}</TableBodyCell>
                  <TableBodyCell columnKey="from">
                    <ProfileClassBadge cls={r.from as ProfileClass} />
                  </TableBodyCell>
                  <TableBodyCell columnKey="to">
                    <ProfileClassBadge cls={r.to as ProfileClass} />
                  </TableBodyCell>
                  <TableBodyCell columnKey="reason">{r.reason}</TableBodyCell>
                  <TableBodyCell columnKey="by">{r.by}</TableBodyCell>
                </TableBodyRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Close
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

const COUNTRIES = ['United States', 'Germany', 'United Kingdom', 'Ireland', 'France', 'Canada'];

export function AddressDialog({ isOpen, onClose }: DialogProps) {
  const { payer, updateAddress } = useStore();
  const [a, setA] = useState<Address>(
    payer.address ?? { name: payer.name, line1: '', line2: '', city: '', region: '', postalCode: '', country: 'United States' },
  );
  const [reason, setReason] = useState('');
  const set = (k: keyof Address) => (v: string) => setA((p) => ({ ...p, [k]: v }));
  const valid = a.name && a.line1 && a.city && a.postalCode && a.country;
  const isNew = !payer.address;

  return (
    <ModalDialog title={isNew ? 'Add payer address' : 'Edit payer address'} isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="medium">
      <ModalDialogBody>
        <Stack gap={16}>
          <Callout tone="info">
            This address is used as the billing address on all PoBA invoices for this payer. Customers can't change it at checkout.
          </Callout>
          <TextField label="Name on invoice" isRequired value={a.name} onChange={set('name')} />
          <TextField label="Address line 1" isRequired value={a.line1} onChange={set('line1')} />
          <TextField label="Address line 2" value={a.line2 ?? ''} onChange={set('line2')} />
          <Stack gap={12} direction="horizontal">
            <TextField label="City" isRequired value={a.city} onChange={set('city')} />
            <TextField label="State / region" value={a.region} onChange={set('region')} />
            <TextField label="Postal code" isRequired value={a.postalCode} onChange={set('postalCode')} />
          </Stack>
          <Select label="Country" isRequired value={a.country} onChange={(k) => set('country')(k as string)}>
            {COUNTRIES.map((c) => (
              <SelectItem key={c} id={c}>
                {c}
              </SelectItem>
            ))}
          </Select>
          <TextArea label="Reason for change" isRequired value={reason} onChange={setReason} rows={2} />
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          isDisabled={!valid || !reason.trim()}
          onPress={() => {
            updateAddress(a, reason.trim());
            toastQueue.success('Payer address saved. New PoBA invoices will use it.');
            onClose();
          }}
        >
          Save address
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

const REGIONS = ['United States', 'Germany', 'United Kingdom', 'Ireland', 'France', 'Canada'];

export function TaxExemptionDialog({ isOpen, onClose, exemption }: DialogProps & { exemption?: TaxExemption }) {
  const { saveTaxExemption } = useStore();
  const [region, setRegion] = useState<string | null>(exemption?.region ?? null);
  const [type, setType] = useState(exemption?.type ?? '');
  const [certificate, setCertificate] = useState(exemption?.certificate ?? '');
  const [expires, setExpires] = useState<CalendarDate | null>(exemption ? parseDate(exemption.expiresOn) : null);
  const [reason, setReason] = useState('');
  const valid = region && type && certificate && expires && reason.trim();

  return (
    <ModalDialog
      title={exemption ? `Update exemption – ${exemption.region}` : 'Add tax exemption'}
      isOpen={isOpen}
      onOpenChange={(o) => !o && onClose()}
      size="medium"
    >
      <ModalDialogBody>
        <Stack gap={16}>
          <Text as="p" variant="medium" tone="subtle">
            Certificates are checked outside Commerce Hub. Enter the details of a certificate that has already been verified.
          </Text>
          <Select label="Region" isRequired value={region} onChange={(k) => setRegion(k as string)} isDisabled={!!exemption} placeholder="Select a region">
            {REGIONS.map((r) => (
              <SelectItem key={r} id={r}>
                {r}
              </SelectItem>
            ))}
          </Select>
          <TextField label="Exemption type" isRequired value={type} onChange={setType} placeholder="For example: Reseller, VAT reverse charge" />
          <TextField label="Certificate number" isRequired value={certificate} onChange={setCertificate} />
          <DatePicker label="Expires on" isRequired value={expires} onChange={setExpires} minValue={parseDate(TODAY)} />
          <TextArea label="Reason" isRequired value={reason} onChange={setReason} rows={2} />
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          isDisabled={!valid}
          onPress={() => {
            saveTaxExemption(
              { id: exemption?.id ?? `TX-${Date.now()}`, region: region!, type, certificate, expiresOn: expires!.toString() },
              reason.trim(),
            );
            toastQueue.success(exemption ? 'Tax exemption updated.' : 'Tax exemption added.');
            onClose();
          }}
        >
          {exemption ? 'Save changes' : 'Add exemption'}
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

export function RemoveExemptionDialog({ isOpen, onClose, exemption }: DialogProps & { exemption?: TaxExemption }) {
  const { removeTaxExemption } = useStore();
  const [reason, setReason] = useState('');
  if (!exemption) return null;
  return (
    <ModalDialog title={`Remove exemption – ${exemption.region}?`} isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="small">
      <ModalDialogBody>
        <Stack gap={16}>
          <Text as="p">Tax will be charged on new orders from {exemption.region} stores. Existing invoices don't change.</Text>
          <TextArea label="Reason" isRequired value={reason} onChange={setReason} rows={2} />
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          tone="critical"
          isDisabled={!reason.trim()}
          onPress={() => {
            removeTaxExemption(exemption.id, reason.trim());
            toastQueue.success('Tax exemption removed.');
            onClose();
          }}
        >
          Remove
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}

export function StatementDialog({ isOpen, onClose }: DialogProps) {
  const { payer } = useStore();
  const [period, setPeriod] = useState('90');
  const [from, setFrom] = useState<CalendarDate | null>(parseDate('2026-10-01'));
  const [to, setTo] = useState<CalendarDate | null>(parseDate(TODAY));
  const [include, setInclude] = useState<string[]>(['open', 'paid', 'refunds']);
  const [delivery, setDelivery] = useState('download');
  const [isLoading, setIsLoading] = useState(false);

  const generate = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toastQueue.success(
        delivery === 'download'
          ? `Account statement for ${payer.name} downloaded (PDF).`
          : `Account statement sent to ${payer.email}.`,
      );
      onClose();
    }, 1200);
  };

  return (
    <ModalDialog title="Get account statement" isOpen={isOpen} onOpenChange={(o) => !o && onClose()} size="medium">
      <ModalDialogBody>
        <Stack gap={16}>
          <RadioGroup label="Period" value={period} onChange={setPeriod} isRequired>
            <Radio value="30">Last 30 days</Radio>
            <Radio value="90">Last 90 days</Radio>
            <Radio value="ytd">This year</Radio>
            <Radio value="custom">Custom dates</Radio>
          </RadioGroup>
          {period === 'custom' && (
            <Stack gap={12} direction="horizontal">
              <DatePicker label="From" value={from} onChange={setFrom} maxValue={to} />
              <DatePicker label="To" value={to} onChange={setTo} minValue={from} maxValue={parseDate(TODAY)} />
            </Stack>
          )}
          <CheckboxGroup label="Include" value={include} onChange={setInclude} isRequired>
            <Checkbox value="open">Open and overdue invoices</Checkbox>
            <Checkbox value="paid">Paid invoices</Checkbox>
            <Checkbox value="refunds">Refunds</Checkbox>
            <Checkbox value="ledger">All balance changes</Checkbox>
          </CheckboxGroup>
          <RadioGroup label="Delivery" value={delivery} onChange={setDelivery}>
            <Radio value="download">Download PDF</Radio>
            <Radio value="email">{`Email PDF to ${payer.email}`}</Radio>
          </RadioGroup>
          <Text as="p" variant="small" tone="subtle">
            {`Generated by ${CURRENT_AGENT.name} on ${fmtDate(TODAY)}. Period and content rules are still being defined (open question 1).`}
          </Text>
        </Stack>
      </ModalDialogBody>
      <ModalDialogActions>
        <Button variant="secondary" onPress={onClose}>
          Cancel
        </Button>
        <Button variant="primary" isDisabled={!include.length} isLoading={isLoading} loadingLabel="Generating" onPress={generate}>
          {delivery === 'download' ? 'Generate PDF' : 'Generate and send'}
        </Button>
      </ModalDialogActions>
    </ModalDialog>
  );
}
