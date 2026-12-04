export const PRIMITIVE_TYPES = [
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
] as const;

export type KrangkangPrimitiveType = (typeof PRIMITIVE_TYPES)[number];
export type KrangkangLayoutType = 'Page' | 'Sidebar' | 'Navbar' | 'Blank';
export type KrangkangTheme = 'wireframe' | 'sketch';

export interface KrangkangItemObject {
  label: string;
  active?: boolean;
  badge?: string;
  value?: string;
  targetId?: string;
}

export type KrangkangItem = string | KrangkangItemObject;
export type KrangkangTableRow = Record<string, unknown> | Array<string | number>;

export interface KrangkangNode {
  type: string;
  id?: string;
  title?: string;
  label?: string;
  text?: string;
  brand?: string;
  placeholder?: string;
  inputType?: string;
  variant?: string;
  direction?: 'horizontal' | 'vertical';
  cols?: number | string[];
  rows?: number | string[][];
  repeat?: number;
  gap?: 'sm' | 'md' | 'lg' | number;
  metric?: boolean;
  value?: string | number;
  delta?: string;
  items?: KrangkangItem[];
  data?: KrangkangTableRow[];
  options?: string[];
  active?: number | string;
  open?: boolean;
  targetId?: string;
  aspect?: string;
  height?: string | number;
  child?: KrangkangNode;
  children?: KrangkangNode[];
  actions?: KrangkangNode[];
  nodes?: KrangkangNode[];
}

export interface KrangkangDocument {
  view?: string;
  title?: string;
  layout?: KrangkangLayoutType;
  nodes: KrangkangNode[];
}

export interface NormalizedNode extends KrangkangNode {
  isUnknown: boolean;
  children: NormalizedNode[];
  actions: NormalizedNode[];
}

export interface NormalizedDocument {
  view?: string;
  title?: string;
  layout: KrangkangLayoutType;
  nodes: NormalizedNode[];
}

export interface ParseWarning {
  code: 'UNKNOWN_COMPONENT' | 'INVALID_JSON' | 'INVALID_NODE' | 'CLAMPED_REPEAT';
  message: string;
  component?: string;
}

export interface ParseResult {
  document: NormalizedDocument;
  warnings: ParseWarning[];
}
