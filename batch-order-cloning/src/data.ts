export type Stage = 1 | 2;

export interface Address {
  id: string;
  name: string;
  line1: string;
  city: string;
  state: string;
  zip: string;
  country: string;
  phone: string;
  isDefault?: boolean;
}

export interface Item {
  id: string;
  name: string;
  sku: string;
  unitPrice: number;
  quantity: number;
  setupFee: number;
  vat: number;
}

export interface ShippingMethod {
  id: string;
  label: string;
  arrival: string;
  fee: number;
}

export interface PaymentMethod {
  id: string;
  label: string;
  description: string;
}

export interface Quote {
  id: string;
  number: string;
  createdAt: string;
  createdBy: string;
  po: string;
  items: Item[];
  addressId: string | null;
  shippingMethodId: string | null;
  paymentMethodId: string | null;
  batchId: string | null;
  role: 'main' | 'clone' | null;
  cloneOf: string | null;
  orderId: string | null;
}

export interface Order {
  id: string;
  number: string;
  quoteId: string | null;
  createdAt: string;
  items: Item[];
  addressId: string;
  shippingMethodId: string;
  paymentMethodId: string;
  batchId: string | null;
  role: 'main' | 'clone' | null;
  total: number;
  currency: string;
}

export interface Batch {
  id: string;
  sourceQuoteId: string;
  sourceNumber: string;
  createdAt: string;
  method: 'quantity' | 'upload';
}

export interface AppState {
  stage: Stage;
  addresses: Address[];
  quotes: Quote[];
  orders: Order[];
  batches: Batch[];
}

export const CURRENCY = 'EUR';

export const SHIPPING_METHODS: ShippingMethod[] = [
  { id: 'standard', label: 'Standard', arrival: 'Thu 5 Nov 2026', fee: 5 },
  { id: 'express', label: 'Express', arrival: 'Mon 2 Nov 2026', fee: 8 },
  { id: 'overnight', label: 'Overnight', arrival: 'Fri 30 Oct 2026', fee: 15 },
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  { id: 'poba', label: 'PoBA', description: '' },
  { id: 'other', label: 'Some other payment method', description: '' },
];

export const QUANTITY_OPTIONS = [50, 100, 250, 500, 1000];

export const shippingLabel = (m: ShippingMethod) => `${m.arrival} (${m.label}) ${m.fee.toFixed(2)} ${CURRENCY}`;

export const CUSTOMER = {
  name: 'Ravi Barla',
  email: 'ravindra.barla@pens.com',
  phone: '+353853343434',
  customerId: '13426...80248',
  loginMethod: 'National Pen',
  timezone: '12:32:45 GMT (India standard time)',
};

export const COMPANIES = [
  { name: 'ABC Org', email: 'ravindra.barla@pens.com', companyId: '13426...80248', contact: 'nVke...76837' },
  { name: 'Car audio Dist 1', email: 'ravindra.barla@pens.com', companyId: 'org_01M1...N8ES0', contact: 'nVke...76837' },
  { name: '1968', email: null, companyId: '13426...80248', contact: 'nVke...76837' },
];

const baseItems = (): Item[] => [
  {
    id: 'item-pen',
    name: 'Full Colour Bright Textured Grip Sutton Pen',
    sku: 'PRD-VEIZCOMRT',
    unitPrice: 1,
    quantity: 100,
    setupFee: 5,
    vat: 20,
  },
  {
    id: 'item-notebook',
    name: 'SimpliColor Notebook – 5x7',
    sku: 'PRD-ABC123ER',
    unitPrice: 1,
    quantity: 100,
    setupFee: 5,
    vat: 20,
  },
];

export const SEED_ADDRESSES: Address[] = [
  {
    id: 'addr-1',
    name: 'Abhishek Kesarkar',
    line1: '70 Washington Street',
    city: 'Brooklyn',
    state: 'NY',
    zip: '11201',
    country: 'United States',
    phone: '+1 2123012033',
    isDefault: true,
  },
  {
    id: 'addr-2',
    name: 'Maya Patel',
    line1: '184 Juniper Rd',
    city: 'Kings Park',
    state: 'NY',
    zip: '11754',
    country: 'United States',
    phone: '+1 6315550142',
  },
  {
    id: 'addr-3',
    name: 'Ethan Brooks',
    line1: '52 Queens Ln',
    city: 'Rochester',
    state: 'NY',
    zip: '14617',
    country: 'United States',
    phone: '+1 5855550199',
  },
  {
    id: 'addr-4',
    name: 'Tanishq Bhatia',
    line1: '20 Cooper Square',
    city: 'New York',
    state: 'NY',
    zip: '10003',
    country: 'United States',
    phone: '+1 2123012033',
  },
];

/** Rows returned when any address list file is "uploaded". One is deliberately too long to show validation failures. */
export const UPLOAD_ADDRESSES: Omit<Address, 'id'>[] = [
  { name: 'Maya Patel', line1: '184 Juniper Rd', city: 'Kings Park', state: 'NY', zip: '11754', country: 'United States', phone: '+1 6315550142' },
  { name: 'Ethan Brooks', line1: '52 Queens Ln', city: 'Rochester', state: 'NY', zip: '14617', country: 'United States', phone: '+1 5855550199' },
  { name: 'Sofia Martinez', line1: '9 Harbor View Dr', city: 'Portland', state: 'OR', zip: '97201', country: 'United States', phone: '+1 5035550111' },
  {
    name: 'Liam O’Connor',
    line1: 'Unit 4B, Building 12, The Old Mill Industrial Estate, Ballymount Road Upper',
    city: 'Dublin',
    state: 'D24',
    zip: 'D24 X7K2',
    country: 'Ireland',
    phone: '+353 15550123',
  },
];

export const SAMPLE_CSV =
  'name,address_line_1,city,state,zip,country,phone\n' +
  'Maya Patel,184 Juniper Rd,Kings Park,NY,11754,United States,+1 6315550142\n' +
  'Ethan Brooks,52 Queens Ln,Rochester,NY,14617,United States,+1 5855550199\n';

export function seedState(stage: Stage): AppState {
  return {
    stage,
    addresses: SEED_ADDRESSES.map((a) => ({ ...a })),
    quotes: [
      {
        id: 'q-main',
        number: 'NPDEV_1FS9MJ4P',
        createdAt: '17 Dec 2026, 9:11 pm',
        createdBy: 'ML',
        po: '1234...9976',
        items: baseItems(),
        addressId: 'addr-1',
        shippingMethodId: null,
        paymentMethodId: null,
        batchId: null,
        role: null,
        cloneOf: null,
        orderId: null,
      },
      {
        id: 'q-other',
        number: 'NPDEV_9TX2KD7B',
        createdAt: '15 Dec 2026, 9:11 pm',
        createdBy: 'AK',
        po: '1b34...3mc2',
        items: baseItems().slice(0, 1).map((i) => ({ ...i, quantity: 120, unitPrice: 1.23 })),
        addressId: null,
        shippingMethodId: null,
        paymentMethodId: null,
        batchId: null,
        role: null,
        cloneOf: null,
        orderId: null,
      },
    ],
    orders: [
      {
        id: 'o-legacy',
        number: 'NP-586231221',
        quoteId: null,
        createdAt: '15 Sep 2025',
        items: baseItems().slice(0, 1).map((i) => ({ ...i, quantity: 160 })),
        addressId: 'addr-4',
        shippingMethodId: 'standard',
        paymentMethodId: 'poba',
        batchId: null,
        role: null,
        total: 200,
        currency: CURRENCY,
      },
    ],
    batches: [],
  };
}

export const itemTotal = (i: Item) => i.unitPrice * i.quantity + i.setupFee + i.vat;
export const itemsTotal = (items: Item[]) => items.reduce((s, i) => s + itemTotal(i), 0);
export const shippingFee = (id: string | null) => SHIPPING_METHODS.find((m) => m.id === id)?.fee ?? 0;
export const quoteTotal = (q: Quote) => itemsTotal(q.items) + shippingFee(q.shippingMethodId);
export const money = (n: number, currency = CURRENCY) => `${n.toFixed(2)} ${currency}`;

export const formatAddress = (a: Address | undefined | null) =>
  a ? `${a.name}, ${a.line1}, ${a.city}, ${a.state} ${a.zip}` : '';
export const formatStreet = (a: Address | undefined | null) => (a ? `${a.line1}, ${a.city}, ${a.state} ${a.zip}` : '');

export const ADDRESS_MAX_LENGTH = 45;
export const isAddressTooLong = (a: Address | undefined | null) => !!a && a.line1.length > ADDRESS_MAX_LENGTH;

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function randomCode(len = 8) {
  let s = '';
  for (let i = 0; i < len; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return s;
}
export const newId = (prefix: string) => `${prefix}-${randomCode(6).toLowerCase()}`;
