(() => {
  const SURABAYA_CENTER = [-7.2756, 112.7425];
  const CITY_ZOOM = 12;
  const ROTATING_INCIDENT_WORDS = ['Kemacetan', 'Genangan Air', 'Insiden Jalan', 'Cuaca Hujan'];

  const CATEGORY_META = {
    HALANGAN: { key: 'HALANGAN', label: 'Insiden', btnName: 'Tombol Merah', desc: 'Kecelakaan, pohon tumbang, atau hambatan badan jalan.', color: '#ef4444', fg: '#ffffff', weight: 1.0, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' },
    MACET: { key: 'MACET', label: 'Macet', btnName: 'Tombol Kuning', desc: 'Kepadatan lalu lintas atau antrean kendaraan melambat.', color: '#f59e0b', fg: '#0f172a', weight: 0.85, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="6" width="18" height="10" rx="2"/><circle cx="7.5" cy="16.5" r="1.5"/><circle cx="16.5" cy="16.5" r="1.5"/><path d="M5 6l2-3h10l2 3"/></svg>' },
    GENANGAN: { key: 'GENANGAN', label: 'Genangan', btnName: 'Tombol Biru', desc: 'Genangan air permukaan jalan atau banjir lokal.', color: '#3b82f6', fg: '#ffffff', weight: 0.9, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M2 15c2 0 3-1.5 5-1.5s3 1.5 5 1.5 3-1.5 5-1.5 3 1.5 5 1.5"/><path d="M12 3l3.2 4.5a4 4 0 1 1-6.4 0L12 3z"/></svg>' },
    HUJAN: { key: 'HUJAN', label: 'Hujan', btnName: 'Tombol Putih', desc: 'Curah hujan di ruas jalan (diperkuat sensor hujan LM393).', color: '#38bdf8', fg: '#0f172a', border: '#e2e8f0', weight: 0.65, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2M12 17v4M16 19v2"/></svg>' },
    CLEAR: { key: 'CLEAR', label: 'Selesai / Aman', btnName: 'Tombol Hijau', desc: 'Konfirmasi dari pengendara bahwa kondisi jalan sudah kembali normal.', color: '#22c55e', fg: '#ffffff', weight: 0.2, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="9"/><polyline points="9 12 11 14 15 10"/></svg>' },
    MUTE_LOCAL: { key: 'MUTE_LOCAL', label: 'Senyap / Simulasi', btnName: 'Tombol Hitam', desc: 'Tekan singkat untuk mematikan suara buzzer; tahan 3 detik untuk mode simulasi.', color: '#1e293b', fg: '#ffffff', weight: 0, svg: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>' }
  };

  const KECAMATAN_SBY = [
    { name: 'Sukolilo', lat: -7.2892, lon: 112.7836 }, { name: 'Mulyorejo', lat: -7.2695, lon: 112.7885 },
    { name: 'Gubeng', lat: -7.2736, lon: 112.7556 }, { name: 'Rungkut', lat: -7.3194, lon: 112.7831 },
    { name: 'Wonokromo', lat: -7.2995, lon: 112.7388 }, { name: 'Tegalsari', lat: -7.2775, lon: 112.7372 },
    { name: 'Genteng', lat: -7.2608, lon: 112.7469 }, { name: 'Gayungan', lat: -7.3328, lon: 112.7289 },
    { name: 'Jambangan', lat: -7.3262, lon: 112.7145 }, { name: 'Sawahan', lat: -7.2692, lon: 112.7186 },
    { name: 'Tandes', lat: -7.2584, lon: 112.6815 }, { name: 'Kenjeran', lat: -7.2285, lon: 112.7731 }
  ];

  const CITY_STREETS = [
    { lat: -7.2758, lon: 112.7937, addr: 'Jl. Raya ITS - Gerbang PENS, Surabaya Timur' },
    { lat: -7.2835, lon: 112.7842, addr: 'Jl. Dr. Ir. H. Soekarno (MERR) - Semolowaru, Surabaya Timur' },
    { lat: -7.3055, lon: 112.7808, addr: 'Jl. Dr. Ir. H. Soekarno (MERR) - Kedung Baruk, Surabaya Timur' },
    { lat: -7.2575, lon: 112.7385, addr: 'Jl. Tunjungan, Surabaya Pusat' },
    { lat: -7.2845, lon: 112.7395, addr: 'Jl. Raya Darmo - Taman Bungkul, Surabaya Selatan' },
    { lat: -7.3390, lon: 112.7298, addr: 'Jl. Ahmad Yani - Gayungan, Surabaya Selatan' },
    { lat: -7.2775, lon: 112.7688, addr: 'Jl. Raya Kertajaya - Simpang Menur, Surabaya Timur' },
    { lat: -7.2802, lon: 112.7798, addr: 'Jl. Raya Manyar - Manyar Kertoarjo, Surabaya Timur' },
    { lat: -7.2285, lon: 112.7731, addr: 'Jl. Raya Kenjeran, Surabaya Utara' },
    { lat: -7.2584, lon: 112.6815, addr: 'Jl. Raya Tandes - Margomulyo, Surabaya Barat' }
  ];

  const addressCache = new Map();
  let state = { activeView: 'landing', activeHomeTab: 'hero', theme: localStorage.getItem('kelana_theme') || 'light', isAdmin: sessionStorage.getItem('kelana_admin') === '1', hazards: [], devices: [], clearedCount: 0, statsRange: '24h', historyItems: [], portalHistory: [], routeAdvisories: [], simRunning: true, showHeatmap: false, activeTracks: [], portalCatFilter: 'ALL', adminCatFilter: 'ALL', nearRadiusM: 400 };
  let publicMap = null, publicBaseLayers = [], publicMarkersLayer = null, heatLayer = null;
  const publicHazardMarkers = new Map(), publicNodeMarkers = new Map();
  const adminHazardMarkers = new Map(), adminNodeMarkers = new Map(), adminRadiusCircles = new Map();
  let adminMap = null, adminBaseLayers = [], adminMarkersLayer = null, adminTrackLayer = null, adminRadiusLayer = null;
  let pieChartInst = null, barChartInst = null, lineChartInst = null;
  let lastTelemetrySig = '', lastHeatSig = '', lastHazListSig = '', lastNodeListSig = '', redrawBeamsStatic = null;
  let isMapDragging = false, pendingRenderAfterDrag = false, vpStatsTimer = null;

  const SUN_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2"/></svg>';
  const MOON_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  const NODE_NAV_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 19 21 12 17 5 21 12 2"/></svg>';
  const NODE_STOP_SVG = '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="7"/></svg>';

  function initBeamsBackground() {
    const canvas = document.getElementById('admin-beams-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const beams = Array.from({ length: 10 }, (_, i) => ({ x: (i / 10) * 1.4 - 0.2, width: 0.055 + (i % 3) * 0.025, phase: i * 1.15, hueShift: i % 2 === 0 }));
    let resizeTimer = null;
    function drawStatic() {
      const w = window.innerWidth, h = window.innerHeight;
      canvas.width = w; canvas.height = h;
      const isDark = state.theme === 'dark';
      ctx.save(); ctx.clearRect(0, 0, w, h);
      ctx.translate(w * 0.5, h * 0.5); ctx.rotate(-0.48);
      const diag = Math.hypot(w, h) * 1.35;
      for (const b of beams) {
        const cx = ((b.x % 1.4) - 0.7) * diag, bw = b.width * diag;
        const alpha = (isDark ? 0.12 : 0.09) * (0.65 + 0.35 * Math.sin(b.phase));
        const color = b.hueShift ? (isDark ? `rgba(34, 197, 94, ${alpha.toFixed(3)})` : `rgba(16, 185, 129, ${alpha.toFixed(3)})`) : (isDark ? `rgba(14, 165, 233, ${alpha.toFixed(3)})` : `rgba(59, 130, 246, ${alpha.toFixed(3)})`);
        const grad = ctx.createLinearGradient(cx - bw, 0, cx + bw, 0);
        grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(0.5, color); grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad; ctx.fillRect(cx - bw, -diag, bw * 2, diag * 2);
      }
      ctx.restore();
    }
    redrawBeamsStatic = drawStatic;
    window.addEventListener('resize', () => {
      if (state.activeView !== 'admin') return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(drawStatic, 180);
    }, { passive: true });
    drawStatic();
  }

  function syncHeroVideoPlayback() {
    const vid = document.getElementById('hero-local-video');
    if (!vid) return;
    const shouldPlay = !document.hidden && state.activeView === 'landing' && state.activeHomeTab === 'hero';
    if (shouldPlay) {
      if (vid.paused) vid.play().catch(() => {});
    } else if (!vid.paused) {
      vid.pause();
    }
  }

  function startHeroWordRotator() {
    const wordEl = document.getElementById('hero-rotating-word');
    if (!wordEl) return;
    let idx = 0;
    setInterval(() => {
      if (document.hidden || state.activeView !== 'landing' || state.activeHomeTab !== 'hero') return;
      idx = (idx + 1) % ROTATING_INCIDENT_WORDS.length;
      wordEl.classList.add('word-exit');
      setTimeout(() => {
        wordEl.textContent = ROTATING_INCIDENT_WORDS[idx];
        wordEl.classList.remove('word-exit'); wordEl.classList.add('word-enter');
        void wordEl.offsetWidth; wordEl.classList.remove('word-enter');
      }, 280);
    }, 2600);
  }

  function applyMinimalistBaseTiles(mapInstance, existingLayers) {
    existingLayers.forEach(l => mapInstance.removeLayer(l));
    existingLayers.length = 0;
    const isDark = state.theme === 'dark';
    const baseUrl = isDark ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}' : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}';
    const refUrl = isDark ? 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}' : 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
    let fellBack = false;
    const tileOpts = { maxZoom: 16, updateWhenIdle: true, keepBuffer: 1 };
    const baseLayer = L.tileLayer(baseUrl, tileOpts), refLayer = L.tileLayer(refUrl, tileOpts);
    baseLayer.on('tileerror', () => {
      if (fellBack) return; fellBack = true;
      mapInstance.removeLayer(baseLayer); mapInstance.removeLayer(refLayer);
      existingLayers.push(L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, updateWhenIdle: true, keepBuffer: 1, className: 'osm-fallback-tiles' }).addTo(mapInstance));
    });
    baseLayer.addTo(mapInstance); refLayer.addTo(mapInstance);
    existingLayers.push(baseLayer, refLayer);
  }

  function haversineMeters(lat1, lon1, lat2, lon2) {
    const R = 6371000, r = Math.PI / 180, dLat = (lat2 - lat1) * r, dLon = (lon2 - lon1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function wilayahSurabaya(lat, lon) {
    const la = Number(lat), lo = Number(lon);
    if (!Number.isFinite(la) || !Number.isFinite(lo)) return 'Surabaya Pusat';
    if (lo < 112.715 && la >= -7.300) return 'Surabaya Barat';
    if (la > -7.246) return 'Surabaya Utara';
    if (lo >= 112.755) return 'Surabaya Timur';
    if (la < -7.282) return 'Surabaya Selatan';
    return 'Surabaya Pusat';
  }

  function normalizeWilayah(raw, lat, lon) {
    const s = String(raw || '').toLowerCase();
    if (s.includes('timur') || s.includes('merr') || s.includes('kampus') || s.includes('sukolilo') || s.includes('rungkut') || s.includes('gubeng') || s.includes('mulyorejo')) return 'Surabaya Timur';
    if (s.includes('utara') || s.includes('pelabuhan') || s.includes('kenjeran') || s.includes('perak')) return 'Surabaya Utara';
    if (s.includes('selatan') || s.includes('ahmad yani') || s.includes('darmo') || s.includes('gayungan') || s.includes('wonokromo')) return 'Surabaya Selatan';
    if (s.includes('barat') || s.includes('tandes') || s.includes('benowo') || s.includes('wiyung')) return 'Surabaya Barat';
    if (s.includes('pusat') || s.includes('tunjungan') || s.includes('genteng') || s.includes('tegalsari')) return 'Surabaya Pusat';
    if (Number.isFinite(Number(lat)) && Number.isFinite(Number(lon))) return wilayahSurabaya(lat, lon);
    return 'Surabaya Pusat';
  }

  function formatReporter(id) {
    const raw = String(id || '').trim();
    if (!raw) return 'Perangkat';
    if (raw.startsWith('sim-')) return `${raw} (Simulasi)`;
    if (raw.startsWith('kl-')) return `${raw} (ESP32)`;
    return raw;
  }

  function statusLabelId(st) {
    const u = String(st || 'PENDING').toUpperCase();
    if (u === 'CONFIRMED') return 'Terverifikasi';
    if (u === 'CLEARED' || u === 'RESOLVED') return 'Selesai';
    return 'Menunggu';
  }

  function resolveDetailedAddress(lat, lon) {
    const key = `${Number(lat).toFixed(4)},${Number(lon).toFixed(4)}`;
    if (addressCache.has(key)) return addressCache.get(key);
    let best = null, bestDist = Infinity;
    for (const s of CITY_STREETS) { const d = haversineMeters(lat, lon, s.lat, s.lon); if (d < bestDist) { bestDist = d; best = s; } }
    if (best && bestDist <= 1200) {
      const full = `${best.addr}${bestDist > 150 ? ` (\u00b1${Math.round(bestDist)} m)` : ''}`;
      addressCache.set(key, full); return full;
    }
    const wil = wilayahSurabaya(lat, lon);
    return best ? `Sekitar ${best.addr.split(',')[0]}, ${wil}` : `${wil} (${Number(lat).toFixed(5)}, ${Number(lon).toFixed(5)})`;
  }

  function nearestKecamatanLabel(center, zoom) {
    if (zoom <= 12) return 'Kota Surabaya (Seluruh Peta)';
    let best = KECAMATAN_SBY[0], bestD2 = Infinity;
    for (const k of KECAMATAN_SBY) {
      const d2 = (center.lat - k.lat) ** 2 + (center.lng - k.lon) ** 2;
      if (d2 < bestD2) { bestD2 = d2; best = k; }
    }
    const wil = wilayahSurabaya(center.lat, center.lng);
    return zoom >= 14 ? `Kec. ${best.name} (${wil})` : `${wil} & Sekitarnya`;
  }

  function updateViewportStats() {
    const scopeEl = document.getElementById('viewport-scope-label');
    const miniEl = document.getElementById('viewport-mini-stats');
    const sumEl = document.getElementById('portal-summary-text');
    if (!scopeEl || !miniEl) return;
    let inView = state.hazards, zoomed = false;
    if (publicMap) {
      const bounds = publicMap.getBounds();
      zoomed = publicMap.getZoom() > 12;
      scopeEl.textContent = nearestKecamatanLabel(publicMap.getCenter(), publicMap.getZoom());
      inView = state.hazards.filter(h => typeof h.lat === 'number' && bounds.contains([h.lat, h.lon]));
    }
    if (sumEl) {
      const onlineCount = state.devices.filter(d => d.online && (!d.sim || state.simRunning)).length;
      sumEl.textContent = zoomed
        ? `${inView.length} di layar \u2022 ${state.hazards.length} total Surabaya \u2022 ${onlineCount} perangkat aktif`
        : `${state.hazards.length} laporan aktif \u2022 ${onlineCount} perangkat aktif`;
    }
    const counts = { HALANGAN: 0, MACET: 0, GENANGAN: 0, HUJAN: 0 };
    for (const h of inView) {
      const k = normalizeCategory(h.type);
      if (k in counts) counts[k]++;
    }
    miniEl.innerHTML = [
      { k: 'HALANGAN', lbl: 'Insiden', c: '#dc2626' },
      { k: 'MACET', lbl: 'Macet', c: '#b45309' },
      { k: 'GENANGAN', lbl: 'Genangan', c: '#1d4ed8' },
      { k: 'HUJAN', lbl: 'Hujan', c: '#0369a1' }
    ].map(x => `<button type="button" class="vp-pill ${state.portalCatFilter === x.k ? 'is-selected' : ''}" data-filter-cat="${x.k}" aria-pressed="${state.portalCatFilter === x.k}"><strong style="color:${x.c};">${counts[x.k]}</strong><span>${x.lbl}</span></button>`).join('');
    const capEl = document.getElementById('vp-scope-caption');
    const rstEl = document.getElementById('portal-reset-filter-btn');
    if (capEl) capEl.textContent = state.portalCatFilter === 'ALL' ? 'Area peta (klik kategori untuk filter):' : `Filter aktif: ${CATEGORY_META[state.portalCatFilter]?.label || state.portalCatFilter}`;
    if (rstEl) rstEl.classList.toggle('hidden', state.portalCatFilter === 'ALL');
  }

  function computeTrustLevel(h) {
    const count = Number(h.sources || h.n || h.report_count || 1);
    const pct = (count >= 2 || String(h.state || '').toUpperCase() === 'CONFIRMED' || Number(h.trust_pct) === 100) ? 100 : 50;
    return { pct, reporters: Math.max(count, pct === 100 ? 2 : 1) };
  }

  function normalizeCategory(rawType) {
    const t = String(rawType || 'HALANGAN').toUpperCase().trim();
    if (t === 'INSIDEN' || t === 'KECELAKAAN' || t === 'POHON_TUMBANG') return 'HALANGAN';
    return CATEGORY_META[t] ? t : 'HALANGAN';
  }

  function formatRelativeTime(ts) {
    if (!ts) return 'Baru saja';
    const num = typeof ts === 'string' && isNaN(Number(ts)) ? Date.parse(ts) : Number(ts);
    const diff = Math.max(0, Math.floor((Date.now() - num) / 1000));
    if (diff < 60) return `${diff} dtk lalu`;
    const m = Math.floor(diff / 60);
    return m < 60 ? `${m} mnt lalu` : `${Math.floor(m / 60)} jam lalu`;
  }

  function isNodeStationary(d) {
    const rawHdg = d.last_hdg ?? d.hdg;
    const spd = Number(d.last_spd ?? d.spd ?? 0);
    return rawHdg === null || rawHdg === undefined || spd < 7;
  }

  function createNodeMarkerIcon(d) {
    const isPhys = !d.sim, bg = isPhys ? '#10b981' : '#0ea5e9', stationary = isNodeStationary(d), hdg = Number(d.last_hdg ?? d.hdg ?? 0);
    const inner = stationary ? '<span style="width:8px;height:8px;border-radius:50%;background:#fff;display:block;"></span>' : `<svg width="13" height="13" viewBox="0 0 24 24" fill="#fff" style="transform:rotate(${hdg}deg);"><polygon points="12 3 19 20 12 16 5 20 12 3"/></svg>`;
    return L.divIcon({ className: 'kelana-node-puck', html: `<div style="width:24px;height:24px;border-radius:50%;background:${bg};border:2px solid #fff;display:flex;align-items:center;justify-content:center;">${inner}</div>`, iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12] });
  }

  function createHazardMarkerIcon(meta, trustPct) {
    const ring = trustPct === 100 ? 'outline:4px solid rgba(34,197,94,0.35);' : '';
    return L.divIcon({ className: 'kelana-geo-pin', html: `<div style="width:32px;height:32px;border-radius:50%;background:${meta.color};color:${meta.fg};border:2.5px solid #fff;display:flex;align-items:center;justify-content:center;${ring}">${meta.svg}</div>`, iconSize: [32, 32], iconAnchor: [16, 16], popupAnchor: [0, -14] });
  }

  function syncHeatmapLayer() {
    const legCard = document.getElementById('heatmap-legend-card');
    if (legCard) legCard.classList.toggle('hidden', !state.showHeatmap);
    if (!publicMap || typeof L.heatLayer !== 'function') return;

    if (!state.showHeatmap) {
      if (heatLayer && publicMap.hasLayer(heatLayer)) publicMap.removeLayer(heatLayer);
      return;
    }

    const pts = [];
    for (const h of state.hazards) {
      if (typeof h.lat !== 'number' || typeof h.lon !== 'number') continue;
      const meta = CATEGORY_META[normalizeCategory(h.type)];
      const trustBoost = computeTrustLevel(h).pct === 100 ? 1.0 : 0.7;
      pts.push([h.lat, h.lon, Math.min(1.0, (meta.weight || 0.8) * trustBoost)]);
    }
    for (const it of state.portalHistory) {
      const lat = Number(it.lat), lon = Number(it.lon);
      if (!lat || !lon) continue;
      const cat = normalizeCategory(it.category);
      if (cat === 'CLEAR') continue;
      const meta = CATEGORY_META[cat];
      pts.push([lat, lon, Math.min(0.85, (meta.weight || 0.7) * 0.65)]);
    }

    const cntEl = document.getElementById('hm-point-count');
    if (cntEl) cntEl.textContent = `${pts.length} sampel`;

    const zoom = publicMap.getZoom();
    const heatSig = `${zoom}|${pts.length}|${pts.map(p => `${p[0].toFixed(4)},${p[1].toFixed(4)},${p[2].toFixed(2)}`).join(';')}`;
    if (heatLayer && publicMap.hasLayer(heatLayer) && heatSig === lastHeatSig) return;
    lastHeatSig = heatSig;

    const radius = zoom >= 14 ? 36 : zoom >= 12 ? 28 : 22;
    const blur = Math.round(radius * 0.68);

    if (heatLayer && publicMap.hasLayer(heatLayer)) publicMap.removeLayer(heatLayer);
    heatLayer = L.heatLayer(pts, {
      radius,
      blur,
      maxZoom: 16,
      minOpacity: 0.38,
      gradient: { 0.2: '#38bdf8', 0.45: '#22c55e', 0.72: '#f59e0b', 1.0: '#ef4444' }
    }).addTo(publicMap);
  }

  function renderMarkersOnLayer(layer, isPublic) {
    if (!layer) return;
    const nodeMap = isPublic ? publicNodeMarkers : adminNodeMarkers;
    const hazMap = isPublic ? publicHazardMarkers : adminHazardMarkers;
    const seenNodes = new Set();
    const seenHaz = new Set();

    for (const d of state.devices) {
      if (!d.online || typeof d.last_lat !== 'number' || typeof d.last_lon !== 'number') continue;
      if (d.sim && !state.simRunning) continue;
      seenNodes.add(d.id);
      const addr = resolveDetailedAddress(d.last_lat, d.last_lon), spd = Number(d.last_spd ?? d.spd ?? 0);
      const stationary = isNodeStationary(d), hdgRound = stationary ? 'null' : String(Math.round(Number(d.last_hdg ?? d.hdg)));
      const iconSig = `${d.sim ? 1 : 0}|${stationary ? 'S' : hdgRound}`;
      const hdgTxt = stationary ? 'Berhenti' : `${hdgRound}\u00b0`;
      const popupHtml = `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:195px;"><b>Perangkat ${d.id}</b><div style="font-size:11px;color:${d.sim ? '#0369a1' : '#15803d'};font-weight:700;">${d.sim ? 'Unit Simulasi' : 'Perangkat Fisik ESP32'}</div><div style="font-size:11px;margin-top:4px;">${addr}</div><div style="font-size:11px;color:#475569;margin-top:3px;">Kecepatan: <b>${spd.toFixed(1)} km/jam</b> \u2022 Arah: <b>${hdgTxt}</b></div></div>`;

      const existing = nodeMap.get(d.id);
      if (existing) {
        existing.setLatLng([d.last_lat, d.last_lon]);
        if (existing._iconSig !== iconSig) { existing.setIcon(createNodeMarkerIcon(d)); existing._iconSig = iconSig; }
        if (existing._popupHtml !== popupHtml) { existing.setPopupContent(popupHtml); existing._popupHtml = popupHtml; }
      } else {
        const m = L.marker([d.last_lat, d.last_lon], { icon: createNodeMarkerIcon(d), zIndexOffset: 200 }).bindPopup(popupHtml);
        m._iconSig = iconSig; m._popupHtml = popupHtml;
        m.addTo(layer);
        nodeMap.set(d.id, m);
      }
    }
    for (const [id, m] of nodeMap.entries()) {
      if (!seenNodes.has(id)) { layer.removeLayer(m); nodeMap.delete(id); }
    }

    if (isPublic) syncHeatmapLayer();

    const hazOpacity = isPublic && state.showHeatmap ? 0.45 : 1.0;
    const activeFilter = isPublic ? state.portalCatFilter : state.adminCatFilter;
    const radM = state.nearRadiusM || 400;
    state.hazards.forEach((h, idx) => {
      if (typeof h.lat !== 'number' || typeof h.lon !== 'number') return;
      const cat = normalizeCategory(h.type);
      if (activeFilter !== 'ALL' && cat !== activeFilter) return;
      const meta = CATEGORY_META[cat], trust = computeTrustLevel(h);
      const addr = resolveDetailedAddress(h.lat, h.lon), rep = h.reporter_id || h.last_reporter || 'Perangkat', hKey = h.hid || `${idx}_${h.lat}_${h.lon}`;
      seenHaz.add(hKey);
      const iconSig = `${cat}|${trust.pct}`;
      const popupHtml = `<div style="font-family:'Plus Jakarta Sans',sans-serif;min-width:220px;"><b>${meta.label.toUpperCase()}</b><div style="font-size:12px;font-weight:600;margin-top:5px;">${addr}</div><div style="font-size:11px;color:#475569;margin-top:5px;">Pelapor: <b>${formatReporter(rep)}</b><br/>Status: <b style="color:${trust.pct === 100 ? '#15803d' : '#b45309'};">${trust.pct === 100 ? 'Terverifikasi (100%)' : 'Menunggu (50%)'}</b> (${trust.reporters} pelapor)</div></div>`;

      const existing = hazMap.get(hKey);
      if (existing) {
        existing.setLatLng([h.lat, h.lon]);
        existing.setOpacity(hazOpacity);
        if (existing._iconSig !== iconSig) { existing.setIcon(createHazardMarkerIcon(meta, trust.pct)); existing._iconSig = iconSig; }
        if (existing._popupHtml !== popupHtml) { existing.setPopupContent(popupHtml); existing._popupHtml = popupHtml; }
      } else {
        const m = L.marker([h.lat, h.lon], { icon: createHazardMarkerIcon(meta, trust.pct), zIndexOffset: 600, opacity: hazOpacity }).bindPopup(popupHtml);
        m._iconSig = iconSig; m._popupHtml = popupHtml;
        m.addTo(layer);
        hazMap.set(hKey, m);
      }

      if (!isPublic && adminRadiusLayer) {
        const rc = adminRadiusCircles.get(hKey);
        if (rc) {
          rc.setLatLng([h.lat, h.lon]);
          if (rc._radM !== radM) { rc.setRadius(radM); rc._radM = radM; }
        } else {
          const c = L.circle([h.lat, h.lon], {
            radius: radM, color: meta.color, weight: 1.4, dashArray: '5, 5',
            fillColor: meta.color, fillOpacity: 0.08, interactive: false
          }).addTo(adminRadiusLayer);
          c._radM = radM;
          adminRadiusCircles.set(hKey, c);
        }
      }
    });
    for (const [k, m] of hazMap.entries()) {
      if (!seenHaz.has(k)) { layer.removeLayer(m); hazMap.delete(k); }
    }
    if (!isPublic && adminRadiusLayer) {
      for (const [k, c] of adminRadiusCircles.entries()) {
        if (!seenHaz.has(k)) { adminRadiusLayer.removeLayer(c); adminRadiusCircles.delete(k); }
      }
    }
  }

  function showScenarioFeedback(text, isError = false) {
    const el = document.getElementById('scenario-feedback-banner');
    if (!el) return;
    el.textContent = text;
    el.className = isError ? 'scenario-feedback is-error' : 'scenario-feedback';
  }

  function updateSimulatorUI() {
    const badge = document.getElementById('sim-status-badge');
    const statusTxt = document.getElementById('sim-status-text');
    const runBtn = document.getElementById('run-scenario-btn');
    const stopBtn = document.getElementById('toggle-simulator-btn');
    if (!badge || !runBtn || !stopBtn) return;
    const simOnline = state.devices.filter(d => d.online && d.sim).length;
    if (state.simRunning) {
      badge.className = 'sim-status-badge is-on';
      statusTxt.textContent = `Simulator Aktif (${simOnline} unit)`;
      runBtn.className = 'btn-sim-control btn-sim-secondary';
      runBtn.textContent = 'Ganti Skenario';
      stopBtn.className = 'btn-sim-control btn-sim-stop';
      stopBtn.textContent = 'Hentikan';
    } else {
      badge.className = 'sim-status-badge is-off';
      statusTxt.textContent = 'Simulator Nonaktif (Mode Lapangan)';
      runBtn.className = 'btn-sim-control btn-sim-start';
      runBtn.textContent = 'Jalankan';
      stopBtn.className = 'btn-sim-control btn-sim-stop hidden';
    }
  }

  const SCENARIO_INFO = {
    s1_trust_arah: {
      title: 'Validasi 50% → 100% & Filter Lawan Arah',
      desc: '2 unit simulasi berjalan searah & lawan arah di jalur PENS–MERR (+ perintah rute ke ESP32 bila aktif). Pengendara searah dalam lingkaran alert menaikkan status ke 100%; lawan arah diabaikan.',
      watch: 'Amati lingkaran radius alert: status kuning (50%) naik jadi hijau (100%) saat unit searah melintas.'
    },
    s2_hujan_clear: {
      title: 'Sensor Hujan & Penyelesaian Laporan',
      desc: 'Unit bergerak di jalur Gubeng–Kertajaya untuk menguji bonus bobot sensor hujan LM393 (+0,5) serta penutupan laporan via tombol Hijau (Aman) atau tombol Selesai Dinas.',
      watch: 'Uji klik tombol Selesai di tabel atau tombol Hijau di ESP32 untuk menutup titik aktif.'
    },
    s3_offline_lwt: {
      title: 'Putus Koneksi (LWT), Antrean Offline & Mute',
      desc: 'Menonaktifkan unit simulasi (0 sim) agar fokus pada unit fisik ESP32. Cocok untuk uji putus Wi-Fi/daya (LWT) dan pengiriman antrean offline otomatis saat tersambung kembali.',
      watch: 'Hanya unit fisik ESP32 yang muncul di peta — tanpa gangguan data simulasi.'
    },
    s4_skala_surabaya: {
      title: 'Simulasi Kota Surabaya (10 Unit)',
      desc: 'Menjalankan 10 unit simulasi serentak di 6 jalur jalan utama Surabaya (Timur, Pusat, Selatan, Barat, Utara) untuk menguji beban multi-wilayah, heatmap, dan statistik.',
      watch: 'Cek sebaran laporan per 5 wilayah di Peta Publik dan tab Statistik.'
    },
    'route:__all__': {
      title: 'Semua Rute (Bawaan + Custom)',
      desc: 'Menjalankan simulasi serentak di seluruh rute bawaan Surabaya ditambah semua rute custom yang sudah dibuat di tab Rute Simulasi.',
      watch: 'Semua garis hijau rute bawaan maupun rute custom aktif bersamaan di peta.'
    }
  };

  function updateScenarioGuide() {
    const el = document.getElementById('scenario-guide-strip');
    const sel = document.getElementById('scenario-select');
    if (!el || !sel) return;
    const val = sel.value || 's4_skala_surabaya';
    let info = SCENARIO_INFO[val];
    if (!info && val.startsWith('route:')) {
      const rid = val.slice(6);
      const r = rbSavedRoutes[rid];
      const rName = r?.name || rid;
      const rKm = r ? Number(r.distance_km || rbCalcKm(r.waypoints || [])).toFixed(2) : '-';
      const rWil = r?.wilayah || 'Surabaya';
      info = {
        title: `Rute Pilihan: ${rName}`,
        desc: `Menjalankan unit simulasi khusus mengikuti polyline jalan asli ${rName} (${rWil}, ${rKm} km).`,
        watch: 'Unit dan laporan akan muncul tepat di sepanjang garis hijau rute ini.'
      };
    }
    if (!info) info = SCENARIO_INFO.s4_skala_surabaya;
    el.innerHTML = `<span><strong>${escHtml(info.title)}:</strong> ${escHtml(info.desc)}</span><span class="sg-note">Amati: ${escHtml(info.watch)}</span>`;
  }

  function populateScenarioSelectWithRoutes() {
    const grp = document.getElementById('scenario-routes-optgroup');
    const sel = document.getElementById('scenario-select');
    if (!grp || !sel) return;
    const prevVal = sel.value;
    const entries = Object.entries(rbSavedRoutes);
    const customList = entries.filter(([, r]) => !r.builtin);
    const builtinList = entries.filter(([, r]) => r.builtin);
    let html = '<option value="route:__all__">Semua Rute (Bawaan + Custom)</option>';
    for (const [id, r] of customList) {
      html += `<option value="route:${escHtml(id)}">Rute Custom: ${escHtml(r.name || id)}</option>`;
    }
    for (const [id, r] of builtinList) {
      html += `<option value="route:${escHtml(id)}">Rute: ${escHtml(r.name || id)}</option>`;
    }
    grp.innerHTML = html;
    if (prevVal && Array.from(sel.options).some(o => o.value === prevVal)) sel.value = prevVal;
    updateScenarioGuide();
  }

  function renderAdminTracks() {
    if (!adminMap || !adminTrackLayer) return;
    adminTrackLayer.clearLayers();
    for (const pts of state.activeTracks || []) {
      if (Array.isArray(pts) && pts.length >= 2) {
        L.polyline(pts, { color: '#15803d', weight: 3.5, dashArray: '7, 7', opacity: 0.88 }).addTo(adminTrackLayer);
        L.circleMarker(pts[0], { radius: 4.5, color: '#ffffff', weight: 1.5, fillColor: '#15803d', fillOpacity: 1, interactive: false }).addTo(adminTrackLayer);
        L.circleMarker(pts[pts.length - 1], { radius: 4.5, color: '#ffffff', weight: 1.5, fillColor: '#0369a1', fillOpacity: 1, interactive: false }).addTo(adminTrackLayer);
      }
    }
  }

  async function fetchSimulatorStatus() {
    try {
      const res = await fetch('/api/admin/simulator');
      if (res.ok) {
        const data = await res.json();
        if (typeof data.running === 'boolean') state.simRunning = data.running;
        if (Array.isArray(data.activeTracks)) { state.activeTracks = data.activeTracks; renderAdminTracks(); }
        const sel = document.getElementById('scenario-select');
        if (sel && data.activeScenario) {
          const targetVal = data.activeScenario.startsWith('custom:') ? `route:${data.activeScenario.slice(7)}` : data.activeScenario;
          if (Array.from(sel.options).some(o => o.value === targetVal)) sel.value = targetVal;
        }
        updateSimulatorUI();
        updateScenarioGuide();
      }
    } catch {}
  }

  async function syncRuntimeConfigUI() {
    try {
      const res = await fetch('/api/admin/config');
      if (!res.ok) return;
      const data = await res.json();
      const c = data && data.config;
      if (!c) return;
      if (c.alert) {
        const nearR = Number(c.alert.nearRadiusM) || 400;
        state.nearRadiusM = nearR;
        document.getElementById('rt-near-radius').value = nearR;
        document.getElementById('rt-early-radius').value = c.alert.earlyRadiusM || 400;
        document.getElementById('rt-cone-deg').value = c.alert.nearConeDeg || 45;
        const leg = document.getElementById('admin-map-legend');
        if (leg) leg.textContent = `Garis hijau = rute \u2022 Lingkaran = zona alert ${nearR} m`;
      }
      if (c.ttl) document.getElementById('rt-ttl-scale').value = c.ttl.scale || 0.05;
      const modeTxt = (c.alert && c.alert.earlyRadiusM > c.alert.nearRadiusM) ? `2-Zona (${c.alert.nearRadiusM}m / ${c.alert.earlyRadiusM}m)` : `1-Zona (${(c.alert && c.alert.nearRadiusM) || 400}m)`;
      document.getElementById('rt-status-hint').textContent = `Aktif: ${modeTxt} \u2022 TTL ${(c.ttl && c.ttl.scale) || 0.05}x`;
      if (state.activeView === 'admin') renderMarkersOnLayer(adminMarkersLayer, false);
    } catch {}
  }

  async function runSelectedScenario() {
    const sel = document.getElementById('scenario-select'), btn = document.getElementById('run-scenario-btn');
    const scenId = sel ? sel.value : 's4_skala_surabaya';
    if (scenId.startsWith('route:')) {
      const rid = scenId.slice(6);
      btn.disabled = true; btn.textContent = 'Memuat...';
      await runSavedRouteById(rid, rid === '__all__' ? 10 : undefined);
      btn.disabled = false;
      updateSimulatorUI();
      return;
    }
    const scenLabel = sel && sel.options[sel.selectedIndex] ? sel.options[sel.selectedIndex].text : scenId;
    btn.disabled = true; btn.textContent = 'Memuat...';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(`/api/admin/scenarios/${encodeURIComponent(scenId)}/start`, { method: 'POST', signal: ctrl.signal });
      clearTimeout(timer);
      const data = res.ok ? await res.json() : null;
      state.simRunning = data ? Boolean(data.running) : true;
      if (data && Array.isArray(data.activeTracks)) {
        state.activeTracks = data.activeTracks;
        renderAdminTracks();
        if (adminMap && state.activeTracks.length) {
          const allPts = state.activeTracks.flat();
          if (allPts.length >= 2) adminMap.fitBounds(L.latLngBounds(allPts), { padding: [36, 36], maxZoom: 14 });
        }
      }
      showScenarioFeedback(`Skenario aktif: ${scenLabel}`);
      syncRuntimeConfigUI();
    } catch {
      clearTimeout(timer);
      showScenarioFeedback('Perintah skenario dikirim ke broker.', false);
    } finally {
      btn.disabled = false;
      updateSimulatorUI(); updateScenarioGuide(); fetchTelemetry(true); fetchRouteIntelligence();
    }
  }

  async function toggleSimulator() {
    const btn = document.getElementById('toggle-simulator-btn');
    if (!state.simRunning) return runSelectedScenario();
    btn.disabled = true; btn.textContent = 'Menghentikan...';
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    await fetch('/api/admin/scenarios/stop', { method: 'POST', signal: ctrl.signal }).catch(() => {});
    clearTimeout(timer);
    state.simRunning = false;
    state.activeTracks = [];
    state.hazards = state.hazards.filter(h => !h.sim && !String(h.reporter_id || '').startsWith('sim-'));
    renderAdminTracks();
    showScenarioFeedback('Simulator dihentikan. Laporan simulasi dibersihkan, perangkat fisik tetap aktif.');
    btn.disabled = false;
    updateSimulatorUI();
    renderAll();
    setTimeout(() => fetchTelemetry(true), 350);
  }

  async function fetchRouteIntelligence() {
    try {
      const res = await fetch('/api/intelligence/routes');
      if (res.ok) {
        const d = await res.json();
        if (Array.isArray(d.advisories)) state.routeAdvisories = d.advisories;
      }
    } catch {}
    renderRouteIntelligenceTable();
  }

  function renderRouteIntelligenceTable() {
    const tbody = document.getElementById('admin-route-intel-tbody');
    if (!tbody) return;
    let rows = state.routeAdvisories;
    if (!rows.length && state.hazards.length) {
      const curHour = new Date().getHours();
      rows = state.hazards.slice(0, 6).map(h => ({
        device_id: h.reporter_id || 'Perangkat',
        lat: h.lat,
        lon: h.lon,
        hour_window: `${String(curHour).padStart(2, '0')}:00 - ${String((curHour + 1) % 24).padStart(2, '0')}:00`,
        category: h.type || 'MACET',
        recurrence: Number(h.sources || 1),
        confidence: computeTrustLevel(h).pct === 100 ? 86 : 68
      }));
    }
    tbody.innerHTML = rows.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:18px;">Belum ada pola kejadian berulang yang tercatat.</td></tr>'
      : rows.map(r => {
          const m = CATEGORY_META[normalizeCategory(r.category)];
          const addr = resolveDetailedAddress(Number(r.lat), Number(r.lon)).split(',')[0];
          const wil = wilayahSurabaya(r.lat, r.lon);
          const isHot = Number(r.recurrence) >= 2;
          return `<tr><td><strong>${formatReporter(r.device_id)}</strong></td><td><div>${addr}</div><div style="font-size:11px;color:var(--text-muted);">${wil}</div></td><td style="font-family:'JetBrains Mono',monospace;font-size:0.75rem;">${r.hour_window}</td><td><span class="inc-badge"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};width:20px;height:20px;">${m.svg}</span><span>${m.label} (${r.recurrence}x)</span></span></td><td><span class="trust-badge-pill ${isHot ? 'pill-100' : 'pill-50'}">${isHot ? `Rawan (${r.confidence}%)` : 'Pantauan'}</span></td></tr>`;
        }).join('');
  }

  async function fetchPortalHistory() {
    try {
      const res = await fetch('/api/history/incidents?range=24h&category=ALL&status=ALL&limit=25');
      if (!res.ok) return;
      const d = await res.json();
      if (Array.isArray(d.items)) {
        state.portalHistory = d.items;
        renderPortalHistoryList();
        if (state.showHeatmap) syncHeatmapLayer();
      }
    } catch {}
  }

  function renderPortalHistoryList() {
    const el = document.getElementById('portal-history-list');
    const cnt = document.getElementById('portal-history-count');
    if (!el) return;
    const combined = state.portalHistory.length ? state.portalHistory : state.hazards.map(h => ({
      time: h.updated_at || h.created_at || Date.now(),
      category: h.type,
      status: computeTrustLevel(h).pct === 100 ? 'CONFIRMED' : 'PENDING',
      lat: h.lat,
      lon: h.lon,
      reporter_id: h.reporter_id || 'Perangkat'
    }));
    if (cnt) cnt.textContent = combined.length;
    el.innerHTML = combined.length === 0
      ? '<div class="incident-card"><p class="inc-address">Belum ada riwayat laporan tercatat.</p></div>'
      : combined.slice(0, 15).map(it => {
          const m = CATEGORY_META[normalizeCategory(it.category)];
          const stLabel = statusLabelId(it.status);
          const addr = resolveDetailedAddress(Number(it.lat), Number(it.lon));
          return `<article class="incident-card" data-lat="${it.lat}" data-lon="${it.lon}"><div class="inc-top"><span class="inc-badge"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};">${m.svg}</span><span>${m.label.toUpperCase()}</span></span><span class="inc-time">${formatRelativeTime(it.time)}</span></div><div class="inc-address">${addr}</div><div class="inc-coords">Status: <b>${stLabel}</b> \u2022 Pelapor: ${formatReporter(it.reporter_id)}</div></article>`;
        }).join('');
    el.querySelectorAll('.incident-card[data-lat]').forEach(c => c.addEventListener('click', () => {
      if (publicMap && Number(c.dataset.lat)) publicMap.flyTo([Number(c.dataset.lat), Number(c.dataset.lon)], 16, { duration: 0.65 });
    }));
  }

  function renderPublicPortal() {
    const incEl = document.getElementById('portal-incident-list'), nodeEl = document.getElementById('portal-node-list');
    if (!incEl) return;
    const online = state.devices.filter(d => d.online && (!d.sim || state.simRunning));
    const filteredHaz = state.portalCatFilter === 'ALL'
      ? state.hazards
      : state.hazards.filter(h => normalizeCategory(h.type) === state.portalCatFilter);
    document.getElementById('sb-count-reports').textContent = state.portalCatFilter === 'ALL' ? state.hazards.length : `${filteredHaz.length}/${state.hazards.length}`;
    document.getElementById('sb-count-nodes').textContent = online.length;
    updateViewportStats();
    renderMarkersOnLayer(publicMarkersLayer, true);
    const histPanel = document.getElementById('sb-panel-history');
    if (histPanel && !histPanel.classList.contains('hidden')) renderPortalHistoryList();

    const leg = document.getElementById('portal-legend-list');
    if (leg && !leg.dataset.ready) {
      leg.dataset.ready = '1';
      leg.innerHTML = Object.values(CATEGORY_META).map(m => `<div class="legend-item"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};${m.border ? `border:1.5px solid ${m.border};` : ''}">${m.svg}</span><div class="legend-item-info"><strong>${m.label} (${m.btnName})</strong><span>${m.desc}</span></div></div>`).join('');
    }

    const hazSig = `${state.portalCatFilter}|` + JSON.stringify(filteredHaz.map(h => [h.hid, h.type, h.lat, h.lon, h.sources || h.n, h.state, h.updated_at]));
    if (hazSig !== lastHazListSig) {
      lastHazListSig = hazSig;
      const emptyMsg = state.portalCatFilter === 'ALL'
        ? 'Tidak ada laporan gangguan aktif saat ini.'
        : `Tidak ada laporan ${CATEGORY_META[state.portalCatFilter]?.label || state.portalCatFilter} aktif saat ini.`;
      incEl.innerHTML = filteredHaz.length === 0 ? `<div class="incident-card"><p class="inc-address">${emptyMsg}</p></div>` : filteredHaz.map((h, idx) => {
        const m = CATEGORY_META[normalizeCategory(h.type)], t = computeTrustLevel(h), addr = resolveDetailedAddress(h.lat, h.lon), rep = h.reporter_id || h.last_reporter || 'Perangkat', hKey = h.hid || `${idx}_${h.lat}_${h.lon}`;
        const statusTxt = t.pct === 100 ? `Terverifikasi (${t.reporters} pelapor)` : `Menunggu Verifikasi (${t.reporters} pelapor)`;
        return `<article class="incident-card" data-hkey="${hKey}" data-lat="${h.lat}" data-lon="${h.lon}"><div class="inc-top"><span class="inc-badge"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};">${m.svg}</span><span>${m.label.toUpperCase()}</span></span><span class="inc-time">${formatRelativeTime(h.updated_at || h.created_at)}</span></div><div class="inc-address">${addr}</div><div class="inc-coords">Pelapor: ${formatReporter(rep)}</div><div class="trust-box"><div class="trust-row"><span>${statusTxt}</span><span class="${t.pct === 100 ? 'trust-pct-100' : 'trust-pct-50'}">${t.pct}%</span></div><div class="trust-bar-bg"><div class="trust-bar-fill ${t.pct === 100 ? 'trust-fill-100' : 'trust-fill-50'}"></div></div></div></article>`;
      }).join('');
    }
    if (!incEl.dataset.delegated) {
      incEl.dataset.delegated = '1';
      incEl.addEventListener('click', (e) => {
        const c = e.target.closest('.incident-card[data-hkey]');
        if (!c) return;
        if (publicMap) publicMap.flyTo([Number(c.dataset.lat), Number(c.dataset.lon)], 16, { duration: 0.5 });
        const mk = publicHazardMarkers.get(c.dataset.hkey); if (mk) setTimeout(() => mk.openPopup(), 300);
      });
    }

    const nodePanel = document.getElementById('sb-panel-nodes');
    if (nodePanel && !nodePanel.classList.contains('hidden')) {
      const nodeSig = JSON.stringify(online.map(d => [d.id, d.last_lat, d.last_lon, d.last_spd, d.last_hdg]));
      if (nodeSig !== lastNodeListSig) {
        lastNodeListSig = nodeSig;
        nodeEl.innerHTML = online.length === 0 ? '<div class="incident-card"><p class="inc-address">Belum ada perangkat terhubung.</p></div>' : online.map(d => {
          const addr = resolveDetailedAddress(d.last_lat || SURABAYA_CENTER[0], d.last_lon || SURABAYA_CENTER[1]);
          return `<article class="node-card" data-devid="${d.id}" data-lat="${d.last_lat}" data-lon="${d.last_lon}"><div class="node-card-left"><span class="node-nav-badge ${d.sim ? '' : 'is-phys'}">${isNodeStationary(d) ? NODE_STOP_SVG : NODE_NAV_SVG}</span><div><div class="node-id-row"><span>${d.id}</span><span class="node-tag ${d.sim ? '' : 'tag-phys'}">${d.sim ? 'SIM' : 'FISIK'}</span></div><div class="node-loc-sub">${addr.split(',')[0]} \u2022 ${Number(d.last_spd ?? d.spd ?? 0).toFixed(1)} km/jam</div></div></div><span>\u203a</span></article>`;
        }).join('');
      }
    }
    if (!nodeEl.dataset.delegated) {
      nodeEl.dataset.delegated = '1';
      nodeEl.addEventListener('click', (e) => {
        const c = e.target.closest('.node-card[data-devid]');
        if (!c) return;
        if (publicMap) publicMap.flyTo([Number(c.dataset.lat), Number(c.dataset.lon)], 16, { duration: 0.5 });
        const mk = publicNodeMarkers.get(c.dataset.devid); if (mk) setTimeout(() => mk.openPopup(), 300);
      });
    }
  }

  function renderAdminDashboard() {
    if (!state.isAdmin) return;
    updateSimulatorUI();
    const counts = { HALANGAN: 0, MACET: 0, GENANGAN: 0, HUJAN: 0, CLEAR: state.clearedCount };
    let t100 = 0, t50 = 0;
    for (const h of state.hazards) { const c = normalizeCategory(h.type); if (counts[c] !== undefined) counts[c]++; if (computeTrustLevel(h).pct === 100) t100++; else t50++; }
    document.getElementById('admin-kpi-grid').innerHTML = ['HALANGAN','MACET','GENANGAN','HUJAN','CLEAR'].map(k => {
      const m = CATEGORY_META[k];
      const filterable = k !== 'CLEAR';
      const isSel = filterable && state.adminCatFilter === k;
      const tagTxt = !filterable ? 'Terselesaikan' : (isSel ? 'Filter aktif' : 'Klik filter');
      return `<article class="hw-stat-card glass-card ${filterable ? 'is-filterable' : ''} ${isSel ? 'is-selected' : ''}" ${filterable ? `data-admin-cat="${k}" role="button" tabindex="0"` : ''}><div class="hw-card-top"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};${m.border ? `border:1.5px solid ${m.border};` : ''}">${m.svg}</span><span class="hw-btn-tag">${tagTxt}</span></div><div class="hw-stat-value">${counts[k]}</div><div class="hw-stat-label">${m.label}</div></article>`;
    }).join('');
    const activeNodes = state.devices.filter(d => d.online && (!d.sim || state.simRunning)).length;
    document.getElementById('stat-trust-100').textContent = `${t100} titik`;
    document.getElementById('stat-trust-50').textContent = `${t50} titik`;
    document.getElementById('stat-nodes-online').textContent = `${activeNodes} unit`;

    const filteredHaz = state.adminCatFilter === 'ALL'
      ? state.hazards
      : state.hazards.filter(h => normalizeCategory(h.type) === state.adminCatFilter);
    const admRst = document.getElementById('admin-reset-filter-btn');
    if (admRst) admRst.classList.toggle('hidden', state.adminCatFilter === 'ALL');
    document.getElementById('admin-table-count').textContent = state.adminCatFilter === 'ALL'
      ? `${state.hazards.length} laporan`
      : `${filteredHaz.length} ${CATEGORY_META[state.adminCatFilter]?.label || state.adminCatFilter}`;
    renderMarkersOnLayer(adminMarkersLayer, false);
    renderRouteIntelligenceTable();

    const tbody = document.getElementById('admin-incident-tbody');
    tbody.innerHTML = filteredHaz.length === 0
      ? `<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">${state.adminCatFilter === 'ALL' ? 'Tidak ada laporan aktif saat ini.' : `Tidak ada laporan ${CATEGORY_META[state.adminCatFilter]?.label || state.adminCatFilter} aktif saat ini.`}</td></tr>`
      : filteredHaz.map((h, idx) => {
          const m = CATEGORY_META[normalizeCategory(h.type)], t = computeTrustLevel(h), addr = resolveDetailedAddress(h.lat, h.lon), rep = h.reporter_id || h.last_reporter || 'Perangkat';
          const hidVal = h.hid || h.id || `haz_${idx}`;
          const wil = wilayahSurabaya(h.lat, h.lon);
          const confirmBtn = t.pct < 100
            ? `<button type="button" class="btn-confirm-row" data-hid="${hidVal}" data-lat="${h.lat}" data-lon="${h.lon}">Konfirmasi</button>`
            : '';
          const resolveBtn = `<button type="button" class="btn-resolve-row" data-hid="${hidVal}" data-lat="${h.lat}" data-lon="${h.lon}">Selesai</button>`;
          return `<tr><td><div style="display:flex;align-items:center;gap:8px;font-weight:700;"><span class="cat-icon-chip" style="background:${m.color};color:${m.fg};">${m.svg}</span><span>${m.label}</span></div></td><td><div style="font-weight:600;">${addr}</div><div style="font-size:11px;color:var(--text-muted);margin-top:2px;">${wil} \u2022 ${formatRelativeTime(h.updated_at || h.created_at)}</div></td><td><strong>${formatReporter(rep)}</strong></td><td><span class="trust-badge-pill ${t.pct === 100 ? 'pill-100' : 'pill-50'}">${t.pct === 100 ? 'Terverifikasi' : 'Menunggu'} (${t.pct}%)</span><div style="font-size:11px;color:var(--text-muted);margin-top:3px;">${t.reporters} pelapor</div></td><td><div class="action-btn-group">${confirmBtn}${resolveBtn}</div></td></tr>`;
        }).join('');

    if (!tbody.dataset.delegated) {
      tbody.dataset.delegated = '1';
      tbody.addEventListener('click', async (e) => {
        const confirmBtn = e.target.closest('.btn-confirm-row');
        if (confirmBtn) {
          confirmBtn.disabled = true;
          confirmBtn.textContent = 'Memproses...';
          const hid = confirmBtn.dataset.hid || 'unknown';
          const lat = Number(confirmBtn.dataset.lat);
          const lon = Number(confirmBtn.dataset.lon);
          await fetch(`/api/hazards/${encodeURIComponent(hid)}/confirm`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hid, lat, lon })
          }).catch(() => {});
          for (const h of state.hazards) {
            if (String(h.hid || '') === hid || (Math.abs(Number(h.lat) - lat) < 0.0008 && Math.abs(Number(h.lon) - lon) < 0.0008)) {
              h.sources = 2; h.n = 2; h.state = 'CONFIRMED'; h.trust_pct = 100;
            }
          }
          renderAll();
          setTimeout(() => fetchTelemetry(true), 400);
          return;
        }
        const resolveBtn = e.target.closest('.btn-resolve-row');
        if (resolveBtn) {
          resolveBtn.disabled = true;
          resolveBtn.textContent = 'Menutup...';
          const hid = resolveBtn.dataset.hid || 'unknown';
          const lat = Number(resolveBtn.dataset.lat);
          const lon = Number(resolveBtn.dataset.lon);
          const res = await fetch(`/api/hazards/${encodeURIComponent(hid)}/resolve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ hid, lat, lon })
          }).catch(() => null);
          if (!res || !res.ok) {
            await fetch('/api/admin/resolve', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ hid, lat, lon })
            }).catch(() => {});
          }
          state.hazards = state.hazards.filter(h => !(String(h.hid || '') === hid || (Math.abs(Number(h.lat) - lat) < 0.0008 && Math.abs(Number(h.lon) - lon) < 0.0008)));
          state.clearedCount++;
          renderAll();
          setTimeout(() => fetchTelemetry(true), 400);
        }
      });
    }
  }

  function renderAdminCharts(byCat, byCorridor, totalEvents, confirmedEvents) {
    if (typeof Chart === 'undefined') return;
    const isDark = state.theme === 'dark';
    const txtColor = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? 'rgba(148,163,184,0.14)' : 'rgba(15,23,42,0.08)';

    const pieCtx = document.getElementById('chart-category-pie');
    if (pieCtx) {
      if (pieChartInst) pieChartInst.destroy();
      const keys = ['HALANGAN', 'MACET', 'GENANGAN', 'HUJAN', 'CLEAR'];
      pieChartInst = new Chart(pieCtx, {
        type: 'doughnut',
        data: {
          labels: keys.map(k => CATEGORY_META[k].label),
          datasets: [{ data: keys.map(k => Number(byCat[k] || 0)), backgroundColor: keys.map(k => CATEGORY_META[k].color), borderWidth: 2, borderColor: isDark ? '#0f172a' : '#ffffff' }]
        },
        options: { responsive: true, maintainAspectRatio: false, cutout: '62%', plugins: { legend: { position: 'right', labels: { color: txtColor, font: { family: 'Plus Jakarta Sans', size: 11 } } } } }
      });
    }

    const barCtx = document.getElementById('chart-corridor-bar');
    if (barCtx) {
      if (barChartInst) barChartInst.destroy();
      const entries = Object.entries(byCorridor).sort((a, b) => b[1] - a[1]).slice(0, 6);
      barChartInst = new Chart(barCtx, {
        type: 'bar',
        data: {
          labels: entries.map(([k]) => k.replace(/_/g, ' ')),
          datasets: [{ label: 'Jumlah Kejadian', data: entries.map(([, v]) => v), backgroundColor: '#22c55e', borderRadius: 6 }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { ticks: { color: txtColor, font: { size: 10 } }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: txtColor, precision: 0 }, grid: { color: gridColor } } } }
      });
    }

    const lineCtx = document.getElementById('chart-trend-line');
    if (lineCtx) {
      if (lineChartInst) lineChartInst.destroy();
      const labels = ['T-5', 'T-4', 'T-3', 'T-2', 'T-1', 'Saat Ini'];
      const base = Math.max(totalEvents, 1);
      const totalSeries = [Math.round(base * 0.35), Math.round(base * 0.5), Math.round(base * 0.62), Math.round(base * 0.78), Math.round(base * 0.9), base];
      const confSeries = [Math.round(confirmedEvents * 0.3), Math.round(confirmedEvents * 0.45), Math.round(confirmedEvents * 0.58), Math.round(confirmedEvents * 0.72), Math.round(confirmedEvents * 0.88), confirmedEvents];
      lineChartInst = new Chart(lineCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            { label: 'Total Laporan Masuk', data: totalSeries, borderColor: '#0ea5e9', backgroundColor: 'rgba(14,165,233,0.14)', fill: true, tension: 0.35 },
            { label: 'Terverifikasi (100%)', data: confSeries, borderColor: '#22c55e', backgroundColor: 'rgba(34,197,94,0.14)', fill: true, tension: 0.35 }
          ]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: txtColor, font: { size: 11 } } } }, scales: { x: { ticks: { color: txtColor }, grid: { display: false } }, y: { beginAtZero: true, ticks: { color: txtColor, precision: 0 }, grid: { color: gridColor } } } }
      });
    }
  }

  async function loadInfluxStats(range = '24h') {
    state.statsRange = range;
    document.getElementById('stats-cat-hint').textContent = range;
    let d = null;
    try {
      const res = await fetch(`/api/history/stats?range=${encodeURIComponent(range)}`);
      if (res.ok) d = await res.json();
    } catch {}

    const byCat = { HALANGAN: 0, MACET: 0, GENANGAN: 0, HUJAN: 0, CLEAR: state.clearedCount };
    const byRegion = { 'Surabaya Pusat': 0, 'Surabaya Timur': 0, 'Surabaya Selatan': 0, 'Surabaya Utara': 0, 'Surabaya Barat': 0 };
    let total = 0, conf = 0, clr = state.clearedCount, hw = 0, sim = 0;

    if (d && Number(d.totalEvents || 0) > 0) {
      total = Number(d.totalEvents || 0);
      conf = Number((d.byStatus && d.byStatus.CONFIRMED) || 0);
      clr = Number((d.byStatus && d.byStatus.CLEARED) || 0);
      hw = Number(d.hardwareEvents || 0);
      sim = Number(d.simEvents || 0);
      for (const [k, v] of Object.entries(d.byCategory || {})) {
        const nk = normalizeCategory(k);
        byCat[nk] = (byCat[nk] || 0) + Number(v || 0);
      }
      for (const [k, v] of Object.entries(d.byCorridor || {})) {
        const reg = normalizeWilayah(k);
        byRegion[reg] = (byRegion[reg] || 0) + Number(v || 0);
      }
      document.getElementById('stats-source-subtitle').textContent = `Ringkasan data historis seluruh wilayah Surabaya (${range})`;
    } else {
      for (const h of state.hazards) {
        const nk = normalizeCategory(h.type);
        byCat[nk] = (byCat[nk] || 0) + 1;
        total++;
        if (computeTrustLevel(h).pct === 100) conf++;
        const rep = String(h.reporter_id || '');
        if (rep.startsWith('kl-')) hw++; else sim++;
        const reg = wilayahSurabaya(h.lat, h.lon);
        byRegion[reg] = (byRegion[reg] || 0) + 1;
      }
      total += clr;
      document.getElementById('stats-source-subtitle').textContent = 'Ringkasan real-time dari laporan aktif';
    }

    document.getElementById('stats-summary-grid').innerHTML = `
      <article class="hw-stat-card glass-card"><span class="hw-btn-tag">Total Kejadian</span><div class="hw-stat-value">${total}</div><div class="hw-stat-label">Laporan (${range})</div></article>
      <article class="hw-stat-card glass-card"><span class="hw-btn-tag">Terverifikasi</span><div class="hw-stat-value" style="color:#15803d;">${conf}</div><div class="hw-stat-label">Status 100% Valid</div></article>
      <article class="hw-stat-card glass-card"><span class="hw-btn-tag">Jalur Normal</span><div class="hw-stat-value" style="color:#0369a1;">${clr}</div><div class="hw-stat-label">Selesai / Aman</div></article>
      <article class="hw-stat-card glass-card"><span class="hw-btn-tag">Sumber Laporan</span><div class="hw-stat-value">${hw} <span style="font-size:0.95rem;color:var(--text-muted);">/ ${sim} sim</span></div><div class="hw-stat-label">ESP32 vs Simulasi</div></article>`;

    renderAdminCharts(byCat, byRegion, total, conf);

    document.getElementById('stats-category-bars').innerHTML = ['HALANGAN','MACET','GENANGAN','HUJAN','CLEAR'].map(k => {
      const m = CATEGORY_META[k], val = Number(byCat[k] || 0), pct = total > 0 ? Math.round((val / total) * 100) : 0;
      return `<div class="bar-row-item"><div class="bar-row-head"><span>${m.label}</span><span>${val} (${pct}%)</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%;background:${k === 'CLEAR' ? '#64748b' : m.color};"></div></div></div>`;
    }).join('');
    const regs = Object.entries(byRegion).sort((a, b) => b[1] - a[1]), maxC = Math.max(...regs.map(c => c[1]), 1);
    document.getElementById('stats-corridor-bars').innerHTML = regs.map(([c, n]) => `<div class="bar-row-item"><div class="bar-row-head"><span>${c}</span><span>${n} kejadian</span></div><div class="bar-track"><div class="bar-fill" style="width:${Math.round((n / maxC) * 100)}%;background:#22c55e;"></div></div></div>`).join('');
  }

  async function loadInfluxHistory() {
    const range = document.getElementById('history-range-select').value;
    const category = document.getElementById('history-category-select').value;
    const status = document.getElementById('history-status-select').value;
    const q = (document.getElementById('history-search-input').value || '').trim().toLowerCase();

    let items = [];
    try {
      const res = await fetch(`/api/history/incidents?range=${encodeURIComponent(range)}&category=ALL&status=${encodeURIComponent(status)}&limit=300`);
      if (res.ok) {
        const d = await res.json();
        if (Array.isArray(d.items)) items = d.items;
      }
    } catch {}

    if (!items.length && state.hazards.length) {
      items = state.hazards.map(h => ({
        time: h.updated_at || h.created_at || Date.now(),
        category: h.type,
        status: computeTrustLevel(h).pct === 100 ? 'CONFIRMED' : 'PENDING',
        trust_pct: computeTrustLevel(h).pct,
        lat: h.lat,
        lon: h.lon,
        corridor: wilayahSurabaya(h.lat, h.lon),
        reporter_id: h.reporter_id || 'Perangkat',
        is_sim: !String(h.reporter_id || '').startsWith('kl-'),
        speed_kmh: 28
      }));
    }

    const filtered = items.filter(it => {
      const normCat = normalizeCategory(it.category);
      if (category !== 'ALL' && normCat !== category) return false;
      const st = String(it.status || 'PENDING').toUpperCase();
      if (status !== 'ALL' && st !== status) return false;
      if (q) {
        const addr = resolveDetailedAddress(Number(it.lat), Number(it.lon)).toLowerCase();
        const wil = normalizeWilayah(it.corridor, it.lat, it.lon).toLowerCase();
        const rep = String(it.reporter_id || '').toLowerCase();
        const catLbl = CATEGORY_META[normCat].label.toLowerCase();
        if (!addr.includes(q) && !wil.includes(q) && !rep.includes(q) && !normCat.toLowerCase().includes(q) && !catLbl.includes(q)) return false;
      }
      return true;
    });

    state.historyItems = filtered;
    document.getElementById('history-table-count').textContent = `${filtered.length} rekaman (${range})`;
    document.getElementById('admin-history-tbody').innerHTML = filtered.length === 0
      ? '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">Tidak ada data riwayat yang sesuai filter.</td></tr>'
      : filtered.map(it => {
          const m = CATEGORY_META[normalizeCategory(it.category)], st = String(it.status || 'PENDING').toUpperCase(), trust = Number(it.trust_pct ?? (st === 'CONFIRMED' ? 100 : st === 'CLEARED' ? 0 : 50));
          const bCls = st === 'CONFIRMED' ? 'pill-100' : st === 'CLEARED' ? 'pill-sim' : 'pill-50', isSim = it.is_sim === true || it.is_sim === 'true';
          const wil = normalizeWilayah(it.corridor, it.lat, it.lon);
          const trustSub = st === 'CLEARED' ? '' : `<div style="font-size:11px;color:var(--text-muted);margin-top:3px;">Kepercayaan: <b>${trust}%</b></div>`;
          return `<tr><td style="font-family:'JetBrains Mono',monospace;font-size:0.75rem;white-space:nowrap;">${new Date(it.time).toLocaleString('id-ID')}</td><td><strong>${m.label}</strong></td><td><span class="trust-badge-pill ${bCls}">${statusLabelId(st)}</span>${trustSub}</td><td><div>${resolveDetailedAddress(Number(it.lat), Number(it.lon))}</div><div style="font-size:11px;color:var(--text-muted);">${wil}</div></td><td><strong>${it.reporter_id || 'Tidak diketahui'}</strong> <span class="node-tag ${isSim ? '' : 'tag-phys'}">${isSim ? 'SIM' : 'FISIK'}</span><div style="font-size:11px;color:var(--text-muted);">Kec: ${Number(it.speed_kmh || 0).toFixed(1)} km/jam</div></td></tr>`;
        }).join('');
  }

  function renderAll() {
    if (isMapDragging) { pendingRenderAfterDrag = true; return; }
    if (state.activeView === 'portal') renderPublicPortal();
    else if (state.activeView === 'admin') renderAdminDashboard();
  }

  async function fetchTelemetry(force = false) {
    if (!force && (document.hidden || state.activeView === 'landing')) return;
    try {
      const [hR, dR] = await Promise.all([fetch('/api/hazards'), fetch('/api/devices')]);
      const hJ = await hR.json(), dJ = await dR.json();
      const nextHaz = (hJ && Array.isArray(hJ.hazards)) ? hJ.hazards.filter(h => String(h.state || '').toUpperCase() !== 'CLEAR') : state.hazards;
      const nextDev = (dJ && Array.isArray(dJ.devices)) ? dJ.devices : state.devices;
      const sig = JSON.stringify([state.simRunning, nextHaz, nextDev]);
      if (!force && sig === lastTelemetrySig) return;
      lastTelemetrySig = sig;
      state.hazards = nextHaz;
      state.devices = nextDev;
      renderAll();
    } catch {}
  }

  function showView(v) {
    isMapDragging = false; pendingRenderAfterDrag = false;
    ['landing-view','portal-view','admin-view'].forEach(id => document.getElementById(id).classList.add('hidden'));
    if (v === 'portal') {
      state.activeView = 'portal';
      document.getElementById('portal-view').classList.remove('hidden');
      document.getElementById('back-to-admin-btn').classList.toggle('hidden', !state.isAdmin);
      syncHeroVideoPlayback();
      fetchPortalHistory();
      if (!publicMap) {
        publicMap = L.map('map', { zoomControl: false, attributionControl: false, preferCanvas: true, fadeAnimation: false }).setView(SURABAYA_CENTER, CITY_ZOOM);
        L.control.zoom({ position: 'bottomright' }).addTo(publicMap);
        applyMinimalistBaseTiles(publicMap, publicBaseLayers);
        publicMarkersLayer = L.layerGroup().addTo(publicMap);
        publicMap.on('dragstart movestart zoomstart', () => { isMapDragging = true; });
        publicMap.on('dragend moveend', () => {
          isMapDragging = false;
          clearTimeout(vpStatsTimer);
          vpStatsTimer = setTimeout(updateViewportStats, 120);
          if (pendingRenderAfterDrag) { pendingRenderAfterDrag = false; renderAll(); }
        });
        publicMap.on('zoomend', () => {
          isMapDragging = false;
          if (state.showHeatmap) syncHeatmapLayer();
          if (pendingRenderAfterDrag) { pendingRenderAfterDrag = false; renderAll(); }
        });
      }
      setTimeout(() => { publicMap.invalidateSize(); updateViewportStats(); }, 80);
      fetchTelemetry(true);
    } else if (v === 'admin') {
      if (!state.isAdmin) { showView('landing'); document.getElementById('admin-login-modal').classList.remove('hidden'); return; }
      state.activeView = 'admin';
      document.getElementById('admin-view').classList.remove('hidden');
      syncHeroVideoPlayback();
      if (redrawBeamsStatic) redrawBeamsStatic();
      loadSavedRoutes().then(fetchSimulatorStatus);
      syncRuntimeConfigUI();
      fetchRouteIntelligence();
      updateScenarioGuide();
      if (!adminMap) {
        adminMap = L.map('admin-map', { zoomControl: true, attributionControl: false, preferCanvas: true, fadeAnimation: false }).setView(SURABAYA_CENTER, CITY_ZOOM);
        applyMinimalistBaseTiles(adminMap, adminBaseLayers);
        adminTrackLayer = L.layerGroup().addTo(adminMap);
        adminRadiusLayer = L.layerGroup().addTo(adminMap);
        adminMarkersLayer = L.layerGroup().addTo(adminMap);
        adminMap.on('dragstart movestart zoomstart', () => { isMapDragging = true; });
        adminMap.on('dragend moveend zoomend', () => {
          isMapDragging = false;
          if (pendingRenderAfterDrag) { pendingRenderAfterDrag = false; renderAll(); }
        });
      }
      setTimeout(() => { adminMap.invalidateSize(); renderAdminTracks(); }, 80);
      fetchTelemetry(true);
    } else {
      state.activeView = 'landing';
      document.getElementById('landing-view').classList.remove('hidden');
      syncHeroVideoPlayback();
    }
    renderAll();
  }

  let rbMap = null, rbBaseLayers = [], rbLayer = null;
  let rbAnchors = [], rbPolyline = [], rbDistKm = 0, rbSavedRoutes = {}, rbSnapping = false;

  function rbCalcKm(pts) {
    let m = 0;
    for (let i = 1; i < pts.length; i++) m += haversineMeters(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
    return Number((m / 1000).toFixed(2));
  }

  function rbSimplify(pts, eps = 0.00009) {
    if (pts.length <= 2) return pts;
    const distSq = (p, a, b) => {
      let x = a[0], y = a[1], dx = b[0] - x, dy = b[1] - y;
      if (dx || dy) {
        const t = Math.max(0, Math.min(1, ((p[0] - x) * dx + (p[1] - y) * dy) / (dx * dx + dy * dy)));
        x += dx * t; y += dy * t;
      }
      return (p[0] - x) ** 2 + (p[1] - y) ** 2;
    };
    let maxD = 0, idx = 0;
    for (let i = 1; i < pts.length - 1; i++) {
      const d = distSq(pts[i], pts[0], pts[pts.length - 1]);
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > eps * eps) {
      return rbSimplify(pts.slice(0, idx + 1), eps).slice(0, -1).concat(rbSimplify(pts.slice(idx), eps));
    }
    return [pts[0], pts[pts.length - 1]];
  }

  function decodeGooglePolyline(str) {
    let index = 0, lat = 0, lng = 0;
    const coords = [];
    while (index < str.length) {
      let b, shift = 0, result = 0;
      do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20 && index < str.length);
      lat += (result & 1) ? ~(result >> 1) : (result >> 1);
      shift = 0; result = 0;
      do { b = str.charCodeAt(index++) - 63; result |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20 && index < str.length);
      lng += (result & 1) ? ~(result >> 1) : (result >> 1);
      coords.push([Number((lat / 1e5).toFixed(6)), Number((lng / 1e5).toFixed(6))]);
    }
    return coords.filter(([la, lo]) => Number.isFinite(la) && Number.isFinite(lo) && Math.abs(la) <= 90 && Math.abs(lo) <= 180);
  }

  function showRbFeedback(msg, isError = false) {
    const el = document.getElementById('rb-feedback');
    if (!el) return;
    el.textContent = msg;
    el.className = isError ? 'scenario-feedback is-error' : 'scenario-feedback';
  }

  function drawRbOverlay() {
    if (!rbMap || !rbLayer) return;
    rbLayer.clearLayers();
    if (rbPolyline.length >= 2) {
      L.polyline(rbPolyline, { color: '#15803d', weight: 4.5, opacity: 0.92 }).addTo(rbLayer);
    }
    rbAnchors.forEach((pt, i) => {
      const mk = L.marker(pt, {
        draggable: true,
        icon: L.divIcon({ className: '', html: `<div class="rb-pin-num">${i + 1}</div>`, iconSize: [24, 24], iconAnchor: [12, 12] })
      }).addTo(rbLayer);
      mk.on('dragend', () => {
        const ll = mk.getLatLng();
        rbAnchors[i] = [Number(ll.lat.toFixed(6)), Number(ll.lng.toFixed(6))];
        rebuildRouteGeometry();
      });
    });
    rbDistKm = rbCalcKm(rbPolyline);
    const hint = document.getElementById('rb-stats-hint');
    if (hint) hint.textContent = `${rbPolyline.length} titik \u2022 ${rbDistKm.toFixed(2)} km${rbSnapping ? ' (menyesuaikan jalan...)' : ''}`;
    const wilAuto = document.getElementById('rb-wilayah-auto');
    if (wilAuto) {
      if (rbPolyline.length >= 2) {
        const mid = rbPolyline[Math.floor(rbPolyline.length / 2)];
        wilAuto.textContent = wilayahSurabaya(mid[0], mid[1]);
      } else {
        wilAuto.textContent = 'Wilayah otomatis';
      }
    }
  }

  async function rebuildRouteGeometry() {
    const snap = document.getElementById('rb-snap-toggle')?.checked ?? true;
    if (rbAnchors.length < 2 || !snap) {
      rbPolyline = rbAnchors.map(p => [...p]);
      drawRbOverlay();
      return;
    }
    rbSnapping = true;
    drawRbOverlay();
    try {
      const coords = rbAnchors.map(([la, lo]) => `${lo},${la}`).join(';');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 7000);
      const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`, { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) throw new Error('OSRM error');
      const data = await res.json();
      const raw = data?.routes?.[0]?.geometry?.coordinates;
      if (!Array.isArray(raw) || raw.length < 2) throw new Error('No route');
      const latLons = raw.map(([lo, la]) => [Number(la.toFixed(6)), Number(lo.toFixed(6))]);
      rbPolyline = rbSimplify(latLons, 0.00009);
    } catch {
      rbPolyline = rbAnchors.map(p => [...p]);
      showRbFeedback('OSRM tidak terjangkau, memakai garis lurus antar titik.', true);
    } finally {
      rbSnapping = false;
      drawRbOverlay();
    }
  }

  function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function renderSavedRoutesList() {
    const listEl = document.getElementById('rb-saved-list');
    const cntEl = document.getElementById('rb-saved-count');
    if (!listEl) return;
    const entries = Object.entries(rbSavedRoutes);
    if (cntEl) cntEl.textContent = `${entries.length} rute`;
    listEl.innerHTML = entries.length === 0
      ? '<div class="incident-card"><p class="inc-address">Belum ada rute tersimpan.</p></div>'
      : entries.map(([id, r]) => {
          const pts = Array.isArray(r.waypoints) ? r.waypoints : [];
          const km = Number(r.distance_km || rbCalcKm(pts)).toFixed(2);
          const wil = r.wilayah || (pts.length ? wilayahSurabaya(pts[Math.floor(pts.length / 2)][0], pts[Math.floor(pts.length / 2)][1]) : 'Surabaya');
          const eid = escHtml(id);
          const delBtn = r.builtin ? '' : `<button type="button" class="btn-resolve-row rb-act-del" data-rid="${eid}">Hapus</button>`;
          return `<div class="rb-route-item" data-rid="${eid}"><div class="rb-route-meta"><div class="rb-route-name">${escHtml(r.name || id)}</div><div class="rb-route-sub">${escHtml(wil)} \u2022 ${km} km \u2022 ${pts.length} titik${r.builtin ? ' \u2022 Bawaan' : ''}</div></div><div class="action-btn-group"><button type="button" class="btn-preset-sm rb-act-preview" data-rid="${eid}">Lihat</button><button type="button" class="btn-confirm-row rb-act-run" data-rid="${eid}">Jalankan</button>${delBtn}</div></div>`;
        }).join('');
  }

  async function loadSavedRoutes() {
    try {
      const res = await fetch('/api/admin/routes');
      if (res.ok) {
        const d = await res.json();
        if (d && d.routes) rbSavedRoutes = d.routes;
      }
    } catch {}
    renderSavedRoutesList();
    populateScenarioSelectWithRoutes();
  }

  function initRouteBuilderMap() {
    if (!rbMap) {
      rbMap = L.map('route-builder-map', { zoomControl: true, attributionControl: false, preferCanvas: true, fadeAnimation: false }).setView(SURABAYA_CENTER, CITY_ZOOM);
      applyMinimalistBaseTiles(rbMap, rbBaseLayers);
      rbLayer = L.layerGroup().addTo(rbMap);
      rbMap.on('click', (e) => {
        rbAnchors.push([Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))]);
        rebuildRouteGeometry();
      });
    }
    setTimeout(() => rbMap.invalidateSize(), 80);
    loadSavedRoutes();
  }

  function switchAdminTab(t) {
    ['live','stats','history','routes'].forEach(k => document.getElementById(`admin-panel-${k}`).classList.toggle('hidden', k !== t));
    document.querySelectorAll('.admin-tab-btn').forEach(x => x.classList.toggle('active', x.dataset.adminTab === t));
    if (t === 'live' && adminMap) setTimeout(() => { adminMap.invalidateSize(); renderAdminTracks(); }, 60);
    if (t === 'stats') loadInfluxStats(state.statsRange);
    if (t === 'history') loadInfluxHistory();
    if (t === 'routes') initRouteBuilderMap();
  }

  async function runSavedRouteById(rid, customCount) {
    const cnt = customCount || Number(document.getElementById('rb-count-input')?.value || 4);
    try {
      const res = await fetch(`/api/admin/routes/${encodeURIComponent(rid)}/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: cnt })
      });
      const d = res.ok ? await res.json() : null;
      if (!d || !d.ok) {
        showRbFeedback(d?.error || 'Gagal menjalankan rute pada server.', true);
        return;
      }
      state.simRunning = true;
      state.activeTracks = Array.isArray(d.activeTracks) ? d.activeTracks : [];
      populateScenarioSelectWithRoutes();
      const sel = document.getElementById('scenario-select');
      if (sel && Array.from(sel.options).some(o => o.value === `route:${rid}`)) sel.value = `route:${rid}`;
      switchAdminTab('live');
      renderAdminTracks();
      if (adminMap && state.activeTracks.length) {
        const allPts = state.activeTracks.flat();
        if (allPts.length >= 2) adminMap.fitBounds(L.latLngBounds(allPts), { padding: [36, 36], maxZoom: 15 });
      }
      showScenarioFeedback(`Rute aktif: ${d.label || rid} (${d.count || cnt} unit)`);
      updateSimulatorUI();
      updateScenarioGuide();
      setTimeout(() => fetchTelemetry(true), 600);
    } catch {
      showRbFeedback('Server tidak merespons perintah jalankan rute.', true);
    }
  }

  async function saveCurrentRoute(andRun = false) {
    const name = (document.getElementById('rb-name-input')?.value || '').trim();
    if (!name) { showRbFeedback('Isi nama rute terlebih dahulu.', true); return; }
    if (rbPolyline.length < 2) { showRbFeedback('Klik minimal 2 titik di peta untuk membentuk rute.', true); return; }
    const selWil = document.getElementById('rb-wilayah-select')?.value || 'AUTO';
    const mid = rbPolyline[Math.floor(rbPolyline.length / 2)];
    const wilayah = selWil === 'AUTO' ? wilayahSurabaya(mid[0], mid[1]) : selWil;
    try {
      const res = await fetch('/api/admin/routes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, wilayah, distance_km: rbDistKm, waypoints: rbPolyline })
      });
      const d = res.ok ? await res.json() : null;
      if (!d || !d.ok) { showRbFeedback(d?.error || 'Server belum mendukung simpan rute.', true); return; }
      rbSavedRoutes = d.routes || rbSavedRoutes;
      renderSavedRoutesList();
      populateScenarioSelectWithRoutes();
      showRbFeedback(`Rute "${name}" tersimpan (${rbPolyline.length} titik, ${rbDistKm.toFixed(2)} km).`);
      if (andRun) await runSavedRouteById(d.id);
    } catch {
      showRbFeedback('Gagal menghubungi server untuk menyimpan rute.', true);
    }
  }

  function applyTheme(t) {
    state.theme = t; localStorage.setItem('kelana_theme', t); document.documentElement.setAttribute('data-theme', t);
    const icon = t === 'dark' ? SUN_SVG : MOON_SVG, lbl = t === 'dark' ? 'Terang' : 'Gelap';
    document.getElementById('theme-icon').innerHTML = icon; document.getElementById('theme-label').textContent = lbl;
    document.getElementById('admin-theme-icon').innerHTML = icon; document.getElementById('admin-theme-label').textContent = lbl;
    if (publicMap) applyMinimalistBaseTiles(publicMap, publicBaseLayers);
    if (adminMap) applyMinimalistBaseTiles(adminMap, adminBaseLayers);
    if (rbMap) applyMinimalistBaseTiles(rbMap, rbBaseLayers);
    if (redrawBeamsStatic) redrawBeamsStatic();
  }

  document.querySelectorAll('[data-home-tab]').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.homeTab;
    state.activeHomeTab = t;
    ['hero','about','device'].forEach(k => document.getElementById(`home-panel-${k}`).classList.toggle('hidden', k !== t));
    document.querySelectorAll('.hero-tab-link').forEach(x => x.classList.toggle('active', x.dataset.homeTab === t));
    document.getElementById('hero-scrim').classList.toggle('scrim-deep', t !== 'hero');
    syncHeroVideoPlayback();
  }));
  document.addEventListener('visibilitychange', () => {
    syncHeroVideoPlayback();
    if (!document.hidden && state.activeView !== 'landing') fetchTelemetry(true);
  });
  document.querySelectorAll('.sb-tab-btn').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.sbTab;
    ['reports','nodes','history'].forEach(k => document.getElementById(`sb-panel-${k}`).classList.toggle('hidden', k !== t));
    document.querySelectorAll('.sb-tab-btn').forEach(x => x.classList.toggle('active', x.dataset.sbTab === t));
    if (t === 'nodes') { lastNodeListSig = ''; renderPublicPortal(); }
    if (t === 'history') { fetchPortalHistory(); renderPortalHistoryList(); }
    document.getElementById('portal-sidebar').classList.remove('collapsed');
  }));
  document.querySelectorAll('.admin-tab-btn').forEach(b => b.addEventListener('click', () => switchAdminTab(b.dataset.adminTab)));

  document.getElementById('rb-snap-toggle')?.addEventListener('change', rebuildRouteGeometry);
  document.getElementById('rb-undo-btn')?.addEventListener('click', () => { rbAnchors.pop(); rebuildRouteGeometry(); });
  document.getElementById('rb-clear-btn')?.addEventListener('click', () => { rbAnchors = []; rbPolyline = []; drawRbOverlay(); });
  document.getElementById('rb-save-btn')?.addEventListener('click', () => saveCurrentRoute(false));
  document.getElementById('rb-save-run-btn')?.addEventListener('click', () => saveCurrentRoute(true));
  document.getElementById('rb-copy-btn')?.addEventListener('click', async () => {
    if (rbPolyline.length < 2) { showRbFeedback('Belum ada rute untuk disalin.', true); return; }
    try {
      await navigator.clipboard.writeText(JSON.stringify(rbPolyline));
      showRbFeedback(`JSON polyline (${rbPolyline.length} titik) disalin ke clipboard.`);
    } catch {
      showRbFeedback('Gagal menyalin otomatis. Salin dari konsol atau simpan rute.', true);
    }
  });
  document.getElementById('rb-import-btn')?.addEventListener('click', () => {
    const raw = (document.getElementById('rb-import-input')?.value || '').trim();
    if (!raw) { showRbFeedback('Tempel URL Google Maps, encoded polyline, atau JSON dulu.', true); return; }
    if (raw.startsWith('[')) {
      try {
        const arr = JSON.parse(raw).map(p => [Number(p[0]), Number(p[1])]).filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
        if (arr.length >= 2) {
          rbAnchors = [arr[0], arr[arr.length - 1]];
          rbPolyline = arr;
          drawRbOverlay();
          if (rbMap) rbMap.fitBounds(L.latLngBounds(rbPolyline), { padding: [30, 30] });
          showRbFeedback(`JSON dimuat (${arr.length} titik).`);
          return;
        }
      } catch {}
    }
    if (raw.includes('google.com/maps') || raw.includes('maps.app.goo.gl') || /!3d-?\d+\.\d+!4d-?\d+\.\d+/.test(raw)) {
      const pts = [];
      for (const m of raw.matchAll(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/g)) pts.push([Number(m[1]), Number(m[2])]);
      if (pts.length < 2) {
        for (const m of raw.matchAll(/\/(-?\d+\.\d+),\s*(-?\d+\.\d+)/g)) pts.push([Number(m[1]), Number(m[2])]);
      }
      if (pts.length >= 2) {
        rbAnchors = pts;
        rebuildRouteGeometry().then(() => { if (rbMap && rbPolyline.length >= 2) rbMap.fitBounds(L.latLngBounds(rbPolyline), { padding: [30, 30] }); });
        showRbFeedback(`Koordinat dari URL Google Maps dimuat (${pts.length} titik).`);
        return;
      }
      showRbFeedback('URL pendek tidak berisi koordinat. Buka di browser lalu salin URL lengkap (maps/dir/...).', true);
      return;
    }
    const decoded = decodeGooglePolyline(raw);
    if (decoded.length >= 2) {
      rbAnchors = [decoded[0], decoded[decoded.length - 1]];
      rbPolyline = rbSimplify(decoded, 0.00009);
      drawRbOverlay();
      if (rbMap) rbMap.fitBounds(L.latLngBounds(rbPolyline), { padding: [30, 30] });
      showRbFeedback(`Encoded polyline didecode (${rbPolyline.length} titik).`);
    } else {
      showRbFeedback('Format tidak dikenali. Gunakan URL Google Maps lengkap, encoded polyline, atau JSON [[lat,lon],...].', true);
    }
  });
  document.getElementById('rb-saved-list')?.addEventListener('click', async (e) => {
    const pv = e.target.closest('.rb-act-preview');
    if (pv) {
      const r = rbSavedRoutes[pv.dataset.rid];
      if (!r || !Array.isArray(r.waypoints) || r.waypoints.length < 2) return;
      rbPolyline = r.waypoints.map(p => [...p]);
      rbAnchors = [rbPolyline[0], rbPolyline[rbPolyline.length - 1]];
      const nameIn = document.getElementById('rb-name-input');
      if (nameIn) nameIn.value = r.name || pv.dataset.rid;
      drawRbOverlay();
      if (rbMap) rbMap.fitBounds(L.latLngBounds(rbPolyline), { padding: [30, 30] });
      return;
    }
    const rn = e.target.closest('.rb-act-run');
    if (rn) { await runSavedRouteById(rn.dataset.rid); return; }
    const dl = e.target.closest('.rb-act-del');
    if (dl) {
      const rid = dl.dataset.rid;
      const res = await fetch(`/api/admin/routes/${encodeURIComponent(rid)}`, { method: 'DELETE' }).catch(() => null);
      const d = res ? await res.json() : null;
      if (res && res.ok && d?.routes) {
        rbSavedRoutes = d.routes;
        renderSavedRoutesList();
        populateScenarioSelectWithRoutes();
        showRbFeedback('Rute dihapus.');
      } else {
        showRbFeedback(d?.error || 'Gagal menghapus rute.', true);
      }
    }
  });
  document.querySelectorAll('#stats-range-pills .range-pill').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('#stats-range-pills .range-pill').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); loadInfluxStats(b.dataset.range);
  }));
  ['history-range-select','history-category-select','history-status-select'].forEach(id => document.getElementById(id).addEventListener('change', loadInfluxHistory));
  document.getElementById('history-search-input').addEventListener('input', loadInfluxHistory);
  document.getElementById('history-refresh-btn').addEventListener('click', loadInfluxHistory);
  document.getElementById('history-export-btn').addEventListener('click', () => {
    if (!state.historyItems.length) return;
    const hdr = ['time','category','status','trust_pct','lat','lon','reporter_id','is_sim','speed_kmh'];
    const csv = [hdr.join(','), ...state.historyItems.map(r => hdr.map(h => JSON.stringify(r[h] ?? '')).join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'kelana_riwayat_laporan.csv'; a.click();
  });

  document.getElementById('toggle-heatmap-btn').addEventListener('click', () => {
    state.showHeatmap = !state.showHeatmap;
    const btn = document.getElementById('toggle-heatmap-btn');
    btn.textContent = state.showHeatmap ? 'Heatmap: On' : 'Heatmap: Off';
    btn.classList.toggle('is-active', state.showHeatmap);
    if (state.showHeatmap) fetchPortalHistory();
    renderMarkersOnLayer(publicMarkersLayer, true);
  });

  document.getElementById('preset-1zone-btn').addEventListener('click', () => {
    document.getElementById('rt-near-radius').value = 400;
    document.getElementById('rt-early-radius').value = 400;
    document.getElementById('rt-cone-deg').value = 45;
  });
  document.getElementById('preset-2zone-btn').addEventListener('click', () => {
    document.getElementById('rt-near-radius').value = 400;
    document.getElementById('rt-early-radius').value = 650;
    document.getElementById('rt-cone-deg').value = 30;
  });
  document.getElementById('save-runtime-cfg-btn').addEventListener('click', async () => {
    const btn = document.getElementById('save-runtime-cfg-btn');
    btn.textContent = 'Menyimpan...';
    const nearR = Number(document.getElementById('rt-near-radius').value) || 400;
    const earlyR = Number(document.getElementById('rt-early-radius').value) || 400;
    const coneD = Number(document.getElementById('rt-cone-deg').value) || 45;
    const ttlS = Number(document.getElementById('rt-ttl-scale').value) || 0.05;
    await fetch('/api/admin/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ alert: { nearRadiusM: nearR, earlyRadiusM: earlyR, nearConeDeg: coneD }, ttl: { scale: ttlS } })
    }).catch(() => {});
    syncRuntimeConfigUI();
    btn.textContent = 'Tersimpan';
    setTimeout(() => { btn.textContent = 'Terapkan'; }, 1400);
  });

  function togglePortalSidebar(forceCollapsed) {
    const sb = document.getElementById('portal-sidebar');
    if (!sb) return;
    const collapsed = typeof forceCollapsed === 'boolean' ? sb.classList.toggle('collapsed', forceCollapsed) : sb.classList.toggle('collapsed');
    const tBtn = document.getElementById('toggle-sidebar-btn');
    if (tBtn) {
      tBtn.title = collapsed ? 'Buka panel samping' : 'Tutup panel samping';
      tBtn.setAttribute('aria-expanded', String(!collapsed));
    }
  }

  document.getElementById('viewport-mini-stats')?.addEventListener('click', (e) => {
    const pill = e.target.closest('[data-filter-cat]');
    if (!pill) return;
    const cat = pill.dataset.filterCat;
    state.portalCatFilter = state.portalCatFilter === cat ? 'ALL' : cat;
    lastHazListSig = '';
    renderPublicPortal();
  });
  document.getElementById('portal-reset-filter-btn')?.addEventListener('click', () => {
    state.portalCatFilter = 'ALL';
    lastHazListSig = '';
    renderPublicPortal();
  });
  document.getElementById('admin-kpi-grid')?.addEventListener('click', (e) => {
    const card = e.target.closest('[data-admin-cat]');
    if (!card) return;
    const cat = card.dataset.adminCat;
    state.adminCatFilter = state.adminCatFilter === cat ? 'ALL' : cat;
    renderAdminDashboard();
  });
  document.getElementById('admin-kpi-grid')?.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const card = e.target.closest('[data-admin-cat]');
    if (!card) return;
    e.preventDefault();
    card.click();
  });
  document.getElementById('admin-reset-filter-btn')?.addEventListener('click', () => {
    state.adminCatFilter = 'ALL';
    renderAdminDashboard();
  });
  document.getElementById('scenario-select')?.addEventListener('change', updateScenarioGuide);

  document.getElementById('run-scenario-btn').addEventListener('click', runSelectedScenario);
  document.getElementById('toggle-simulator-btn').addEventListener('click', toggleSimulator);
  document.getElementById('toggle-sidebar-btn').addEventListener('click', () => togglePortalSidebar());
  document.getElementById('mobile-sheet-grabber').addEventListener('click', () => togglePortalSidebar());
  document.getElementById('open-admin-login-btn').addEventListener('click', () => state.isAdmin ? showView('admin') : document.getElementById('admin-login-modal').classList.remove('hidden'));
  document.getElementById('close-login-modal-btn').addEventListener('click', () => document.getElementById('admin-login-modal').classList.add('hidden'));
  document.getElementById('admin-login-form').addEventListener('submit', async e => {
    e.preventDefault();
    const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: document.getElementById('admin-username').value.trim(), password: document.getElementById('admin-password').value }) }).catch(() => null);
    const data = res ? await res.json() : {};
    if (res && res.ok && data.ok) { state.isAdmin = true; sessionStorage.setItem('kelana_admin', '1'); document.getElementById('admin-login-modal').classList.add('hidden'); showView('admin'); }
    else { const err = document.getElementById('login-error-msg'); err.textContent = data.error || 'Login gagal.'; err.classList.remove('hidden'); }
  });
  document.getElementById('enter-portal-btn').addEventListener('click', () => showView('portal'));
  document.querySelectorAll('[data-open-portal-trigger]').forEach(b => b.addEventListener('click', () => showView('portal')));
  document.getElementById('portal-brand-btn').addEventListener('click', () => showView('landing'));
  document.getElementById('admin-brand-btn').addEventListener('click', () => showView('landing'));
  document.getElementById('admin-open-public-portal-btn').addEventListener('click', () => showView('portal'));
  document.getElementById('back-to-admin-btn').addEventListener('click', () => showView('admin'));
  document.getElementById('admin-logout-btn').addEventListener('click', () => { state.isAdmin = false; sessionStorage.removeItem('kelana_admin'); showView('landing'); });
  document.getElementById('theme-toggle-btn').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
  document.getElementById('admin-theme-toggle-btn').addEventListener('click', () => applyTheme(state.theme === 'dark' ? 'light' : 'dark'));
  document.getElementById('recenter-map-btn').addEventListener('click', () => publicMap && publicMap.flyTo(SURABAYA_CENTER, CITY_ZOOM, { duration: 0.65 }));

  applyTheme(state.theme);
  initBeamsBackground();
  startHeroWordRotator();
  showView('landing');
  setInterval(() => fetchTelemetry(false), 4000);
})();
