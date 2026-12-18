import {
  Button,
  IconButton,
  Link,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  Stack,
  Text,
  Tooltip,
} from '@cimpress-ui/react';
import {
  IconCheckCircleFill,
  IconChevronLeft,
  IconChevronRight,
  IconInfoCircle,
  IconWarningCircleFill,
} from '@cimpress-ui/react/icons';
import { useEffect, useState } from 'react';
import { ADDRESS_MAX_LENGTH, isAddressTooLong, type Quote } from '../data';
import { href } from '../router';
import { useStore } from '../store';

const CHECKS = [
  'Cart is not empty',
  'Shipping address complete',
  'Billing address complete',
  'Shipping',
  'Promised arrival',
  'Final pricing',
  'Payment',
  'Shipping address is too long',
  'Has order number',
  'Product specification is valid',
  'Shipping address valid',
  'Billing address valid',
];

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
  const failing = quotes.filter((q) => isAddressTooLong(getAddress(q.addressId)));
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (isOpen) {
      const firstFail = quotes.findIndex((q) => failing.includes(q));
      setIndex(firstFail >= 0 ? firstFail : 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const current = quotes[index];
  if (!current) return null;
  const currentFails = failing.includes(current);
  const multi = quotes.length > 1;
  const summary = failing.length
    ? `Validation failed for ${failing.length}/${quotes.length} ${quotes.length === 1 ? 'quote' : 'quotes'}`
    : `All ${quotes.length} ${quotes.length === 1 ? 'quote' : 'quotes'} passed validation`;

  return (
    <ModalDialog title={`Checkout validation for ${current.number}`} isOpen={isOpen} onOpenChange={onOpenChange} size="medium">
      {({ close }) => (
        <>
          <ModalDialogBody>
            <Stack gap={12}>
              <Stack gap={8} direction="horizontal" align="center" justify="space-between">
                <Stack gap={8} direction="horizontal" align="center">
                  {currentFails ? <IconWarningCircleFill tone="critical" /> : <IconCheckCircleFill tone="success" />}
                  <Link href={href.quote(current.id)} variant="medium" onPress={close}>
                    {current.number}
                  </Link>
                  <Text as="span" variant="small" tone={failing.length ? 'critical' : 'success'}>
                    · {summary}
                  </Text>
                </Stack>
                {multi && (
                  <Stack gap={8} direction="horizontal" align="center">
                    <Text as="span" variant="small" tone="subtle">
                      {index + 1} of {quotes.length}
                    </Text>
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
                  const failed = currentFails && check === 'Shipping address is too long';
                  return (
                    <div key={check} className="check-row" data-failed={failed}>
                      <Stack gap={8} direction="horizontal" align="center">
                        {failed ? <IconWarningCircleFill tone="critical" /> : <IconCheckCircleFill tone="success" />}
                        <Text as="span" variant="body" UNSAFE_className="flex-1">
                          {check}
                        </Text>
                        {failed && (
                          <Text as="span" variant="small" tone="critical">
                            Street line must be {ADDRESS_MAX_LENGTH} characters or fewer
                          </Text>
                        )}
                        <Tooltip label={failed ? 'Update the shipping address for this quote.' : 'Check passed.'}>
                          <IconButton icon={<IconInfoCircle />} aria-label={`About ${check}`} variant="tertiary" size="small" />
                        </Tooltip>
                      </Stack>
                    </div>
                  );
                })}
              </div>
            </Stack>
          </ModalDialogBody>
          <ModalDialogActions>
            {currentFails && (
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
              isDisabled={failing.length ? { reason: 'Fix the failed checks before placing orders' } : false}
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
