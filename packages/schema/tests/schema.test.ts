import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  PRIMITIVE_TYPES,
  getKrangkangJsonSchema,
  krangkangDocumentLenientSchema,
  krangkangDocumentSchema,
  krangkangJsonSchema,
} from '../src/index.js';

describe('@krangkang/schema', () => {
  it('defines all 16 official primitives', () => {
    expect(PRIMITIVE_TYPES).toHaveLength(16);
    expect(PRIMITIVE_TYPES).toEqual([
      'Page',
      'Grid',
      'Stack',
      'Sidebar',
      'Modal',
      'Navbar',
      'Tabs',
      'Breadcrumb',
      'Card',
      'Table',
      'List',
      'ChartPlaceholder',
      'MediaPlaceholder',
      'Form',
      'Input',
      'Button',
    ]);
  });

  it('validates a complete dashboard document with shorthands and interactivity', () => {
    const doc = {
      view: 'Dashboard',
      layout: 'Sidebar',
      nodes: [
        { type: 'Breadcrumb', items: ['Home', 'Dashboard'] },
        {
          type: 'Grid',
          cols: 3,
          repeat: 3,
          child: { type: 'Card', metric: true },
        },
        {
          type: 'Tabs',
          id: 'main-tabs',
          active: 0,
          items: ['Table', 'Analytics'],
          children: [
            { type: 'Table', cols: ['Nama', 'Status', 'Aksi'], rows: 5 },
            { type: 'ChartPlaceholder', title: 'Growth', variant: 'line', height: 200 },
          ],
        },
        {
          type: 'Button',
          label: 'Create New',
          variant: 'primary',
          targetId: 'create-modal',
        },
        {
          type: 'Modal',
          id: 'create-modal',
          open: false,
          title: 'New Item',
          children: [
            {
              type: 'Form',
              children: [
                { type: 'Input', label: 'Name', inputType: 'text' },
                { type: 'Button', label: 'Submit', variant: 'primary' },
              ],
            },
          ],
        },
      ],
    };

    expect(krangkangDocumentSchema.parse(doc)).toEqual(doc);
  });

  it('rejects unknown component types in strict schema but accepts them in lenient schema', () => {
    const hallucinated = {
      view: 'Hallucinated',
      nodes: [{ type: 'SuperDuperCarousel', title: 'Oops' }],
    };

    expect(() => krangkangDocumentSchema.parse(hallucinated)).toThrow();
    expect(krangkangDocumentLenientSchema.parse(hallucinated)).toEqual(hallucinated);
  });

  it('produces valid unified JSON Schema with optional strict additionalProperties', () => {
    expect(krangkangJsonSchema).toHaveProperty('$defs.KrangkangNode');
    const strictSchema = getKrangkangJsonSchema({ strict: true }) as {
      additionalProperties: boolean;
      $defs: { KrangkangNode: { additionalProperties: boolean; properties: { type: { enum: string[] } } } };
    };
    expect(strictSchema.additionalProperties).toBe(false);
    expect(strictSchema.$defs.KrangkangNode.additionalProperties).toBe(false);
    expect(strictSchema.$defs.KrangkangNode.properties.type.enum).toHaveLength(16);
  });

  it('keeps llms.txt concise and well under 1000 tokens', () => {
    const llms = readFileSync(resolve(__dirname, '../llms.txt'), 'utf8');
    // Rough upper bound: ~4 chars per token => < 3500 chars safely under 1000 tokens
    const approxTokens = Math.ceil(llms.length / 4);
    expect(approxTokens).toBeLessThan(1000);
    for (const primitive of PRIMITIVE_TYPES) {
      expect(llms).toContain(primitive);
    }
  });
});
