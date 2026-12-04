import {
  getBreadcrumbItems,
  getMetricDefaults,
  getNavbarItems,
  getSidebarItems,
  getTabItems,
  resolveListCount,
  resolveTableData,
} from '../mock/greeking.js';
import type { NormalizedNode } from '../types.js';
import type { RendererState } from './state.js';

export interface RenderContext {
  state: RendererState;
  autoIdCounter: number;
  metricCounter: number;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function resolveGapCss(gap: NormalizedNode['gap']): string {
  if (typeof gap === 'number') return `${gap}px`;
  if (gap === 'sm') return '8px';
  if (gap === 'lg') return '20px';
  return '14px';
}

function resolveHeightCss(height: NormalizedNode['height'], fallback: number): string {
  if (typeof height === 'number') return `${height}px`;
  if (typeof height === 'string' && height.trim()) return escapeHtml(height.trim());
  return `${fallback}px`;
}

function renderChildren(nodes: NormalizedNode[], ctx: RenderContext): string {
  return nodes.map((child) => renderNode(child, ctx)).join('');
}

function renderSkeletonStack(count = 2): string {
  const widths = ['kk-skeleton--title', 'kk-skeleton--lg', 'kk-skeleton--md'];
  return Array.from({ length: count }, (_, idx) => {
    const cls = widths[idx % widths.length] ?? 'kk-skeleton--md';
    return `<span class="kk-skeleton ${cls}"></span>`;
  }).join('');
}

function renderChartSvg(variant: string | undefined, height: number): string {
  const h = Math.max(100, Math.min(height, 420));
  if (variant === 'line') {
    return `
      <svg class="kk-chart-svg kk-sketch-stroke" viewBox="0 0 320 ${h}" height="${h}" role="img" aria-label="Line chart placeholder">
        <line x1="20" y1="${h - 20}" x2="305" y2="${h - 20}" stroke="var(--kk-border)" stroke-width="1.5" />
        <line x1="20" y1="15" x2="20" y2="${h - 20}" stroke="var(--kk-border)" stroke-width="1.5" />
        <polyline fill="none" stroke="var(--kk-border)" stroke-width="2"
          points="24,${h - 38} 78,${h - 72} 132,${h - 56} 186,${h - 95} 240,${h - 80} 298,${Math.max(24, h - 125)}" />
      </svg>
    `;
  }
  if (variant === 'pie') {
    const r = Math.min(54, Math.floor((h - 24) / 2));
    const cx = 160;
    const cy = Math.floor(h / 2);
    return `
      <svg class="kk-chart-svg kk-sketch-stroke" viewBox="0 0 320 ${h}" height="${h}" role="img" aria-label="Pie chart placeholder">
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--kk-bg)" stroke="var(--kk-border)" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r}" stroke="var(--kk-border)" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${cx + r}" y2="${cy}" stroke="var(--kk-border)" stroke-width="2" />
        <line x1="${cx}" y1="${cy}" x2="${cx - Math.round(r * 0.7)}" y2="${cy + Math.round(r * 0.7)}" stroke="var(--kk-border)" stroke-width="2" />
      </svg>
    `;
  }

  // Default: bar chart
  const base = h - 20;
  const bars = [0.42, 0.72, 0.55, 0.88, 0.63, 0.78];
  const barWidth = 30;
  const maxBarH = Math.max(30, h - 40);
  const rects = bars
    .map((ratio, idx) => {
      const bh = Math.round(maxBarH * ratio);
      const x = 34 + idx * 44;
      const y = base - bh;
      return `<rect x="${x}" y="${y}" width="${barWidth}" height="${bh}" fill="var(--kk-skeleton)" stroke="var(--kk-border)" stroke-width="1.5" />`;
    })
    .join('');

  return `
    <svg class="kk-chart-svg kk-sketch-stroke" viewBox="0 0 320 ${h}" height="${h}" role="img" aria-label="Bar chart placeholder">
      <line x1="20" y1="${base}" x2="305" y2="${base}" stroke="var(--kk-border)" stroke-width="1.5" />
      <line x1="20" y1="15" x2="20" y2="${base}" stroke="var(--kk-border)" stroke-width="1.5" />
      ${rects}
    </svg>
  `;
}

function renderUnknownNode(node: NormalizedNode): string {
  const childrenHtml = node.children.length > 0 ? `<div>${node.children.length} nested node(s)</div>` : '';
  const note = node.label ? escapeHtml(node.label) : 'Unrecognized component placeholder';
  return `
    <div class="kk-frame kk-unknown" data-kk-type="${escapeHtml(node.type)}">
      <div class="kk-unknown-tag">[${escapeHtml(node.type)}]</div>
      <div class="kk-unknown-note">${note}</div>
      ${childrenHtml}
    </div>
  `;
}

export function renderNode(node: NormalizedNode, ctx: RenderContext): string {
  if (node.isUnknown) {
    return renderUnknownNode(node);
  }

  switch (node.type) {
    case 'Page': {
      const heading = node.title
        ? `<header class="kk-page-header"><h2 class="kk-page-title">${escapeHtml(node.title)}</h2></header>`
        : '';
      return `<section class="kk-page">${heading}${renderChildren(node.children, ctx)}</section>`;
    }

    case 'Grid': {
      const cols = typeof node.cols === 'number' && node.cols > 0 ? Math.min(node.cols, 12) : 3;
      const gap = resolveGapCss(node.gap);
      return `<div class="kk-grid" style="--kk-cols:${cols};--kk-gap:${gap}">${renderChildren(node.children, ctx)}</div>`;
    }

    case 'Stack': {
      const isHorizontal = node.direction === 'horizontal';
      const gap = resolveGapCss(node.gap);
      const cls = isHorizontal ? 'kk-stack kk-stack--horizontal' : 'kk-stack';
      return `<div class="${cls}" style="--kk-gap:${gap}">${renderChildren(node.children, ctx)}</div>`;
    }

    case 'Sidebar': {
      const items = getSidebarItems(node.items);
      const title = escapeHtml(node.title || node.brand || 'Navigation');
      const itemsHtml = items
        .map((item) => {
          const activeCls = item.active ? ' kk-sidebar-item--active' : '';
          const badge = item.badge ? `<span class="kk-badge">${escapeHtml(item.badge)}</span>` : '';
          return `<div class="kk-sidebar-item${activeCls}"><span>${escapeHtml(item.label)}</span>${badge}</div>`;
        })
        .join('');
      return `
        <div class="kk-sidebar-layout">
          <aside class="kk-frame kk-sidebar">
            <div class="kk-sidebar-title">${title}</div>
            <nav class="kk-sidebar-nav">${itemsHtml}</nav>
          </aside>
          <main class="kk-sidebar-main">${renderChildren(node.children, ctx)}</main>
        </div>
      `;
    }

    case 'Modal': {
      const modalId = node.id || `kk-modal-${++ctx.autoIdCounter}`;
      const isOpen = ctx.state.isModalOpen(modalId, Boolean(node.open));
      const hiddenAttr = isOpen ? '' : ' hidden';
      const title = escapeHtml(node.title || 'Modal Dialog');
      const body =
        node.children.length > 0 ? renderChildren(node.children, ctx) : renderSkeletonStack(3);
      return `
        <div class="kk-modal-backdrop" data-kk-modal-id="${escapeHtml(modalId)}"${hiddenAttr}>
          <div class="kk-frame kk-modal-dialog" role="dialog" aria-modal="true" aria-label="${title}">
            <div class="kk-modal-header">
              <h3 class="kk-modal-title">${title}</h3>
              <button type="button" class="kk-modal-close" data-kk-modal-close="${escapeHtml(modalId)}" aria-label="Close">×</button>
            </div>
            <div class="kk-stack">${body}</div>
          </div>
        </div>
      `;
    }

    case 'Navbar': {
      const brand = escapeHtml(node.brand || node.title || 'Brand');
      const items = getNavbarItems(node.items);
      const linksHtml = items
        .map((item) => {
          const cls = item.active ? 'kk-navbar-link kk-navbar-link--active' : 'kk-navbar-link';
          return `<span class="${cls}">${escapeHtml(item.label)}</span>`;
        })
        .join('');
      const actionsSource = node.actions.length > 0 ? node.actions : node.children;
      const actionsHtml =
        actionsSource.length > 0
          ? `<div class="kk-navbar-actions">${renderChildren(actionsSource, ctx)}</div>`
          : '';
      return `
        <header class="kk-frame kk-navbar">
          <div class="kk-navbar-brand">${brand}</div>
          <nav class="kk-navbar-links">${linksHtml}</nav>
          ${actionsHtml}
        </header>
      `;
    }

    case 'Tabs': {
      const tabsId = node.id || `kk-tabs-${++ctx.autoIdCounter}`;
      const items = getTabItems(node.items, node.children.length);
      const rawActive = typeof node.active === 'number' ? node.active : 0;
      const activeIdx = Math.min(
        Math.max(0, ctx.state.getActiveTab(tabsId, rawActive)),
        Math.max(0, items.length - 1)
      );

      const barHtml = items
        .map((item, idx) => {
          const activeCls = idx === activeIdx ? ' kk-tab-btn--active' : '';
          return `<button type="button" class="kk-tab-btn${activeCls}" data-kk-tabs-id="${escapeHtml(tabsId)}" data-kk-tab-index="${idx}">${escapeHtml(item.label)}</button>`;
        })
        .join('');

      const activeChild = node.children[activeIdx];
      const panelContent = activeChild ? renderNode(activeChild, ctx) : renderSkeletonStack(3);

      return `
        <section class="kk-tabs" data-kk-tabs="${escapeHtml(tabsId)}">
          <div class="kk-tabs-bar" role="tablist">${barHtml}</div>
          <div class="kk-tab-panel" role="tabpanel">${panelContent}</div>
        </section>
      `;
    }

    case 'Breadcrumb': {
      const items = getBreadcrumbItems(node.items);
      const html = items
        .map((item, idx) => {
          const isLast = idx === items.length - 1;
          const label = escapeHtml(item.label);
          const span = isLast
            ? `<span class="kk-breadcrumb-current">${label}</span>`
            : `<span>${label}</span>`;
          return isLast ? span : `${span}<span aria-hidden="true">/</span>`;
        })
        .join('');
      return `<nav class="kk-breadcrumb" aria-label="Breadcrumb">${html}</nav>`;
    }

    case 'Card': {
      const titleHtml = node.title ? `<h3 class="kk-card-title">${escapeHtml(node.title)}</h3>` : '';
      if (node.metric) {
        const defaults = getMetricDefaults(ctx.metricCounter++);
        const label = escapeHtml(node.title || node.label || defaults.label);
        const value = escapeHtml(node.value !== undefined ? node.value : defaults.value);
        const delta = escapeHtml(node.delta || defaults.delta);
        return `
          <article class="kk-frame kk-card">
            <div class="kk-card-title">${label}</div>
            <div class="kk-metric-value">${value}</div>
            <div class="kk-metric-delta">${delta}</div>
          </article>
        `;
      }

      const content =
        node.children.length > 0
          ? renderChildren(node.children, ctx)
          : node.text
            ? `<p style="margin:0">${escapeHtml(node.text)}</p>`
            : renderSkeletonStack(3);

      return `<article class="kk-frame kk-card">${titleHtml}${content}</article>`;
    }

    case 'Table': {
      const resolved = resolveTableData(node.cols, node.rows, node.data);
      const thead = resolved.columns.map((c) => `<th>${escapeHtml(c)}</th>`).join('');
      const tbody = resolved.rows
        .map((row) => {
          const cells = row
            .map((cell) =>
              cell
                ? `<td>${escapeHtml(cell)}</td>`
                : `<td><span class="kk-skeleton kk-skeleton--md"></span></td>`
            )
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      return `
        <div class="kk-frame kk-table-wrap">
          <table class="kk-table">
            <thead><tr>${thead}</tr></thead>
            <tbody>${tbody}</tbody>
          </table>
        </div>
      `;
    }

    case 'List': {
      const titleHtml = node.title ? `<h3 class="kk-list-title">${escapeHtml(node.title)}</h3>` : '';
      const count = resolveListCount(node.items, node.rows);
      let rowsHtml = '';
      if (node.items && node.items.length > 0) {
        rowsHtml = node.items
          .map((item) => {
            const obj = typeof item === 'string' ? { label: item } : item;
            const badge = obj.badge || obj.value;
            const badgeHtml = badge ? `<span class="kk-badge">${escapeHtml(badge)}</span>` : '';
            return `<div class="kk-list-item"><span>${escapeHtml(obj.label)}</span>${badgeHtml}</div>`;
          })
          .join('');
      } else {
        rowsHtml = Array.from({ length: count }, () => {
          return `<div class="kk-list-item"><span class="kk-skeleton kk-skeleton--md"></span><span class="kk-skeleton kk-skeleton--sm" style="width:48px"></span></div>`;
        }).join('');
      }
      return `<div class="kk-frame kk-list">${titleHtml}${rowsHtml}</div>`;
    }

    case 'ChartPlaceholder': {
      const titleHtml = node.title
        ? `<div class="kk-card-title">${escapeHtml(node.title)}</div>`
        : `<div class="kk-card-title">Chart (${escapeHtml(node.variant || 'bar')})</div>`;
      const heightNum = typeof node.height === 'number' ? node.height : 170;
      return `
        <div class="kk-frame kk-chart">
          ${titleHtml}
          ${renderChartSvg(node.variant, heightNum)}
        </div>
      `;
    }

    case 'MediaPlaceholder': {
      const aspect = node.aspect ? `aspect-ratio:${escapeHtml(node.aspect)};` : '';
      const heightCss = node.height ? `min-height:${resolveHeightCss(node.height, 140)};` : '';
      const label = escapeHtml(node.label || node.title || 'Media');
      return `
        <div class="kk-frame kk-media">
          <div class="kk-media-box" style="${aspect}${heightCss}">
            <svg class="kk-media-svg kk-sketch-stroke" viewBox="0 0 200 100" preserveAspectRatio="none"
              style="position:absolute;inset:0;width:100%;height:100%;" aria-hidden="true">
              <line x1="0" y1="0" x2="200" y2="100" stroke="var(--kk-border-soft)" stroke-width="1.5" />
              <line x1="200" y1="0" x2="0" y2="100" stroke="var(--kk-border-soft)" stroke-width="1.5" />
            </svg>
            <span class="kk-media-label">${label}</span>
          </div>
        </div>
      `;
    }

    case 'Form': {
      const titleHtml = node.title ? `<h3 class="kk-form-title">${escapeHtml(node.title)}</h3>` : '';
      const body =
        node.children.length > 0 ? renderChildren(node.children, ctx) : renderSkeletonStack(3);
      return `<form class="kk-frame kk-form" onsubmit="return false">${titleHtml}${body}</form>`;
    }

    case 'Input': {
      const label = escapeHtml(node.label || node.title || 'Field');
      const inputType = node.inputType || 'text';
      if (inputType === 'checkbox') {
        return `
          <div class="kk-checkbox-row">
            <span class="kk-frame kk-checkbox-box" aria-hidden="true"></span>
            <span>${label}</span>
          </div>
        `;
      }
      const placeholder = escapeHtml(
        node.placeholder ||
          (inputType === 'select'
            ? node.options?.[0] || 'Select option...'
            : `Enter ${node.label || 'value'}...`)
      );
      const isTextarea = inputType === 'textarea';
      const boxCls = isTextarea ? 'kk-frame kk-input-box kk-input-box--textarea' : 'kk-frame kk-input-box';
      const suffix = inputType === 'select' ? '<span>▾</span>' : '';
      return `
        <div class="kk-input-group">
          <label class="kk-input-label">${label}</label>
          <div class="${boxCls}"><span>${placeholder}</span>${suffix}</div>
        </div>
      `;
    }

    case 'Button': {
      const label = escapeHtml(node.label || node.text || node.title || 'Action');
      const variantCls =
        node.variant === 'primary'
          ? ' kk-button--primary'
          : node.variant === 'ghost'
            ? ' kk-button--ghost'
            : '';
      const targetAttr = node.targetId ? ` data-kk-target="${escapeHtml(node.targetId)}"` : '';
      return `<button type="button" class="kk-frame kk-button${variantCls}"${targetAttr}>${label}</button>`;
    }

    default:
      return renderUnknownNode(node);
  }
}
