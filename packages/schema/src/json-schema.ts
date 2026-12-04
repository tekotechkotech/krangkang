import { LAYOUT_TYPES, PRIMITIVE_TYPES } from './types.js';

export interface JsonSchemaOptions {
  /**
   * When true, sets `additionalProperties: false` on object definitions
   * for stricter LLM Structured Output APIs.
   */
  strict?: boolean;
}

/**
 * Returns a unified JSON Schema for Krangkang documents compatible with
 * OpenAI, Anthropic, and Gemini Structured Outputs without deep `oneOf` branching.
 */
export function getKrangkangJsonSchema(options: JsonSchemaOptions = {}): Record<string, unknown> {
  const additionalProperties = options.strict ? false : true;

  return {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: 'https://krangkang.dev/schema/v0.1.json',
    title: 'KrangkangDocument',
    type: 'object',
    additionalProperties,
    required: ['nodes'],
    properties: {
      view: {
        type: 'string',
        description: 'Human-readable name of the screen/view (e.g. Dashboard, Login).',
      },
      title: {
        type: 'string',
        description: 'Optional display title for the page header.',
      },
      layout: {
        type: 'string',
        enum: [...LAYOUT_TYPES],
        description:
          'Top-level shell wrapper. Sidebar or Navbar automatically wraps nodes unless declared explicitly.',
      },
      nodes: {
        type: 'array',
        items: { $ref: '#/$defs/KrangkangNode' },
      },
    },
    $defs: {
      KrangkangItem: {
        oneOf: [
          { type: 'string' },
          {
            type: 'object',
            additionalProperties,
            required: ['label'],
            properties: {
              label: { type: 'string' },
              active: { type: 'boolean' },
              badge: { type: 'string' },
              value: { type: 'string' },
              targetId: { type: 'string' },
            },
          },
        ],
      },
      KrangkangNode: {
        type: 'object',
        additionalProperties,
        required: ['type'],
        properties: {
          type: {
            type: 'string',
            enum: [...PRIMITIVE_TYPES],
          },
          id: { type: 'string' },
          title: { type: 'string' },
          label: { type: 'string' },
          text: { type: 'string' },
          brand: { type: 'string' },
          placeholder: { type: 'string' },
          inputType: { type: 'string' },
          variant: { type: 'string' },
          direction: { type: 'string', enum: ['horizontal', 'vertical'] },
          cols: {
            oneOf: [
              { type: 'integer', minimum: 1 },
              { type: 'array', items: { type: 'string' } },
            ],
          },
          rows: {
            oneOf: [
              { type: 'integer', minimum: 0 },
              {
                type: 'array',
                items: { type: 'array', items: { type: 'string' } },
              },
            ],
          },
          repeat: {
            type: 'integer',
            minimum: 1,
            description: 'Shorthand to repeat `child` N times.',
          },
          gap: {
            oneOf: [
              { type: 'string', enum: ['sm', 'md', 'lg'] },
              { type: 'number', minimum: 0 },
            ],
          },
          metric: { type: 'boolean' },
          value: { oneOf: [{ type: 'string' }, { type: 'number' }] },
          delta: { type: 'string' },
          items: {
            type: 'array',
            items: { $ref: '#/$defs/KrangkangItem' },
          },
          options: {
            type: 'array',
            items: { type: 'string' },
          },
          active: { oneOf: [{ type: 'integer', minimum: 0 }, { type: 'string' }] },
          open: { type: 'boolean' },
          targetId: { type: 'string' },
          aspect: { type: 'string' },
          height: { oneOf: [{ type: 'string' }, { type: 'number' }] },
          child: { $ref: '#/$defs/KrangkangNode' },
          children: {
            type: 'array',
            items: { $ref: '#/$defs/KrangkangNode' },
          },
          actions: {
            type: 'array',
            items: { $ref: '#/$defs/KrangkangNode' },
          },
        },
      },
    },
  };
}

export const krangkangJsonSchema = getKrangkangJsonSchema();
