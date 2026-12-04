import '@krangkang/core';
import type { KrangkangRendererElement, KrangkangTheme, ParseWarning } from '@krangkang/core';
import { exportToHtmlTailwind } from '@krangkang/core/exporter';
import llmsTxt from '@krangkang/schema/llms.txt?raw';
import { PRESETS } from './presets.js';
import './style.css';

const presetSelect = document.getElementById('preset-select') as HTMLSelectElement;
const themeSelect = document.getElementById('theme-select') as HTMLSelectElement;
const editor = document.getElementById('json-editor') as HTMLTextAreaElement;
const renderer = document.getElementById('renderer') as KrangkangRendererElement;
const statusBadge = document.getElementById('status-badge') as HTMLElement;
const warningsBar = document.getElementById('warnings-bar') as HTMLElement;
const exportCode = document.getElementById('export-code') as HTMLElement;
const llmsCode = document.getElementById('llms-code') as HTMLElement;
const copyExportBtn = document.getElementById('copy-export-btn') as HTMLButtonElement;
const downloadExportBtn = document.getElementById('download-export-btn') as HTMLButtonElement;
const previewPanel = document.getElementById('preview-panel') as HTMLElement;
const exportPanel = document.getElementById('export-panel') as HTMLElement;
const llmsPanel = document.getElementById('llms-panel') as HTMLElement;
const rightPaneTitle = document.getElementById('right-pane-title') as HTMLElement;
const tabButtons = document.querySelectorAll<HTMLButtonElement>('[data-right-tab]');

llmsCode.textContent = llmsTxt;

for (const preset of PRESETS) {
  const opt = document.createElement('option');
  opt.value = preset.id;
  opt.textContent = preset.label;
  presetSelect.appendChild(opt);
}

function updateWarnings(warnings: ParseWarning[]): void {
  if (warnings.length === 0) {
    statusBadge.textContent = 'Valid';
    statusBadge.classList.remove('is-warn');
    warningsBar.hidden = true;
    warningsBar.textContent = '';
    return;
  }

  statusBadge.textContent = `${warnings.length} warning(s)`;
  statusBadge.classList.add('is-warn');
  warningsBar.hidden = false;
  warningsBar.textContent = warnings.map((w) => `[${w.code}] ${w.message}`).join(' • ');
}

function syncFromEditor(): void {
  const raw = editor.value;
  renderer.spec = raw;
  exportCode.textContent = exportToHtmlTailwind(raw, { standalone: true });
}

renderer.addEventListener('kk-render', (event) => {
  const detail = (event as CustomEvent<{ warnings: ParseWarning[] }>).detail;
  updateWarnings(detail.warnings);
});

presetSelect.addEventListener('change', () => {
  const found = PRESETS.find((p) => p.id === presetSelect.value) ?? PRESETS[0];
  if (found) {
    editor.value = JSON.stringify(found.spec, null, 2);
    syncFromEditor();
  }
});

themeSelect.addEventListener('change', () => {
  renderer.theme = themeSelect.value as KrangkangTheme;
});

editor.addEventListener('input', syncFromEditor);

for (const btn of tabButtons) {
  btn.addEventListener('click', () => {
    const target = btn.dataset.rightTab;
    for (const b of tabButtons) b.classList.toggle('is-active', b === btn);
    previewPanel.hidden = target !== 'preview';
    exportPanel.hidden = target !== 'export';
    llmsPanel.hidden = target !== 'llms';
    if (target === 'preview') rightPaneTitle.textContent = 'Live Web Component Preview';
    if (target === 'export') rightPaneTitle.textContent = 'Exported HTML + Tailwind CSS';
    if (target === 'llms') rightPaneTitle.textContent = 'Official AI System Prompt (llms.txt)';
  });
}

copyExportBtn.addEventListener('click', async () => {
  const html = exportToHtmlTailwind(editor.value, { standalone: true });
  await navigator.clipboard.writeText(html);
  const original = copyExportBtn.textContent;
  copyExportBtn.textContent = 'Copied!';
  setTimeout(() => {
    copyExportBtn.textContent = original;
  }, 1400);
});

downloadExportBtn.addEventListener('click', () => {
  const html = exportToHtmlTailwind(editor.value, { standalone: true });
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${presetSelect.value || 'krangkang'}-wireframe.html`;
  a.click();
  URL.revokeObjectURL(url);
});

// Initialize with first preset
const initial = PRESETS[0];
if (initial) {
  presetSelect.value = initial.id;
  editor.value = JSON.stringify(initial.spec, null, 2);
  syncFromEditor();
}
