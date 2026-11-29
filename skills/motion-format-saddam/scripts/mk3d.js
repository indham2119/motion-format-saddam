/* mk3d.js — modul 3D (ala Blender) untuk motion-kit, berbasis three.js r158.
 * Sekali per folder kerja:  npm i three@0.158.0
 * Di scene.html (setelah motion-kit.js):
 *   <canvas id="gl"></canvas>
 *   <script src="node_modules/three/build/three.min.js"></script><script src="mk3d.js"></script>
 *   const W3 = MK3D.init({ canvas: 'gl', w: 1080, h: 1920, bg: '#101826', look: 'studio' });  // look: studio | toon | night
 *   const box = W3.add(MK3D.mesh('box', { size: 2, color: '#ffb347' }));
 *   MK3D.onFrame(t => { box.rotation.y = t; MK3D.camKeys([[0,[0,2,8]],[3,[3,3,5]]], t, [0,0,0]); });
 * Render tetap pakai render.py (sudah mengaktifkan WebGL software/SwiftShader).
 * Semua gerak dari t -> deterministik.
 */
(function () {
  const M = {}; let T, R, S, C, frameFns = [];
  M.init = (o = {}) => {
    T = window.THREE; if (!T) throw new Error('three.min.js belum dimuat');
    const cv = typeof o.canvas === 'string' ? document.getElementById(o.canvas) : o.canvas, w = o.w || 1080, h = o.h || 1920;
    cv.width = w; cv.height = h; cv.style.cssText += `;position:absolute;left:0;top:0;width:${w}px;height:${h}px`;
    R = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true, alpha: !o.bg });
    R.setPixelRatio(1); R.setSize(w, h, false); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
    R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = o.exposure || 1;
    S = new T.Scene(); if (o.bg) S.background = new T.Color(o.bg);
    if (o.fog) S.fog = new T.Fog(o.fog[0], o.fog[1], o.fog[2]);
    C = new T.PerspectiveCamera(o.fov || 35, w / h, .1, 500); C.position.set(0, 2, 10); C.lookAt(0, 0, 0);
    M.look = o.look || 'studio'; lights(M.look);
    if (o.ground !== false) { const g = new T.Mesh(new T.PlaneGeometry(200, 200), new T.ShadowMaterial({ opacity: .28 })); g.rotation.x = -Math.PI / 2; g.position.y = o.groundY ?? -1; g.receiveShadow = true; S.add(g); M.ground = g; }
    M.THREE = T; M.scene = S; M.camera = C; M.renderer = R;
    window.MK && (MK.on3d = t => { frameFns.forEach(f => f(t)); R.render(S, C); });
    return { THREE: T, scene: S, camera: C, renderer: R, add: obj => (S.add(obj), obj) };
  };
  function lights(look) {
    const key = new T.DirectionalLight('#ffffff', look === 'night' ? 1.2 : 2.6); key.position.set(5, 8, 6); key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12 }); S.add(key);
    const rim = new T.DirectionalLight(look === 'night' ? '#6aa8ff' : '#ffd9b0', 1.4); rim.position.set(-6, 4, -6); S.add(rim);
    S.add(new T.HemisphereLight(look === 'night' ? '#334a7a' : '#e8f0ff', '#2a1f1a', look === 'night' ? .5 : 1));
    M.key = key; M.rim = rim;
  }
  /** Material: standard (PBR), toon (cel-shading ala anime), glow (emisif). */
  M.mat = (color = '#ffffff', o = {}) => {
    if ((o.type || (M.look === 'toon' ? 'toon' : 'std')) === 'toon') { const g = new Uint8Array([60, 140, 255]); const tex = new T.DataTexture(g, 3, 1, T.RedFormat); tex.needsUpdate = true; return new T.MeshToonMaterial({ color, gradientMap: tex }); }
    if (o.type === 'glow') return new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: o.intensity || 2 });
    return new T.MeshStandardMaterial({ color, metalness: o.metal ?? .1, roughness: o.rough ?? .45 });
  };
  /** Primitif cepat: box | sphere | cylinder | cone | torus | knot | plane | capsule */
  M.mesh = (kind, o = {}) => { const s = o.size || 1; const G = {
      box: () => new T.BoxGeometry(s, o.h || s, o.d || s, 2, 2, 2), sphere: () => new T.SphereGeometry(s / 2, 64, 32),
      cylinder: () => new T.CylinderGeometry(o.r || s / 2, o.r2 ?? (o.r || s / 2), o.h || s, 48), cone: () => new T.ConeGeometry(s / 2, o.h || s, 48),
      torus: () => new T.TorusGeometry(s / 2, o.tube || s / 8, 32, 96), knot: () => new T.TorusKnotGeometry(s / 2, s / 7, 220, 32),
      plane: () => new T.PlaneGeometry(s, o.h || s), capsule: () => new T.CapsuleGeometry(s / 3, o.h || s, 8, 24) }[kind]();
    const m = new T.Mesh(G, o.material || M.mat(o.color || '#ffffff', o)); m.castShadow = true; m.receiveShadow = true;
    if (o.pos) m.position.set(...o.pos); if (o.outline) M.outline(m, o.outline); return m; };
  /** Garis luar ala kartun (inverted hull). */
  M.outline = (mesh, color = '#111', w = .04) => { const o = new T.Mesh(mesh.geometry, new T.MeshBasicMaterial({ color, side: T.BackSide })); o.scale.setScalar(1 + w); mesh.add(o); return o; };
  /** Kelompok (hierarki/rig 3D sederhana): parent.add(child), putar parent untuk menggerakkan semua anak. */
  M.group = (...kids) => { const g = new T.Group(); kids.forEach(k => g.add(k)); return g; };
  /** Ekstrusi bentuk 2D (logo/teks SVG path sederhana) jadi 3D. pts: [[x,y],...] */
  M.extrude = (pts, depth = .4, o = {}) => { const sh = new T.Shape(pts.map(p => new T.Vector2(p[0], p[1]))); const g = new T.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }); g.center();
    const m = new T.Mesh(g, o.material || M.mat(o.color || '#ffd36b', o)); m.castShadow = true; return m; };
  /** Kamera keyframe: keys [[t,[x,y,z],easing?],...] dan target lihat. */
  M.camKeys = (keys, t, target = [0, 0, 0]) => { const p = MK.tween(keys, t); C.position.set(p[0], p[1], p[2]); C.lookAt(...(Array.isArray(target[0]) ? MK.tween(target, t) : target)); };
  /** Orbit kamera mengelilingi titik. */
  M.orbit = (t, r = 8, h = 2, speed = .3, target = [0, 0, 0]) => { C.position.set(target[0] + Math.sin(t * speed) * r, target[1] + h, target[2] + Math.cos(t * speed) * r); C.lookAt(...target); };
  /** Partikel 3D sederhana (bintang/debu). */
  M.stars = (n = 800, spread = 60, color = '#ffffff', size = .06) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) a[i] = (MK.rnd() - .5) * spread; g.setAttribute('position', new T.BufferAttribute(a, 3)); const p = new T.Points(g, new T.PointsMaterial({ color, size })); S.add(p); return p; };
  M.onFrame = fn => frameFns.push(fn);
  window.MK3D = M;
})();
