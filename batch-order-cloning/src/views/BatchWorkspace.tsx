import {
  Badge,
  Button,
  Callout,
  Checkbox,
  CopyInline,
  Disclosure,
  DisclosureGroup,
  IconButton,
  type Key,
  Link,
  Menu,
  MenuItem,
  MenuRoot,
  ModalDialog,
  ModalDialogActions,
  ModalDialogBody,
  NumberField,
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
  TextField,
  Tooltip,
  toastQueue,
} from '@cimpress-ui/react';
import { IconChevronLeft, IconInfoCircle, IconMenuMoreVertical, IconTrash, IconUser, IconWarning } from '@cimpress-ui/react/icons';
import { useState } from 'react';
import { AddressDrawer } from '../components/AddressDrawer';
import { ProductThumb } from '../components/CustomerPanel';
import { PaymentDialog } from '../components/PaymentDialog';
import { ValidationDialog } from '../components/ValidationDialog';
import { SHIPPING_METHODS, formatAddress, itemTotal, money, quoteTotal, type Quote } from '../data';
import { MetaRow } from '../components/MetaRow';
import { here, href, navigate } from '../router';
import { useStore } from '../store';
import { QuoteMeta, ShippingMethodSelect } from './QuoteDetail';

const notInPrototype = () => toastQueue.info('Not part of this prototype');

function missingText(q: Quote) {
  if (!q.addressId && !q.shippingMethodId) return 'Shipping address and method is missing';
  if (!q.addressId) return 'Shipping address is missing';
  if (!q.shippingMethodId) return 'Shipping method is missing';
  return null;
}

function BatchRow({
  quote,
  isSelected,
  onSelect,
  onEditAddress,
  onSameForAll,
}: {
  quote: Quote;
  isSelected: boolean;
  onSelect: (v: boolean) => void;
  onEditAddress: () => void;
  onSameForAll: (methodId: string) => void;
}) {
  const { getAddress, updateQuote, deleteQuote } = useStore();
  const address = getAddress(quote.addressId);
  const method = SHIPPING_METHODS.find((m) => m.id === quote.shippingMethodId);
  const missing = missingText(quote);

  return (
    <Stack gap={8} direction="horizontal" align="start">
      <div style={{ paddingTop: 'var(--cim-space-16)' }}>
        <Checkbox aria-label={`Select ${quote.number}`} isSelected={isSelected} onChange={onSelect} />
      </div>
      <Disclosure
        id={quote.id}
        title={quote.number}
        UNSAFE_className="flex-1"
        badge={
          <Stack gap={8} direction="horizontal" align="center">
            <Text as="span" variant="small">
              ({quote.items.length} items)
            </Text>
            {missing && (
              <Stack gap={4} direction="horizontal" align="center">
                <IconWarning tone="warning" />
                <Text as="span" variant="small" tone="warning">
                  {missing}
                </Text>
              </Stack>
            )}
          </Stack>
        }
        actions={
          <Stack gap={12} direction="horizontal" align="center">
            {!missing && (
              <MetaRow
                items={[
                  { optional: true, node: <Text key="p" as="span" variant="small" UNSAFE_className="nowrap">
                    PO: {quote.po}
                  </Text> },
                  <Stack key="a" gap={4} direction="horizontal" align="center">
                    <IconUser tone="subtle" />
                    <Text as="span" variant="small" UNSAFE_className="row-meta">
                      {formatAddress(address)}
                    </Text>
                  </Stack>,
                  <Text key="d" as="span" variant="small" UNSAFE_className="nowrap">
                    {method?.arrival}
                  </Text>,
                  <Stack key="t" gap={4} direction="horizontal" align="center">
                    <Text as="span" variant="medium-semibold" UNSAFE_className="nowrap">
                      {money(quoteTotal(quote))}
                    </Text>
                    <Tooltip label="Includes item prices, charges, tax and shipping">
                      <IconButton icon={<IconInfoCircle />} aria-label="Price details" variant="tertiary" size="small" />
                    </Tooltip>
                  </Stack>,
                ]}
              />
            )}
            <Badge tone="purple" size="small">
              {quote.role === 'main' ? 'Main' : 'Clone'}
            </Badge>
            <IconButton
              icon={<IconTrash />}
              aria-label={`Remove ${quote.number} from batch`}
              variant="tertiary"
              tone="critical"
              size="small"
              isDisabled={quote.role === 'main'}
              onPress={() => deleteQuote(quote.id)}
            />
            <IconButton icon={<IconMenuMoreVertical />} aria-label={`More actions for ${quote.number}`} variant="tertiary" size="small" onPress={notInPrototype} />
          </Stack>
        }
      >
        <Stack gap={16}>
          <Stack gap={16} direction={{ md: 'horizontal' }} align="start">
            <Stack gap={4} UNSAFE_className="flex-1">
              <Text as="span" variant="medium">
                Add shipping address <Text as="span" tone="critical">*</Text>
              </Text>
              <Stack gap={8} direction="horizontal" align="center">
                <Text as="p" variant="medium" tone={address ? 'base' : 'subtle'} UNSAFE_className="flex-1">
                  {address ? formatAddress(address) : 'No address added'}
                </Text>
                <Button size="small" variant="secondary" onPress={onEditAddress}>
                  {address ? 'Change address' : 'Select address'}
                </Button>
              </Stack>
            </Stack>
            <Stack gap={4} UNSAFE_style={{ minWidth: 300 }}>
              <ShippingMethodSelect value={quote.shippingMethodId} onChange={(v) => updateQuote(quote.id, { shippingMethodId: v })} />
              <Link
                href={here()}
                variant="small"
                isDisabled={!quote.shippingMethodId}
                onPress={() => quote.shippingMethodId && onSameForAll(quote.shippingMethodId)}
              >
                Same for all
              </Link>
            </Stack>
          </Stack>

          <TableContainer>
            <Table aria-label={`Items in ${quote.number}`}>
              <TableHeader>
                <TableHeaderRow>
                  <TableHeaderCell columnKey="name">Item name</TableHeaderCell>
                  <TableHeaderCell columnKey="price" columnWidth={160}>
                    Unit price
                  </TableHeaderCell>
                  <TableHeaderCell columnKey="qty" columnWidth={130}>
                    Quantity
                  </TableHeaderCell>
                  <TableHeaderCell columnKey="tax" columnWidth={100}>
                    Tax
                  </TableHeaderCell>
                  <TableHeaderCell columnKey="charges" columnWidth={120}>
                    Charges
                  </TableHeaderCell>
                  <TableHeaderCell columnKey="total" columnWidth={180} columnContentAlignment="end">
                    Item total
                  </TableHeaderCell>
                </TableHeaderRow>
              </TableHeader>
              <TableBody>
                {quote.items.map((item) => (
                  <TableBodyRow key={item.id}>
                    <TableBodyCell columnKey="name">
                      <Stack gap={8} direction="horizontal" align="center">
                        <ProductThumb />
                        <Stack gap={0}>
                          <Text as="span" variant="medium-semibold">
                            {item.name}
                          </Text>
                          <Text as="span" variant="small" tone="subtle">
                            {item.sku}
                          </Text>
                        </Stack>
                      </Stack>
                    </TableBodyCell>
                    <TableBodyCell columnKey="price">
                      <TextField aria-label={`Unit price for ${item.name}`} value={item.unitPrice.toFixed(2)} suffix="EUR / unit" isReadOnly UNSAFE_style={{ width: 150 }} />
                    </TableBodyCell>
                    <TableBodyCell columnKey="qty">
                      <NumberField
                        UNSAFE_style={{ width: 130 }}
                        aria-label={`Quantity for ${item.name}`}
                        minValue={1}
                        value={item.quantity}
                        onChange={(v) =>
                          updateQuote(quote.id, { items: quote.items.map((i) => (i.id === item.id ? { ...i, quantity: v ?? 1 } : i)) })
                        }
                      />
                    </TableBodyCell>
                    <TableBodyCell columnKey="tax">
                      <span className="nowrap">{money(item.vat)}</span>
                    </TableBodyCell>
                    <TableBodyCell columnKey="charges">
                      <Stack gap={4} direction="horizontal" align="center">
                        <span className="nowrap">{money(item.setupFee)}</span>
                        <Tooltip label="Setup fee">
                          <IconButton icon={<IconInfoCircle />} aria-label="Charges details" variant="tertiary" size="small" />
                        </Tooltip>
                      </Stack>
                    </TableBodyCell>
                    <TableBodyCell columnKey="total">
                      <Stack gap={4} direction="horizontal" align="center" justify="end">
                        <Text as="span" variant="medium-semibold" UNSAFE_className="nowrap">
                          {money(itemTotal(item))}
                        </Text>
                        <Tooltip label="Unit price × quantity, plus tax and charges">
                          <IconButton icon={<IconInfoCircle />} aria-label="Item total details" variant="tertiary" size="small" />
                        </Tooltip>
                        <MenuRoot>
                          <IconButton icon={<IconMenuMoreVertical />} aria-label={`More actions for ${item.name}`} variant="tertiary" size="small" />
                          <Menu align="end" onAction={notInPrototype}>
                            <MenuItem id="price">Price override</MenuItem>
                            <MenuItem id="charges">Charges override</MenuItem>
                          </Menu>
                        </MenuRoot>
                      </Stack>
                    </TableBodyCell>
                  </TableBodyRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>

          <Stack gap={8} direction="horizontal" justify="end">
            <Button variant="tertiary" onPress={() => updateQuote(quote.id, { addressId: null, shippingMethodId: null })}>
              Clear
            </Button>
            <Button
              variant="secondary"
              isDisabled={missing ? { reason: missing } : false}
              onPress={notInPrototype}
            >
              Save changes
            </Button>
          </Stack>
        </Stack>
      </Disclosure>
    </Stack>
  );
}

export function BatchWorkspace({ mainId }: { mainId: string }) {
  const { getQuote, batchQuotes, updateQuotes, placeOrders } = useStore();
  const main = getQuote(mainId);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<Set<Key>>(new Set());
  const [drawerFor, setDrawerFor] = useState<string[] | null>(null);
  const [methodOpen, setMethodOpen] = useState(false);
  const [bulkMethod, setBulkMethod] = useState<string | null>(null);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [validateOpen, setValidateOpen] = useState(false);

  if (!main || !main.batchId) {
    return (
      <Callout tone="warning" title="No batch found for this quote">
        <Link href={href.quotes()}>Back to quotes</Link>
      </Callout>
    );
  }

  const quotes = batchQuotes(main.batchId).filter((q) => !q.orderId);
  const clones = quotes.filter((q) => q.role === 'clone').length;
  const incomplete = quotes.filter((q) => missingText(q)).length;
  const allSelected = quotes.length > 0 && quotes.every((q) => selected.has(q.id));
  const someSelected = quotes.some((q) => selected.has(q.id));
  const selectedIds = quotes.filter((q) => selected.has(q.id)).map((q) => q.id);
  const drawerQuote = drawerFor?.length === 1 ? getQuote(drawerFor[0]) : undefined;

  if (quotes.length === 0) {
    return (
      <Callout tone="success" title="All orders in this batch have been placed">
        <Link href={href.orders()}>View orders</Link>
      </Callout>
    );
  }

  return (
    <Stack gap={16}>
      <Link href={href.quote(main.id)} variant="medium" iconStart={<IconChevronLeft />}>
        Back to main quote
      </Link>
      <Stack gap={8}>
        <Stack gap={8} direction="horizontal" align="center">
          <CopyInline variant="medium-semibold">{main.number}</CopyInline>
          <Text as="span" variant="medium">
            ({main.items.length} items)
          </Text>
          <Badge size="small">Main quote</Badge>
        </Stack>
        <QuoteMeta quote={main} store="Goldstar US" poLabel="Customer PO number" />
      </Stack>

      <Callout tone="info">
        {`This batch contains 1 main quote and ${clones} ${clones === 1 ? 'clone' : 'clones'}.`}
      </Callout>

      <div className="toolbar">
        <Stack gap={12} direction="horizontal" align="center" justify="space-between">
          <Checkbox
            isSelected={allSelected}
            isIndeterminate={someSelected && !allSelected}
            onChange={(v) => setSelected(v ? new Set(quotes.map((q) => q.id)) : new Set())}
          >
            {`${selectedIds.length} items selected`}
          </Checkbox>
          <Stack gap={16} direction="horizontal">
            <Link href={here()} variant="small" isDisabled={!someSelected} onPress={() => setDrawerFor(selectedIds)}>
              Update address
            </Link>
            <Link
              href={here()}
              variant="small"
              isDisabled={!someSelected}
              onPress={() => {
                setBulkMethod(null);
                setMethodOpen(true);
              }}
            >
              Update shipping method
            </Link>
          </Stack>
        </Stack>
      </div>

      <DisclosureGroup expandedKeys={expanded} onExpandedChange={setExpanded}>
        <Stack gap={8}>
          {quotes.map((q) => (
            <BatchRow
              key={q.id}
              quote={q}
              isSelected={selected.has(q.id)}
              onSelect={(v) =>
                setSelected((s) => {
                  const next = new Set(s);
                  if (v) next.add(q.id);
                  else next.delete(q.id);
                  return next;
                })
              }
              onEditAddress={() => setDrawerFor([q.id])}
              onSameForAll={(methodId) => {
                updateQuotes(
                  quotes.map((x) => x.id),
                  { shippingMethodId: methodId },
                );
              }}
            />
          ))}
        </Stack>
      </DisclosureGroup>

      <div className="sticky-footer">
        <Stack gap={12} direction="horizontal" align="center" justify="space-between">
          <Stack gap={4} direction="horizontal" align="center">
            <Text as="span" variant="medium-semibold">
              {`Total cost of all quotes: ${incomplete ? 'Yet to be calculated...' : money(quotes.reduce((s, q) => s + quoteTotal(q), 0))}`}
            </Text>
            <Tooltip label="Calculated once every quote has a shipping address and method">
              <IconButton icon={<IconInfoCircle />} aria-label="About the total cost" variant="tertiary" size="small" />
            </Tooltip>
          </Stack>
          <Stack gap={8} direction="horizontal">
            <Button variant="secondary" onPress={() => navigate(href.quote(main.id))}>
              Cancel
            </Button>
            <Button variant="primary" onPress={() => setPaymentOpen(true)}>
              Proceed to payment method selection
            </Button>
          </Stack>
        </Stack>
      </div>

      <AddressDrawer
        isOpen={!!drawerFor}
        onOpenChange={(open) => !open && setDrawerFor(null)}
        selectedId={drawerQuote?.addressId ?? null}
        context={drawerFor && drawerFor.length > 1 ? `Apply one address to ${drawerFor.length} selected quotes` : drawerQuote ? `Shipping address for ${drawerQuote.number}` : undefined}
        onConfirm={(addressId) => {
          if (!drawerFor) return;
          updateQuotes(drawerFor, { addressId });
        }}
      />

      <ModalDialog title="Update shipping method" isOpen={methodOpen} onOpenChange={setMethodOpen} size="small">
        {({ close }) => (
          <>
            <ModalDialogBody>
              <Stack gap={12}>
                <Text as="p" variant="medium">
                  {`Applies to ${selectedIds.length} selected ${selectedIds.length === 1 ? 'quote' : 'quotes'}.`}
                </Text>
                <ShippingMethodSelect value={bulkMethod} onChange={setBulkMethod} />
              </Stack>
            </ModalDialogBody>
            <ModalDialogActions>
              <Button variant="secondary" onPress={close}>
                Cancel
              </Button>
              <Button
                variant="primary"
                isDisabled={!bulkMethod}
                onPress={() => {
                  if (bulkMethod) updateQuotes(selectedIds, { shippingMethodId: bulkMethod });
                  close();
                }}
              >
                Apply
              </Button>
            </ModalDialogActions>
          </>
        )}
      </ModalDialog>

      <PaymentDialog isOpen={paymentOpen} onOpenChange={setPaymentOpen} quotes={quotes} onConfirm={() => setValidateOpen(true)} />

      <ValidationDialog
        isOpen={validateOpen}
        onOpenChange={setValidateOpen}
        quoteIds={quotes.map((q) => q.id)}
        onFix={(quoteId) => {
          setExpanded(new Set([quoteId]));
          setDrawerFor([quoteId]);
        }}
        onPlace={() => {
          placeOrders(quotes.map((q) => q.id));
          navigate(href.orders());
        }}
      />
    </Stack>
  );
}
