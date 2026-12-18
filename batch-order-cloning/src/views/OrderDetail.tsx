import {
  Badge,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  CopyInline,
  Divider,
  IconButton,
  Link,
  Stack,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  UNSTABLE_Stepper,
  UNSTABLE_StepperItem,
} from '@cimpress-ui/react';
import { IconMenuMoreVertical } from '@cimpress-ui/react/icons';
import { BatchOrdersDrawer } from '../components/BatchOrdersDrawer';
import { ProductThumb } from '../components/CustomerPanel';
import { useState } from 'react';
import { CUSTOMER, PAYMENT_METHODS, SHIPPING_METHODS, itemTotal, itemsTotal, money } from '../data';
import { href } from '../router';
import { useStore } from '../store';

function Row({ label, value, tone }: { label: string; value: string; tone?: 'success' }) {
  return (
    <Stack gap={8} direction="horizontal" justify="space-between">
      <Text as="span" variant="medium" tone={tone}>
        {label}
      </Text>
      <Text as="span" variant="medium" tone={tone}>
        {value}
      </Text>
    </Stack>
  );
}

export function OrderDetail({ id }: { id: string }) {
  const { state, getAddress } = useStore();
  const [batchOpen, setBatchOpen] = useState(false);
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

  return (
    <Stack gap={16}>
      <Stack gap={12} direction="horizontal" align="start" justify="space-between">
        <Stack gap={8}>
          <Stack gap={8} direction="horizontal" align="center">
            <CopyInline variant="title-4">{order.number}</CopyInline>
            {order.batchId && <Badge tone="info">Part of batch order</Badge>}
          </Stack>
          <Text as="p" variant="small" tone="subtle">
            {address?.name ?? CUSTOMER.name} · {CUSTOMER.email} · {address?.phone ?? CUSTOMER.phone}
          </Text>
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
            <UNSTABLE_StepperItem description={`${order.createdAt}, 4:46 AM India time`}>Order created</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem>Paid</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 items">Production</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 items">Shipped</UNSTABLE_StepperItem>
            <UNSTABLE_StepperItem description="0 items">Delivered</UNSTABLE_StepperItem>
          </UNSTABLE_Stepper>
        </CardContent>
      </Card>

      <div className="three-col">
        <Card>
          <CardHeader title="Shipping details" />
          <CardContent>
            <Stack gap={8}>
              <Text as="p" variant="medium">
                {address?.name}
                <br />
                {address?.line1}
                <br />
                {address?.city}, {address?.state} {address?.zip}, {address?.country}
                <br />
                {address?.phone}
              </Text>
              <Divider />
              <Row label="Shipping method" value={ship?.label ?? '—'} />
              <Text as="p" variant="medium">
                Estimated arrival date is {ship?.arrival ?? '—'}
              </Text>
            </Stack>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Billing details" />
          <CardContent>
            <Text as="p" variant="medium">
              {billing?.name}
              <br />
              {billing?.line1}
              <br />
              {billing?.city}, {billing?.state} {billing?.zip}, {billing?.country}
              <br />
              {billing?.phone}
            </Text>
          </CardContent>
        </Card>
        <Card>
          <CardHeader title="Pricing" tools={<Badge tone="success" size="small">{pay ? `Paid through ${pay.label}` : 'Paid'}</Badge>} />
          <CardContent>
            <Stack gap={8}>
              <Row label={`Price (${order.items.length} items)`} value={money(itemsTotal(order.items))} />
              <Row label="Shipping fee" value={money(ship?.fee ?? 0)} />
              <Divider />
              <Stack gap={8} direction="horizontal" justify="space-between">
                <Text as="span" variant="body-semibold">
                  Order total
                </Text>
                <Text as="span" variant="body-semibold">
                  {money(order.total, order.currency)}
                </Text>
              </Stack>
            </Stack>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <Tabs aria-label="Order sections" defaultSelectedKey="items">
            <TabList>
              <Tab id="items">Line items</Tab>
              <Tab id="shipment">Shipment info</Tab>
              <Tab id="finance">Financial history</Tab>
              <Tab id="events">Events</Tab>
            </TabList>
            <TabPanels>
              <TabPanel id="items">
                <div className="item-grid">
                  {order.items.map((item) => (
                    <Card key={item.id}>
                      <CardContent>
                        <Stack gap={12}>
                          <Text as="p" variant="medium-semibold">
                            {item.name}
                          </Text>
                          <Badge size="small">Order created</Badge>
                          <ProductThumb size="large" />
                          <Row label="Item ID" value={item.sku} />
                          <Row label="Total item quantity" value={String(item.quantity)} />
                          <Row label="Expected by" value={ship?.arrival ?? '—'} />
                          <Row label="Fulfiller" value="In house" />
                          <Divider />
                          <Row label="Item price" value={money(itemTotal(item))} />
                          <Callout tone="info" title="No shipment info">
                            Item is not in production yet
                          </Callout>
                        </Stack>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabPanel>
              <TabPanel id="shipment">
                <Text as="p" variant="medium" tone="subtle">
                  No shipments yet.
                </Text>
              </TabPanel>
              <TabPanel id="finance">
                <Text as="p" variant="medium" tone="subtle">
                  {`Payment of ${money(order.total, order.currency)}${pay ? ` via ${pay.label}` : ''}.`}
                </Text>
              </TabPanel>
              <TabPanel id="events">
                <Text as="p" variant="medium" tone="subtle">
                  {order.batchId ? `Order created as part of a batch from ${batch?.sourceNumber}.` : 'Order created.'}
                </Text>
              </TabPanel>
            </TabPanels>
          </Tabs>
        </CardContent>
      </Card>
    </Stack>
  );
}
