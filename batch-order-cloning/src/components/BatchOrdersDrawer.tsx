import {
  Badge,
  Button,
  Drawer,
  DrawerActions,
  DrawerBody,
  Link,
  Pagination,
  SearchField,
  Stack,
  Table,
  TableBody,
  TableBodyCell,
  TableBodyRow,
  TableContainer,
  TableEmptyState,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  Text,
} from '@cimpress-ui/react';
import { useEffect, useMemo, useState } from 'react';
import { money, type Order } from '../data';
import { href, navigate } from '../router';
import { useStore } from '../store';

const PAGE_SIZE = 20;

interface Props {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  batchId: string;
  currentOrderId: string;
}

export function BatchOrdersDrawer({ isOpen, onOpenChange, batchId, currentOrderId }: Props) {
  const { state, getAddress } = useStore();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setPage(1);
    }
  }, [isOpen]);

  const batch = state.batches.find((b) => b.id === batchId);
  const orders = useMemo(
    () =>
      state.orders
        .filter((o) => o.batchId === batchId)
        .sort((a, b) => (a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0)),
    [state.orders, batchId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) => {
      const a = getAddress(o.addressId);
      return `${o.number} ${a?.name ?? ''} ${a?.city ?? ''} ${a?.zip ?? ''}`.toLowerCase().includes(q);
    });
  }, [orders, query, getAddress]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const batchTotal = orders.reduce((s, o) => s + o.total, 0);
  const placedOn = orders[0]?.createdAt;

  const open = (o: Order) => {
    onOpenChange(false);
    navigate(href.order(o.id));
  };

  return (
    <Drawer title="Batch orders" isOpen={isOpen} onOpenChange={onOpenChange} size="large">
      {({ close }) => (
        <>
          <DrawerBody>
            <Stack gap={16}>
              <Text as="p" variant="medium" tone="subtle">
                {`${orders.length} orders · cloned from ${batch?.sourceNumber ?? 'the original quote'}${placedOn ? ` · placed ${placedOn}` : ''}`}
              </Text>
              <SearchField
                aria-label="Search batch orders"
                placeholder="Search by order number, recipient or city"
                value={query}
                onChange={(v) => {
                  setQuery(v);
                  setPage(1);
                }}
                autoFocus
              />
              <Text as="p" variant="small" tone="subtle">
                {query
                  ? `${filtered.length} of ${orders.length} orders match`
                  : `Showing ${filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–${Math.min(page * PAGE_SIZE, filtered.length)} of ${filtered.length}`}
              </Text>
              <TableContainer>
                <Table aria-label="Orders in this batch">
                  <TableHeader>
                    <TableHeaderRow>
                      <TableHeaderCell columnKey="order">Order</TableHeaderCell>
                      <TableHeaderCell columnKey="recipient">Recipient</TableHeaderCell>
                      <TableHeaderCell columnKey="status">Status</TableHeaderCell>
                      <TableHeaderCell columnKey="total" columnContentAlignment="end">
                        Total
                      </TableHeaderCell>
                    </TableHeaderRow>
                  </TableHeader>
                  <TableBody>
                    {visible.length === 0 ? (
                      <TableEmptyState title={`No orders match “${query}”`} description="Try a different order number, name or city." />
                    ) : (
                      visible.map((o) => {
                        const a = getAddress(o.addressId);
                        const isCurrent = o.id === currentOrderId;
                        return (
                          <TableBodyRow key={o.id}>
                            <TableBodyCell columnKey="order">
                              <Stack gap={8} direction="horizontal" align="center" wrap>
                                {isCurrent ? (
                                  <Text as="span" variant="medium-semibold">
                                    {o.number}
                                  </Text>
                                ) : (
                                  <Link href={href.order(o.id)} variant="medium" onPress={() => open(o)}>
                                    {o.number}
                                  </Link>
                                )}
                                {o.role === 'main' && (
                                  <Badge tone="purple" size="small">
                                    Main
                                  </Badge>
                                )}
                                {isCurrent && (
                                  <Badge tone="info" size="small">
                                    Current
                                  </Badge>
                                )}
                              </Stack>
                            </TableBodyCell>
                            <TableBodyCell columnKey="recipient">
                              <Stack gap={0}>
                                <Text as="span" variant="medium">
                                  {a?.name ?? '—'}
                                </Text>
                                <Text as="span" variant="small" tone="subtle">
                                  {a ? `${a.city}, ${a.state} ${a.zip}` : ''}
                                </Text>
                              </Stack>
                            </TableBodyCell>
                            <TableBodyCell columnKey="status">
                              <Badge size="small">Order created</Badge>
                            </TableBodyCell>
                            <TableBodyCell columnKey="total">{money(o.total, o.currency)}</TableBodyCell>
                          </TableBodyRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
              {pageCount > 1 && <Pagination aria-label="Batch orders pages" currentPage={page} pageCount={pageCount} onPageChange={setPage} />}
            </Stack>
          </DrawerBody>
          <DrawerActions>
            <Stack gap={16} direction="horizontal" align="center" justify="space-between" UNSAFE_className="flex-1">
              <Text as="span" variant="medium">
                Batch total:{' '}
                <Text as="span" variant="medium-semibold">
                  {money(batchTotal)}
                </Text>
              </Text>
              <Button variant="secondary" onPress={close}>
                Close
              </Button>
            </Stack>
          </DrawerActions>
        </>
      )}
    </Drawer>
  );
}
