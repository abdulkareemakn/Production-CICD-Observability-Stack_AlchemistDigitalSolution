#!/usr/bin/env node
/**
 * Generates the architecture diagram SVG embedded in the root README.md.
 *
 * Run with: node scripts/generate-architecture.mjs
 *
 * Pele (a synchronous Mermaid -> SVG renderer) is fetched from a CDN at runtime,
 * so no local install or node_modules directory is needed. Requires Node 20+
 * and network access.
 */

import { writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const PELE_URL = 'https://cdn.jsdelivr.net/npm/pele@1.13.0/dist/pele.js';

async function loadPele() {
  const response = await fetch(PELE_URL);
  if (!response.ok) {
    throw new Error(`Could not load Pele from CDN: ${response.status} ${response.statusText}`);
  }
  const source = await response.text();
  // The dist bundle is self-contained ESM, so a data URL import works in Node.
  return import(`data:text/javascript,${encodeURIComponent(source)}`);
}

const { render } = await loadPele();

// --- Diagram source -------------------------------------------------------

const diagram = `flowchart LR
    Client["Client<br/>(browser)"]

    subgraph proxy_sg["proxy · nginx:1.31.9-alpine · host port 80"]
        Proxy["nginx<br/>reverse proxy"]
    end

    subgraph app_sg["app · frontend (SolidJS + Vite)"]
        App["Kobalte dashboard<br/>served by nginx :80"]
    end

    subgraph api_sg["api · backend (FastAPI)"]
        Api["uvicorn<br/>Python 3.12 · :8000"]
    end

    subgraph db_sg["db · data (PostgreSQL 18)"]
        Db[("postgres<br/>:5432")]
        Vol[("postgres-data<br/>volume")]
    end

    Client -->|"HTTP :80"| Proxy
    Proxy -->|"/"| App
    Proxy -->|"/api/"| Api
    Api -->|"SQL :5432"| Db
    Db --- Vol
`;

// --- Theme ----------------------------------------------------------------

// Pele uses CSS variables with built-in fallbacks, so the SVG is portable.
// These overrides give the diagram a consistent, polished look on GitHub
// regardless of the reader's light/dark mode.
const theme = `
    svg.pele {
      --pele-bg: #ffffff;
      --pele-fg: #1f2937;
      --pele-muted: #6b7280;
      --pele-line: #475569;
      --pele-surface: #f8fafc;
      --pele-surface-alt: #e2e8f0;
      --pele-border: #94a3b8;
      --pele-accent: #2563eb;
      --pele-radius: 6px;
      --pele-font: system-ui, sans-serif;
    }
`;

// --- Render & write -------------------------------------------------------

const { svg, width, height, type } = render(diagram, {
  fontFamily: 'system-ui, sans-serif',
  idPrefix: 'arch',
});

// Inject the theme as a <style> element so colors survive in a standalone SVG.
const themedSvg = svg.replace(/^(<svg[^>]*>)/, `$1<style>${theme}</style>`);

const here = dirname(fileURLToPath(import.meta.url));
const outPath = resolve(here, '..', 'architecture.svg');
writeFileSync(outPath, themedSvg, 'utf8');

console.log(`Rendered ${type} (${width}x${height}) -> ${outPath}`);
