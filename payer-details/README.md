# Commerce Hub – Payer details prototype

A clickable prototype of the PoBA payer page for Commerce Hub. It is built only with Cimpress UI (`@cimpress-ui/react`).

```sh
npm install
npm run dev
```

The prototype starts on the Company page. From there, use **View payer details** on the Payer card (or the "pending invoices" link) to open the payer page.

Use **Prototype data** in the header to switch between three payers: a healthy payer, one over its credit limit, and one with no payer address. Any changes you make stay until you reload the page or switch payers. The prototype shows the credit agent view.

## What's covered

| Area | Brief requirements |
| --- | --- |
| Summary cards (credit limit, available credit, open balance, discretionary balance, paid and refunded) | 1.1–1.3, 7.1 |
| Invoices tab: filters, PDF, days due, assigned agent, payment link flow, invoice side panel | 2.1–2.6, 9.1 |
| Balance ledger with the balance after each event | 3.1, 3.2 |
| Address and tax exemptions, with edit forms and change history | 4.1, 4.4, 4.7, 5.1–5.3 |
| Profile class card, change class, class history | 6.1–6.3 |
| Account statement pop-up | 8.1–8.3 |
| Communications (past and upcoming) | 9.2, 9.3 |
| Activity log | Audit trail for credit agent changes |
