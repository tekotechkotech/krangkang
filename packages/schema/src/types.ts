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

export const LAYOUT_TYPES = ['Page', 'Sidebar', 'Navbar', 'Blank'] as const;
export type KrangkangLayoutType = (typeof LAYOUT_TYPES)[number];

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
