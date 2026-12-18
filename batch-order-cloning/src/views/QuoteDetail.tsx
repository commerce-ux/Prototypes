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
  NumberField,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Text,
  TextField,
  toastQueue,
} from '@cimpress-ui/react';
import { IconChevronLeft, IconDeliveryTruck, IconDuplicate, IconMenuMoreVertical, IconTrash } from '@cimpress-ui/react/icons';
import { useState } from 'react';
import { AddressDrawer } from '../components/AddressDrawer';
import { CloneDialog } from '../components/CloneDialog';
import { ProductThumb } from '../components/CustomerPanel';
import { SHIPPING_METHODS, itemTotal, itemsTotal, money, quoteTotal, type Quote } from '../data';
import { href, navigate } from '../router';
import { useStore } from '../store';

export function ShippingMethodSelect({
  value,
  onChange,
  label = 'Shipping method',
}: {
  value: string | null;
  onChange: (v: string) => void;
  label?: string;
}) {
  return (
    <Select label={label} isRequired placeholder="Select" value={value} onChange={(k) => k && onChange(String(k))}>
      {SHIPPING_METHODS.map((m) => (
        <SelectItem key={m.id} id={m.id} description={`Estimated arrival ${m.arrival}`}>
          {`${m.label} · ${money(m.fee)}`}
        </SelectItem>
      ))}
    </Select>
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
          <TextField label="Sales rep email" isRequired defaultValue="j.appleseed@email.com" description="Sales rep email saved" />
          <TextField label="Customer PO number" isRequired defaultValue="12345678abcdefgh9976" description="Customer PO number saved" />
          <DatePicker label="Order request date" />
        </div>
        <Stack gap={8} direction="horizontal" justify="end">
          <Button variant="secondary">Cancel</Button>
          <Button variant="primary" onPress={() => toastQueue.success('Sales and order info saved')}>
            Save changes
          </Button>
        </Stack>
      </Stack>
    </Disclosure>
  );
}

function QuoteItems({ quote }: { quote: Quote }) {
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
            <Checkbox
              isSelected={count > 0 && count === quote.items.length}
              isIndeterminate={count > 0 && count < quote.items.length}
              onChange={(on) => setSelected(on ? new Set(quote.items.map((i) => i.id)) : new Set())}
            >
              {`${count} out of ${quote.items.length} items selected`}
            </Checkbox>
          </div>
          {quote.items.map((item) => (
            <Card key={item.id}>
              <CardContent UNSAFE_className="item-row-container">
                <Stack gap={16}>
                  <Stack gap={8} direction="horizontal" align="start">
                    <Checkbox aria-label={`Select ${item.name}`} isSelected={selected.has(item.id)} onChange={(on) => toggle(item.id, on)} />
                    <Stack gap={4}>
                      <Text as="p" variant="body-semibold">
                        {item.name}
                      </Text>
                      <Stack gap={8} direction="horizontal" align="center" wrap>
                        <Text as="span" variant="medium">
                          {item.unitPrice.toFixed(2)} EUR/unit
                        </Text>
                        <CopyInline variant="medium">{item.sku}</CopyInline>
                        <Badge tone="success" size="small">
                          Artwork review success
                        </Badge>
                      </Stack>
                    </Stack>
                  </Stack>
                  <div className="item-row">
                    <ProductThumb size="large" />
                    <NumberField
                      label="Quantity"
                      minValue={1}
                      maxValue={1000000}
                      value={item.quantity}
                      isReadOnly={!!quote.orderId}
                      onChange={(v) =>
                        updateQuote(quote.id, { items: quote.items.map((i) => (i.id === item.id ? { ...i, quantity: v ?? 1 } : i)) })
                      }
                      description="Quantity has to be between 1 and 1000000"
                      UNSAFE_style={{ maxWidth: 272 }}
                    />
                    <Stack gap={4} align="end" UNSAFE_className="item-row-prices">
                      <Text as="span" variant="small" tone="subtle">
                        Base price {money(item.unitPrice * item.quantity)}
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        Setup fee {money(item.setupFee)}
                      </Text>
                      <Text as="span" variant="small" tone="subtle">
                        VAT {money(item.vat)}
                      </Text>
                      <Text as="span" variant="body-semibold">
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

  // Figma ends at "User can proceed to checkout and create an order", so checkout goes straight to order creation.
  const checkout = () => {
    const [o] = placeOrders([quote.id]);
    toastQueue.success(`Order ${o.number} created`);
    navigate(href.order(o.id));
  };

  return (
    <Stack gap={16}>
      <Link href={href.quotes()} variant="medium" iconStart={<IconChevronLeft />}>
        Back to quotes
      </Link>

      <Stack gap={12} direction="horizontal" align="start" justify="space-between">
        <Stack gap={8}>
          <Stack gap={8} direction="horizontal" align="center" wrap>
            <CopyInline variant="body-semibold">{quote.number}</CopyInline>
            <Text as="span" variant="medium" tone="subtle">
              ({quote.items.length} items)
            </Text>
            {quote.role === 'main' && <Badge tone="purple">Main quote</Badge>}
            {quote.role === 'clone' && <Badge tone="info">{`Clone of ${quote.cloneOf}`}</Badge>}
            {quote.batchId && <Badge tone="indigo">{`Batch · ${batch.length} quotes`}</Badge>}
          </Stack>
          <Text as="p" variant="small" tone="subtle">
            Store: National Pen - IE - Production · Quote ID: 6aaa...a3df1 · Sales rep: j.appleseed@email.com · Order type: IE_MO_Mail · Customer PO no.:{' '}
            {quote.po}
          </Text>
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
                else toastQueue.info('Not part of this prototype');
              }}
            >
              <MenuItem id="email">Email preview</MenuItem>
              <MenuItem id="charge">Charge override</MenuItem>
              <MenuItem id="artwork">Send for artwork review</MenuItem>
              <MenuItem id="clone" isDisabled={!!quote.orderId}>
                Clone cart
              </MenuItem>
              <MenuItem id="delete" icon={<IconTrash />}>
                Delete cart
              </MenuItem>
            </Menu>
          </MenuRoot>
        </Stack>
      </Stack>

      {order && (
        <Callout tone="success" title="This quote has been converted to an order">
          <Link href={href.order(order.id)}>View order {order.number}</Link>
        </Callout>
      )}
      {state.stage === 2 && main && !order && (
        <Callout
          tone="info"
          title={`This quote is part of a batch of ${batch.length} quotes`}
          actions={
            <LinkButton href={href.batch(main.id)} size="small" variant="secondary">
              Manage batch
            </LinkButton>
          }
        >
          Set addresses, shipping and payment for all quotes in the batch at once, then place all orders together.
        </Callout>
      )}

      <div className="quote-layout-container">
        <div className="quote-layout">
          <Stack gap={16}>
            <SalesInfo />
            <QuoteItems quote={quote} />
          </Stack>
  
          <Stack gap={16}>
            <Card>
              <CardContent>
                <Stack gap={8}>
                  <Stack gap={8} direction="horizontal" justify="space-between">
                    <Text as="span" variant="medium">
                      Price ({quote.items.length} items)
                    </Text>
                    <Text as="span" variant="medium">
                      {money(itemsTotal(quote.items))}
                    </Text>
                  </Stack>
                  <Stack gap={8} direction="horizontal" justify="space-between">
                    <Text as="span" variant="medium">
                      Shipping fee
                    </Text>
                    <Text as="span" variant="medium">
                      {quote.shippingMethodId ? money(SHIPPING_METHODS.find((m) => m.id === quote.shippingMethodId)!.fee) : 'TBD'}
                    </Text>
                  </Stack>
                  <Divider />
                  <Stack gap={8} direction="horizontal" justify="space-between">
                    <Text as="span" variant="body-semibold">
                      Total due
                    </Text>
                    <Text as="span" variant="body-semibold">
                      {money(quoteTotal(quote))}
                    </Text>
                  </Stack>
                  <Button
                    variant="primary"
                    fullWidth
                    isDisabled={order ? { reason: 'Already converted to an order' } : false}
                    onPress={checkout}
                  >
                    Checkout
                  </Button>
                  <TextField label="Have a VAT ID?" placeholder="Enter VAT ID" />
                  <TextField label="Have a coupon code?" placeholder="Enter coupon code" />
                </Stack>
              </CardContent>
            </Card>
  
            <Card>
              <CardContent>
                <Link href={href.quote(quote.id)} variant="medium" iconStart={<IconDeliveryTruck />} onPress={() => setAddressOpen(true)}>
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
        quoteNumber={quote.number}
        onConfirm={(opts) => {
          const mainId = quote.role === 'clone' ? (main?.id ?? quote.id) : quote.id;
          cloneQuote(mainId, opts);
          const message = 'upload' in opts ? 'Clones created from the address list' : `${opts.count} clones created from ${quote.number}`;
          toastQueue.success(message);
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
