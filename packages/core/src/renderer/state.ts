import type { NormalizedNode } from '../types.js';

export class RendererState {
  private modalStates = new Map<string, boolean>();
  private tabStates = new Map<string, number>();

  seedFromNodes(nodes: NormalizedNode[]): void {
    const visit = (node: NormalizedNode): void => {
      if (node.type === 'Modal' && node.id && !this.modalStates.has(node.id)) {
        this.modalStates.set(node.id, Boolean(node.open));
      }
      if (node.type === 'Tabs' && node.id && !this.tabStates.has(node.id)) {
        const initial = typeof node.active === 'number' ? node.active : 0;
        this.tabStates.set(node.id, Math.max(0, initial));
      }
      for (const child of node.children) visit(child);
      for (const action of node.actions) visit(action);
    };

    for (const node of nodes) visit(node);
  }

  reset(): void {
    this.modalStates.clear();
    this.tabStates.clear();
  }

  isModalOpen(id: string | undefined, defaultOpen = false): boolean {
    if (!id) return defaultOpen;
    return this.modalStates.get(id) ?? defaultOpen;
  }

  toggleModal(id: string): boolean {
    const next = !(this.modalStates.get(id) ?? false);
    this.modalStates.set(id, next);
    return next;
  }

  closeModal(id: string): void {
    this.modalStates.set(id, false);
  }

  getActiveTab(id: string | undefined, defaultActive = 0): number {
    if (!id) return defaultActive;
    return this.tabStates.get(id) ?? defaultActive;
  }

  setActiveTab(id: string, index: number): void {
    this.tabStates.set(id, Math.max(0, index));
  }
}
