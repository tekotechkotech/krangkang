import { z } from 'zod';
import {
  LAYOUT_TYPES,
  PRIMITIVE_TYPES,
  type KrangkangDocument,
  type KrangkangNode,
} from './types.js';

export const krangkangPrimitiveEnum = z.enum(PRIMITIVE_TYPES);
export const krangkangLayoutEnum = z.enum(LAYOUT_TYPES);

export const krangkangItemObjectSchema = z.object({
  label: z.string(),
  active: z.boolean().optional(),
  badge: z.string().optional(),
  value: z.string().optional(),
  targetId: z.string().optional(),
});

export const krangkangItemSchema = z.union([z.string(), krangkangItemObjectSchema]);

const krangkangTableRowSchema = z.union([
  z.record(z.unknown()),
  z.array(z.union([z.string(), z.number()])),
]);

function createNodeSchema(typeSchema: z.ZodType<string>): z.ZodType<KrangkangNode> {
  const schema: z.ZodType<KrangkangNode> = z.lazy(() =>
    z.object({
      type: typeSchema,
      id: z.string().optional(),
      title: z.string().optional(),
      label: z.string().optional(),
      text: z.string().optional(),
      brand: z.string().optional(),
      placeholder: z.string().optional(),
      inputType: z.string().optional(),
      variant: z.string().optional(),
      direction: z.enum(['horizontal', 'vertical']).optional(),
      cols: z.union([z.number().int().positive(), z.array(z.string())]).optional(),
      rows: z
        .union([z.number().int().nonnegative(), z.array(z.array(z.string()))])
        .optional(),
      repeat: z.number().int().positive().optional(),
      gap: z.union([z.enum(['sm', 'md', 'lg']), z.number().nonnegative()]).optional(),
      metric: z.boolean().optional(),
      value: z.union([z.string(), z.number()]).optional(),
      delta: z.string().optional(),
      items: z.array(krangkangItemSchema).optional(),
      data: z.array(krangkangTableRowSchema).optional(),
      options: z.array(z.string()).optional(),
      active: z.union([z.number().int().nonnegative(), z.string()]).optional(),
      open: z.boolean().optional(),
      targetId: z.string().optional(),
      aspect: z.string().optional(),
      height: z.union([z.string(), z.number()]).optional(),
      child: schema.optional(),
      children: z.array(schema).optional(),
      actions: z.array(schema).optional(),
      nodes: z.array(schema).optional(),
    })
  );

  return schema;
}

/**
 * Strict schema constraining node `type` to the 16 official Krangkang primitives.
 * Ideal for LLM Structured Outputs and SDK validation.
 */
export const krangkangNodeSchema = createNodeSchema(krangkangPrimitiveEnum);

/**
 * Lenient node schema accepting unknown component names so error-resilient renderers
 * can display `[ComponentName]` placeholders instead of failing validation.
 */
export const krangkangNodeLenientSchema = createNodeSchema(z.string().min(1));

export const krangkangDocumentSchema: z.ZodType<KrangkangDocument> = z.object({
  view: z.string().optional(),
  title: z.string().optional(),
  layout: krangkangLayoutEnum.optional(),
  nodes: z.array(krangkangNodeSchema),
});

export const krangkangDocumentLenientSchema: z.ZodType<KrangkangDocument> = z.object({
  view: z.string().optional(),
  title: z.string().optional(),
  layout: krangkangLayoutEnum.optional(),
  nodes: z.array(krangkangNodeLenientSchema),
});
