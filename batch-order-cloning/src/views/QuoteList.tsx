import {
  Badge,
  Button,
  Card,
  CardContent,
  DatePicker,
  Disclosure,
  DisclosureGroup,
  IconButton,
  IconLinkButton,
  LinkButton,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Text,
  toastQueue,
} from '@cimpress-ui/react';
import { IconArrowRight, IconDuplicate, IconFilter, IconTrash, IconUser, IconWarning } from '@cimpress-ui/react/icons';
import { useMemo, useState } from 'react';
import { formatAddress, itemTotal, money, quoteTotal, type Quote } from '../data';
import { href } from '../router';
import { useStore } from '../store';
import { ProductThumb } from '../components/CustomerPanel';

export function QuoteRow({ quote }: { quote: Quote }) {
  const { getAddress, deleteQuote } = useStore();
  const address = getAddress(quote.addressId);
  return (
    <Disclosure
      id={quote.id}
      title={quote.number}
      badge={
        <Stack gap={4} direction="horizontal" align="center">
          <Text as="span" variant="small" tone="subtle">
            ({quote.items.length} items)
          </Text>
          {quote.role === 'main' && (
            <Badge tone="purple" size="small">
              Main
            </Badge>
          )}
          {quote.role === 'clone' && (
            <Badge tone="info" size="small">
              Clone
            </Badge>
          )}
          {quote.orderId && (
            <Badge tone="success" size="small">
              Order placed
            </Badge>
          )}
        </Stack>
      }
      actions={
        <Stack gap={12} direction="horizontal" align="center">
          <Stack gap={4} direction="horizontal" align="center">
            {address ? <IconUser tone="subtle" /> : <IconWarning tone="warning" />}
            <Text as="span" variant="small" tone={address ? 'subtle' : 'warning'} UNSAFE_className="row-meta">
              {address ? formatAddress(address) : 'Shipping address not added'}
            </Text>
          </Stack>
          <Text as="span" variant="medium-semibold">
            {money(quoteTotal(quote))}
          </Text>
          <IconLinkButton href={href.quote(quote.id)} icon={<IconArrowRight />} aria-label={`Open ${quote.number}`} variant="tertiary" size="small" />
          <IconButton
            icon={<IconTrash />}
            aria-label={`Delete ${quote.number}`}
            variant="tertiary"
            tone="critical"
            size="small"
            isDisabled={quote.role === 'main' || !!quote.orderId}
            onPress={() => {
              deleteQuote(quote.id);
              toastQueue.info(`${quote.number} deleted`);
            }}
          />
        </Stack>
      }
    >
      <Stack gap={12}>
        <Text as="p" variant="small" tone="subtle">
          {`Created on ${quote.createdAt} by ${quote.createdBy} · PO: ${quote.po}`}
        </Text>
        {quote.items.map((item) => (
          <Stack key={item.id} gap={12} direction="horizontal" align="center">
            <ProductThumb />
            <Stack gap={4} UNSAFE_className="flex-1">
              <Text as="p" variant="medium-semibold">
                {item.name}
              </Text>
              <Stack gap={8} direction="horizontal" align="center">
                <Text as="span" variant="small" tone="subtle">
                  {item.sku}
                </Text>
                <Badge tone="success" size="small">
                  Artwork review success
                </Badge>
              </Stack>
            </Stack>
            <Text as="span" variant="medium">
              {item.quantity} x {item.unitPrice.toFixed(2)} / unit
            </Text>
            <Text as="span" variant="medium-semibold">
              {money(itemTotal(item))}
            </Text>
          </Stack>
        ))}
      </Stack>
    </Disclosure>
  );
}

export function QuoteList() {
  const { state, batchQuotes } = useStore();
  const [query, setQuery] = useState('');
  const [applied, setApplied] = useState('');

  const groups = useMemo(() => {
    const q = applied.trim().toLowerCase();
    const match = (quote: Quote) => !q || quote.number.toLowerCase().includes(q) || quote.po.toLowerCase().includes(q);
    const result: { batchId: string | null; quotes: Quote[] }[] = [];
    const seen = new Set<string>();
    for (const quote of state.quotes) {
      if (quote.batchId) {
        if (seen.has(quote.batchId)) continue;
        seen.add(quote.batchId);
        const qs = batchQuotes(quote.batchId).filter(match);
        if (qs.length) result.push({ batchId: quote.batchId, quotes: qs });
      } else if (match(quote)) {
        result.push({ batchId: null, quotes: [quote] });
      }
    }
    return result;
  }, [state.quotes, applied, batchQuotes]);

  const total = groups.reduce((n, g) => n + g.quotes.length, 0);

  return (
    <Stack gap={16}>
      <Select label="Store" aria-label="Select store" placeholder="Select store" defaultValue="np-ie" UNSAFE_style={{ maxWidth: 320 }}>
        <SelectItem id="np-ie">National Pen IE Sandbox</SelectItem>
        <SelectItem id="np-us">National Pen US</SelectItem>
      </Select>

      <Card>
        <CardContent>
          <Stack gap={12} direction="horizontal" align="center" justify="space-between">
            <Stack gap={8} direction="horizontal" align="center">
              <Text as="span" variant="body-semibold">
                National Pen IE Sandbox Default Cart
              </Text>
              <Badge tone="info" size="small">
                Active cart
              </Badge>
            </Stack>
            <Button variant="secondary">Open cart</Button>
          </Stack>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          <Stack gap={16}>
            <Stack gap={12} direction="horizontal" align="center" justify="space-between">
              <Text as="h2" variant="title-6">
                {total} CommerceHub quotes
              </Text>
              <Button variant="primary" onPress={() => toastQueue.info('Create quote is out of scope for this prototype')}>
                Create quote
              </Button>
            </Stack>
            <Stack gap={8} direction="horizontal" align="end">
              <SearchField
                aria-label="Search quotes"
                placeholder="Search by quote number, ID, PO number"
                value={query}
                onChange={setQuery}
                onSubmit={setApplied}
                onClear={() => setApplied('')}
                UNSAFE_className="flex-1"
              />
              <DatePicker aria-label="From" />
              <DatePicker aria-label="To" />
              <IconButton icon={<IconFilter />} aria-label="Filters" variant="secondary" />
              <Button variant="secondary" onPress={() => setApplied(query)}>
                Search
              </Button>
            </Stack>

            {groups.length === 0 && (
              <div className="empty-state">
                <Text as="p" variant="body-semibold">
                  No quotes match “{applied}”
                </Text>
                <Text as="p" variant="medium" tone="subtle">
                  Try a different quote number or PO number.
                </Text>
              </div>
            )}

            {groups.map((g) =>
              g.batchId ? <BatchGroup key={g.batchId} batchId={g.batchId} quotes={g.quotes} /> : (
                <DisclosureGroup key={g.quotes[0].id}>
                  <QuoteRow quote={g.quotes[0]} />
                </DisclosureGroup>
              ),
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

function BatchGroup({ batchId, quotes }: { batchId: string; quotes: Quote[] }) {
  const { state } = useStore();
  const batch = state.batches.find((b) => b.id === batchId);
  const main = quotes.find((q) => q.role === 'main');
  const clones = quotes.filter((q) => q.role === 'clone').length;
  const ordered = quotes.filter((q) => q.orderId).length;
  return (
    <div className="batch-group">
      <Stack gap={12}>
        <Stack gap={12} direction="horizontal" align="center" justify="space-between">
          <Stack gap={8} direction="horizontal" align="center">
            <IconDuplicate tone="info" />
            <Text as="span" variant="medium-semibold">
              Batch cloned from {batch?.sourceNumber}
            </Text>
            <Text as="span" variant="small" tone="subtle">
              1 main quote and {clones} {clones === 1 ? 'clone' : 'clones'} · {ordered} of {quotes.length} converted to orders
            </Text>
          </Stack>
          {state.stage === 2 && main && (
            <LinkButton href={href.batch(main.id)} variant="secondary" size="small">
              Manage batch
            </LinkButton>
          )}
        </Stack>
        <DisclosureGroup>
          {quotes.map((q) => (
            <QuoteRow key={q.id} quote={q} />
          ))}
        </DisclosureGroup>
      </Stack>
    </div>
  );
}
