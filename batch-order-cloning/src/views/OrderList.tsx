import { Badge, Callout, Disclosure, DisclosureGroup, IconButton, IconLinkButton, SearchField, Stack, Text, toastQueue } from '@cimpress-ui/react';
import { IconArrowRight, IconCart, IconUser } from '@cimpress-ui/react/icons';
import { useMemo, useState } from 'react';
import { ProductThumb } from '../components/CustomerPanel';
import { MetaRow } from '../components/MetaRow';
import { formatStreet, itemTotal, money, type Order } from '../data';
import { href } from '../router';
import { useStore } from '../store';

const addToCart = () => toastQueue.info('Not part of this prototype');

function OrderRow({ order, showBatchCallout }: { order: Order; showBatchCallout: boolean }) {
  const { getAddress } = useStore();
  const address = getAddress(order.addressId);
  return (
    <Disclosure
      id={order.id}
      title={order.number}
      badge={
        <Text as="span" variant="small">
          ({order.items.length} {order.items.length === 1 ? 'item' : 'items'})
        </Text>
      }
      actions={
        <Stack gap={12} direction="horizontal" align="center">
          <MetaRow
            items={[
              address && (
                <Stack key="a" gap={4} direction="horizontal" align="center">
                  <IconUser tone="subtle" />
                  <Text as="span" variant="small" UNSAFE_className="row-meta">
                    {formatStreet(address)}
                  </Text>
                </Stack>
              ),
              <Text key="d" as="span" variant="small" UNSAFE_className="nowrap">
                {order.createdAt}
              </Text>,
              <Text key="t" as="span" variant="medium-semibold" UNSAFE_className="nowrap">
                {money(order.total, order.currency)}
              </Text>,
            ]}
          />
          <IconButton icon={<IconCart />} aria-label={`Add ${order.number} to cart`} variant="tertiary" size="small" onPress={addToCart} />
          <IconLinkButton href={href.order(order.id)} icon={<IconArrowRight />} aria-label={`Open order ${order.number}`} variant="tertiary" size="small" />
        </Stack>
      }
    >
      <Stack gap={12}>
        {showBatchCallout && <Callout tone="info">This is a batch order</Callout>}
        {order.items.map((item) => (
          <Stack key={item.id} gap={12} direction="horizontal" align="center">
            <ProductThumb />
            <Stack gap={4} UNSAFE_className="flex-1">
              <Stack gap={8} direction="horizontal" align="center">
                <Text as="span" variant="medium-semibold">
                  {item.name}
                </Text>
                <Badge size="small">Order created</Badge>
              </Stack>
              <Text as="span" variant="small">
                {item.sku}
              </Text>
            </Stack>
            <Stack gap={0} align="end">
              <Text as="span" variant="medium">
                {money(itemTotal(item))}
              </Text>
              <Text as="span" variant="small">
                {item.quantity} x {item.unitPrice.toFixed(2)} / unit
              </Text>
            </Stack>
            <IconButton icon={<IconCart />} aria-label={`Add ${item.name} to cart`} variant="tertiary" size="small" onPress={addToCart} />
          </Stack>
        ))}
      </Stack>
    </Disclosure>
  );
}

export function OrderList() {
  const { state } = useStore();
  const [query, setQuery] = useState('');

  // Orders from one batch are listed together (main first); the first one opens with the "This is a batch order" callout, as in Figma.
  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (o: Order) => !q || o.number.toLowerCase().includes(q);
    const out: Order[][] = [];
    const seen = new Set<string>();
    for (const o of state.orders) {
      if (o.batchId) {
        if (seen.has(o.batchId)) continue;
        seen.add(o.batchId);
        const os = state.orders
          .filter((x) => x.batchId === o.batchId && match(x))
          .sort((a, b) => (a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0));
        if (os.length) out.push(os);
      } else if (match(o)) out.push([o]);
    }
    return out;
  }, [state.orders, query]);

  const firstBatch = groups.find((g) => g[0].batchId)?.[0];

  return (
    <Stack gap={16}>
      <SearchField aria-label="Search orders" placeholder="Search" value={query} onChange={setQuery} />
      {groups.length === 0 && (
        <div className="empty-state">
          <Text as="p" variant="medium-semibold">
            No orders match “{query}”
          </Text>
        </div>
      )}
      {groups.map((g) => (
        <DisclosureGroup key={g[0].id} defaultExpandedKeys={g[0] === firstBatch ? [g[0].id] : []}>
          {g.map((o) => (
            <OrderRow key={o.id} order={o} showBatchCallout={!!o.batchId} />
          ))}
        </DisclosureGroup>
      ))}
    </Stack>
  );
}
