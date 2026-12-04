import {
  PRIMITIVE_TYPES,
  type KrangkangDocument,
  type KrangkangLayoutType,
  type KrangkangNode,
  type NormalizedDocument,
  type NormalizedNode,
  type ParseResult,
  type ParseWarning,
} from '../types.js';

const PRIMITIVE_SET = new Set<string>(PRIMITIVE_TYPES);
const LAYOUT_SET = new Set<string>(['Page', 'Sidebar', 'Navbar', 'Blank']);
const MAX_REPEAT = 24;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cloneRawNode(node: KrangkangNode): KrangkangNode {
  return structuredClone(node);
}

function normalizeNode(raw: unknown, warnings: ParseWarning[]): NormalizedNode {
  if (!isPlainObject(raw)) {
    warnings.push({
      code: 'INVALID_NODE',
      message: 'Skipped or converted non-object node entry.',
    });
    return {
      type: 'InvalidNode',
      isUnknown: true,
      children: [],
      actions: [],
    };
  }

  const rawType = typeof raw.type === 'string' && raw.type.trim() ? raw.type.trim() : 'Unknown';
  const isUnknown = !PRIMITIVE_SET.has(rawType);
  if (isUnknown) {
    warnings.push({
      code: 'UNKNOWN_COMPONENT',
      message: `Unknown component "${rawType}" rendered as placeholder.`,
      component: rawType,
    });
  }

  const node = raw as unknown as KrangkangNode;

  // Collect raw children from `children` or alias `nodes`
  const rawChildrenInput: unknown[] = Array.isArray(node.children)
    ? node.children
    : Array.isArray(node.nodes)
      ? node.nodes
      : [];

  let expandedChildren: unknown[] = [...rawChildrenInput];

  // Expand shorthand: `repeat` + `child` (or template `children`)
  if (typeof node.repeat === 'number' && Number.isFinite(node.repeat) && node.repeat > 0) {
    let repeatCount = Math.floor(node.repeat);
    if (repeatCount > MAX_REPEAT) {
      warnings.push({
        code: 'CLAMPED_REPEAT',
        message: `repeat=${repeatCount} clamped to ${MAX_REPEAT}.`,
      });
      repeatCount = MAX_REPEAT;
    }

    if (node.child && isPlainObject(node.child)) {
      const repeated: KrangkangNode[] = [];
      for (let i = 0; i < repeatCount; i += 1) {
        repeated.push(cloneRawNode(node.child));
      }
      expandedChildren = [...repeated, ...expandedChildren];
    } else if (rawChildrenInput.length > 0) {
      const template = rawChildrenInput;
      expandedChildren = [];
      for (let i = 0; i < repeatCount; i += 1) {
        for (const item of template) {
          expandedChildren.push(isPlainObject(item) ? cloneRawNode(item as unknown as KrangkangNode) : item);
        }
      }
    }
  } else if (node.child && isPlainObject(node.child)) {
    expandedChildren = [node.child, ...expandedChildren];
  }

  const rawActionsInput: unknown[] = Array.isArray(node.actions) ? node.actions : [];

  return {
    ...node,
    type: rawType,
    isUnknown,
    children: expandedChildren.map((child) => normalizeNode(child, warnings)),
    actions: rawActionsInput.map((action) => normalizeNode(action, warnings)),
  };
}

function applyRootLayoutShell(
  nodes: NormalizedNode[],
  layout: KrangkangLayoutType,
  title: string | undefined
): NormalizedNode[] {
  if (layout === 'Blank') {
    return nodes;
  }

  // Keep Modals at the top level so overlays sit above shells
  const modals = nodes.filter((n) => n.type === 'Modal');
  const contentNodes = nodes.filter((n) => n.type !== 'Modal');

  if (layout === 'Sidebar') {
    const hasSidebar = contentNodes.some((n) => n.type === 'Sidebar');
    if (hasSidebar) {
      return nodes;
    }
    const shell: NormalizedNode = {
      type: 'Sidebar',
      title: title || 'App',
      isUnknown: false,
      children: contentNodes,
      actions: [],
    };
    return [shell, ...modals];
  }

  if (layout === 'Navbar') {
    const hasNavbar = contentNodes.some((n) => n.type === 'Navbar');
    const wrappedContent: NormalizedNode[] = hasNavbar
      ? contentNodes
      : [
          {
            type: 'Navbar',
            brand: title || 'App',
            isUnknown: false,
            children: [],
            actions: [],
          },
          ...contentNodes,
        ];
    return [
      {
        type: 'Page',
        title,
        isUnknown: false,
        children: wrappedContent,
        actions: [],
      },
      ...modals,
    ];
  }

  // Default: Page layout
  const hasPageOrSidebar = contentNodes.some((n) => n.type === 'Page' || n.type === 'Sidebar');
  if (hasPageOrSidebar) {
    return nodes;
  }

  return [
    {
      type: 'Page',
      title,
      isUnknown: false,
      children: contentNodes,
      actions: [],
    },
    ...modals,
  ];
}

/**
 * Parses raw JSON string, document object, single node, or node array
 * into a normalized, error-resilient Krangkang AST.
 */
export function parseKrangkangInput(
  input: string | KrangkangDocument | KrangkangNode | KrangkangNode[] | unknown
): ParseResult {
  const warnings: ParseWarning[] = [];
  let parsed: unknown = input;

  if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) {
      return {
        document: { layout: 'Page', nodes: [] },
        warnings,
      };
    }
    try {
      parsed = JSON.parse(trimmed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
      warnings.push({
        code: 'INVALID_JSON',
        message: msg,
      });
      return {
        document: {
          view: 'Parse Error',
          layout: 'Blank',
          nodes: [
            {
              type: 'JSONSyntaxError',
              label: `Invalid JSON: ${msg}`,
              isUnknown: true,
              children: [],
              actions: [],
            },
          ],
        },
        warnings,
      };
    }
  }

  let view: string | undefined;
  let title: string | undefined;
  let layout: KrangkangLayoutType = 'Page';
  let rawNodes: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawNodes = parsed;
  } else if (isPlainObject(parsed)) {
    if (Array.isArray(parsed.nodes)) {
      view = typeof parsed.view === 'string' ? parsed.view : undefined;
      title = typeof parsed.title === 'string' ? parsed.title : undefined;
      if (typeof parsed.layout === 'string' && LAYOUT_SET.has(parsed.layout)) {
        layout = parsed.layout as KrangkangLayoutType;
      }
      rawNodes = parsed.nodes;
    } else if (typeof parsed.type === 'string') {
      layout = 'Blank';
      rawNodes = [parsed];
    } else {
      warnings.push({
        code: 'INVALID_NODE',
        message: 'Document must contain a `nodes` array or a `type` field.',
      });
    }
  } else if (parsed !== null && parsed !== undefined) {
    warnings.push({
      code: 'INVALID_NODE',
      message: 'Unsupported Krangkang specification input.',
    });
  }

  const normalizedNodes = rawNodes.map((n) => normalizeNode(n, warnings));
  const shellTitle = title ?? view;
  const wrappedNodes = applyRootLayoutShell(normalizedNodes, layout, shellTitle);

  const document: NormalizedDocument = {
    view,
    title,
    layout,
    nodes: wrappedNodes,
  };

  return { document, warnings };
}
