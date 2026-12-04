import type { KrangkangItem, KrangkangItemObject, KrangkangTableRow } from '../types.js';

const MAX_AUTO_ROWS = 30;
const METRIC_LABELS = ['Total Users', 'Revenue', 'Conversion', 'Active Jobs', 'Growth', 'Orders'];
const METRIC_VALUES = ['1,284', '$24.8k', '4.6%', '312', '+18.4%', '892'];
const METRIC_DELTAS = ['+12.5%', '+8.2%', '+1.4%', '-2.1%', '+5.0%', '+9.7%'];

export function normalizeItems(
  items: KrangkangItem[] | undefined,
  fallbackLabels: string[]
): KrangkangItemObject[] {
  const source = items && items.length > 0 ? items : fallbackLabels;
  return source.map((item) => (typeof item === 'string' ? { label: item } : item));
}

export function getSidebarItems(items: KrangkangItem[] | undefined): KrangkangItemObject[] {
  const normalized = normalizeItems(items, ['Dashboard', 'Analytics', 'Users', 'Settings']);
  if (!normalized.some((i) => i.active) && normalized[0]) {
    normalized[0] = { ...normalized[0], active: true };
  }
  return normalized;
}

export function getNavbarItems(items: KrangkangItem[] | undefined): KrangkangItemObject[] {
  return normalizeItems(items, ['Overview', 'Features', 'Docs']);
}

export function getBreadcrumbItems(items: KrangkangItem[] | undefined): KrangkangItemObject[] {
  return normalizeItems(items, ['Home', 'Section', 'Detail']);
}

export function getTabItems(items: KrangkangItem[] | undefined, childCount: number): KrangkangItemObject[] {
  if (items && items.length > 0) {
    return normalizeItems(items, []);
  }
  const count = Math.max(childCount, 2);
  const generated: string[] = [];
  for (let i = 0; i < count; i += 1) {
    generated.push(`Tab ${i + 1}`);
  }
  return normalizeItems(undefined, generated);
}

export function getMetricDefaults(index: number): { label: string; value: string; delta: string } {
  return {
    label: METRIC_LABELS[index % METRIC_LABELS.length] ?? `Metric ${index + 1}`,
    value: METRIC_VALUES[index % METRIC_VALUES.length] ?? '1,000',
    delta: METRIC_DELTAS[index % METRIC_DELTAS.length] ?? '+5.0%',
  };
}

export interface ResolvedTable {
  columns: string[];
  rows: string[][];
}

export function resolveTableData(
  cols: number | string[] | undefined,
  rows: number | string[][] | undefined,
  data: KrangkangTableRow[] | undefined
): ResolvedTable {
  let columns: string[];
  if (Array.isArray(cols) && cols.length > 0) {
    columns = cols;
  } else if (typeof cols === 'number' && cols > 0) {
    columns = Array.from({ length: Math.min(cols, 12) }, (_, i) => `Col ${i + 1}`);
  } else {
    columns = ['Name', 'Status', 'Action'];
  }

  if (Array.isArray(data) && data.length > 0) {
    const resolvedRows = data.map((row) => {
      if (Array.isArray(row)) {
        return columns.map((_, colIdx) => String(row[colIdx] ?? '—'));
      }
      return columns.map((col) => {
        const direct = row[col];
        if (direct !== undefined) return String(direct);
        const lowerKey = Object.keys(row).find((k) => k.toLowerCase() === col.toLowerCase());
        return lowerKey !== undefined ? String(row[lowerKey]) : '—';
      });
    });
    return { columns, rows: resolvedRows };
  }

  if (Array.isArray(rows) && rows.length > 0) {
    const resolvedRows = rows.map((row) =>
      columns.map((_, colIdx) => String(row[colIdx] ?? '—'))
    );
    return { columns, rows: resolvedRows };
  }

  const rowCount = typeof rows === 'number' && rows >= 0 ? Math.min(rows, MAX_AUTO_ROWS) : 4;
  const autoRows: string[][] = [];
  for (let r = 0; r < rowCount; r += 1) {
    autoRows.push(columns.map(() => ''));
  }
  return { columns, rows: autoRows };
}

export function resolveListCount(items: KrangkangItem[] | undefined, rows: number | string[][] | undefined): number {
  if (items && items.length > 0) return items.length;
  if (typeof rows === 'number' && rows >= 0) return Math.min(rows, MAX_AUTO_ROWS);
  return 4;
}
