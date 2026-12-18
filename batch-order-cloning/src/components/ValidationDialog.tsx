import { Button, IconButton, ModalDialog, ModalDialogActions, ModalDialogBody, Stack, Text, Tooltip } from '@cimpress-ui/react';
import {
  IconCheckCircleFill,
  IconChevronLeft,
  IconChevronRight,
  IconInfoCircle,
  IconQuestionCircle,
  IconWarning,
  IconWarningCircleFill,
} from '@cimpress-ui/react/icons';
import { useEffect, useState } from 'react';
import { ADDRESS_MAX_LENGTH, isAddressTooLong, type Address, type Quote } from '../data';
import { useStore } from '../store';

const CHECKS = [
  'Cart is not empty',
  'Shipping address complete',
  'Billing address complete',
  'Shipping',
  'Promised arrival',
  'Final Pricing',
  'Payment',
  'Shipping address is too long',
  'Has order number',
  'Product specification is valid',
  'Shipping address valid',
  'Billing address valid',
];

function failures(q: Quote, address: Address | undefined): Record<string, string> {
  const f: Record<string, string> = {};
  if (!address) f['Shipping address complete'] = 'Add a shipping address to this quote.';
  if (!q.shippingMethodId) f['Shipping'] = 'Select a shipping method for this quote.';
  if (!q.paymentMethodId) f['Payment'] = 'Select a payment method for this quote.';
  if (isAddressTooLong(address)) f['Shipping address is too long'] = `The street line must be ${ADDRESS_MAX_LENGTH} characters or fewer.`;
  return f;
}

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  quoteIds: string[];
  onPlace: () => void;
  onFix: (quoteId: string) => void;
}

export function ValidationDialog({ isOpen, onOpenChange, quoteIds, onPlace, onFix }: Props) {
  const { getQuote, getAddress } = useStore();
  const quotes = quoteIds.map(getQuote).filter(Boolean) as Quote[];
  const results = quotes.map((q) => failures(q, getAddress(q.addressId)));
  const failingCount = results.filter((r) => Object.keys(r).length > 0).length;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      const firstFail = results.findIndex((r) => Object.keys(r).length > 0);
      setIndex(firstFail >= 0 ? firstFail : 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const current = quotes[index];
  if (!current) return null;
  const currentFails = results[index];
  const addressIssue = !!(currentFails['Shipping address complete'] || currentFails['Shipping address is too long']);
  const multi = quotes.length > 1;

  return (
    <ModalDialog title={`Checkout Validation for ${current.number}`} isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <ModalDialogBody>
            <Stack gap={12}>
              <Stack gap={8} direction="horizontal" align="center" justify="space-between">
                <Stack gap={8} direction="horizontal" align="center">
                  {Object.keys(currentFails).length ? <IconWarning tone="critical" /> : <IconCheckCircleFill tone="success" />}
                  <Text as="span" variant="small" tone="subtle">
                    {`Validation failed for ${failingCount}/${quotes.length} ${quotes.length === 1 ? 'quote' : 'quotes'}`}
                  </Text>
                </Stack>
                {multi && (
                  <Stack gap={8} direction="horizontal" align="center">
                    <IconButton
                      icon={<IconChevronLeft />}
                      aria-label="Previous quote"
                      variant="secondary"
                      size="small"
                      isDisabled={index === 0}
                      onPress={() => setIndex(index - 1)}
                    />
                    <IconButton
                      icon={<IconChevronRight />}
                      aria-label="Next quote"
                      variant="secondary"
                      size="small"
                      isDisabled={index === quotes.length - 1}
                      onPress={() => setIndex(index + 1)}
                    />
                  </Stack>
                )}
              </Stack>

              <div>
                {CHECKS.map((check) => {
                  const reason = currentFails[check];
                  return (
                    <div key={check} className="check-row" data-failed={!!reason}>
                      <Stack gap={8} direction="horizontal" align="center">
                        {reason ? <IconWarningCircleFill tone="critical" /> : <IconCheckCircleFill tone="success" />}
                        <Text as="span" variant="medium" UNSAFE_className="flex-1">
                          {check}
                        </Text>
                        <Tooltip label={reason ?? 'Check passed.'}>
                          <IconButton
                            icon={reason ? <IconWarning tone="critical" /> : <IconInfoCircle />}
                            aria-label={`About ${check}`}
                            variant="tertiary"
                            size="small"
                          />
                        </Tooltip>
                        <IconButton icon={<IconQuestionCircle />} aria-label={`Help for ${check}`} variant="tertiary" size="small" />
                      </Stack>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </ModalDialogBody>
          <ModalDialogActions>
            {addressIssue && (
              <Button
                variant="secondary"
                onPress={() => {
                  close();
                  onFix(current.id);
                }}
              >
                Update address
              </Button>
            )}
            <Button variant="secondary" onPress={close}>
              Cancel
            </Button>
            <Button
              variant="primary"
              isDisabled={failingCount ? { reason: 'Fix the failed checks before placing orders' } : false}
              onPress={() => {
                close();
                onPlace();
              }}
            >
              {multi ? `Place ${quotes.length} orders` : 'Place order'}
            </Button>
          </ModalDialogActions>
        </>
      )}
    </ModalDialog>
  );
}
