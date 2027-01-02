export const DEPTS = {
  command: { name: 'PROfixs command center', at: [0, 0], h: 15.4, text: 'See orders, stock and finance together in the same operating view.', link: 'operations' },
  warehouse: { name: 'Warehouse', at: [-13.6, -11], h: 5, text: 'Reserve stock, pick orders and track what moves between warehouses.', link: 'inventory' },
  retail: { name: 'Retail', at: [0, 11.4], h: 4.2, text: 'Turn an accepted quote into a sales order and see its fulfilment status.', link: 'sales' },
  procurement: { name: 'Procurement', at: [-15.5, 0.4], h: 7.6, text: 'Receive incoming shipments against supplier orders and update stock.', link: 'purchasing' },
  finance: { name: 'Finance', at: [13.2, -11], h: 11.4, text: 'Follow invoices, receivables, payments and reconciliation.', link: 'finance' },
  crm: { name: 'CRM', at: [13.4, 11.4], h: 6, text: 'Capture customer enquiries and follow the quote to a confirmed order.', link: 'sales' },
  branches: { name: 'Branches', at: [4, -31], h: 7.6, text: 'See Dubai and Abu Dhabi stock together and track transfers in transit.', link: 'inventory' },
  owner: { name: 'Owner insights', at: [14.6, 0.4], h: 8.6, text: 'Review sales, stock and cash from the management dashboard on a phone.', link: 'operations' },
};
export const STEPS = [
  ['crm', 'command'], ['crm', 'retail'], ['retail', 'warehouse'], ['command', 'warehouse'],
  ['warehouse', 'branches'], ['retail', 'finance'], ['crm', 'finance'], ['command', 'owner'],
];
export const metrics = i => ({
  hand: i >= 4 ? 292 : 300, res: i >= 2 && i < 4 ? 8 : 0,
  rec: i === 5 ? 4800 : 0, pay: i >= 6 ? 4800 : 0,
});
// stage -> camera position, target, time of day (0 pre-dawn, 1 morning, 2 noon, 3 golden, 4 dusk, 5 night)
export const SHOTS = [
  { p: [52, 10.5, 60], t: [0, 8.6, -4], d: 1.15 },
  { p: [38, 17, 43], t: [5, 6, 3], d: 1.3 },
  { p: [21, 11, 41], t: [6.5, 2, 9], d: 1.5 },
  { p: [1, 25, 40], t: [-6, 1, -2], d: 1.75 },
  { p: [-3, 8.5, 9.5], t: [-13, 1.4, -11], d: 2 },
  { p: [32, 11, -37], t: [2.5, 1, -19], d: 2.3 },
  { p: [40, 17, 27], t: [7, 4, -1], d: 2.6 },
  { p: [42, 11, 10], t: [11, 5, -2], d: 2.9 },
  { p: [33, 6.5, 15.5], t: [12, 5.2, 0], d: 3.2 },
  { p: [50, 42, 56], t: [0, 1, -8], d: 2 },
  { p: [-6, 9, 68], t: [2, 7, -4], d: 2.6 },
];
