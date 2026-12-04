// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest';
import '../src/index.js';
import type { KrangkangRendererElement } from '../src/renderer/element.js';

describe('<krangkang-renderer>', () => {
  it('renders all 16 primitives inside Shadow DOM with auto-greeking', () => {
    const el = document.createElement('krangkang-renderer') as KrangkangRendererElement;
    document.body.appendChild(el);

    el.spec = {
      view: 'Kitchen Sink',
      layout: 'Sidebar',
      nodes: [
        { type: 'Navbar', brand: 'Krangkang', items: ['Home', 'Docs'], actions: [{ type: 'Button', label: 'New', targetId: 'm-new' }] },
        { type: 'Breadcrumb', items: ['Home', 'Kitchen'] },
        { type: 'Grid', cols: 2, repeat: 2, child: { type: 'Card', metric: true } },
        {
          type: 'Tabs',
          id: 't1',
          items: ['Users', 'Metrics'],
          children: [
            { type: 'Table', cols: ['Name', 'Role'], rows: 4 },
            {
              type: 'Stack',
              direction: 'horizontal',
              children: [
                { type: 'ChartPlaceholder', variant: 'line', title: 'Trend' },
                { type: 'MediaPlaceholder', label: 'Preview' },
              ],
            },
          ],
        },
        { type: 'List', title: 'Activity', rows: 3 },
        {
          type: 'Form',
          title: 'Quick Form',
          children: [
            { type: 'Input', label: 'Email', inputType: 'email' },
            { type: 'Input', label: 'Agree', inputType: 'checkbox' },
            { type: 'Button', label: 'Save', variant: 'primary' },
          ],
        },
        {
          type: 'Modal',
          id: 'm-new',
          open: false,
          title: 'Create Item',
          children: [{ type: 'Input', label: 'Title' }],
        },
      ],
    };

    const shadow = el.shadowRoot!;
    expect(shadow.querySelector('.kk-sidebar')).not.toBeNull();
    expect(shadow.querySelector('.kk-navbar')).not.toBeNull();
    expect(shadow.querySelector('.kk-breadcrumb')).not.toBeNull();
    expect(shadow.querySelectorAll('.kk-metric-value')).toHaveLength(2);
    expect(shadow.querySelectorAll('tbody tr')).toHaveLength(4);
    expect(shadow.querySelectorAll('.kk-list-item')).toHaveLength(3);
    expect(shadow.querySelector('.kk-form')).not.toBeNull();

    // Interactive Modal toggle via targetId
    const modal = shadow.querySelector('[data-kk-modal-id="m-new"]') as HTMLElement;
    expect(modal.hasAttribute('hidden')).toBe(true);
    const openBtn = shadow.querySelector('[data-kk-target="m-new"]') as HTMLButtonElement;
    openBtn.click();
    expect(shadow.querySelector('[data-kk-modal-id="m-new"]')!.hasAttribute('hidden')).toBe(false);

    // Close Modal
    const closeBtn = shadow.querySelector('[data-kk-modal-close="m-new"]') as HTMLButtonElement;
    closeBtn.click();
    expect(shadow.querySelector('[data-kk-modal-id="m-new"]')!.hasAttribute('hidden')).toBe(true);

    // Interactive Tabs switching
    const tabBtns = shadow.querySelectorAll<HTMLButtonElement>('.kk-tab-btn');
    expect(tabBtns[0]?.classList.contains('kk-tab-btn--active')).toBe(true);
    tabBtns[1]?.click();
    expect(shadow.querySelector('.kk-chart')).not.toBeNull();
    expect(shadow.querySelector('.kk-media')).not.toBeNull();

    el.remove();
  });

  it('supports <script type="application/json">, sketch theme filter, fallback [Component], and XSS escaping', () => {
    const el = document.createElement('krangkang-renderer') as KrangkangRendererElement;
    el.setAttribute('theme', 'sketch');
    el.innerHTML = `<script type="application/json">${JSON.stringify({
      layout: 'Page',
      title: '<img src=x onerror=alert(1)>',
      nodes: [{ type: 'HallucinatedChart' }],
    })}</script>`;

    document.body.appendChild(el);
    const shadow = el.shadowRoot!;
    expect(el.theme).toBe('sketch');
    expect(shadow.querySelector('#kk-sketch-filter')).not.toBeNull();
    expect(shadow.querySelector('.kk-unknown-tag')?.textContent).toBe('[HallucinatedChart]');
    expect(shadow.querySelector('.kk-page-title')?.textContent).toBe('<img src=x onerror=alert(1)>');
    expect(shadow.querySelectorAll('img')).toHaveLength(0);

    el.spec = {
      layout: 'Page',
      title: '<script>alert(1)</script>',
      nodes: [{ type: 'Button', label: 'Safe' }],
    };
    expect(shadow.querySelector('.kk-page-title')?.textContent).toBe('<script>alert(1)</script>');
    expect(shadow.querySelectorAll('script')).toHaveLength(0);

    el.remove();
  });
});
