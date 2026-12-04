import { parseKrangkangInput } from '../parser/normalize.js';
import { KRANGKANG_STYLES, SKETCH_SVG_DEFS } from '../themes/styles.js';
import type {
  KrangkangDocument,
  KrangkangNode,
  KrangkangTheme,
  NormalizedDocument,
  ParseWarning,
} from '../types.js';
import { renderNode, type RenderContext } from './primitives.js';
import { RendererState } from './state.js';

export type KrangkangSpecInput =
  | string
  | KrangkangDocument
  | KrangkangNode
  | KrangkangNode[]
  | null
  | undefined;

export class KrangkangRendererElement extends HTMLElement {
  static get observedAttributes(): string[] {
    return ['theme', 'spec', 'interactive'];
  }

  private _spec: KrangkangSpecInput = null;
  private _document: NormalizedDocument = { layout: 'Page', nodes: [] };
  private _warnings: ParseWarning[] = [];
  private _state = new RendererState();
  private _shadow: ShadowRoot;

  constructor() {
    super();
    this._shadow = this.attachShadow({ mode: 'open' });
    this._shadow.addEventListener('click', this.handleShadowClick);
  }

  connectedCallback(): void {
    if (!this.hasAttribute('theme')) {
      this.setAttribute('theme', 'wireframe');
    }
    if (this._spec === null && !this.hasAttribute('spec')) {
      const scriptTag = this.querySelector('script[type="application/json"]');
      if (scriptTag?.textContent) {
        this._spec = scriptTag.textContent;
      }
    }
    this.syncAndRender(true);
  }

  disconnectedCallback(): void {
    this._shadow.removeEventListener('click', this.handleShadowClick);
  }

  attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
    if (oldValue === newValue) return;
    if (name === 'spec') {
      this._spec = newValue;
      this.syncAndRender(true);
      return;
    }
    if (name === 'theme' || name === 'interactive') {
      this.render();
    }
  }

  get spec(): KrangkangSpecInput {
    return this._spec;
  }

  set spec(value: KrangkangSpecInput) {
    this._spec = value;
    this.syncAndRender(true);
  }

  get theme(): KrangkangTheme {
    return this.getAttribute('theme') === 'sketch' ? 'sketch' : 'wireframe';
  }

  set theme(value: KrangkangTheme) {
    this.setAttribute('theme', value === 'sketch' ? 'sketch' : 'wireframe');
  }

  get interactive(): boolean {
    return this.getAttribute('interactive') !== 'false';
  }

  set interactive(value: boolean) {
    this.setAttribute('interactive', value ? 'true' : 'false');
  }

  get warnings(): ParseWarning[] {
    return [...this._warnings];
  }

  get normalizedDocument(): NormalizedDocument {
    return this._document;
  }

  private syncAndRender(resetState: boolean): void {
    const result = parseKrangkangInput(this._spec);
    this._document = result.document;
    this._warnings = result.warnings;
    if (resetState) {
      this._state.reset();
    }
    this._state.seedFromNodes(this._document.nodes);
    this.render();

    this.dispatchEvent(
      new CustomEvent('kk-render', {
        bubbles: true,
        composed: true,
        detail: {
          document: this._document,
          warnings: this._warnings,
        },
      })
    );
  }

  private handleShadowClick = (event: Event): void => {
    if (!this.interactive) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;

    const tabBtn = target.closest<HTMLElement>('[data-kk-tabs-id]');
    if (tabBtn) {
      const tabsId = tabBtn.getAttribute('data-kk-tabs-id');
      const index = Number(tabBtn.getAttribute('data-kk-tab-index') ?? '0');
      if (tabsId) {
        this._state.setActiveTab(tabsId, index);
        this.render();
      }
      return;
    }

    const closeBtn = target.closest<HTMLElement>('[data-kk-modal-close]');
    if (closeBtn) {
      const modalId = closeBtn.getAttribute('data-kk-modal-close');
      if (modalId) {
        this._state.closeModal(modalId);
        this.render();
      }
      return;
    }

    const backdrop = target.closest<HTMLElement>('.kk-modal-backdrop');
    if (backdrop && target === backdrop) {
      const modalId = backdrop.getAttribute('data-kk-modal-id');
      if (modalId) {
        this._state.closeModal(modalId);
        this.render();
      }
      return;
    }

    const actionBtn = target.closest<HTMLElement>('[data-kk-target]');
    if (actionBtn) {
      const targetId = actionBtn.getAttribute('data-kk-target');
      if (targetId) {
        if (targetId.includes(':')) {
          const [tabsId, idxStr] = targetId.split(':');
          const idx = Number(idxStr);
          if (tabsId && Number.isFinite(idx)) {
            this._state.setActiveTab(tabsId, idx);
            this.render();
          }
        } else {
          this._state.toggleModal(targetId);
          this.render();
        }
        this.dispatchEvent(
          new CustomEvent('kk-action', {
            bubbles: true,
            composed: true,
            detail: { targetId },
          })
        );
      }
    }
  };

  render(): void {
    const ctx: RenderContext = {
      state: this._state,
      autoIdCounter: 0,
      metricCounter: 0,
    };

    const bodyHtml =
      this._document.nodes.length > 0
        ? this._document.nodes.map((node) => renderNode(node, ctx)).join('')
        : '<div class="kk-empty">Provide a Krangkang JSON spec to render wireframe preview.</div>';

    this._shadow.innerHTML = `
      <style>${KRANGKANG_STYLES}</style>
      ${SKETCH_SVG_DEFS}
      <div class="kk-root" data-theme="${this.theme}">
        ${bodyHtml}
      </div>
    `;
  }
}

export function registerKrangkangRenderer(tagName = 'krangkang-renderer'): void {
  if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
    customElements.define(tagName, KrangkangRendererElement);
  }
}
