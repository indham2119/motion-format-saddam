// map.mjs — peta asli gaya Google Maps dari data Natural Earth (domain publik).
// Sekali per folder kerja:  npm i world-atlas@2 topojson-client d3-geo
// Pakai:  node <folder skill>/scripts/map.mjs map-config.json   -> map.json
//
// map-config.json contoh:
// { "bbox":[94.5,-11,141.5,6.5],            // [barat, selatan, timur, utara] (derajat)
//   "extent":[[70,480],[1060,1000]],         // kotak tujuan di kanvas (px)
//   "canvas":[1080,1920],
//   "points":{"aceh":[95.32,5.55],"banten":[106.16,-6.03]} }
// Hasil map.json: {land, borders, pts:{nama:[x,y]}}
//   land    -> <path d=land fill="#f2efe9" stroke="#c8c3b9">   (laut: background #aad3df)
//   borders -> <path d=borders fill="none" stroke="#9e9aa8" stroke-dasharray="10 6">
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { pathToFileURL } from 'url';
const req = createRequire(path.join(process.cwd(), 'x.js'));
const imp = async m => import(pathToFileURL(req.resolve(m)).href);
const { feature, mesh } = await imp('topojson-client'); const { geoMercator, geoPath, geoBounds } = await imp('d3-geo');
const cfg = JSON.parse(fs.readFileSync(process.argv[2] || 'map-config.json'));
const [W, H] = cfg.canvas || [1080, 1920]; const [w, s, e, n] = cfg.bbox;
const topo = JSON.parse(fs.readFileSync(req.resolve('world-atlas/countries-10m.json')));
const all = feature(topo, topo.objects.countries).features;
// buang negara yang tidak bersinggungan dengan bbox + yang melintasi antimeridian (bikin seluruh layar terisi)
const SKIP = new Set(['010', '643', '242', '840'].filter(id => !(cfg.include || []).includes(id)));
const pad = 15; const land = { type: 'FeatureCollection', features: all.filter(f => {
  if (SKIP.has(f.id)) return false; const [[x0, y0], [x1, y1]] = geoBounds(f);
  return !(x1 < w - pad || x0 > e + pad || y1 < s - pad || y0 > n + pad); }) };
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b);
const proj = geoMercator().fitExtent(cfg.extent || [[0, 0], [W, H]], { type: 'MultiPoint', coordinates: [[w, s], [e, s], [e, n], [w, n]] }).clipExtent([[-80, -80], [W + 80, H + 80]]);
const gp = geoPath(proj).digits(1);
const pts = {}; for (const [k, v] of Object.entries(cfg.points || {})) pts[k] = proj(v).map(x => +x.toFixed(1));
fs.writeFileSync(cfg.out || 'map.json', JSON.stringify({ land: gp(land), borders: gp(borders), pts }));
console.log('OK map.json', land.features.length, 'negara', pts);
