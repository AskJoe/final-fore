import type { OrderLine } from './store';

export function orderVendorGroups<T>(items: T[], lineOf: (item: T) => Pick<OrderLine, 'source' | 'workbook'>,
  options: { useWorkbookVendor?: boolean } = {}) {
  const groups = new Map<string, { vendor: string; rep: string; items: T[] }>();
  for (const item of items) {
    const line = lineOf(item);
    const facts = line.source?.facts;
    const fact = (label: string) => {
      const value = facts?.find(fact => fact.label === label)?.value;
      return typeof value === 'string' ? value.trim() : '';
    };
    // Imported placements carry the buyer's vendor even without a research row.
    const saved = options.useWorkbookVendor ? line.workbook?.vendor?.trim() ?? '' : '';
    const vendor = fact('Firm') || (/^(vendor pending|vendor \/ rep not recorded)$/i.test(saved) ? '' : saved);
    const rep = fact('Representative');
    const key = JSON.stringify([vendor.toLowerCase(), rep.toLowerCase()]);
    const group = groups.get(key) ?? { vendor, rep, items: [] };
    group.items.push(item);
    groups.set(key, group);
  }
  return [...groups.values()];
}

export function orderVendorLabel({ vendor, rep }: { vendor: string; rep: string }) {
  return [vendor, rep].filter(Boolean).join(' · ') || 'Vendor / rep not recorded';
}
