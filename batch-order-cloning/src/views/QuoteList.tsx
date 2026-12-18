import {
  Button,
  Card,
  CardContent,
  DatePicker,
  Disclosure,
  DisclosureGroup,
  IconButton,
  IconLinkButton,
  SearchField,
  Select,
  SelectItem,
  Stack,
  Text,
  Tooltip,
  Badge,
  toastQueue,
} from '@cimpress-ui/react';
import { IconArrowRight, IconDuplicate, IconFilter, IconInfoCircle, IconTrash, IconUser, IconWarning } from '@cimpress-ui/react/icons';
import { useMemo, useState } from 'react';
import { ProductThumb } from '../components/CustomerPanel';
import { MetaRow } from '../components/MetaRow';
import { formatAddress, itemTotal, money, quoteTotal, type Quote } from '../data';
import { href } from '../router';
import { useStore } from '../store';

export function QuoteRow({ quote }: { quote: Quote }) {
  const { getAddress, deleteQuote } = useStore();
  const address = getAddress(quote.addressId);
  return (
    <Disclosure
      id={quote.id}
      title={quote.number}
      badge={
        <Stack gap={8} direction="horizontal" align="center">
          <Text as="span" variant="small">
            ({quote.items.length} items)
          </Text>
          {!address && <IconWarning tone="critical" aria-label="Shipping address not added" />}
        </Stack>
      }
      actions={
        <Stack gap={12} direction="horizontal" align="center">
          <MetaRow
            items={[
              { optional: true, node: <Text key="c" as="span" variant="small" UNSAFE_className="nowrap">
                Created on {quote.createdAt}
              </Text> },
              { optional: true, node: <Text key="p" as="span" variant="small" UNSAFE_className="nowrap">
                PO: {quote.po}
              </Text> },
              <Stack key="a" gap={4} direction="horizontal" align="center">
                <IconUser tone="subtle" />
                <Text as="span" variant="small" UNSAFE_className="row-meta">
                  {address ? formatAddress(address) : 'Shipping address not added'}
                </Text>
              </Stack>,
              <Stack key="t" gap={4} direction="horizontal" align="center">
                <Text as="span" variant="medium-semibold" UNSAFE_className="nowrap">
                  {money(quoteTotal(quote))}
                </Text>
                <Tooltip label="Includes item prices, setup fees and VAT">
                  <IconButton icon={<IconInfoCircle />} aria-label="Price details" variant="tertiary" size="small" />
                </Tooltip>
              </Stack>,
            ]}
          />
          <IconButton icon={<IconDuplicate />} aria-label={`Copy ${quote.number}`} variant="tertiary" size="small" onPress={() => toastQueue.info('Not part of this prototype')} />
          <IconButton
            icon={<IconTrash />}
            aria-label={`Delete ${quote.number}`}
            variant="tertiary"
            tone="critical"
            size="small"
            isDisabled={quote.role === 'main' || !!quote.orderId}
            onPress={() => deleteQuote(quote.id)}
          />
          <IconLinkButton href={href.quote(quote.id)} icon={<IconArrowRight />} aria-label={`Open ${quote.number}`} variant="tertiary" size="small" />
        </Stack>
      }
    >
      <Stack gap={12}>
        {quote.items.map((item) => (
          <Stack key={item.id} gap={12} direction="horizontal" align="center">
            <ProductThumb />
            <Stack gap={8} direction="horizontal" align="center" UNSAFE_className="flex-1">
              <Text as="span" variant="medium-semibold">
                {item.name}
              </Text>
              <Text as="span" variant="small" tone="subtle">
                {item.sku}
              </Text>
              <Badge tone="success" size="small">
                Artwork review success
              </Badge>
            </Stack>
            <Text as="span" variant="medium">
              {item.quantity} x {item.unitPrice.toFixed(2)} / unit
            </Text>
            <Text as="span" variant="medium">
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

  // Quotes in a batch are listed together (main first, then its clones), as in the Figma listing.
  const quotes = useMemo(() => {
    const q = applied.trim().toLowerCase();
    const match = (quote: Quote) => !q || quote.number.toLowerCase().includes(q) || quote.po.toLowerCase().includes(q);
    const out: Quote[] = [];
    const seen = new Set<string>();
    for (const quote of state.quotes) {
      if (quote.batchId) {
        if (seen.has(quote.batchId)) continue;
        seen.add(quote.batchId);
        out.push(...batchQuotes(quote.batchId).filter(match));
      } else if (match(quote)) out.push(quote);
    }
    return out;
  }, [state.quotes, applied, batchQuotes]);

  return (
    <Stack gap={16}>
      <Select aria-label="Select store" placeholder="Select store" UNSAFE_style={{ maxWidth: 320 }}>
        <SelectItem id="np-ie">National Pen IE Sandbox</SelectItem>
        <SelectItem id="np-us">National Pen US</SelectItem>
      </Select>

      <Card>
        <CardContent>
          <Stack gap={12} direction="horizontal" align="center" justify="space-between">
            <Stack gap={8} direction="horizontal" align="center">
              <Text as="span" variant="medium-semibold">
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
              <Text as="h2" variant="medium-semibold">
                {quotes.length} CommerceHub quotes
              </Text>
              <Button variant="primary">Create quote</Button>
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

            {quotes.length === 0 && (
              <div className="empty-state">
                <Text as="p" variant="medium-semibold">
                  No quotes match “{applied}”
                </Text>
              </div>
            )}

            {quotes.length > 0 && (
              <DisclosureGroup>
                {quotes.map((q) => (
                  <QuoteRow key={q.id} quote={q} />
                ))}
              </DisclosureGroup>
            )}
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}
