import { describe, expect, it } from 'vitest';
import { parseKrangkangInput } from '../src/parser/normalize.js';

describe('@krangkang/core parser & normalizer', () => {
  it('expands repeat + child shorthand cleanly without shared references', () => {
    const result = parseKrangkangInput({
      layout: 'Blank',
      nodes: [
        {
          type: 'Grid',
          cols: 3,
          repeat: 3,
          child: { type: 'Card', metric: true },
        },
      ],
    });

    expect(result.warnings).toHaveLength(0);
    const grid = result.document.nodes[0];
    expect(grid?.type).toBe('Grid');
    expect(grid?.children).toHaveLength(3);
    expect(grid?.children[0]).not.toBe(grid?.children[1]);
    expect(grid?.children[2]?.metric).toBe(true);
  });

  it('auto-wraps root layout="Sidebar" unless Sidebar already exists and keeps Modals outside', () => {
    const wrapped = parseKrangkangInput({
      view: 'Admin',
      layout: 'Sidebar',
      nodes: [
        { type: 'Card', title: 'Overview' },
        { type: 'Modal', id: 'm1', title: 'Dialog' },
      ],
    });

    expect(wrapped.document.nodes[0]?.type).toBe('Sidebar');
    expect(wrapped.document.nodes[0]?.title).toBe('Admin');
    expect(wrapped.document.nodes[0]?.children).toHaveLength(1);
    expect(wrapped.document.nodes[1]?.type).toBe('Modal');

    const explicit = parseKrangkangInput({
      layout: 'Sidebar',
      nodes: [{ type: 'Sidebar', title: 'Custom', items: ['A', 'B'], children: [] }],
    });
    expect(explicit.document.nodes).toHaveLength(1);
    expect(explicit.document.nodes[0]?.title).toBe('Custom');
  });

  it('recovers gracefully from unknown components, invalid JSON, and excessive repeat', () => {
    const unknownRes = parseKrangkangInput({
      layout: 'Blank',
      nodes: [
        { type: 'QuantumCalendar', label: 'Hallucinated' },
        { type: 'Stack', repeat: 100, child: { type: 'Button', label: 'Go' } },
      ],
    });

    expect(unknownRes.document.nodes[0]?.isUnknown).toBe(true);
    expect(unknownRes.document.nodes[0]?.type).toBe('QuantumCalendar');
    expect(unknownRes.document.nodes[1]?.children).toHaveLength(24);
    expect(unknownRes.warnings.map((w) => w.code)).toEqual([
      'UNKNOWN_COMPONENT',
      'CLAMPED_REPEAT',
    ]);

    const brokenJson = parseKrangkangInput('{ broken json ');
    expect(brokenJson.warnings[0]?.code).toBe('INVALID_JSON');
    expect(brokenJson.document.nodes[0]?.type).toBe('JSONSyntaxError');
  });
});
