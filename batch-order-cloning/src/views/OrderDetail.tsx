import {
  Badge,
  BreadcrumbItem,
  Breadcrumbs,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  CopyInline,
  Disclosure,
  Divider,
  IconButton,
  Link,
  SearchField,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  Tooltip,
  UNSTABLE_Stepper,
  UNSTABLE_StepperItem,
  toastQueue,
} from '@cimpress-ui/react';
import { IconInfoCircle, IconMenuMoreVertical } from '@cimpress-ui/react/icons';
import { useState, type ReactNode } from 'react';
import { BatchOrdersDrawer } from '../components/BatchOrdersDrawer';
import { ProductThumb } from '../components/CustomerPanel';
import { MetaRow } from '../components/MetaRow';
import { CUSTOMER, PAYMENT_METHODS, SHIPPING_METHODS, money, type Address, type Item } from '../data';
import { here, href } from '../router';
import { useStore } from '../store';

const notInPrototype = () => toastQueue.info('Not part of this prototype');

function Row({ label, value, tone, strong }: { label: string; value: ReactNode; tone?: 'success'; strong?: boolean }) {
  const variant = strong ? 'medium-semibold' : 'small';
  return (
    <Stack gap={8} direction="horizontal" justify="space-between" align="center">
      <Text as="span" variant={variant} tone={tone}>
        {label}
      </Text>
      <Text as="span" variant={variant} tone={tone}>
        {value}
      </Text>
    </Stack>
  );
}

function AddressLines({ address }: { address?: Address }) {
  if (!address) return null;
  return (
    <Text as="p" variant="small">
      {address.name}
      <br />
      {address.line1},
      <br />
      {address.city},
      <br />
      {address.state} {address.zip}, {address.country === 'United States' ? 'USA' : address.country}
      <br />
      {address.phone}
    </Text>
  );
}

function ItemCard({ item, arrival, isSelected, onSelect }: { item: Item; arrival?: string; isSelected: boolean; onSelect: (v: boolean) => void }) {
  return (
    <Card>
      <CardContent>
        <Stack gap={12}>
          <Stack gap={8} direction="horizontal" align="start" justify="space-between">
            <Stack gap={8} direction="horizontal" align="start">
              <Checkbox aria-label={`Select ${item.name}`} isSelected={isSelected} onChange={onSelect} />
              <Stack gap={8}>
                <Text as="p" variant="small-semibold">
                  {item.name}
                </Text>
                <div>
                  <Badge size="small">Order created</Badge>
                </div>
              </Stack>
            </Stack>
            <IconButton icon={<IconMenuMoreVertical />} aria-label={`More actions for ${item.name}`} variant="tertiary" size="small" onPress={notInPrototype} />
          </Stack>
          <ProductThumb size="large" />
          <Divider />
          <Stack gap={8}>
            <Row label="Doc ID" value={<CopyInline variant="small">91002...vj123</CopyInline>} />
            <Row label="Item ID" value={<CopyInline variant="small">91002...321h</CopyInline>} />
            <Link href={here()} variant="small" onPress={notInPrototype}>
              View more item details
            </Link>
            <Row label="Total item quantity" value={String(item.quantity)} />
            <Row label="Expected by" value={arrival ?? '--'} />
            <Row label="Shipped on" value="--" />
            <Row label="Delivered on" value="--" />
            <Row label="Tracking ID" value="--" />
            <Row label="Fulfiller" value="In house" />
          </Stack>
          <Divider />
          <Stack gap={8}>
            <Row
              label="Item Price"
              value={
                <Stack gap={4} direction="horizontal" align="center">
                  {money(item.unitPrice * item.quantity + item.setupFee)}
                  <Tooltip label="Includes setup fee">
                    <IconButton icon={<IconInfoCircle />} aria-label="Item price details" variant="tertiary" size="small" />
                  </Tooltip>
                </Stack>
              }
            />
            <Row label="Shipping Price" value={money(0)} />
            <Stack gap={0} direction="horizontal" justify="end">
              <Link href={here()} variant="small" onPress={notInPrototype}>
                View full pricing breakdown
              </Link>
            </Stack>
          </Stack>
          <Callout tone="info" title="No shipment info">
            Item is not in production yet
          </Callout>
          <Text as="p" variant="small-semibold">
            Re-Care Actions
          </Text>
          <Divider />
          <Disclosure title="Attributes" variant="subtle" size="small">
            <Text as="p" variant="small" tone="subtle">
              Not designed in Figma.
            </Text>
          </Disclosure>
        </Stack>
      </CardContent>
    </Card>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const { state, getAddress } = useStore();
  const [batchOpen, setBatchOpen] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const order = state.orders.find((o) => o.id === id);
  if (!order) {
    return (
      <Callout tone="warning" title="Order not found">
        <Link href={href.orders()}>Back to orders</Link>
      </Callout>
    );
  }
  const address = getAddress(order.addressId);
  const billing = state.addresses.find((a) => a.isDefault) ?? address;
  const ship = SHIPPING_METHODS.find((m) => m.id === order.shippingMethodId);
  const pay = PAYMENT_METHODS.find((p) => p.id === order.paymentMethodId);
  const batchCount = order.batchId ? state.orders.filter((o) => o.batchId === order.batchId).length : 0;
  const batch = state.batches.find((b) => b.id === order.batchId);
  const price = order.items.reduce((s, i) => s + i.unitPrice * i.quantity + i.setupFee, 0);
  const vat = order.items.reduce((s, i) => s + i.vat, 0);
  const shipFee = ship?.fee ?? 0;
  const count = order.items.filter((i) => selected.has(i.id)).length;

  return (
    <Stack gap={16}>
      <Breadcrumbs aria-label="Order breadcrumbs">
        <BreadcrumbItem href={href.orders()}>Order</BreadcrumbItem>
        <BreadcrumbItem href={href.order(order.id)}>{order.number}</BreadcrumbItem>
      </Breadcrumbs>

      <Stack gap={12} direction="horizontal" align="start" justify="space-between">
        <Stack gap={4}>
          <Stack gap={8} direction="horizontal" align="center">
            <CopyInline variant="title-4">{order.number}</CopyInline>
            {order.batchId && (
              <Badge tone="info" size="small">
                Part of batch order
              </Badge>
            )}
          </Stack>
          <MetaRow
            items={[
              <Text key="n" as="span" variant="small">
                {address?.name ?? CUSTOMER.name}
              </Text>,
              <Text key="e" as="span" variant="small">
                {CUSTOMER.email}
              </Text>,
              <CopyInline key="p" variant="small">
                {address?.phone ?? CUSTOMER.phone}
              </CopyInline>,
            ]}
          />
        </Stack>
        <Stack gap={8} direction="horizontal">
          <Button variant="secondary">Cancel</Button>
          <IconButton icon={<IconMenuMoreVertical />} aria-label="More order actions" variant="secondary" />
        </Stack>
      </Stack>

      {order.batchId && (
        <Callout
          tone="info"
          title="Part of a batch order"
          actions={
            <Button size="small" variant="secondary" onPress={() => setBatchOpen(true)}>
              {`View batch orders (${batchCount})`}
            </Button>
          }
        >
          <Text as="p" variant="medium">
            Cloned from{' '}
            {batch ? (
              <Link href={href.quote(batch.sourceQuoteId)} variant="medium">
                {batch.sourceNumber}
              </Link>
            ) : (
              'the original quote'
            )}
            {` · ${batchCount} ${batchCount === 1 ? 'order' : 'orders'} in this batch`}
          </Text>
        </Callout>
      )}
      {order.batchId && (
        <BatchOrdersDrawer isOpen={batchOpen} onOpenChange={setBatchOpen} batchId={order.batchId} currentOrderId={order.id} />
      )}

      <Card>
        <CardContent>
          <UNSTABLE_Stepper currentStep={2}>
            <UNSTABLE_StepperItem description={`${order.createdAt}, 4:46 AM India Time`}>Order created on</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem>Paid</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 items">Production</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 items">Shipped</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 item">Delivered</UNSTABLE_StepperItem>
          </UNSTABLE_Stepper>
        </CardContent>
      </Card>

      <div className={state.stage === 2 ? 'four-col' : 'three-col'}>
        <Card>
          <CardHeader title="Shipping Details" />
          <CardContent>
            <Stack gap={12}>
              <AddressLines address={address} />
              <Divider />
              <Row label="SMS Subscription" value="No" />
              <Divider />
              <Text as="p" variant="small">
                Estimated arrival date is {ship?.arrival ?? '--'}
              </Text>
            </Stack>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Billing Details" />
          <CardContent>
            <AddressLines address={billing} />
          </CardContent>
        </Card>
        {state.stage === 2 && (
          <Card>
            <CardHeader title="More order details" />
            <CardContent>
              <Stack gap={12}>
                {[
                  ['Sales Rep', 'Sneha.Maheshwari@pens.com'],
                  ['Created By', 'Sneha.Maheshwari@pens.com'],
                  ['Order Type', 'IE_MO MAIL'],
                  ['Request Date', '7 Sept 2026'],
                  ['PO Number', '12345678abcdefgh9976'],
                ].map(([label, value]) => (
                  <Stack key={label} gap={0}>
                    <Text as="span" variant="small" tone="subtle">
                      {label}
                    </Text>
                    <Text as="span" variant="small">
                      {value}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}
        <Card>
          <CardHeader
            title="Pricing"
            tools={
              <Badge tone="success" size="small">
                {`Paid through ${pay?.label ?? 'PoBA'}`}
              </Badge>
            }
          />
          <CardContent>
            <Stack gap={8}>
              <Row label={`Price (${order.items.length} items)`} value={money(price, order.currency)} />
              <Row label="Shipping fee" value={money(shipFee, order.currency)} />
              <Row label="Savings" value={`- ${money(0, order.currency)}`} tone="success" />
              <Divider />
              <Row label="Subtotal" value={money(price + shipFee, order.currency)} />
              <Row label="VAT" value={money(vat, order.currency)} />
              <Row label="Order total" value={money(order.total, order.currency)} strong />
              <Stack gap={8} direction="horizontal" justify="space-between">
                <Link href={here()} variant="small" onPress={notInPrototype}>
                  Payment timeline
                </Link>
                <Link href={here()} variant="small" onPress={notInPrototype}>
                  Full pricing breakdown
                </Link>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <Tabs aria-label="Order sections" defaultSelectedKey="items">
            <TabList>
              <Tab id="items">Line Items</Tab>
              <Tab id="shipment">Shipment info</Tab>
              <Tab id="finance">Financial History</Tab>
              <Tab id="events">Events</Tab>
            </TabList>
            <TabPanels>
              <TabPanel id="items">
                <Stack gap={16}>
                  <SearchField aria-label="Search line items" placeholder="Search by item ID, item name, Tracking ID" />
                  <div className="toolbar">
                    <Stack gap={12} direction="horizontal" align="center" justify="space-between">
                      <Checkbox
                        isSelected={count > 0 && count === order.items.length}
                        isIndeterminate={count > 0 && count < order.items.length}
                        onChange={(on) => setSelected(on ? new Set(order.items.map((i) => i.id)) : new Set())}
                      >
                        {`${count} out of ${order.items.length} items selected`}
                      </Checkbox>
                      <Stack gap={4} direction="horizontal">
                        {['Refund', 'Credit', 'Replace', 'Add to Cart', 'Cancel'].map((a) => (
                          <Button key={a} variant="tertiary" size="small" isDisabled={count === 0} onPress={notInPrototype}>
                            {a}
                          </Button>
                        ))}
                      </Stack>
                    </Stack>
                  </div>
                  <div className="item-grid">
                    {order.items.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        arrival={ship?.arrival}
                        isSelected={selected.has(item.id)}
                        onSelect={(on) =>
                          setSelected((prev) => {
                            const next = new Set(prev);
                            if (on) next.add(item.id);
                            else next.delete(item.id);
                            return next;
                          })
                        }
                      />
                    ))}
                  </div>
                </Stack>
              </TabPanel>
              <TabPanel id="shipment">{null}</TabPanel>
              <TabPanel id="finance">{null}</TabPanel>
              <TabPanel id="events">{null}</TabPanel>
            </TabPanels>
          </Tabs>
        </CardContent>
      </Card>
    </Stack>
  );
}
