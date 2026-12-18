import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  CURRENCY,
  UPLOAD_ADDRESSES,
  newId,
  quoteTotal,
  randomCode,
  seedState,
  type Address,
  type AppState,
  type Batch,
  type Order,
  type Quote,
  type Stage,
} from './data';

const STORAGE_KEY = 'ch-batch-prototype-v2';

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as AppState;
  } catch {
    /* ignore */
  }
  return seedState(1);
}

type QuotePatch = Partial<Pick<Quote, 'addressId' | 'shippingMethodId' | 'paymentMethodId' | 'items'>>;

interface Store {
  state: AppState;
  setStage: (stage: Stage) => void;
  reset: () => void;
  getQuote: (id: string) => Quote | undefined;
  getAddress: (id: string | null | undefined) => Address | undefined;
  batchQuotes: (batchId: string) => Quote[];
  updateQuote: (id: string, patch: QuotePatch) => void;
  updateQuotes: (ids: string[], patch: QuotePatch) => void;
  deleteQuote: (id: string) => void;
  cloneQuote: (sourceId: string, opts: { count: number } | { upload: true }) => Batch;
  saveAddress: (address: Address) => void;
  setDefaultAddress: (id: string) => void;
  placeOrders: (quoteIds: string[]) => Order[];
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const setStage = useCallback((stage: Stage) => setState(seedState(stage)), []);
  const reset = useCallback(() => setState((s) => seedState(s.stage)), []);

  const getQuote = useCallback((id: string) => state.quotes.find((q) => q.id === id), [state.quotes]);
  const getAddress = useCallback(
    (id: string | null | undefined) => (id ? state.addresses.find((a) => a.id === id) : undefined),
    [state.addresses],
  );
  const batchQuotes = useCallback(
    (batchId: string) =>
      state.quotes
        .filter((q) => q.batchId === batchId)
        .sort((a, b) => (a.role === 'main' ? -1 : b.role === 'main' ? 1 : 0)),
    [state.quotes],
  );

  const updateQuotes = useCallback((ids: string[], patch: QuotePatch) => {
    setState((s) => ({ ...s, quotes: s.quotes.map((q) => (ids.includes(q.id) ? { ...q, ...patch } : q)) }));
  }, []);
  const updateQuote = useCallback((id: string, patch: QuotePatch) => updateQuotes([id], patch), [updateQuotes]);

  const deleteQuote = useCallback((id: string) => {
    setState((s) => ({ ...s, quotes: s.quotes.filter((q) => q.id !== id) }));
  }, []);

  const cloneQuote = useCallback<Store['cloneQuote']>(
    (sourceId, opts) => {
      const source = state.quotes.find((q) => q.id === sourceId)!;
      const batchId = source.batchId ?? newId('batch');
      const batch: Batch = {
        id: batchId,
        sourceQuoteId: source.id,
        sourceNumber: source.number,
        createdAt: '18 Dec 2026, 4:05 pm',
        method: 'upload' in opts ? 'upload' : 'quantity',
      };

      let newAddresses: Address[] = [];
      let addressIds: (string | null)[];
      if ('upload' in opts) {
        newAddresses = UPLOAD_ADDRESSES.map((a) => {
          const existing = state.addresses.find((x) => x.name === a.name && x.line1 === a.line1);
          return existing ?? { ...a, id: newId('addr') };
        });
        addressIds = newAddresses.map((a) => a.id);
      } else {
        addressIds = Array.from({ length: opts.count }, () => null);
      }

      const clones: Quote[] = addressIds.map((addressId) => ({
        ...source,
        id: newId('q'),
        number: `NPDEV_${randomCode(8)}`,
        createdAt: batch.createdAt,
        items: source.items.map((i) => ({ ...i })),
        addressId,
        shippingMethodId: null,
        paymentMethodId: null,
        batchId,
        role: 'clone',
        cloneOf: source.number,
        orderId: null,
      }));

      setState((s) => ({
        ...s,
        addresses: [...s.addresses, ...newAddresses.filter((a) => !s.addresses.some((x) => x.id === a.id))],
        batches: s.batches.some((b) => b.id === batchId) ? s.batches : [...s.batches, batch],
        quotes: [
          ...s.quotes.map((q) => (q.id === sourceId ? { ...q, batchId, role: 'main' as const } : q)),
          ...clones,
        ],
      }));
      return batch;
    },
    [state.quotes, state.addresses],
  );

  const saveAddress = useCallback((address: Address) => {
    setState((s) => ({
      ...s,
      addresses: s.addresses.some((a) => a.id === address.id)
        ? s.addresses.map((a) => (a.id === address.id ? address : a))
        : [...s.addresses, address],
    }));
  }, []);

  const setDefaultAddress = useCallback((id: string) => {
    setState((s) => ({ ...s, addresses: s.addresses.map((a) => ({ ...a, isDefault: a.id === id })) }));
  }, []);

  const placeOrders = useCallback<Store['placeOrders']>(
    (quoteIds) => {
      const created: Order[] = state.quotes
        .filter((q) => quoteIds.includes(q.id) && !q.orderId)
        .map((q) => ({
          id: newId('o'),
          number: q.number,
          quoteId: q.id,
          createdAt: '18 Dec 2026',
          items: q.items,
          addressId: q.addressId!,
          shippingMethodId: q.shippingMethodId!,
          paymentMethodId: q.paymentMethodId!,
          batchId: q.batchId,
          role: q.role,
          total: quoteTotal(q),
          currency: CURRENCY,
        }));
      setState((s) => ({
        ...s,
        orders: [...created, ...s.orders],
        quotes: s.quotes.map((q) => {
          const o = created.find((x) => x.quoteId === q.id);
          return o ? { ...q, orderId: o.id } : q;
        }),
      }));
      return created;
    },
    [state.quotes],
  );

  const value = useMemo<Store>(
    () => ({
      state,
      setStage,
      reset,
      getQuote,
      getAddress,
      batchQuotes,
      updateQuote,
      updateQuotes,
      deleteQuote,
      cloneQuote,
      saveAddress,
      setDefaultAddress,
      placeOrders,
    }),
    [state, setStage, reset, getQuote, getAddress, batchQuotes, updateQuote, updateQuotes, deleteQuote, cloneQuote, saveAddress, setDefaultAddress, placeOrders],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
