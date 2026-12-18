import {
  Badge,
  Button,
  Callout,
  Card,
  CardContent,
  Checkbox,
  CopyInline,
  DatePicker,
  Disclosure,
  Divider,
  IconButton,
  Link,
  LinkButton,
  Menu,
  MenuItem,
  MenuRoot,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Text,
  TextField,
  toastQueue,
} from '@cimpress-ui/react';
import {
  IconCheckCircle,
  IconChevronLeft,
  IconDeliveryTruck,
  IconDuplicate,
  IconMenuMoreVertical,
  IconTrash,
} from '@cimpress-ui/react/icons';
import { useState } from 'react';
import { AddressDrawer } from '../components/AddressDrawer';
import { CloneDialog } from '../components/CloneDialog';
import { ProductThumb } from '../components/CustomerPanel';
import { MetaRow } from '../components/MetaRow';
import { QUANTITY_OPTIONS, SHIPPING_METHODS, itemTotal, itemsTotal, money, quoteTotal, shippingLabel, type Quote } from '../data';
import { here, href, navigate } from '../router';
import { useStore } from '../store';

const notInPrototype = () => toastQueue.info('Not part of this prototype');

export function ShippingMethodSelect({
  value,
  onChange,
  label = 'Select shipping method',
}: {
  value: string | null;
  onChange: (v: string) => void;
  label?: string;
}) {
  return (
    <Select label={label} isRequired placeholder="Select" value={value} onChange={(k) => k && onChange(String(k))}>
      {SHIPPING_METHODS.map((m) => (
        <SelectItem key={m.id} id={m.id}>
          {shippingLabel(m)}
        </SelectItem>
      ))}
    </Select>
  );
}

export function QuoteMeta({ quote, store = 'National Pen - IE - Production', poLabel = 'Customer PO no.' }: { quote: Quote; store?: string; poLabel?: string }) {
  return (
    <MetaRow
      items={[
        <Text key="s" as="span" variant="small" tone="subtle">
          Store: {store}
        </Text>,
        <Text key="q" as="span" variant="small" tone="subtle">
          Quote ID: <CopyInline variant="small">6aaa...a3df1</CopyInline>
        </Text>,
        <Text key="r" as="span" variant="small" tone="subtle">
          Sales rep: j.appleseed@email.com
        </Text>,
        <Text key="o" as="span" variant="small" tone="subtle">
          Order type: IE_MO_Mail
        </Text>,
        <Text key="p" as="span" variant="small" tone="subtle">
          {poLabel}: <CopyInline variant="small">{quote.po}</CopyInline>
        </Text>,
      ]}
    />
  );
}

export function SalesInfo() {
  return (
    <Disclosure title="Sales and order info *">
      <Stack gap={16}>
        <div className="three-col">
          <Select label="Order type" isRequired defaultValue="ie_mo_mail" description="Order type saved">
            <SelectItem id="ie_mo_mail">IE_MO_Mail</SelectItem>
            <SelectItem id="ie_phone">IE_Phone</SelectItem>
          </Select>
          <TextField label="Sales rep email" isRequired isClearable defaultValue="j.appleseed@email.com" description="Sales rep email saved" />
          <TextField label="Customer PO number" isRequired defaultValue="12345678abcdefgh9976" description="Customer PO number saved" />
          <DatePicker label="Order Request Date" />
        </div>
        <Stack gap={8} direction="horizontal" justify="end">
          <Button variant="secondary">Cancel</Button>
          <Button variant="primary">Save changes</Button>
        </Stack>
      </Stack>
    </Disclosure>
  );
}

function QuoteItems({ quote, onShippingDetails }: { quote: Quote; onShippingDetails: () => void }) {
  const { updateQuote } = useStore();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const count = quote.items.filter((i) => selected.has(i.id)).length;
  const toggle = (id: string, on: boolean) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  return (
    <Card>
      <CardContent>
        <Stack gap={16}>
          <SearchField aria-label="Search items" placeholder="Search by product name or item id" />
          <div className="toolbar">
            <Stack gap={12} direction="horizontal" align="center" justify="space-between">
              <Checkbox
                isSelected={count > 0 && count === quote.items.length}
                isIndeterminate={count > 0 && count < quote.items.length}
                onChange={(on) => setSelected(on ? new Set(quote.items.map((i) => i.id)) : new Set())}
              >
                {`${count} out of ${quote.items.length} items selected`}
              </Checkbox>
              <Stack gap={16} direction="horizontal" align="center">
                <Link href={here()} variant="small" isDisabled={count === 0} onPress={onShippingDetails}>
                  Add shipping details
                </Link>
                <Link href={here()} variant="small" isDisabled={count === 0} onPress={notInPrototype}>
                  Remove items
                </Link>
              </Stack>
            </Stack>
          </div>
          {quote.items.map((item) => (
            <Card key={item.id}>
              <CardContent UNSAFE_className="item-row-container">
                <Stack gap={16}>
                  <Stack gap={8} direction="horizontal" align="start" justify="space-between">
                    <Stack gap={8} direction="horizontal" align="start">
                      <Checkbox aria-label={`Select ${item.name}`} isSelected={selected.has(item.id)} onChange={(on) => toggle(item.id, on)} />
                      <Stack gap={4}>
                        <Text as="p" variant="medium-semibold">
                          {item.name}
                        </Text>
                        <MetaRow
                          items={[
                            <Text key="u" as="span" variant="medium">
                              {item.unitPrice.toFixed(2)} EUR/unit
                            </Text>,
                            <CopyInline key="s" variant="medium">
                              {item.sku}
                            </CopyInline>,
                            <Stack key="a" gap={4} direction="horizontal" align="center">
                              <Text as="span" variant="medium" tone="success">
                                Artwork review success
                              </Text>
                              <IconCheckCircle tone="success" />
                            </Stack>,
                          ]}
                        />
                      </Stack>
                    </Stack>
                    <Stack gap={4} direction="horizontal" align="center">
                      <IconButton icon={<IconMenuMoreVertical />} aria-label={`More actions for ${item.name}`} variant="tertiary" size="small" onPress={notInPrototype} />
                      <IconButton icon={<IconTrash />} aria-label={`Remove ${item.name}`} variant="tertiary" tone="critical" size="small" onPress={notInPrototype} />
                    </Stack>
                  </Stack>
                  <div className="item-row">
                    <Stack gap={4}>
                      <ProductThumb size="large" />
                      <Link href={here()} variant="small" onPress={notInPrototype}>
                        Edit design
                      </Link>
                      <Link href={here()} variant="small" onPress={notInPrototype}>
                        Use artwork as before
                      </Link>
                    </Stack>
                    <Stack gap={12}>
                      <Select
                        label="Quantity"
                        value={String(item.quantity)}
                        isDisabled={!!quote.orderId}
                        description="Quantity has to be between 1 and 1000000"
                        onChange={(k) =>
                          k && updateQuote(quote.id, { items: quote.items.map((i) => (i.id === item.id ? { ...i, quantity: Number(k) } : i)) })
                        }
                        UNSAFE_style={{ maxWidth: 272 }}
                      >
                        {[...new Set([...QUANTITY_OPTIONS, item.quantity])]
                          .sort((a, b) => a - b)
                          .map((n) => (
                            <SelectItem key={n} id={String(n)}>
                              {String(n)}
                            </SelectItem>
                          ))}
                      </Select>
                      <Disclosure title="Selected options and details" variant="subtle" size="small">
                        <Text as="p" variant="small" tone="subtle">
                          Not designed in Figma.
                        </Text>
                      </Disclosure>
                    </Stack>
                    <Stack gap={4} align="end" UNSAFE_className="item-row-prices">
                      <Text as="span" variant="small" tone="subtle">
                        Base Price {money(item.unitPrice * item.quantity)}
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        Setup Fee {money(item.setupFee)}
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        VAT {money(item.vat)}
                      </Text>
                      <Text as="span" variant="medium-semibold">
                        {money(itemTotal(item))}
                      </Text>
                    </Stack>
                  </div>
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
}

export function QuoteDetail({ id }: { id: string }) {
  const { state, getQuote, updateQuote, cloneQuote, placeOrders, batchQuotes } = useStore();
  const quote = getQuote(id);
  const [cloneOpen, setCloneOpen] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);

  if (!quote) {
    return (
      <Callout tone="warning" title="Quote not found">
        <Link href={href.quotes()}>Back to quotes</Link>
      </Callout>
    );
  }

  const batch = quote.batchId ? batchQuotes(quote.batchId) : [];
  const main = batch.find((q) => q.role === 'main');
  const order = state.orders.find((o) => o.id === quote.orderId);
  const vat = quote.items.reduce((s, i) => s + i.vat, 0);
  const ship = SHIPPING_METHODS.find((m) => m.id === quote.shippingMethodId);

  // Figma ends at "User can proceed to checkout and create an order", so checkout goes straight to order creation.
  const checkout = () => {
    const [o] = placeOrders([quote.id]);
    navigate(href.order(o.id));
  };

  return (
    <Stack gap={16}>
      <Link href={href.quotes()} variant="small" iconStart={<IconChevronLeft />}>
        Back to quotes
      </Link>

      <Stack gap={12} direction="horizontal" align="start" justify="space-between">
        <Stack gap={8}>
          <Stack gap={8} direction="horizontal" align="center" wrap>
            <CopyInline variant="medium-semibold">{quote.number}</CopyInline>
            <Text as="span" variant="medium">
              ({quote.items.length} items)
            </Text>
            {quote.role === 'main' && (
              <Badge size="small">Main quote</Badge>
            )}
            {quote.role === 'clone' && <Badge size="small">{`Clone of ${quote.cloneOf}`}</Badge>}
          </Stack>
          <QuoteMeta quote={quote} />
        </Stack>
        <Stack gap={8} direction="horizontal" align="center">
          <IconButton icon={<IconDuplicate />} aria-label="Clone cart" variant="secondary" onPress={() => setCloneOpen(true)} isDisabled={!!quote.orderId} />
          <Button variant="secondary">Add item</Button>
          <MenuRoot>
            <IconButton icon={<IconMenuMoreVertical />} aria-label="More quote actions" variant="tertiary" />
            <Menu
              align="end"
              onAction={(key) => {
                if (key === 'clone') setCloneOpen(true);
                else notInPrototype();
              }}
            >
              <MenuItem id="email">Email preview</MenuItem>
              <MenuItem id="charge">Charge override</MenuItem>
              <MenuItem id="artwork">Send for artwork review</MenuItem>
              <MenuItem id="clone" isDisabled={!!quote.orderId}>
                Clone cart
              </MenuItem>
              <MenuItem id="delete">
                Delete cart
              </MenuItem>
            </Menu>
          </MenuRoot>
        </Stack>
      </Stack>

      {state.stage === 2 && main && !order && (
        <Callout
          tone="info"
          actions={
            <LinkButton href={href.batch(main.id)} size="small" variant="secondary">
              Manage batch
            </LinkButton>
          }
        >
          {`This quote is part of a batch of ${batch.length} quotes.`}
        </Callout>
      )}

      <div className="quote-layout-container">
        <div className="quote-layout">
          <Stack gap={16}>
            <SalesInfo />
            <QuoteItems quote={quote} onShippingDetails={() => setAddressOpen(true)} />
          </Stack>

          <Stack gap={16}>
            <Card>
              <CardContent>
                <Stack gap={12}>
                  <Stack gap={4}>
                    <Stack gap={8} direction="horizontal" justify="space-between">
                      <Text as="span" variant="medium">
                        Price ({quote.items.length} items)
                      </Text>
                      <Text as="span" variant="medium">
                        {money(itemsTotal(quote.items))}
                      </Text>
                    </Stack>
                    <Stack gap={8} direction="horizontal" justify="space-between">
                      <Text as="span" variant="small" tone="subtle">
                        inc. VAT
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        {money(vat)}
                      </Text>
                    </Stack>
                  </Stack>
                  <Stack gap={8} direction="horizontal" justify="space-between">
                    <Text as="span" variant="medium">
                      Shipping fee
                    </Text>
                    <Text as="span" variant="medium">
                      {ship ? money(ship.fee) : 'TBD'}
                    </Text>
                  </Stack>
                  <Divider />
                  <Stack gap={8} direction="horizontal" justify="space-between">
                    <Text as="span" variant="medium-semibold">
                      Total due
                    </Text>
                    <Text as="span" variant="medium-semibold">
                      {money(quoteTotal(quote))}
                    </Text>
                  </Stack>
                  <Button variant="primary" fullWidth isDisabled={order ? { reason: 'Already converted to an order' } : false} onPress={checkout}>
                    Checkout
                  </Button>
                  {state.stage === 1 && (
                    <Callout tone="info">
                      The checkout flow isn’t part of this demo. Clicking Checkout places the order straight away.
                    </Callout>
                  )}
                  <Stack gap={8} direction="horizontal" align="end">
                    <TextField label="Have a VAT ID?" placeholder="Enter VAT ID" UNSAFE_className="flex-1" />
                    <Button variant="secondary">Apply</Button>
                  </Stack>
                  <Stack gap={8} direction="horizontal" align="end">
                    <TextField label="Have a coupon code" placeholder="Enter coupon code" UNSAFE_className="flex-1" />
                    <Button variant="secondary">Apply</Button>
                  </Stack>
                </Stack>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <Link href={here()} variant="small" iconStart={<IconDeliveryTruck />} onPress={() => setAddressOpen(true)}>
                  Shipping details
                </Link>
              </CardContent>
            </Card>
          </Stack>
        </div>
      </div>

      <CloneDialog
        stage={state.stage}
        isOpen={cloneOpen}
        onOpenChange={setCloneOpen}
        onConfirm={(opts) => {
          const mainId = quote.role === 'clone' ? (main?.id ?? quote.id) : quote.id;
          cloneQuote(mainId, opts);
          navigate(state.stage === 1 ? href.quotes() : href.batch(mainId));
        }}
      />
      <AddressDrawer
        isOpen={addressOpen}
        onOpenChange={setAddressOpen}
        selectedId={quote.addressId}
        context={`Shipping address for ${quote.number}`}
        onConfirm={(addressId) => updateQuote(quote.id, { addressId })}
      />
    </Stack>
  );
}
