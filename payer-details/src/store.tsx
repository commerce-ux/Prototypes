import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import {
  addDays,
  buildPayer,
  CURRENT_AGENT,
  fmtUsd,
  formatAddress,
  nowIso,
  TODAY,
  type Address,
  type ChangeArea,
  type Payer,
  type ProfileClass,
  type ScenarioId,
  type TaxExemption,
} from './data';

interface Store {
  scenario: ScenarioId;
  setScenario: (s: ScenarioId) => void;
  payer: Payer;
  updateCreditLimit: (limit: number, reason: string) => void;
  changeProfileClass: (cls: ProfileClass, reason: string) => void;
  updateAddress: (a: Address, reason: string) => void;
  saveTaxExemption: (t: TaxExemption, reason: string) => void;
  removeTaxExemption: (id: string, reason: string) => void;
  sendPaymentLink: (invoiceIds: string[], to: string, cc?: string) => void;
}

const Ctx = createContext<Store | null>(null);

let seq = 100;
const nextId = (p: string) => `${p}-${++seq}`;

export function StoreProvider({ children }: { children: ReactNode }) {
  const [scenario, setScenarioState] = useState<ScenarioId>('healthy');
  const [payer, setPayer] = useState<Payer>(() => buildPayer('healthy'));

  const store = useMemo<Store>(() => {
    const log = (p: Payer, area: ChangeArea, from: string, to: string, reason: string): Payer => ({
      ...p,
      modifiedOn: TODAY,
      changeLog: [{ id: nextId('A'), date: nowIso(), area, from, to, reason, by: CURRENT_AGENT.name }, ...p.changeLog],
    });

    return {
      scenario,
      payer,
      setScenario: (s) => {
        setScenarioState(s);
        setPayer(buildPayer(s));
      },
      updateCreditLimit: (limit, reason) =>
        setPayer((p) => {
          const diff = limit - p.creditLimit;
          const next = log(p, 'Credit limit', fmtUsd(p.creditLimit), fmtUsd(limit), reason);
          return {
            ...next,
            creditLimit: limit,
            ledger: [
              {
                id: nextId('L'),
                date: nowIso(),
                type: 'Updated',
                reference: `CR-ADJ-${seq}`,
                store: 'All stores',
                amountUsd: diff,
                performedBy: CURRENT_AGENT.name,
                reason: `Credit limit changed from ${fmtUsd(p.creditLimit)} to ${fmtUsd(limit)} – ${reason}`,
              },
              ...p.ledger,
            ],
          };
        }),
      changeProfileClass: (cls, reason) =>
        setPayer((p) => ({ ...log(p, 'Profile class', p.profileClass, cls, reason), profileClass: cls })),
      updateAddress: (a, reason) =>
        setPayer((p) => ({
          ...log(p, 'Address', p.address ? formatAddress(p.address) : '–', formatAddress(a), reason),
          address: a,
          addressVerifiedOn: TODAY,
        })),
      saveTaxExemption: (t, reason) =>
        setPayer((p) => {
          const existing = p.taxExemptions.find((x) => x.id === t.id);
          const describe = (x: TaxExemption) => `${x.region} – ${x.type} (${x.certificate}, expires ${x.expiresOn})`;
          const next = log(p, 'Tax exemption', existing ? describe(existing) : '–', describe(t), reason);
          return {
            ...next,
            taxExemptions: existing ? p.taxExemptions.map((x) => (x.id === t.id ? t : x)) : [...p.taxExemptions, t],
          };
        }),
      removeTaxExemption: (id, reason) =>
        setPayer((p) => {
          const ex = p.taxExemptions.find((x) => x.id === id);
          if (!ex) return p;
          return {
            ...log(p, 'Tax exemption', `${ex.region} – ${ex.type} (${ex.certificate})`, 'Removed', reason),
            taxExemptions: p.taxExemptions.filter((x) => x.id !== id),
          };
        }),
      sendPaymentLink: (invoiceIds, to, cc) =>
        setPayer((p) => {
          const url = `https://pay.nationalpen.com/l/${Math.random().toString(36).slice(2, 10)}`;
          const link = { sharedOn: TODAY, expiresOn: addDays(TODAY, 14), sentTo: to, cc, sharedBy: CURRENT_AGENT.name, url };
          return {
            ...p,
            invoices: p.invoices.map((i) => (invoiceIds.includes(i.id) ? { ...i, paymentLinks: [...i.paymentLinks, link] } : i)),
            communications: [
              {
                id: nextId('C'),
                date: nowIso(),
                type: 'Payment link',
                channel: 'Email',
                recipient: to,
                invoices: invoiceIds,
                status: 'Delivered',
                sentBy: CURRENT_AGENT.name,
              },
              ...p.communications,
            ],
          };
        }),
    };
  }, [payer, scenario]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('StoreProvider missing');
  return s;
}
