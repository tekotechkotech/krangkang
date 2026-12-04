import { registerKrangkangRenderer } from './renderer/element.js';

registerKrangkangRenderer();

export {
  PRIMITIVE_TYPES,
  type KrangkangPrimitiveType,
  type KrangkangLayoutType,
  type KrangkangTheme,
  type KrangkangItemObject,
  type KrangkangItem,
  type KrangkangTableRow,
  type KrangkangNode,
  type KrangkangDocument,
  type NormalizedNode,
  type NormalizedDocument,
  type ParseWarning,
  type ParseResult,
} from './types.js';

export { parseKrangkangInput } from './parser/normalize.js';
export {
  KrangkangRendererElement,
  registerKrangkangRenderer,
  type KrangkangSpecInput,
} from './renderer/element.js';
export {
  exportToHtmlTailwind,
  type ExportHtmlTailwindOptions,
} from './exporter/tailwind.js';
