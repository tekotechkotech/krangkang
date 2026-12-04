import { describe, expect, it } from 'vitest';
import { exportToHtmlTailwind } from '../src/exporter/tailwind.js';

describe('@krangkang/core exporter (HTML + Tailwind)', () => {
  it('exports all 16 primitives and unknown fallbacks cleanly', () => {
    const html = exportToHtmlTailwind({
      view: 'Orders',
      layout: 'Sidebar',
      nodes: [
        { type: 'Navbar', brand: 'Shop', items: ['Home'], actions: [{ type: 'Button', label: 'New', variant: 'primary' }] },
        { type: 'Breadcrumb', items: ['Home', 'Orders'] },
        { type: 'Grid', cols: 3, repeat: 3, child: { type: 'Card', metric: true } },
        { type: 'Table', cols: ['ID', 'Customer'], rows: 2 },
        { type: 'List', title: 'Notes', rows: 2 },
        { type: 'Tabs', items: ['A', 'B'], children: [{ type: 'ChartPlaceholder', variant: 'pie' }] },
        { type: 'Stack', direction: 'horizontal', children: [{ type: 'MediaPlaceholder', label: 'Thumb' }] },
        {
          type: 'Form',
          title: 'Filter',
          children: [
            { type: 'Input', label: 'Search' },
            { type: 'Input', label: 'Status', inputType: 'select', options: ['Paid', 'Pending'] },
          ],
        },
        { type: 'Modal', id: 'm', title: 'Edit' },
        { type: 'MagicWidget' },
      ],
    });

    expect(html).toContain('<aside');
    expect(html).toContain('<table');
    expect(html).toContain('grid-cols-1 md:grid-cols-3');
    expect(html).toContain('[MagicWidget]');
    expect(html).toContain('<select');
  });

  it('wraps standalone HTML5 document with Tailwind CDN when standalone=true', () => {
    const doc = exportToHtmlTailwind(
      { layout: 'Blank', nodes: [{ type: 'Button', label: 'Click', variant: 'primary' }] },
      { standalone: true }
    );

    expect(doc).toContain('<!doctype html>');
    expect(doc).toContain('https://cdn.tailwindcss.com');
    expect(doc).toContain('Click');
  });
});
