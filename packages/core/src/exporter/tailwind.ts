import {
  getBreadcrumbItems,
  getMetricDefaults,
  getNavbarItems,
  getSidebarItems,
  getTabItems,
  resolveListCount,
  resolveTableData,
} from '../mock/greeking.js';
import { parseKrangkangInput } from '../parser/normalize.js';
import { escapeHtml } from '../renderer/primitives.js';
import type {
  KrangkangDocument,
  KrangkangNode,
  NormalizedNode,
} from '../types.js';

export interface ExportHtmlTailwindOptions {
  /**
   * When true, wraps the output inside a complete HTML5 document
   * including the Tailwind Play CDN script for instant previewing.
   */
  standalone?: boolean;
  /**
   * Indentation size in spaces (default: 2).
   */
  indent?: number;
}

interface ExportContext {
  metricCounter: number;
}

function pad(depth: number, size: number): string {
  return ' '.repeat(depth * size);
}

function gridColsClass(cols: number): string {
  const map: Record<number, string> = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
    5: 'grid-cols-1 sm:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 md:grid-cols-6',
  };
  return map[cols] ?? 'grid-cols-1 md:grid-cols-3';
}

function gapClass(gap: NormalizedNode['gap']): string {
  if (gap === 'sm') return 'gap-2';
  if (gap === 'lg') return 'gap-6';
  return 'gap-4';
}

function exportChildren(
  nodes: NormalizedNode[],
  depth: number,
  indentSize: number,
  ctx: ExportContext
): string {
  return nodes.map((child) => exportNode(child, depth, indentSize, ctx)).join('\n');
}

function exportNode(
  node: NormalizedNode,
  depth: number,
  indentSize: number,
  ctx: ExportContext
): string {
  const p = pad(depth, indentSize);
  const p1 = pad(depth + 1, indentSize);
  const p2 = pad(depth + 2, indentSize);

  if (node.isUnknown) {
    return [
      `${p}<div class="rounded-lg border-2 border-dashed border-zinc-400 bg-zinc-100 p-4 text-sm text-zinc-700">`,
      `${p1}<span class="font-mono font-semibold">[${escapeHtml(node.type)}]</span>`,
      `${p}</div>`,
    ].join('\n');
  }

  switch (node.type) {
    case 'Page': {
      const titleHtml = node.title
        ? `\n${p1}<header class="border-b border-zinc-200 pb-3">\n${p2}<h1 class="text-xl font-bold text-zinc-900">${escapeHtml(node.title)}</h1>\n${p1}</header>`
        : '';
      const children = exportChildren(node.children, depth + 1, indentSize, ctx);
      return `${p}<section class="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">${titleHtml}\n${children}\n${p}</section>`;
    }

    case 'Grid': {
      const cols = typeof node.cols === 'number' && node.cols > 0 ? node.cols : 3;
      const children = exportChildren(node.children, depth + 1, indentSize, ctx);
      return `${p}<div class="grid ${gridColsClass(cols)} ${gapClass(node.gap)}">\n${children}\n${p}</div>`;
    }

    case 'Stack': {
      const dir = node.direction === 'horizontal' ? 'flex-row flex-wrap items-center' : 'flex-col';
      const children = exportChildren(node.children, depth + 1, indentSize, ctx);
      return `${p}<div class="flex ${dir} ${gapClass(node.gap)}">\n${children}\n${p}</div>`;
    }

    case 'Sidebar': {
      const title = escapeHtml(node.title || node.brand || 'App');
      const items = getSidebarItems(node.items);
      const navLinks = items
        .map((item) => {
          const cls = item.active
            ? 'rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white'
            : 'rounded-md px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100';
          return `${p2}<a href="#" class="${cls}">${escapeHtml(item.label)}</a>`;
        })
        .join('\n');
      const mainChildren = exportChildren(node.children, depth + 2, indentSize, ctx);
      return [
        `${p}<div class="flex min-h-screen flex-col md:flex-row">`,
        `${p1}<aside class="w-full shrink-0 border-b border-zinc-200 bg-zinc-50 p-4 md:w-60 md:border-b-0 md:border-r">`,
        `${p2}<div class="mb-4 text-base font-bold text-zinc-900">${title}</div>`,
        `${p2}<nav class="flex flex-col gap-1">`,
        navLinks,
        `${p2}</nav>`,
        `${p1}</aside>`,
        `${p1}<main class="flex flex-1 flex-col gap-6 p-6">`,
        mainChildren,
        `${p1}</main>`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'Modal': {
      const title = escapeHtml(node.title || 'Modal Dialog');
      const body =
        node.children.length > 0
          ? exportChildren(node.children, depth + 2, indentSize, ctx)
          : `${p2}<div class="h-4 w-3/4 rounded bg-zinc-200"></div>`;
      const hidden = node.open ? '' : ' hidden';
      return [
        `${p}<div${node.id ? ` id="${escapeHtml(node.id)}"` : ''} class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"${hidden}>`,
        `${p1}<div class="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-xl">`,
        `${p2}<div class="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3">`,
        `${p2}  <h3 class="text-base font-semibold text-zinc-900">${title}</h3>`,
        `${p2}  <button type="button" class="text-zinc-500 hover:text-zinc-900">&times;</button>`,
        `${p2}</div>`,
        `${p2}<div class="flex flex-col gap-4">`,
        body,
        `${p2}</div>`,
        `${p1}</div>`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'Navbar': {
      const brand = escapeHtml(node.brand || node.title || 'Brand');
      const items = getNavbarItems(node.items);
      const links = items
        .map((i) => `${p2}<a href="#" class="text-sm font-medium text-zinc-600 hover:text-zinc-900">${escapeHtml(i.label)}</a>`)
        .join('\n');
      const actionsSrc = node.actions.length > 0 ? node.actions : node.children;
      const actions =
        actionsSrc.length > 0
          ? `\n${p1}<div class="flex items-center gap-2">\n${exportChildren(actionsSrc, depth + 2, indentSize, ctx)}\n${p1}</div>`
          : '';
      return [
        `${p}<header class="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 bg-white px-6 py-3">`,
        `${p1}<span class="text-base font-bold text-zinc-900">${brand}</span>`,
        `${p1}<nav class="flex items-center gap-4">`,
        links,
        `${p1}</nav>${actions}`,
        `${p}</header>`,
      ].join('\n');
    }

    case 'Tabs': {
      const items = getTabItems(node.items, node.children.length);
      const activeIdx = typeof node.active === 'number' ? node.active : 0;
      const tabsHtml = items
        .map((item, idx) => {
          const cls =
            idx === activeIdx
              ? 'border-b-2 border-zinc-900 pb-2 text-sm font-semibold text-zinc-900'
              : 'pb-2 text-sm font-medium text-zinc-500 hover:text-zinc-900';
          return `${p2}<button type="button" class="${cls}">${escapeHtml(item.label)}</button>`;
        })
        .join('\n');
      const activeChild = node.children[activeIdx];
      const panel = activeChild
        ? exportNode(activeChild, depth + 1, indentSize, ctx)
        : `${p1}<div class="h-24 rounded-lg border border-dashed border-zinc-300 bg-zinc-50"></div>`;
      return [
        `${p}<div class="flex flex-col gap-4">`,
        `${p1}<div class="flex gap-4 border-b border-zinc-200">`,
        tabsHtml,
        `${p1}</div>`,
        panel,
        `${p}</div>`,
      ].join('\n');
    }

    case 'Breadcrumb': {
      const items = getBreadcrumbItems(node.items);
      const segments = items
        .map((item, idx) => {
          const last = idx === items.length - 1;
          return last
            ? `${p1}<span class="font-medium text-zinc-900">${escapeHtml(item.label)}</span>`
            : `${p1}<a href="#" class="hover:text-zinc-900">${escapeHtml(item.label)}</a>\n${p1}<span>/</span>`;
        })
        .join('\n');
      return `${p}<nav class="flex items-center gap-2 text-sm text-zinc-500">\n${segments}\n${p}</nav>`;
    }

    case 'Card': {
      if (node.metric) {
        const defaults = getMetricDefaults(ctx.metricCounter++);
        const label = escapeHtml(node.title || node.label || defaults.label);
        const value = escapeHtml(node.value !== undefined ? node.value : defaults.value);
        const delta = escapeHtml(node.delta || defaults.delta);
        return [
          `${p}<div class="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">`,
          `${p1}<p class="text-sm font-medium text-zinc-500">${label}</p>`,
          `${p1}<p class="mt-2 text-3xl font-bold text-zinc-900">${value}</p>`,
          `${p1}<span class="mt-2 inline-block rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">${delta}</span>`,
          `${p}</div>`,
        ].join('\n');
      }
      const title = node.title
        ? `\n${p1}<h3 class="mb-3 text-base font-semibold text-zinc-900">${escapeHtml(node.title)}</h3>`
        : '';
      const body =
        node.children.length > 0
          ? exportChildren(node.children, depth + 1, indentSize, ctx)
          : node.text
            ? `${p1}<p class="text-sm text-zinc-600">${escapeHtml(node.text)}</p>`
            : `${p1}<div class="space-y-2">\n${p2}<div class="h-3 w-3/4 rounded bg-zinc-200"></div>\n${p2}<div class="h-3 w-1/2 rounded bg-zinc-200"></div>\n${p1}</div>`;
      return `${p}<div class="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">${title}\n${body}\n${p}</div>`;
    }

    case 'Table': {
      const resolved = resolveTableData(node.cols, node.rows, node.data);
      const ths = resolved.columns
        .map((c) => `${p2}    <th class="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-zinc-700">${escapeHtml(c)}</th>`)
        .join('\n');
      const trs = resolved.rows
        .map((row) => {
          const tds = row
            .map((cell) =>
              cell
                ? `${p2}      <td class="px-4 py-3 text-sm text-zinc-700">${escapeHtml(cell)}</td>`
                : `${p2}      <td class="px-4 py-3"><div class="h-3 w-24 rounded bg-zinc-200"></div></td>`
            )
            .join('\n');
          return `${p2}    <tr class="border-t border-zinc-200">\n${tds}\n${p2}    </tr>`;
        })
        .join('\n');
      return [
        `${p}<div class="overflow-x-auto rounded-xl border border-zinc-200 bg-white shadow-sm">`,
        `${p1}<table class="min-w-full divide-y divide-zinc-200">`,
        `${p2}<thead class="bg-zinc-50">`,
        `${p2}  <tr>`,
        ths,
        `${p2}  </tr>`,
        `${p2}</thead>`,
        `${p2}<tbody class="divide-y divide-zinc-200">`,
        trs,
        `${p2}</tbody>`,
        `${p1}</table>`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'List': {
      const count = resolveListCount(node.items, node.rows);
      const titleHtml = node.title
        ? `\n${p1}<div class="border-b border-zinc-200 px-4 py-3 text-sm font-semibold text-zinc-900">${escapeHtml(node.title)}</div>`
        : '';
      const lis =
        node.items && node.items.length > 0
          ? node.items
              .map((item) => {
                const obj = typeof item === 'string' ? { label: item } : item;
                const badge = obj.badge || obj.value;
                const badgeHtml = badge
                  ? `<span class="rounded bg-zinc-100 px-2 py-0.5 text-xs text-zinc-700">${escapeHtml(badge)}</span>`
                  : '';
                return `${p2}<li class="flex items-center justify-between px-4 py-3 text-sm text-zinc-700"><span>${escapeHtml(obj.label)}</span>${badgeHtml}</li>`;
              })
              .join('\n')
          : Array.from({ length: count }, () => {
              return `${p2}<li class="flex items-center justify-between px-4 py-3"><div class="h-3 w-1/2 rounded bg-zinc-200"></div><div class="h-3 w-12 rounded bg-zinc-200"></div></li>`;
            }).join('\n');
      return `${p}<div class="rounded-xl border border-zinc-200 bg-white shadow-sm">${titleHtml}\n${p1}<ul class="divide-y divide-zinc-200">\n${lis}\n${p1}</ul>\n${p}</div>`;
    }

    case 'ChartPlaceholder': {
      const title = escapeHtml(node.title || `Chart (${node.variant || 'bar'})`);
      return [
        `${p}<div class="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">`,
        `${p1}<p class="mb-3 text-sm font-semibold text-zinc-700">${title}</p>`,
        `${p1}<div class="flex h-44 items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-xs text-zinc-500">Chart Placeholder (${escapeHtml(node.variant || 'bar')})</div>`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'MediaPlaceholder': {
      const label = escapeHtml(node.label || node.title || 'Media');
      return [
        `${p}<div class="flex min-h-36 items-center justify-center rounded-xl border border-dashed border-zinc-300 bg-zinc-100 p-4 text-xs font-medium text-zinc-500">`,
        `${p1}${label}`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'Form': {
      const title = node.title
        ? `\n${p1}<h3 class="text-base font-semibold text-zinc-900">${escapeHtml(node.title)}</h3>`
        : '';
      const children = exportChildren(node.children, depth + 1, indentSize, ctx);
      return `${p}<form class="flex flex-col gap-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">${title}\n${children}\n${p}</form>`;
    }

    case 'Input': {
      const label = escapeHtml(node.label || node.title || 'Field');
      const inputType = node.inputType || 'text';
      if (inputType === 'checkbox') {
        return [
          `${p}<label class="flex items-center gap-2 text-sm text-zinc-700">`,
          `${p1}<input type="checkbox" class="h-4 w-4 rounded border-zinc-300" />`,
          `${p1}<span>${label}</span>`,
          `${p}</label>`,
        ].join('\n');
      }
      if (inputType === 'textarea') {
        return [
          `${p}<div class="flex flex-col gap-1.5">`,
          `${p1}<label class="text-sm font-medium text-zinc-700">${label}</label>`,
          `${p1}<textarea rows="3" placeholder="${escapeHtml(node.placeholder || '')}" class="rounded-lg border border-zinc-300 px-3 py-2 text-sm"></textarea>`,
          `${p}</div>`,
        ].join('\n');
      }
      if (inputType === 'select') {
        const opts = (node.options && node.options.length > 0 ? node.options : ['Option 1', 'Option 2'])
          .map((opt) => `${p2}<option>${escapeHtml(opt)}</option>`)
          .join('\n');
        return [
          `${p}<div class="flex flex-col gap-1.5">`,
          `${p1}<label class="text-sm font-medium text-zinc-700">${label}</label>`,
          `${p1}<select class="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm">`,
          opts,
          `${p1}</select>`,
          `${p}</div>`,
        ].join('\n');
      }
      return [
        `${p}<div class="flex flex-col gap-1.5">`,
        `${p1}<label class="text-sm font-medium text-zinc-700">${label}</label>`,
        `${p1}<input type="${escapeHtml(inputType)}" placeholder="${escapeHtml(node.placeholder || '')}" class="rounded-lg border border-zinc-300 px-3 py-2 text-sm" />`,
        `${p}</div>`,
      ].join('\n');
    }

    case 'Button': {
      const label = escapeHtml(node.label || node.text || node.title || 'Action');
      const cls =
        node.variant === 'primary'
          ? 'bg-zinc-900 text-white hover:bg-zinc-800'
          : node.variant === 'ghost'
            ? 'border border-dashed border-zinc-300 text-zinc-700 hover:bg-zinc-50'
            : 'border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-50';
      return `${p}<button type="button" class="inline-flex w-fit items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold ${cls}">${label}</button>`;
    }

    default:
      return `${p}<div class="rounded border border-dashed border-zinc-400 p-3 font-mono text-xs">[${escapeHtml(node.type)}]</div>`;
  }
}

/**
 * Deterministically converts any Krangkang specification into clean HTML + Tailwind CSS markup.
 */
export function exportToHtmlTailwind(
  input: string | KrangkangDocument | KrangkangNode | KrangkangNode[] | unknown,
  options: ExportHtmlTailwindOptions = {}
): string {
  const { document } = parseKrangkangInput(input);
  const indentSize = options.indent ?? 2;
  const ctx: ExportContext = { metricCounter: 0 };
  const body = exportChildren(document.nodes, options.standalone ? 2 : 0, indentSize, ctx);

  if (!options.standalone) {
    return body;
  }

  const pageTitle = escapeHtml(document.view || document.title || 'Krangkang Export');
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${pageTitle}</title>`,
    '  <script src="https://cdn.tailwindcss.com"></script>',
    '</head>',
    '<body class="bg-zinc-50 text-zinc-900 antialiased">',
    body,
    '</body>',
    '</html>',
  ].join('\n');
}
