#!/usr/bin/env node
/**
 * Packs KELANA project docs, clean firmware, Node.js backend, web frontend, and Remotion 3D sources
 * into ONE clean Markdown file (`../kelana_full_context.md`) for 1-time upload to Gemini Web Skills (`Keahlian`).
 * Strictly excludes `secrets.h`, `.pio/`, `node_modules/`, `out/`, and binary assets.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const WEB_ROOT = path.resolve(__dirname, '..');
const PBL_ROOT = path.resolve(WEB_ROOT, '..');
const OUT_FILE = path.join(PBL_ROOT, 'kelana_full_context.md');

const SECTIONS = [
  {
    title: '1. Shared AI Context & Product Knowledge',
    files: [
      { label: 'kelana-web/GEMINI.md', abs: path.join(WEB_ROOT, 'GEMINI.md'), lang: 'markdown' },
      { label: 'BRIEFING_PRODUCT_KNOWLEDGE_KELANA.md', abs: path.join(PBL_ROOT, 'BRIEFING_PRODUCT_KNOWLEDGE_KELANA.md'), lang: 'markdown' },
    ],
  },
  {
    title: '2. ESP32 Firmware (`firmware/` — secrets.h excluded)',
    files: [
      { label: 'firmware/platformio.ini', abs: path.join(WEB_ROOT, 'firmware', 'platformio.ini'), lang: 'ini' },
      { label: 'firmware/include/config.h', abs: path.join(WEB_ROOT, 'firmware', 'include', 'config.h'), lang: 'cpp' },
      { label: 'firmware/include/secrets.example.h', abs: path.join(WEB_ROOT, 'firmware', 'include', 'secrets.example.h'), lang: 'cpp' },
      { label: 'firmware/lib/kelana_core/kelana_core.h', abs: path.join(WEB_ROOT, 'firmware', 'lib', 'kelana_core', 'kelana_core.h'), lang: 'cpp' },
      { label: 'firmware/src/app_state.h', abs: path.join(WEB_ROOT, 'firmware', 'src', 'app_state.h'), lang: 'cpp' },
      { label: 'firmware/src/main.cpp', abs: path.join(WEB_ROOT, 'firmware', 'src', 'main.cpp'), lang: 'cpp' },
      { label: 'firmware/src/task_sensors.cpp', abs: path.join(WEB_ROOT, 'firmware', 'src', 'task_sensors.cpp'), lang: 'cpp' },
      { label: 'firmware/src/task_net.cpp', abs: path.join(WEB_ROOT, 'firmware', 'src', 'task_net.cpp'), lang: 'cpp' },
      { label: 'firmware/src/task_ui.cpp', abs: path.join(WEB_ROOT, 'firmware', 'src', 'task_ui.cpp'), lang: 'cpp' },
      { label: 'firmware/test/test_core/test_core.cpp', abs: path.join(WEB_ROOT, 'firmware', 'test', 'test_core', 'test_core.cpp'), lang: 'cpp' },
    ],
  },
  {
    title: '3. Backend Node.js & Simulator (`server/` & `tools/simulator/`)',
    files: [
      { label: 'server/local-server.js', abs: path.join(WEB_ROOT, 'server', 'local-server.js'), lang: 'javascript' },
      { label: 'server/scenarios.json', abs: path.join(WEB_ROOT, 'server', 'scenarios.json'), lang: 'json' },
      { label: 'tools/simulator/sim.js', abs: path.join(WEB_ROOT, 'tools', 'simulator', 'sim.js'), lang: 'javascript' },
      { label: 'tools/simulator/routes.json', abs: path.join(WEB_ROOT, 'tools', 'simulator', 'routes.json'), lang: 'json' },
    ],
  },
  {
    title: '4. Web Portal Frontend (`server/node-red/public/`)',
    files: [
      { label: 'server/node-red/public/index.html', abs: path.join(WEB_ROOT, 'server', 'node-red', 'public', 'index.html'), lang: 'html' },
      { label: 'server/node-red/public/app.js', abs: path.join(WEB_ROOT, 'server', 'node-red', 'public', 'app.js'), lang: 'javascript' },
      { label: 'server/node-red/public/styles.css', abs: path.join(WEB_ROOT, 'server', 'node-red', 'public', 'styles.css'), lang: 'css' },
    ],
  },
  {
    title: '5. Exhibition 3D Remotion Video (`kelana-remotion/`)',
    files: [
      { label: 'kelana-remotion/package.json', abs: path.join(WEB_ROOT, 'kelana-remotion', 'package.json'), lang: 'json' },
      { label: 'kelana-remotion/README_RENDER_ROG.md', abs: path.join(WEB_ROOT, 'kelana-remotion', 'README_RENDER_ROG.md'), lang: 'markdown' },
      { label: 'kelana-remotion/src/Root.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'Root.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/KelanaExhibitionVideo.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'KelanaExhibitionVideo.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/scene/timeline.ts', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'timeline.ts'), lang: 'ts' },
      { label: 'kelana-remotion/src/scene/KelanaDevice3D.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'KelanaDevice3D.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/scene/RobloxFaces.ts', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'RobloxFaces.ts'), lang: 'ts' },
      { label: 'kelana-remotion/src/scene/RobloxRider.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'RobloxRider.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/scene/SurabayaWorld.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'SurabayaWorld.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/scene/SpatialEffects3D.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'SpatialEffects3D.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/scene/KelanaScene3D.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'scene', 'KelanaScene3D.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/components/TacticalMap2D.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'components', 'TacticalMap2D.tsx'), lang: 'tsx' },
      { label: 'kelana-remotion/src/components/HudOverlays.tsx', abs: path.join(WEB_ROOT, 'kelana-remotion', 'src', 'components', 'HudOverlays.tsx'), lang: 'tsx' },
    ],
  },
];

const parts = [
  `# KELANA FULL PROJECT BUNDLE\n` +
    `Generated: ${new Date().toISOString()}\n` +
    `Branch: \`feat/ux-contextual-tutorials\` (\`adammoi/kelana\`)\n` +
    `Security note: \`secrets.h\` is intentionally excluded.\n\n`,
];

let included = 0;
for (const sec of SECTIONS) {
  parts.push(`\n---\n\n## ${sec.title}\n`);
  for (const f of sec.files) {
    if (f.label.includes('secrets.h')) continue;
    if (!fs.existsSync(f.abs)) continue;
    const raw = fs.readFileSync(f.abs, 'utf8');
    // Use 4 backticks if the file itself contains ``` (like markdown files)
    const fence = raw.includes('```') ? '````' : '```';
    parts.push(`\n### File: \`${f.label}\`\n${fence}${f.lang}\n${raw}\n${fence}\n`);
    included++;
  }
}

const out = parts.join('\n');
fs.writeFileSync(OUT_FILE, out, 'utf8');
const kb = (Buffer.byteLength(out, 'utf8') / 1024).toFixed(1);
console.log(`Packed ${included} files -> ${OUT_FILE} (${kb} KB)`);
