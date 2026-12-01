#!/usr/bin/env node
'use strict';
/**
 * Pre-downloads Surabaya map tiles (light & dark) into server/data/tiles/
 * so KELANA maps render 100% offline during local tests and demos.
 *
 * Usage: node tools/prefetch-tiles.js [--light-only] [--max-zoom=15]
 */
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const TILES_DIR = path.join(ROOT, 'server', 'data', 'tiles');
const BASE_ROUTES = path.join(ROOT, 'tools', 'simulator', 'routes.json');
const CUSTOM_ROUTES = path.join(ROOT, 'server', 'data', 'custom-routes.json');

const args = process.argv.slice(2);
const themes = args.includes('--light-only') ? ['light'] : ['light', 'dark'];
const maxRouteZoom = Number((args.find((a) => a.startsWith('--max-zoom=')) || '').split('=')[1]) || 15;

// Surabaya bounding box
const BBOX = { minLat: -7.36, maxLat: -7.19, minLon: 112.60, maxLon: 112.83 };

function latLonToTile(lat, lon, z) {
  const n = 2 ** z;
  const x = Math.floor(((lon + 180) / 360) * n);
  const rad = (lat * Math.PI) / 180;
  const y = Math.floor(((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n);
  return [x, y];
}

function collectTiles() {
  const keys = new Set();
  // Whole Surabaya for zoom 11..14
  for (let z = 11; z <= 14; z++) {
    const [x1, y1] = latLonToTile(BBOX.maxLat, BBOX.minLon, z);
    const [x2, y2] = latLonToTile(BBOX.minLat, BBOX.maxLon, z);
    for (let x = x1; x <= x2; x++) {
      for (let y = y1; y <= y2; y++) keys.add(`${z}/${x}/${y}`);
    }
  }
  // High-detail corridor tiles along all saved routes (zoom 15..maxRouteZoom)
  const routePts = [];
  for (const fp of [BASE_ROUTES, CUSTOM_ROUTES]) {
    try {
      if (!fs.existsSync(fp)) continue;
      const obj = JSON.parse(fs.readFileSync(fp, 'utf8'));
      for (const r of Object.values(obj || {})) {
        if (Array.isArray(r?.waypoints)) routePts.push(...r.waypoints);
      }
    } catch {}
  }
  for (let z = 15; z <= Math.min(16, maxRouteZoom); z++) {
    for (const pt of routePts) {
      if (!Array.isArray(pt) || pt.length < 2) continue;
      const [cx, cy] = latLonToTile(Number(pt[0]), Number(pt[1]), z);
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) keys.add(`${z}/${cx + dx}/${cy + dy}`);
      }
    }
  }
  return Array.from(keys);
}

async function downloadTile(theme, key) {
  const [z, x, y] = key.split('/');
  const out = path.join(TILES_DIR, theme, z, x, `${y}.png`);
  if (fs.existsSync(out) && fs.statSync(out).size > 100) return 'cached';
  const sub = ['a', 'b', 'c', 'd'][(Number(x) + Number(y)) % 4];
  const style = theme === 'dark' ? 'dark_all' : 'light_all';
  const url = `https://${sub}.basemaps.cartocdn.com/${style}/${z}/${x}/${y}.png`;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'KELANA-PBL-StudentProject/1.0' },
      signal: ctrl.signal,
    });
    clearTimeout(t);
    if (!res.ok) return 'fail';
    const buf = Buffer.from(await res.arrayBuffer());
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, buf);
    return 'ok';
  } catch {
    clearTimeout(t);
    return 'fail';
  }
}

async function main() {
  const tiles = collectTiles();
  const jobs = [];
  for (const th of themes) for (const k of tiles) jobs.push([th, k]);
  console.log(`[TILES] Preparing ${jobs.length} tiles (${themes.join(', ')}) -> ${TILES_DIR}`);

  let idx = 0, ok = 0, cached = 0, fail = 0;
  const CONCURRENCY = 6;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (idx < jobs.length) {
      const [th, k] = jobs[idx++];
      const st = await downloadTile(th, k);
      if (st === 'ok') ok++;
      else if (st === 'cached') cached++;
      else fail++;
    }
  }));
  console.log(`[TILES] Done: ${ok} downloaded, ${cached} already cached, ${fail} failed.`);
}

main();
