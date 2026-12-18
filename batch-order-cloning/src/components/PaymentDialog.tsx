import {
  Badge,
  Button,
  Checkbox,
  Disclosure,
  DisclosureGroup,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  Radio,
  RadioGroup,
  Stack,
  Text,
} from '@cimpress-ui/react';
import { useEffect, useState } from 'react';
import { PAYMENT_METHODS, SHIPPING_METHODS, formatAddress, money, quoteTotal, type Quote } from '../data';
import { useStore } from '../store';

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  quotes: Quote[];
  onConfirm: () => void;
}

export function PaymentMethodRadios({
  label = 'Payment methods',
  value,
  onChange,
}: {
  label?: string;
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <RadioGroup label={label} value={value} onChange={onChange} isRequired>
      {PAYMENT_METHODS.map((p) => (
        <Radio key={p.id} value={p.id}>
          {`${p.label} · ${p.description}`}
        </Radio>
      ))}
    </RadioGroup>
  );
}

export function PaymentDialog({ isOpen, onOpenChange, quotes, onConfirm }: Props) {
  const { updateQuote, updateQuotes, getAddress } = useStore();
  const [same, setSame] = useState(false);
  const [sharedMethod, setSharedMethod] = useState<string | null>(null);
  const [perQuote, setPerQuote] = useState<Record<string, string | null>>({});

  useEffect(() => {
    if (isOpen) {
      const existing = Object.fromEntries(quotes.map((q) => [q.id, q.paymentMethodId]));
      const values = new Set(Object.values(existing));
      setPerQuote(existing);
      setSame(values.size === 1 && !values.has(null));
      setSharedMethod(values.size === 1 ? [...values][0] : null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const complete = same ? !!sharedMethod : quotes.every((q) => !!perQuote[q.id]);
  const missing = quotes.filter((q) => !perQuote[q.id]).length;

  return (
    <ModalDialog title="Select payment method" isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <ModalDialogBody>
            <Stack gap={16}>
              <Checkbox isSelected={same} onChange={setSame}>
                Select same payment method for all quotes
              </Checkbox>

              {same && <PaymentMethodRadios value={sharedMethod} onChange={setSharedMethod} />}

              <DisclosureGroup allowsMultipleExpanded={false} defaultExpandedKeys={same ? [] : [quotes[0]?.id]}>
                {quotes.map((q) => {
                  const method = same ? sharedMethod : perQuote[q.id];
                  const label = PAYMENT_METHODS.find((p) => p.id === method)?.label;
                  const ship = SHIPPING_METHODS.find((m) => m.id === q.shippingMethodId);
                  return (
                    <Disclosure
                      key={q.id}
                      id={q.id}
                      title={q.number}
                      badge={<Badge tone={q.role === 'main' ? 'purple' : 'info'} size="small">{q.role === 'main' ? 'Main' : 'Clone'}</Badge>}
                      actions={
                        <Stack gap={12} direction="horizontal" align="center">
                          <Text as="span" variant="small" tone={label ? 'subtle' : 'warning'}>
                            {label ?? 'Payment method not selected'}
                          </Text>
                          <Text as="span" variant="medium-semibold">
                            {money(quoteTotal(q))}
                          </Text>
                        </Stack>
                      }
                    >
                      <Stack gap={12}>
                        <Stack gap={4}>
                          <Text as="p" variant="medium">
                            Shipped to: {formatAddress(getAddress(q.addressId))}
                          </Text>
                          <Text as="p" variant="medium">
                            Estimated date of arrival: {ship?.arrival} ({ship?.label})
                          </Text>
                        </Stack>
                        {same ? (
                          <Text as="p" variant="small" tone="subtle">
                            Uses the payment method selected for all quotes.
                          </Text>
                        ) : (
                          <PaymentMethodRadios value={perQuote[q.id] ?? null} onChange={(v) => setPerQuote((p) => ({ ...p, [q.id]: v }))} />
                        )}
                      </Stack>
                    </Disclosure>
                  );
                })}
              </DisclosureGroup>
            </Stack>
          </ModalDialogBody>
          <ModalDialogActions>
            <Button variant="secondary" onPress={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isDisabled={
                complete
                  ? false
                  : { reason: same ? 'Select a payment method' : `Select a payment method for ${missing} more ${missing === 1 ? 'quote' : 'quotes'}` }
              }
              onPress={() => {
                if (same && sharedMethod) updateQuotes(quotes.map((q) => q.id), { paymentMethodId: sharedMethod });
                else quotes.forEach((q) => updateQuote(q.id, { paymentMethodId: perQuote[q.id] ?? null }));
                close();
                onConfirm();
              }}
            >
              Confirm and validate
            </Button>
          </ModalDialogActions>
        </>
      )}
    </ModalDialog>
  );
}
