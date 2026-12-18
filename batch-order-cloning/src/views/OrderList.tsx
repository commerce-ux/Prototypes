import {
  Badge,
  Callout,
  Disclosure,
  DisclosureGroup,
  IconLinkButton,
  SearchField,
  Stack,
  Text,
} from '@cimpress-ui/react';
import { IconArrowRight, IconCart, IconDuplicate, IconSearch, IconUser } from '@cimpress-ui/react/icons';
import { useMemo, useState } from 'react';
import { ProductThumb } from '../components/CustomerPanel';
import { formatAddress, itemTotal, money, type Order } from '../data';
import { href } from '../router';
import { useStore } from '../store';

function OrderRow({ order, showBatchCallout }: { order: Order; showBatchCallout: boolean }) {
  const { getAddress } = useStore();
  return (
    <Disclosure
      id={order.id}
      title={order.number}
      badge={
        <Stack gap={4} direction="horizontal" align="center">
          <Text as="span" variant="small" tone="subtle">
            ({order.items.length} {order.items.length === 1 ? 'item' : 'items'})
          </Text>
          {order.role === 'main' && (
            <Badge tone="purple" size="small">
              Main
            </Badge>
          )}
          {order.role === 'clone' && (
            <Badge tone="info" size="small">
              Clone
            </Badge>
          )}
        </Stack>
      }
      actions={
        <Stack gap={12} direction="horizontal" align="center">
          <Stack gap={4} direction="horizontal" align="center">
            <IconUser tone="subtle" />
            <Text as="span" variant="small" tone="subtle" UNSAFE_className="row-meta">
              {formatAddress(getAddress(order.addressId))}
            </Text>
          </Stack>
          <Text as="span" variant="small" tone="subtle">
            {order.createdAt}
          </Text>
          <Text as="span" variant="medium-semibold">
            {money(order.total, order.currency)}
          </Text>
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
              <Text as="span" variant="small" tone="subtle">
                {item.sku}
              </Text>
            </Stack>
            <Stack gap={0} align="end">
              <Text as="span" variant="medium">
                {money(itemTotal(item))}
              </Text>
              <Text as="span" variant="small" tone="subtle">
                {item.quantity} x {item.unitPrice.toFixed(2)} / unit
              </Text>
            </Stack>
            <IconCart tone="accent" />
          </Stack>
        ))}
      </Stack>
    </Disclosure>
  );
}

export function OrderList() {
  const { state } = useStore();
  const [query, setQuery] = useState('');

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (o: Order) => !q || o.number.toLowerCase().includes(q);
    const out: { batchId: string | null; orders: Order[] }[] = [];
    const seen = new Set<string>();
    for (const o of state.orders) {
      if (o.batchId) {
        if (seen.has(o.batchId)) continue;
        seen.add(o.batchId);
        const os = state.orders
          .filter((x) => x.batchId === o.batchId && match(x))
          .sort((a, b) => (a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0));
        if (os.length) out.push({ batchId: o.batchId, orders: os });
      } else if (match(o)) out.push({ batchId: null, orders: [o] });
    }
    return out;
  }, [state.orders, query]);

  return (
    <Stack gap={16}>
      <SearchField aria-label="Search orders" placeholder="Search by order number" value={query} onChange={setQuery} />
      {groups.length === 0 && (
        <div className="empty-state">
          <Stack gap={8} align="center">
            <IconSearch size={32} tone="subtle" />
            <Text as="p" variant="body-semibold">
              No orders match “{query}”
            </Text>
            <Text as="p" variant="medium" tone="subtle">
              Check the order number and try again.
            </Text>
          </Stack>
        </div>
      )}
      {groups.map((g) => {
        if (!g.batchId) {
          return (
            <DisclosureGroup key={g.orders[0].id}>
              <OrderRow order={g.orders[0]} showBatchCallout={false} />
            </DisclosureGroup>
          );
        }
        const batch = state.batches.find((b) => b.id === g.batchId);
        return (
          <div key={g.batchId} className="batch-group">
            <Stack gap={12}>
              <Stack gap={8} direction="horizontal" align="center">
                <IconDuplicate tone="info" />
                <Text as="span" variant="medium-semibold">
                  Batch order from {batch?.sourceNumber}
                </Text>
                <Badge tone="indigo" size="small">
                  {`${g.orders.length} ${g.orders.length === 1 ? 'order' : 'orders'}`}
                </Badge>
              </Stack>
              <DisclosureGroup defaultExpandedKeys={[g.orders[0].id]}>
                {g.orders.map((o, i) => (
                  <OrderRow key={o.id} order={o} showBatchCallout={i === 0} />
                ))}
              </DisclosureGroup>
            </Stack>
          </div>
        );
      })}
    </Stack>
  );
}
