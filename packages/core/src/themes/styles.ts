export const SKETCH_SVG_DEFS = `
<svg class="kk-svg-defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <filter id="kk-sketch-filter" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="3" result="noise" />
      <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>
`.trim();

export const KRANGKANG_STYLES = `
:host {
  display: block;
  box-sizing: border-box;
  --kk-bg: #ffffff;
  --kk-surface: #f7f7f8;
  --kk-surface-alt: #ededef;
  --kk-fg: #141416;
  --kk-muted: #666670;
  --kk-border: #1e1e22;
  --kk-border-soft: #b8b8c2;
  --kk-skeleton: #d9d9df;
  --kk-primary-bg: #18181b;
  --kk-primary-fg: #ffffff;
  --kk-radius: 4px;
  --kk-border-width: 1.5px;
  --kk-font: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  color: var(--kk-fg);
  font-family: var(--kk-font);
  font-size: 13px;
  line-height: 1.45;
}

:host([theme="sketch"]) {
  --kk-bg: #fdfbf6;
  --kk-surface: #f7f3e9;
  --kk-surface-alt: #ede6d6;
  --kk-fg: #1d1b18;
  --kk-muted: #676056;
  --kk-border: #2a2621;
  --kk-border-soft: #9f9689;
  --kk-skeleton: #dfd7c8;
  --kk-primary-bg: #2a2621;
  --kk-primary-fg: #fdfbf6;
  --kk-radius: 6px;
  --kk-border-width: 2px;
  --kk-font: "Chalkboard SE", "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive, sans-serif;
}

*, *::before, *::after {
  box-sizing: border-box;
}

.kk-svg-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
  pointer-events: none;
}

.kk-root {
  position: relative;
  background: var(--kk-bg);
  color: var(--kk-fg);
  padding: 16px;
  border-radius: var(--kk-radius);
  min-height: 120px;
}

.kk-frame {
  position: relative;
  background: var(--kk-bg);
  border-radius: var(--kk-radius);
}

.kk-frame::before {
  content: "";
  position: absolute;
  inset: 0;
  border: var(--kk-border-width) solid var(--kk-border);
  border-radius: inherit;
  pointer-events: none;
  z-index: 1;
}

:host([theme="sketch"]) .kk-frame::before,
:host([theme="sketch"]) .kk-sketch-stroke {
  filter: url(#kk-sketch-filter);
}

.kk-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.kk-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 10px;
  border-bottom: var(--kk-border-width) solid var(--kk-border-soft);
}

.kk-page-title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.kk-grid {
  display: grid;
  grid-template-columns: repeat(var(--kk-cols, 3), minmax(0, 1fr));
  gap: var(--kk-gap, 14px);
}

@media (max-width: 720px) {
  .kk-grid {
    grid-template-columns: 1fr;
  }
}

.kk-stack {
  display: flex;
  flex-direction: column;
  gap: var(--kk-gap, 12px);
}

.kk-stack--horizontal {
  flex-direction: row;
  flex-wrap: wrap;
  align-items: center;
}

.kk-sidebar-layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 16px;
  min-height: 360px;
}

@media (max-width: 760px) {
  .kk-sidebar-layout {
    grid-template-columns: 1fr;
  }
}

.kk-sidebar {
  background: var(--kk-surface);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kk-sidebar-title {
  font-weight: 700;
  font-size: 14px;
  padding-bottom: 8px;
  border-bottom: 1px dashed var(--kk-border-soft);
}

.kk-sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kk-sidebar-item {
  padding: 7px 10px;
  border-radius: var(--kk-radius);
  border: 1px solid transparent;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kk-sidebar-item--active {
  background: var(--kk-primary-bg);
  color: var(--kk-primary-fg);
  font-weight: 700;
}

.kk-sidebar-main {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.kk-navbar {
  background: var(--kk-surface);
  padding: 10px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.kk-navbar-brand {
  font-weight: 700;
  font-size: 14px;
}

.kk-navbar-links {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.kk-navbar-link {
  font-size: 12px;
  color: var(--kk-muted);
  padding: 3px 6px;
}

.kk-navbar-link--active {
  color: var(--kk-fg);
  font-weight: 700;
  text-decoration: underline;
}

.kk-navbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.kk-breadcrumb {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-size: 12px;
  color: var(--kk-muted);
}

.kk-breadcrumb-current {
  color: var(--kk-fg);
  font-weight: 700;
}

.kk-card {
  background: var(--kk-bg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kk-card-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--kk-muted);
}

.kk-metric-value {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.15;
}

.kk-metric-delta {
  display: inline-block;
  width: fit-content;
  font-size: 11px;
  padding: 2px 6px;
  background: var(--kk-surface);
  border: 1px solid var(--kk-border-soft);
  border-radius: var(--kk-radius);
}

.kk-tabs {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kk-tabs-bar {
  display: flex;
  gap: 6px;
  border-bottom: var(--kk-border-width) solid var(--kk-border-soft);
  padding-bottom: 6px;
  flex-wrap: wrap;
}

.kk-tab-btn {
  appearance: none;
  background: var(--kk-surface);
  color: var(--kk-muted);
  border: 1px solid var(--kk-border-soft);
  border-radius: var(--kk-radius);
  padding: 6px 12px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}

.kk-tab-btn--active {
  background: var(--kk-primary-bg);
  color: var(--kk-primary-fg);
  border-color: var(--kk-border);
  font-weight: 700;
}

.kk-tab-panel {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kk-table-wrap {
  overflow-x: auto;
  background: var(--kk-bg);
}

.kk-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.kk-table th,
.kk-table td {
  text-align: left;
  padding: 9px 12px;
  border-bottom: 1px solid var(--kk-border-soft);
}

.kk-table th {
  background: var(--kk-surface);
  font-weight: 700;
  border-bottom: var(--kk-border-width) solid var(--kk-border);
}

.kk-table tr:last-child td {
  border-bottom: none;
}

.kk-list {
  background: var(--kk-bg);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.kk-list-title {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
}

.kk-list-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding-top: 8px;
  border-top: 1px dashed var(--kk-border-soft);
}

.kk-list-item:first-of-type {
  border-top: none;
  padding-top: 0;
}

.kk-badge {
  font-size: 11px;
  padding: 1px 6px;
  background: var(--kk-surface);
  border: 1px solid var(--kk-border-soft);
  border-radius: var(--kk-radius);
}

.kk-chart,
.kk-media {
  background: var(--kk-surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kk-chart-svg,
.kk-media-svg {
  width: 100%;
  display: block;
}

.kk-media-box {
  position: relative;
  width: 100%;
  min-height: 120px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--kk-surface);
}

.kk-media-label {
  position: relative;
  z-index: 2;
  background: var(--kk-bg);
  padding: 2px 8px;
  border: 1px solid var(--kk-border-soft);
  font-size: 11px;
}

.kk-form {
  background: var(--kk-bg);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.kk-form-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.kk-input-group {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.kk-input-label {
  font-size: 12px;
  font-weight: 700;
}

.kk-input-box {
  background: var(--kk-bg);
  padding: 8px 10px;
  font-size: 12px;
  color: var(--kk-muted);
  min-height: 34px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.kk-input-box--textarea {
  min-height: 76px;
  align-items: flex-start;
}

.kk-checkbox-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.kk-checkbox-box {
  width: 16px;
  height: 16px;
  display: inline-block;
  flex-shrink: 0;
}

.kk-button {
  position: relative;
  appearance: none;
  background: var(--kk-surface);
  color: var(--kk-fg);
  border: none;
  border-radius: var(--kk-radius);
  padding: 8px 14px;
  font: inherit;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
}

.kk-button--primary {
  background: var(--kk-primary-bg);
  color: var(--kk-primary-fg);
}

.kk-button--ghost {
  background: transparent;
}

.kk-button--ghost::before {
  border-style: dashed;
}

.kk-button:hover {
  opacity: 0.9;
}

.kk-modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(20, 20, 22, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 50;
}

.kk-modal-backdrop[hidden] {
  display: none;
}

.kk-modal-dialog {
  width: min(480px, 100%);
  background: var(--kk-bg);
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: 4px 4px 0 var(--kk-border);
}

.kk-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--kk-border-soft);
}

.kk-modal-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
}

.kk-modal-close {
  appearance: none;
  background: var(--kk-surface);
  color: var(--kk-fg);
  border: 1px solid var(--kk-border);
  border-radius: var(--kk-radius);
  width: 26px;
  height: 26px;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}

.kk-skeleton {
  display: block;
  height: 10px;
  border-radius: 3px;
  background: var(--kk-skeleton);
}

.kk-skeleton--sm { width: 45%; }
.kk-skeleton--md { width: 70%; }
.kk-skeleton--lg { width: 92%; }
.kk-skeleton--title { height: 14px; width: 55%; }

.kk-unknown {
  background: var(--kk-surface-alt);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.kk-unknown::before {
  border-style: dashed;
}

.kk-unknown-tag {
  font-weight: 700;
  font-size: 12px;
}

.kk-unknown-note {
  font-size: 11px;
  color: var(--kk-muted);
}

.kk-empty {
  padding: 24px;
  text-align: center;
  color: var(--kk-muted);
  border: 1px dashed var(--kk-border-soft);
  border-radius: var(--kk-radius);
}
`.trim();
