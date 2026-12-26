// art-v14.js — AETHERIA v14 art direction (chunk 1 of 3). Classic script, global THREE, global window.HD.
// Ends with marker //__V14_NEXT__ replaced by later chunks.

var HD = window.HD || (window.HD = {});

(function () {
  'use strict';
  var THREE = window.THREE;

  var _seed = 0x1a2b3c4d | 0;
  function reseed(s) { _seed = (s | 0) || 0x1a2b3c4d; }
  function _next() {
    var t = (_seed += 0x6d2b79f5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function rand(a, b) { return a + _next() * (b - a); }
  function pick(arr) { return arr[(Math.floor(_next() * arr.length)) % arr.length]; }
  function chance(p) { return _next() < p; }

  var texCache = {};
  function tex(name, w, h, draw) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    draw(ctx, w, h);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    texCache[name] = t;
    return t;
  }
  function getTex(name) { return texCache[name]; }
  function texKey(name, extra) { return name + (extra !== undefined ? '#' + String(extra) : ''); }
  function texMat(texture, repeatX, repeatY, colorTint) {
    var t = texture;
    if (repeatX !== undefined || repeatY !== undefined) {
      t = texture.clone();
      t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeatX !== undefined ? repeatX : 1, repeatY !== undefined ? repeatY : 1);
    }
    var m = new THREE.MeshStandardMaterial({ map: t, flatShading: true });
    if (colorTint) m.color.set(colorTint);
    return m;
  }

  tex('grass', 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#6da34a'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 30; i++) {
      ctx.fillStyle = chance(0.5) ? '#3e6b2c' : '#8cc152';
      ctx.globalAlpha = rand(0.12, 0.32);
      ctx.beginPath(); ctx.arc(rand(0, w), rand(0, h), rand(5, 14), 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#3e6b2c'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (var i = 0; i < 220; i++) {
      ctx.globalAlpha = rand(0.3, 0.95);
      ctx.beginPath();
      var x = rand(0, w), y = rand(0, h), l = rand(3, 10), a = rand(0, Math.PI * 2);
      ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      ctx.stroke();
    }
    ctx.globalAlpha = 1; ctx.fillStyle = '#f1c40f';
    for (var i = 0; i < 50; i++) ctx.fillRect(rand(0, w - 2), rand(0, h - 2), rand(1, 3), rand(1, 3));
  });

  tex('plaza', 256, 256, function (ctx, w, h) {
    var cols = 6, rows = 6;
    var tw = w / cols, th = h / rows;
    ctx.fillStyle = '#ddd6c4'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#a89f8a'; ctx.lineWidth = 3;
    for (var ci = 0; ci <= cols; ci++) { ctx.beginPath(); ctx.moveTo(ci * tw, 0); ctx.lineTo(ci * tw, h); ctx.stroke(); }
    for (var ri = 0; ri <= rows; ri++) { ctx.beginPath(); ctx.moveTo(0, ri * th); ctx.lineTo(w, ri * th); ctx.stroke(); }
    for (var ci = 0; ci < cols; ci++) {
      for (var ri = 0; ri < rows; ri++) {
        if (chance(0.15)) {
          ctx.fillStyle = chance(0.5) ? '#b7b3a8' : '#d7d3c8';
          ctx.fillRect(ci * tw + 4, ri * th + 4, tw - 8, th - 8);
        }
        if (chance(0.06)) {
          ctx.fillStyle = '#e8e0b8';
          ctx.fillRect(ci * tw + 6, ri * th + 6, tw - 12, th - 12);
        }
        if (chance(0.04)) {
          ctx.fillStyle = '#6e6a5e';
          ctx.fillRect(ci * tw + tw / 2 - 1, ri * th + th / 2 - 1, 3, 3);
        }
      }
    }
    ctx.fillStyle = '#f1c40f';
    for (var i = 0; i < 20; i++) ctx.fillRect(rand(0, w - 2), rand(0, h - 2), rand(1, 2), rand(1, 2));
  });

  tex('wall#' + 0x8da9c4, 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#8da9c4'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 700; i++) {
      ctx.fillStyle = chance(0.5) ? '#7f9ab2' : '#9db8cc';
      ctx.globalAlpha = rand(0.15, 0.45);
      ctx.fillRect(rand(0, w - 1), rand(0, h - 1), rand(1, 3), rand(1, 3));
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#5e7a8e'; ctx.lineWidth = 2;
    for (var i = 0; i < 3; i++) {
      var by = h - 30 - i * 18;
      ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(w, by); ctx.stroke();
    }
  });

  tex('roof#' + 0x7a5a3a, 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5e4028'; ctx.lineWidth = 3;
    var rowH = 14;
    for (var ry = 0; ry < h; ry += rowH) {
      var off = (Math.floor(ry / rowH) % 2) * 14;
      for (var x = -20 + off; x < w + 20; x += 28) {
        ctx.beginPath(); ctx.arc(x + 14, ry + rowH / 2, 14, 0, Math.PI); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (var ry = 0; ry < h; ry += rowH) {
      ctx.fillRect(0, ry, w, rowH * 0.35);
    }
  });

  tex('wood', 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#8d5a2c'; ctx.fillRect(0, 0, w, h);
    var plankW = 34;
    ctx.strokeStyle = '#6e421e'; ctx.lineWidth = 3;
    for (var x = 0; x <= w; x += plankW) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    ctx.strokeStyle = '#5a3214'; ctx.lineWidth = 1.5;
    for (var i = 0; i < 40; i++) {
      ctx.beginPath(); ctx.moveTo(rand(0, w), rand(0, h)); ctx.lineTo(rand(0, w) + 6, rand(0, h)); ctx.stroke();
    }
    ctx.fillStyle = '#4a2a10';
    for (var i = 0; i < 12; i++) {
      ctx.beginPath(); ctx.ellipse(rand(0, w), rand(0, h), rand(2, 5), rand(1, 3), rand(0, Math.PI), 0, Math.PI * 2); ctx.fill();
    }
  });

  tex('water', 512, 256, function (ctx, w, h) {
    var grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#6fd3c8'); grad.addColorStop(0.5, '#4fb8a6'); grad.addColorStop(1, '#2e7a6e');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(120,210,200,0.25)';
    for (var y = 0; y < h; y += 22) {
      if ((y / 22) % 2 === 0) ctx.fillRect(0, y, w, 6);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (var i = 0; i < 44; i++) {
      var x = rand(0, w), y = rand(0, h), r = rand(10, 40), a = rand(0, Math.PI);
      ctx.beginPath(); ctx.arc(x, y, r, a, a + Math.PI * 0.9); ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    for (var i = 0; i < 26; i++) {
      ctx.globalAlpha = rand(0.5, 0.95);
      ctx.fillRect(rand(0, w - 2), rand(0, h - 2), rand(1, 3), rand(1, 2));
    }
    ctx.globalAlpha = 1;
  });

  tex('foam', 256, 256, function (ctx, w, h) {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (var i = 0; i < 120; i++) {
      var r = rand(1, 4);
      ctx.beginPath(); ctx.arc(rand(0, w), rand(0, h), r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (var i = 0; i < 30; i++) {
      ctx.fillRect(rand(0, w - 2), rand(0, h - 2), rand(2, 5), rand(1, 2));
    }
  });

  tex('sand', 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#e6d4a8'; ctx.fillRect(0, 0, w, h);
    for (var i = 0; i < 400; i++) {
      ctx.fillStyle = chance(0.5) ? '#cfba8c' : '#f0e0b8';
      ctx.globalAlpha = rand(0.3, 0.8);
      ctx.fillRect(rand(0, w - 1), rand(0, h - 1), rand(1, 2), rand(1, 2));
    }
    ctx.globalAlpha = 1; ctx.fillStyle = '#8a744c';
    for (var i = 0; i < 18; i++) {
      ctx.beginPath(); ctx.arc(rand(0, w), rand(0, h), rand(1.5, 3.5), 0, Math.PI * 2); ctx.fill();
    }
  });

  tex('stone', 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#bdb6a6'; ctx.fillRect(0, 0, w, h);
    var bw = 44, bh = 22;
    ctx.strokeStyle = '#8a8474'; ctx.lineWidth = 3;
    for (var ry = 0; ry <= h; ry += bh) {
      var off = (Math.floor(ry / bh) % 2) * 22;
      for (var x = -22 + off; x <= w + 22; x += bw) { ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x, ry + bh); ctx.stroke(); }
      for (var x = 0; x <= w; x += bw) { ctx.beginPath(); ctx.moveTo(x, ry); ctx.lineTo(x + bw, ry); ctx.stroke(); }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (var ry = 0; ry < h; ry += bh) ctx.fillRect(0, ry + bh * 0.55, w, bh * 0.25);
  });

  tex('awning#' + 0xff6a6a + '#' + 0xffb347, 256, 128, function (ctx, w, h) {
    ctx.fillStyle = '#ff6a6a'; ctx.fillRect(0, 0, w, h);
    var stripe = 20;
    ctx.fillStyle = '#ffb347';
    for (var x = stripe; x < w; x += stripe * 2) ctx.fillRect(x, 0, stripe, h);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (var x = 0; x < w; x += 26) {
      ctx.beginPath(); ctx.arc(x + 13, h, 13, 0, Math.PI); ctx.fill();
    }
  });

  tex('rug#' + 0x5a2e10, 256, 256, function (ctx, w, h) {
    ctx.fillStyle = '#5a2e10'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4a35a'; ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, w - 40, h - 40);
    ctx.fillStyle = '#d4a35a';
    for (var i = 0; i < w; i += 18) {
      ctx.fillRect(i, 12, 8, 4); ctx.fillRect(i, h - 16, 8, 4);
      ctx.fillRect(12, i, 4, 8); ctx.fillRect(w - 16, i, 4, 8);
    }
  });

  var matCache = {};
  function mat(color, opts) {
    opts = opts || {};
    var flat = opts.smooth ? false : true;
    var key = String(color) + '|' + flat + '|' + (opts.emissive || 0) + '|' + (opts.transparent ? 1 : 0) +
      '|' + (opts.opacity === undefined ? 1 : opts.opacity) + '|' + (opts.map ? 1 : 0) +
      '|' + (opts.roughness === undefined ? 0.7 : opts.roughness) + '|' + (opts.metalness === undefined ? 0 : opts.metalness);
    if (matCache[key]) return matCache[key];
    var params = { color: color, flatShading: flat };
    if (opts.emissive) params.emissive = opts.emissive;
    if (opts.emissiveIntensity !== undefined) params.emissiveIntensity = opts.emissiveIntensity;
    if (opts.transparent) params.transparent = true;
    if (opts.opacity !== undefined) params.opacity = opts.opacity;
    if (opts.map) params.map = opts.map;
    if (opts.roughness !== undefined) params.roughness = opts.roughness;
    if (opts.metalness !== undefined) params.metalness = opts.metalness;
    if (opts.side !== undefined) params.side = opts.side;
    var m = new THREE.MeshStandardMaterial(params);
    matCache[key] = m;
    return m;
  }
  function place(m, x, y, z, rx, ry, rz, sx, sy, sz) {
    m.position.set(x, y, z);
    if (rx !== undefined) m.rotation.x = rx;
    if (ry !== undefined) m.rotation.y = ry;
    if (rz !== undefined) m.rotation.z = rz;
    if (sx !== undefined) m.scale.set(sx, sy, sz);
    return m;
  }
  function setShadow(m, cast, recv) {
    m.castShadow = cast !== false;
    m.receiveShadow = recv !== false;
    return m;
  }
  function box(parent, x, y, z, w, h, d, material, opts) {
    opts = opts || {};
    var g = new THREE.BoxGeometry(w, h, d);
    var m = new THREE.Mesh(g, material);
    place(m, x, y, z, opts.rx, opts.ry, opts.rz, opts.sx, opts.sy, opts.sz);
    setShadow(m, opts.castShadow, opts.receiveShadow);
    if (parent) parent.add(m);
    return m;
  }
  function cyl(parent, x, y, z, rt, rb, h, material, opts) {
    opts = opts || {};
    var g = new THREE.CylinderGeometry(rt, rb, h, 12);
    var m = new THREE.Mesh(g, material);
    place(m, x, y, z, opts.rx, opts.ry, opts.rz, opts.sx, opts.sy, opts.sz);
    setShadow(m, opts.castShadow, opts.receiveShadow);
    if (parent) parent.add(m);
    return m;
  }
  function sph(parent, x, y, z, r, material, opts) {
    opts = opts || {};
    var g = new THREE.SphereGeometry(r, 10, 8);
    var m = new THREE.Mesh(g, material);
    place(m, x, y, z, opts.rx, opts.ry, opts.rz, opts.sx, opts.sy, opts.sz);
    setShadow(m, opts.castShadow, opts.receiveShadow);
    if (parent) parent.add(m);
    return m;
  }
  function cone(parent, x, y, z, r, h, material, opts) {
    opts = opts || {};
    var g = new THREE.ConeGeometry(r, h, 8);
    var m = new THREE.Mesh(g, material);
    place(m, x, y, z, opts.rx, opts.ry, opts.rz, opts.sx, opts.sy, opts.sz);
    setShadow(m, opts.castShadow, opts.receiveShadow);
    if (parent) parent.add(m);
    return m;
  }
  function torus(parent, x, y, z, r, tube, material, opts) {
    opts = opts || {};
    var g = new THREE.TorusGeometry(r, tube, 10, 28);
    var m = new THREE.Mesh(g, material);
    var rx = (opts.rx === undefined) ? Math.PI / 2 : opts.rx;
    place(m, x, y, z, rx, opts.ry, opts.rz, opts.sx, opts.sy, opts.sz);
    setShadow(m, opts.castShadow, opts.receiveShadow);
    if (parent) parent.add(m);
    return m;
  }
  function blobShadow(parent, x, z, radius, opacity) {
    opacity = opacity === undefined ? 0.45 : opacity;
    var g = new THREE.RingGeometry(radius * 0.3, radius, 32);
    var m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: opacity });
    var s = new THREE.Mesh(g, m);
    s.position.set(x, 0.06, z);
    s.rotation.x = -Math.PI / 2;
    s.frustumCulled = false;
    if (parent) parent.add(s);
    return s;
  }

  var TUNIC_COLORS = [0x4e79a7, 0x76b7b2, 0x59a14f, 0xedc948, 0xb07aa1, 0xff9da7, 0x9c755f, 0x6a994e];
  var SKIN_COLORS = [0xe8c0a8, 0xd9a87a, 0xc98a5c, 0xf4d1b0, 0xe6b89c];
  var HAIR_COLORS = [0x2b2b2b, 0x5c3a2a, 0x8b4a2a, 0xe6c96a, 0xc8a060, 0x6fb0b8, 0xd97fa8, 0x9b7eae];
  var GOLD = 0xf4d03f;

  var state = {
    scene: null, camera: null, renderer: null,
    group: null, mode: null,
    anim: [], walkers: [], time: 0, hud: null,
    waterMats: [], foamMats: [], people: []
  };

  var CAMS = {
    cover: { pos: [-1, 3.4, 15.5], look: [1, 2.4, -14] },
    town: { pos: [-2, 9.5, 21], look: [1, 1.0, -13] },
    map: { pos: [11, 5.5, 10], look: [0, 2, -12] },
    inventory: { pos: [11, 4.5, 9], look: [1, 2, -10] },
    boss: { pos: [0, 4.0, 15.5], look: [0, 4.4, -14] }
  };

  function init(scene, camera, renderer) {
    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
    state.group = new THREE.Group();
    scene.add(state.group);
    buildHUD();
  }

  function setupShot(mode) {
    var valid = ['cover', 'town', 'map', 'inventory', 'boss'];
    if (valid.indexOf(mode) === -1) return null;
    state.mode = mode;
    (HD.artV14.buildStage || buildStage)(state.mode);
    if (state.group) state.group.visible = true;
    hideLegacy();
    var hud = state.hud;
    if (hud) {
      hud.style.display = (mode === 'map' || mode === 'inventory') ? 'none' : '';
      var bossBar = document.getElementById('v14-boss-bar');
      if (bossBar) bossBar.style.display = (mode === 'boss') ? '' : 'none';
    }
    var c = CAMS[mode];
    return {
      pos: new THREE.Vector3(c.pos[0], c.pos[1], c.pos[2]),
      look: new THREE.Vector3(c.look[0], c.look[1], c.look[2])
    };
  }

  function update(dt) {
    if (!state.mode) return;
    state.time += dt;
    var t = state.time;
    for (var i = 0; i < state.anim.length; i++) {
      try { state.anim[i](t, dt); } catch (e) {}
    }
    for (var i = 0; i < state.walkers.length; i++) {
      var w = state.walkers[i];
      var path = w.path;
      if (!path || path.length < 2) continue;
      var is3 = path[0].length === 3;
      w.dist += w.speed * dt;
      var total = 0;
      for (var s = 0; s < path.length - 1; s++) {
        var a = path[s], b = path[s + 1];
        var dx = b[0] - a[0], dy = is3 ? b[1] - a[1] : 0, dz = is3 ? b[2] - a[2] : b[1] - a[1];
        var seg = Math.sqrt(dx * dx + dy * dy + dz * dz);
        total += seg;
      }
      var d = w.dist;
      if (w.loop) {
        d = (d + w.phase * total) % total;
      } else {
        var cycle = total * 2;
        d = (d + w.phase * cycle) % cycle;
        if (d > total) d = cycle - d;
      }
      var acc = 0, segIdx = 0, segT = 0;
      for (var s = 0; s < path.length - 1; s++) {
        var a = path[s], b = path[s + 1];
        var dx = b[0] - a[0], dy = is3 ? b[1] - a[1] : 0, dz = is3 ? b[2] - a[2] : b[1] - a[1];
        var seg = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (acc + seg >= d) { segIdx = s; segT = (d - acc) / seg; break; }
        acc += seg;
      }
      var a = path[segIdx], b = path[segIdx + 1];
      var dx = b[0] - a[0], dy = is3 ? b[1] - a[1] : 0, dz = is3 ? b[2] - a[2] : b[1] - a[1];
      var seg = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.0001;
      var px = a[0] + dx * segT;
      var pz = (is3 ? a[2] : a[1]) + (is3 ? b[2] - a[2] : b[1] - a[1]) * segT;
      var py = is3 ? a[1] + dy * segT : 0.05 + Math.sin(t * 4 + w.phase) * 0.04;
      w.obj.position.set(px, py, pz);
      var fdx = b[0] - a[0], fdz = is3 ? b[2] - a[2] : b[1] - a[1];
      var ang = Math.atan2(fdx, fdz);
      w.obj.rotation.y = ang + (w.obj.userData.facingOffset || 0);
      var swing = Math.sin(t * 8 + w.phase) * 0.35;
      var L = w.obj.userData.limbs;
      if (L) {
        if (L.legL) L.legL.rotation.x = swing;
        if (L.legR) L.legR.rotation.x = -swing;
        if (L.armL) L.armL.rotation.x = -swing * 0.5;
        if (L.armR) L.armR.rotation.x = swing * 0.5;
        if (L.head) L.head.rotation.x = Math.sin(t * 6) * 0.03;
        if (L.body) L.body.rotation.z = Math.sin(t * 6) * 0.02;
      }
    }
    for (var i = 0; i < state.waterMats.length; i++) {
      var m = state.waterMats[i];
      if (m.map) m.map.offset.x = (m.map.offset.x || 0) + dt * 0.06;
    }
    for (var i = 0; i < state.foamMats.length; i++) {
      var m = state.foamMats[i];
      if (m.map) m.map.offset.x = (m.map.offset.x || 0) + dt * 0.1;
    }
    hideLegacy();
  }

  function hideLegacy() {
    var scene = state.scene;
    if (!scene) return;
    for (var i = 0; i < scene.children.length; i++) {
      var c = scene.children[i];
      if (c !== state.group) c.visible = false;
    }
    if (state.group) state.group.visible = true;
    var mode = state.mode;
    var ids = ['v13-hud', 'v11-hud', 'minimap', 'compass', 'quest-card', 'bars', 'clock', 'toast', 'phase-banner', 'boss-bar', 'title-ribbon'];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) el.style.display = 'none';
    }
    var keep = ['game-container', 'menu-map', 'menu-inventory', 'v14-hud'];
    for (var i = 0; i < document.body.children.length; i++) {
      var el = document.body.children[i];
      if (keep.indexOf(el.id) === -1 && el.textContent && el.textContent.indexOf('EMBER GOLEM') !== -1) {
        el.style.display = 'none';
      }
    }
    for (var i = 0; i < document.body.children.length; i++) {
      var el = document.body.children[i];
      var st = el.style || {};
      if ((st.border && st.border.indexOf('ff8a00') !== -1) || st.width === '420px') {
        el.style.display = 'none';
      }
    }
    var hud = document.getElementById('v14-hud');
    if (hud) {
      if (mode === 'map' || mode === 'inventory') hud.style.display = 'none';
      else hud.style.display = '';
    }
    if (mode === 'map' || mode === 'inventory') {
      var keepShot = ['game-container', 'menu-map', 'menu-inventory', 'v14-hud', 'autotest-result'];
      for (var i = 0; i < document.body.children.length; i++) {
        var el = document.body.children[i];
        if (keepShot.indexOf(el.id) === -1) el.style.display = 'none';
      }
    }
  }

  function buildHUD() {
    if (state.hud) return state.hud;
    var hud = document.createElement('div');
    hud.id = 'v14-hud';
    hud.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:30;font-family:sans-serif;display:none;';
    document.body.appendChild(hud);

    var qp = document.createElement('div');
    qp.style.cssText = 'position:absolute;top:14px;left:14px;width:300px;background:rgba(10,42,50,0.8);border:2px solid #ffd54f;border-radius:10px;padding:10px 12px;pointer-events:auto;';
    var qt = document.createElement('div');
    qt.textContent = 'Chapter 1 — The Plaza of Bells';
    qt.style.cssText = 'font-weight:bold;font-size:15px;color:#ffd54f;letter-spacing:1px;margin-bottom:6px;';
    qp.appendChild(qt);
    ['Ring the eastern bell', 'Speak to the flower vendor', 'Find the lost satchel'].forEach(function (o) {
      var d = document.createElement('div');
      d.textContent = '\u2022 ' + o;
      d.style.cssText = 'font-size:12.5px;margin:2px 0;color:#cfeae2;';
      qp.appendChild(d);
    });
    hud.appendChild(qp);

    var title = document.createElement('div');
    title.textContent = 'AETHERIA';
    title.style.cssText = 'position:absolute;top:10px;left:50%;transform:translateX(-50%);font-size:44px;font-weight:bold;color:#ffffff;letter-spacing:10px;text-shadow:0 2px 14px rgba(0,0,0,0.8);pointer-events:none;';
    var sub = document.createElement('div');
    sub.textContent = 'Song of the Skybound Isles';
    sub.style.cssText = 'position:absolute;top:54px;left:50%;transform:translateX(-50%);font-size:15px;color:#ffd54f;letter-spacing:4px;text-shadow:0 1px 8px rgba(0,0,0,0.7);pointer-events:none;';
    hud.appendChild(title);
    hud.appendChild(sub);

    var mmWrap = document.createElement('div');
    mmWrap.style.cssText = 'position:absolute;top:12px;right:12px;width:168px;height:168px;pointer-events:auto;';
    var mm = document.createElement('canvas');
    mm.width = 168; mm.height = 168;
    mm.style.cssText = 'width:168px;height:168px;border:3px solid #ffd54f;border-radius:50%;background:#0b2430;box-shadow:0 0 14px rgba(0,0,0,0.6);';
    mmWrap.appendChild(mm);
    hud.appendChild(mmWrap);
    var mmCtx = mm.getContext('2d');
    var mmC = 84;
    mmCtx.fillStyle = '#2e7a4a'; mmCtx.beginPath(); mmCtx.arc(mmC, mmC, 78, 0, Math.PI * 2); mmCtx.fill(); // land
    mmCtx.fillStyle = '#4fb8a6';
    mmCtx.beginPath(); mmCtx.moveTo(0, 168); mmCtx.lineTo(168, 0); mmCtx.lineTo(168, 60); mmCtx.lineTo(90, 120); mmCtx.closePath(); mmCtx.fill(); // river band
    mmCtx.fillStyle = '#d7d3c8'; mmCtx.beginPath(); mmCtx.arc(110, 62, 14, 0, Math.PI * 2); mmCtx.fill(); // plaza disc
    mmCtx.fillStyle = '#8d5a2c'; mmCtx.fillRect(116, 58, 10, 10); // bridge mark
    mmCtx.fillStyle = '#7a5a3a'; mmCtx.fillRect(30, 26, 14, 14); // castle square
    mmCtx.fillStyle = '#ffd54f'; mmCtx.beginPath(); mmCtx.moveTo(140, 30); mmCtx.lineTo(146, 22); mmCtx.lineTo(152, 30); mmCtx.closePath(); mmCtx.fill(); // quest diamond
    mmCtx.fillStyle = '#ffffff'; mmCtx.beginPath(); mmCtx.arc(mmC, mmC - 30, 6, 0, Math.PI * 2); mmCtx.fill(); // hero triangle (circle stand-in)
    mmCtx.fillStyle = '#ffd54f'; mmCtx.font = '10px sans-serif'; mmCtx.textAlign = 'center'; mmCtx.fillText('N', mmC, 20);

    var bars = document.createElement('div');
    bars.style.cssText = 'position:absolute;bottom:16px;left:16px;display:flex;flex-direction:column;gap:6px;pointer-events:none;';
    var hp = barPill('HP', '#4fd1a5', 1.0);
    var st = barPill('STAMINA', '#f4d03f', 0.85);
    bars.appendChild(hp); bars.appendChild(st);
    hud.appendChild(bars);

    var ctrl = document.createElement('div');
    ctrl.textContent = 'WASD Move  \u00b7  Shift Sprint  \u00b7  E Talk  \u00b7  F Attack  \u00b7  M Map  \u00b7  I Bag';
    ctrl.style.cssText = 'position:absolute;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(10,42,50,0.75);color:#e6f4f8;padding:6px 14px;border-radius:20px;border:1px solid rgba(255,213,63,0.4);font-size:13px;pointer-events:none;';
    hud.appendChild(ctrl);

    var elems = document.createElement('div');
    elems.style.cssText = 'position:absolute;bottom:16px;right:16px;display:flex;gap:10px;pointer-events:none;';
    [[0x6fd3c8, 'leaf'], [0x4fa3d3, 'droplet'], [0xff8a4a, 'flame'], [0x9b7eae, 'bolt']].forEach(function (pair) {
      var circ = document.createElement('div');
      circ.style.cssText = 'width:30px;height:30px;border-radius:50%;background:' + pair[0].toString(16) + ';border:2px solid #ffffff;box-shadow:0 0 10px rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;';
      circ.appendChild(elemGlyph(pair[1]));
      elems.appendChild(circ);
    });
    hud.appendChild(elems);

    var bb = document.createElement('div');
    bb.id = 'v14-boss-bar';
    bb.style.cssText = 'position:absolute;top:104px;left:50%;transform:translateX(-50%);width:440px;display:none;';
    var bbl = document.createElement('div');
    bbl.textContent = 'AURELION \u2014 Warden of Tides';
    bbl.style.cssText = 'font-size:17px;font-weight:bold;color:#ffffff;text-align:center;margin-bottom:4px;letter-spacing:2px;text-shadow:0 1px 6px rgba(0,0,0,0.8);';
    var bbbg = document.createElement('div');
    bbbg.style.cssText = 'height:14px;background:rgba(0,0,0,0.7);border:2px solid #ff6a3a;border-radius:7px;overflow:hidden;';
    var bbfill = document.createElement('div');
    bbfill.style.cssText = 'width:100%;height:100%;background:linear-gradient(90deg,#ff6a3a,#ffd54f);';
    bbbg.appendChild(bbfill);
    bb.appendChild(bbl);
    bb.appendChild(bbbg);
    hud.appendChild(bb);

    state.hud = hud;
    return hud;
  }
  function barPill(label, color, fill) {
    var wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:2px;';
    var lb = document.createElement('div');
    lb.textContent = label;
    lb.style.cssText = 'font-size:11px;color:#cfebe2;font-weight:bold;letter-spacing:0.5px;';
    var bg = document.createElement('div');
    bg.style.cssText = 'width:104px;height:8px;background:rgba(0,0,0,0.5);border-radius:4px;overflow:hidden;border:1px solid rgba(255,255,255,0.3);';
    var f = document.createElement('div');
    f.style.cssText = 'width:' + (fill * 100) + '%;height:100%;background:' + color + ';border-radius:4px;';
    bg.appendChild(f);
    wrap.appendChild(lb); wrap.appendChild(bg);
    return wrap;
  }
  function elemGlyph(kind) {
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '14'); svg.setAttribute('height', '14');
    svg.style.cssText = 'stroke:#ffffff;stroke-width:2;fill:none;stroke-linecap:round;stroke-linejoin:round;';
    if (kind === 'leaf') {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M2,12 Q7,2 12,12 T2,12');
      svg.appendChild(p);
    } else if (kind === 'droplet') {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M7,2 Q2,7 7,12 Q12,7 7,2');
      svg.appendChild(p);
    } else if (kind === 'flame') {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M7,2 Q4,6 7,12 Q10,6 7,2');
      svg.appendChild(p);
    } else {
      var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'M5,5 L9,9 M9,5 L5,9 M7,2 L7,12');
      svg.appendChild(p);
    }
    return svg;
  }

  function buildPerson(opts) {
    opts = opts || {};
    var child = !!opts.child;
    var scale = opts.scale !== undefined ? opts.scale : (child ? rand(0.62, 0.75) : 1);
    var pickC = function (key, arr) { return opts[key] !== undefined ? opts[key] : pick(arr); };
    var tunic = pickC('tunic', TUNIC_COLORS);
    var skin = pickC('skin', SKIN_COLORS);
    var hairC = pickC('hairColor', HAIR_COLORS);
    var trouser = pickC('trouser', TUNIC_COLORS);
    var skirt = !!opts.skirt;
    var pose = opts.pose || 'idle';
    var hairStyle = opts.hair || pick(['cap', 'bun', 'ponytail', 'twintails', 'long', 'mohawk', 'bald', 'curly']);
    var hatStyle = opts.hat || pick(['none', 'wizard', 'straw', 'cap', 'hood', 'headband', 'flower']);
    var propStyle = opts.prop || pick(['none', 'basket', 'lantern', 'crate', 'staff', 'book', 'bouquet', 'satchel', 'jug']);

    var group = new THREE.Group();
    group.scale.set(scale, scale, scale);
    group.userData.limbs = {};
    group.userData.type = 'person';

    var bodyMat = mat(tunic);
    var skinMat = mat(skin, { smooth: true });
    var darkMat = mat(0x1a1a1a);
    var soleMat = mat(0x5d4037);
    var goldMat = mat(GOLD);
    var hairMat = mat(hairC);
    var eyeMat = mat(0x1a1a1a);
    var whiteMat = mat(0xf5f5f5);
    var highlightMat = mat(0xffffff);
    var cheekMat = mat(0xef7a9a, { transparent: true, opacity: 0.6 });

    var hipY = 0.72;
    var headY = 1.60;

    box(group, -0.18, 0.04, 0.02, 0.26, 0.16, 0.28, darkMat);
    box(group, 0.18, 0.04, 0.02, 0.26, 0.16, 0.28, darkMat);
    box(group, -0.18, 0.00, 0.02, 0.30, 0.06, 0.32, soleMat);
    box(group, 0.18, 0.00, 0.02, 0.30, 0.06, 0.32, soleMat);

    function makeLeg(x, color) {
      var pivot = new THREE.Group();
      pivot.position.set(x, hipY, 0);
      group.add(pivot);
      cyl(pivot, 0, -0.36, 0, 0.14, 0.105, 0.72, mat(color));
      return pivot;
    }
    var legLPivot, legRPivot;
    if (skirt) {
      cone(group, 0, hipY - 0.18, 0, 0.48, 0.62, mat(trouser));
      torus(group, 0, hipY + 0.40, 0, 0.49, 0.025, mat(0x3e3e3e));
      legLPivot = makeLeg(-0.16, pick(SKIN_COLORS));
      legRPivot = makeLeg(0.16, pick(SKIN_COLORS));
    } else {
      legLPivot = makeLeg(-0.18, trouser);
      legRPivot = makeLeg(0.18, trouser);
    }

    var torso = box(group, 0, hipY + 0.29, 0, 0.42, 0.58, 0.26, bodyMat);
    torus(group, 0, 1.27, 0, 0.23, 0.025, mat(0x222222));
    box(group, 0.26, 1.27, 0.14, 0.06, 0.06, 0.06, goldMat);

    if (opts.vest) {
      box(group, -0.13, 1.30, 0.14, 0.26, 0.42, 0.02, mat(pickC('vest', [0x3e3e3e, 0x5a4a3a])));
      box(group, 0.13, 1.30, 0.14, 0.26, 0.42, 0.02, mat(pickC('vest', [0x3e3e3e, 0x5a4a3a])));
    }
    if (opts.apron) {
      box(group, 0, 1.18, 0.16, 0.30, 0.52, 0.02, mat(0xf5e6ca));
      box(group, -0.08, 1.02, 0.17, 0.06, 0.06, 0.02, goldMat); // pocket
    }
    if (opts.robe) {
      cone(group, 0, 1.01, 0, 0.46, 0.72, mat(tunic));
      torus(group, 0, 1.01, 0, 0.47, 0.025, mat(0x3e3e3e));
    }
    if (opts.sash) {
      box(group, -0.09, 1.22, 0.14, 0.03, 0.42, 0.02, mat(0x8a2a2a), { rx: 0.25 });
    }
    torus(group, 0, 1.34, 0, 0.13, 0.025, mat(0x3e3e3e)); // collar
    if (opts.scarf) {
      torus(group, 0, 1.38, 0, 0.16, 0.03, mat(opts.scarfColor || 0xd94a4a));
      box(group, 0, 1.34, 0.16, 0.06, 0.42, 0.02, mat(opts.scarfColor || 0xd94a4a));
    }
    if (opts.buttons !== false) {
      for (var bi = 0; bi < 3; bi++) sph(group, 0, 1.30 - bi * 0.09, 0.145, 0.03, goldMat);
    }
    box(group, 0, 1.36, 0, 0.12, 0.14, 0.12, skinMat);
    var head = sph(group, 0, headY, 0, 0.21, skinMat, { smooth: true });

    var faceZ = 0.225;
    var eyeY = headY + 0.02;
    function eye(sx) {
      var ew = sph(group, sx, eyeY, faceZ, 0.085, whiteMat);
      ew.scale.set(1, 0.72, 0.55);
      var ir = sph(group, sx, eyeY, faceZ + 0.012, 0.042, eyeMat);
      ir.scale.set(1, 0.8, 0.5);
      var hi = sph(group, sx - 0.018, eyeY - 0.014, faceZ + 0.022, 0.014, highlightMat);
      hi.scale.set(1, 0.6, 0.5);
    }
    eye(-0.085); eye(0.085);
    box(group, -0.105, headY + 0.10, faceZ + 0.02, 0.05, 0.016, 0.006, mat(0x1a1a1a));
    box(group, 0.055, headY + 0.10, faceZ + 0.02, 0.05, 0.016, 0.006, mat(0x1a1a1a));
    cone(group, 0, headY - 0.02, faceZ + 0.04, 0.035, 0.10, skinMat, { rx: Math.PI / 2 });
    var mouth = box(group, 0, headY - 0.095, faceZ + 0.05, 0.09, 0.014, 0.006, mat(0x6a1a1a));
    mouth.rotation.z = 0.18;
    sph(group, -0.125, headY - 0.04, faceZ + 0.02, 0.05, cheekMat, { sx: 1, sy: 0.6, sz: 0.45 });
    sph(group, 0.125, headY - 0.04, faceZ + 0.02, 0.05, cheekMat, { sx: 1, sy: 0.6, sz: 0.45 });
    sph(group, -0.235, headY, 0, 0.05, skinMat, { smooth: true });
    sph(group, 0.235, headY, 0, 0.05, skinMat, { smooth: true });

    var hairTopY = headY + 0.17;
    if (hairStyle === 'cap') {
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
      cap.position.set(0, hairTopY, -0.02); cap.scale.set(1, 0.9, 0.85); group.add(cap);
      for (var fi = 0; fi < 4; fi++) box(group, -0.14 + fi * 0.07, headY + 0.10, faceZ - 0.02, 0.06, 0.09, 0.06, hairMat);
    } else if (hairStyle === 'bun') {
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
      cap.position.set(0, hairTopY, -0.02); cap.scale.set(1, 0.9, 0.85); group.add(cap);
      sph(group, 0, headY + 0.42, -0.12, 0.13, hairMat);
    } else if (hairStyle === 'ponytail') {
      var cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
      cap.position.set(0, hairTopY, -0.02); cap.scale.set(1, 0.9, 0.85); group.add(cap);
      cone(group, 0, headY + 0.10, -0.22, 0.075, 0.55, hairMat, { rx: -0.5 });
    } else if (hairStyle === 'twintails') {
      cone(group, -0.15, headY + 0.08, -0.15, 0.065, 0.5, hairMat, { rx: -0.3, rz: 0.2 });
      cone(group, 0.15, headY + 0.08, -0.15, 0.065, 0.5, hairMat, { rx: -0.3, rz: -0.2 });
    } else if (hairStyle === 'long') {
      box(group, 0, headY + 0.12, -0.10, 0.14, 0.72, 0.06, hairMat);
    } else if (hairStyle === 'mohawk') {
      for (var mi = 0; mi < 5; mi++) box(group, 0, headY + 0.14 + mi * 0.07, -0.08, 0.05, 0.06, 0.05, hairMat);
    } else if (hairStyle === 'curly') {
      for (var ci = 0; ci < 7; ci++) sph(group, rand(-0.16, 0.16), headY + 0.14 + rand(-0.04, 0.14), rand(-0.18, 0.02), rand(0.045, 0.07), hairMat, { smooth: true });
    }

    function makeArm(side, propMesh) {
      var sx = side === 'L' ? -1 : 1;
      var pivot = new THREE.Group();
      pivot.position.set(sx * 0.26, 1.28, 0);
      group.add(pivot);
      pivot.rotation.z = sx * 0.12;
      var upper = cyl(pivot, 0, -0.17, 0, 0.085, 0.065, 0.34, bodyMat);
      var forePivot = new THREE.Group();
      forePivot.position.set(0, -0.34, 0);
      pivot.add(forePivot);
      forePivot.rotation.x = -0.25;
      var fore = cyl(forePivot, 0, -0.15, 0, 0.065, 0.05, 0.30, skinMat);
      var hand = sph(forePivot, 0, -0.33, 0, 0.06, skinMat, { smooth: true });
      if (propMesh) { propMesh.position.set(0, -0.30, side * 0.08); fore.add(propMesh); }
      pivot.forePivot = forePivot;
      return pivot;
    }
    var armLPivot = makeArm('L');
    var armRPivot = makeArm('R');
    var foreLPivot = armLPivot.forePivot;
    var foreRPivot = armRPivot.forePivot;

    if (pose === 'carry') {
      var crate = box(null, 0, 0, 0, 0.22, 0.22, 0.22, texMat(getTex('wood'), 1, 1));
      makeArm('L', crate); makeArm('R', crate);
    }
    if (pose === 'staff') {
      var staff = groupStaff();
      staff.position.set(0, 0, 0);
      makeArm('R', staff);
    }
    if (pose === 'basket') {
      var basket = groupBasket();
      makeArm('L', basket);
    }
    if (pose === 'wave') {
      armRPivot.rotation.z = -0.9;
    }
    if (pose === 'jug') {
      var jug = groupJug();
      jug.position.set(0, -0.02, 0);
      armLPivot.add(jug);
    }

    if (hatStyle === 'wizard') {
      cone(group, 0, headY + 0.34, 0, 0.24, 0.62, hairMat);
      cyl(group, 0, headY + 0.04, 0, 0.30, 0.30, 0.05, mat(0x3e3e3e));
      sph(group, 0, headY + 0.34, 0, 0.06, goldMat);
    } else if (hatStyle === 'straw') {
      cyl(group, 0, headY + 0.10, 0, 0.32, 0.32, 0.05, mat(0xd4a35a));
      var dome = new THREE.Mesh(new THREE.SphereGeometry(0.20, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd4a35a));
      dome.position.set(0, headY + 0.20, 0); dome.scale.set(1, 0.6, 0.9); group.add(dome);
    } else if (hatStyle === 'cap') {
      var ch = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
      ch.position.set(0, headY + 0.18, -0.04); ch.scale.set(1, 0.7, 0.85); group.add(ch);
      box(group, 0, headY + 0.08, -0.04, 0.40, 0.06, 0.10, mat(0x3e3e3e));
    } else if (hatStyle === 'hood') {
      cone(group, 0, headY + 0.20, 0, 0.26, 0.45, mat(tunic));
      cone(group, 0, headY + 0.02, 0, 0.22, 0.42, mat(tunic), { rx: 0.1 });
    } else if (hatStyle === 'headband') {
      torus(group, 0, headY + 0.20, 0, 0.22, 0.025, mat(0x222222));
      sph(group, 0, headY + 0.20, -0.22, 0.05, goldMat);
    } else if (hatStyle === 'flower') {
      torus(group, 0, headY + 0.20, 0, 0.22, 0.025, mat(0x3e3e3e));
      sph(group, -0.11, headY + 0.20, -0.18, 0.05, mat(0xef4a7a), { smooth: true });
      sph(group, 0.11, headY + 0.20, -0.18, 0.05, mat(0xef4a7a), { smooth: true });
      sph(group, 0, headY + 0.20, -0.22, 0.05, mat(0xef4a7a), { smooth: true });
    }

    if (propStyle === 'basket' && pose !== 'basket') {
      var b = groupBasket();
      b.position.set(0.22, 1.05, 0.14);
      group.add(b);
    }
    if (propStyle === 'lantern') {
      var lan = groupLantern();
      lan.position.set(-0.24, 1.18, 0.12);
      group.add(lan);
    }
    if (propStyle === 'book') {
      var bk = groupBook();
      bk.position.set(0.20, 1.00, 0.14);
      group.add(bk);
    }
    if (propStyle === 'bouquet') {
      var bo = groupBouquet();
      bo.position.set(0.18, 1.02, 0.14);
      group.add(bo);
    }
    if (propStyle === 'satchel') {
      box(group, -0.26, 0.95, 0.18, 0.14, 0.20, 0.10, mat(0x5d4037));
      box(group, -0.22, 1.08, 0.20, 0.03, 0.18, 0.02, mat(0x3e3e3e)); // strap
    }
    if (propStyle === 'fishing') {
      var rod = box(null, 0, 0, 0, 0.015, 0.9, 0.015, mat(0x3e3e3e));
      rod.position.set(0.22, 1.10, 0.10); rod.rotation.z = 0.6; group.add(rod);
    }

    blobShadow(group, 0, 0, 0.45, 0.28);
    group.userData.limbs = {
      armL: armLPivot, armR: armRPivot,
      foreL: foreLPivot, foreR: foreRPivot,
      legL: legLPivot, legR: legRPivot,
      head: head, body: torso
    };
    return group;

    function groupStaff() {
      var g = new THREE.Group();
      cyl(g, 0, 0, 0, 0.035, 0.03, 1.1, mat(0x5d4037));
      sph(g, 0, -0.58, 0, 0.10, mat(0x6fd3c8));
      torus(g, 0, -0.58, 0, 0.12, 0.03, goldMat, { rx: 0 });
      return g;
    }
    function groupBasket() {
      var g = new THREE.Group();
      cone(g, 0, 0, 0, 0.16, 0.42, mat(0x8d6a4a));
      torus(g, 0, -0.24, 0, 0.18, 0.03, mat(0x5d4037), { rx: 0 });
      sph(g, 0, -0.12, 0.14, 0.05, mat(0xff6a6a), { smooth: true });
      sph(g, 0.05, -0.12, 0.10, 0.05, mat(0xf4d03f), { smooth: true });
      return g;
    }
    function groupLantern() {
      var g = new THREE.Group();
      box(g, 0, 0, 0, 0.08, 0.16, 0.08, mat(0x3e3e3e));
      sph(g, 0, -0.10, 0, 0.07, mat(0xffd54f));
      torus(g, 0, -0.10, 0, 0.09, 0.02, mat(0xb88a2a));
      return g;
    }
    function groupBook() {
      var g = new THREE.Group();
      box(g, -0.06, 0, 0, 0.12, 0.05, 0.14, mat(0x5a3a2a));
      box(g, 0.06, 0, 0.04, 0.12, 0.05, 0.10, mat(0x6a4a32), { rx: 0.5 });
      return g;
    }
    function groupBouquet() {
      var g = new THREE.Group();
      cone(g, 0, 0, 0, 0.06, 0.22, mat(0x3e3e3e));
      sph(g, 0, -0.14, 0, 0.055, mat(0xef4a7a), { smooth: true });
      sph(g, -0.05, -0.14, 0.04, 0.055, mat(0xf4d03f), { smooth: true });
      sph(g, 0.05, -0.14, 0.04, 0.055, mat(0xef4a7a), { smooth: true });
      return g;
    }
    function groupJug() {
      var g = new THREE.Group();
      sph(g, 0, 0, 0, 0.13, mat(0x8da9c4));
      cyl(g, 0, 0.17, 0, 0.045, 0.045, 0.14, mat(0x6b8a9a));
      return g;
    }
  }

  function buildHero() {
    var scale = 2.0; // ~3.5 units tall
    var group = new THREE.Group();
    group.scale.set(scale, scale, scale);
    group.userData.limbs = {};
    group.userData.type = 'hero';

    var skinMat = mat(0xf0c8a0, { smooth: true });
    var hairMat = mat(0x1f8a80);
    var goldMat = mat(GOLD);
    var steelMat = mat(0xcfdce8);
    var whiteMat = mat(0xf7fbfc);
    var tealMat = mat(0x4fd1c5);
    var darkMat = mat(0x1a1a1a);

    var hipY = 0.72;
    var headY = 1.62;

    cyl(group, -0.14, 0.36, 0, 0.085, 0.10, 0.72, whiteMat);
    cyl(group, 0.14, 0.36, 0, 0.085, 0.10, 0.72, whiteMat);
    box(group, -0.14, 0.05, 0.06, 0.17, 0.10, 0.30, tealMat);
    box(group, 0.14, 0.05, 0.06, 0.17, 0.10, 0.30, tealMat);
    cyl(group, -0.14, 0.78, 0, 0.075, 0.085, 0.24, skinMat);
    cyl(group, 0.14, 0.78, 0, 0.075, 0.085, 0.24, skinMat);

    cone(group, 0, hipY - 0.05, 0, 0.40, 0.55, mat(0x2a9d8f));
    cone(group, 0, hipY + 0.35, 0, 0.32, 0.45, whiteMat);

    box(group, 0, hipY + 0.62, 0, 0.34, 0.42, 0.22, tealMat);
    box(group, 0, hipY + 0.62, 0.13, 0.30, 0.42, 0.02, whiteMat); // front panel

    sph(group, -0.24, hipY + 0.92, 0, 0.11, whiteMat);
    sph(group, 0.24, hipY + 0.92, 0, 0.11, whiteMat);
    box(group, -0.30, hipY + 0.62, 0, 0.06, 0.42, 0.10, tealMat);
    box(group, 0.30, hipY + 0.62, 0, 0.06, 0.42, 0.10, tealMat);

    torus(group, 0, hipY + 1.02, 0, 0.24, 0.03, goldMat);
    sph(group, 0, hipY + 1.02, 0.15, 0.055, mat(0x6fd3c8), { smooth: true });

    var armLPivot = new THREE.Group(); armLPivot.position.set(-0.24, hipY + 0.95, 0); group.add(armLPivot);
    cyl(armLPivot, 0, -0.17, 0, 0.07, 0.055, 0.34, skinMat);
    var forePivotL = new THREE.Group(); forePivotL.position.set(0, -0.34, 0); armLPivot.add(forePivotL);
    cyl(forePivotL, 0, -0.15, 0, 0.055, 0.045, 0.30, skinMat);
    sph(forePivotL, 0, -0.33, 0, 0.055, skinMat, { smooth: true });

    var armRPivot = new THREE.Group(); armRPivot.position.set(0.24, hipY + 0.95, 0); group.add(armRPivot);
    cyl(armRPivot, 0, -0.17, 0, 0.07, 0.055, 0.34, skinMat);
    var forePivotR = new THREE.Group(); forePivotR.position.set(0, -0.34, 0); armRPivot.add(forePivotR);
    cyl(forePivotR, 0, -0.15, 0, 0.055, 0.045, 0.30, skinMat);
    sph(forePivotR, 0, -0.33, 0, 0.055, skinMat, { smooth: true });
    armRPivot.rotation.z = -2.5;
    armLPivot.rotation.z = 0.85;
    forePivotL.rotation.x = -0.5;
    forePivotR.rotation.x = -0.2;

    var sword = new THREE.Group();
    box(sword, 0, 0, 0, 0.07, 1.05, 0.05, steelMat);
    box(sword, 0, -0.50, 0, 0.16, 0.14, 0.06, goldMat); // guard
    sph(sword, 0, -0.62, 0, 0.05, mat(0x4fd1c5)); // gem
    sword.position.set(0, -0.35, 0.05);
    forePivotR.add(sword);

    box(group, 0, hipY + 1.08, 0.12, 0.10, 0.55, 0.04, mat(0xd94a4a), { rx: -0.4 });

    box(group, 0, hipY + 1.18, 0, 0.12, 0.14, 0.12, skinMat);
    var head = sph(group, 0, headY, 0, 0.24, skinMat, { smooth: true });

    var cap = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), hairMat);
    cap.position.set(0, headY + 0.10, -0.04); cap.scale.set(1, 0.9, 0.85); group.add(cap);
    for (var fi = 0; fi < 4; fi++) box(group, -0.15 + fi * 0.07, headY + 0.14, 0.20, 0.06, 0.07, 0.06, hairMat);
    cone(group, -0.32, headY + 0.05, -0.06, 0.10, 0.85, hairMat, { rx: -0.35, rz: 0.25 });
    cone(group, 0.32, headY + 0.05, -0.06, 0.10, 0.85, hairMat, { rx: -0.35, rz: -0.25 });
    torus(group, -0.34, headY - 0.55, -0.06, 0.04, 0.018, goldMat, { rx: 0.3 });
    torus(group, 0.34, headY - 0.55, -0.06, 0.04, 0.018, goldMat, { rx: 0.3 });

    var faceZ = 0.235, eyeY = headY + 0.03;
    function eye(sx) {
      var ew = sph(group, sx, eyeY, faceZ, 0.085, mat(0xf5f5f5));
      ew.scale.set(1, 0.75, 0.55);
      var ir = sph(group, sx, eyeY, faceZ + 0.014, 0.070, mat(0x0f4c5c));
      ir.scale.set(1, 0.8, 0.5);
      var hi = sph(group, sx - 0.022, eyeY - 0.016, faceZ + 0.026, 0.016, mat(0xffffff));
      hi.scale.set(1, 0.6, 0.5);
    }
    eye(-0.095); eye(0.095);
    box(group, -0.115, headY + 0.115, faceZ + 0.02, 0.06, 0.018, 0.006, mat(0x1a1a1a));
    box(group, 0.055, headY + 0.115, faceZ + 0.02, 0.06, 0.018, 0.006, mat(0x1a1a1a));
    cone(group, 0, headY - 0.01, faceZ + 0.05, 0.04, 0.11, skinMat, { rx: Math.PI / 2 });
    var mouth = box(group, 0, headY - 0.105, faceZ + 0.06, 0.12, 0.02, 0.006, mat(0xb84a5a));
    mouth.rotation.z = 0.2;
    sph(group, -0.135, headY - 0.035, faceZ + 0.03, 0.045, mat(0xef7a9a, { transparent: true, opacity: 0.55 }), { sx: 1, sy: 0.6, sz: 0.45 });
    sph(group, 0.135, headY - 0.035, faceZ + 0.03, 0.045, mat(0xef7a9a, { transparent: true, opacity: 0.55 }), { sx: 1, sy: 0.6, sz: 0.45 });
    sph(group, -0.245, headY, 0, 0.05, skinMat, { smooth: true });
    sph(group, 0.245, headY, 0, 0.05, skinMat, { smooth: true });

    blobShadow(group, 0, 0, 0.55, 0.32);
    group.userData.limbs = { armL: armLPivot, armR: armRPivot, legL: null, legR: null, head: head, body: group };
    return group;
  }

  function buildCompanion() {
    var group = new THREE.Group();
    group.userData.type = 'companion';
    var whiteMat = mat(0xf7fbfc, { smooth: true });
    var tealMat = mat(0x4fd1c5);
    var pinkMat = mat(0xef7a9a, { smooth: true });
    var goldMat = mat(GOLD);
    var glowMat = mat(0x6fd3c8, { emissive: 0x6fd3c8, emissiveIntensity: 1.2 });

    sph(group, 0, 0.5, 0, 0.42, whiteMat); // body
    cone(group, -0.22, 0.78, 0, 0.13, 0.30, tealMat, { rx: -0.4, z: -0.2 }); // ear L
    cone(group, 0.22, 0.78, 0, 0.13, 0.30, tealMat, { rx: -0.4, z: 0.2 }); // ear R
    sph(group, -0.22, 0.80, 0, 0.045, pinkMat, { smooth: true }); // inner L
    sph(group, 0.22, 0.80, 0, 0.045, pinkMat, { smooth: true }); // inner R
    var eyeL = sph(group, -0.13, 0.56, 0.34, 0.09, mat(0xf5f5f5));
    eyeL.scale.set(1, 0.8, 0.55);
    sph(group, -0.13, 0.56, 0.355, 0.055, mat(0x14323a));
    var eyeR = sph(group, 0.13, 0.56, 0.34, 0.09, mat(0xf5f5f5));
    eyeR.scale.set(1, 0.8, 0.55);
    sph(group, 0.13, 0.56, 0.355, 0.055, mat(0x14323a));
    box(group, 0, 0.46, 0.36, 0.05, 0.012, 0.006, mat(0x6a1a1a));
    sph(group, -0.10, 0.50, 0.32, 0.05, mat(0xef7a9a, { transparent: true, opacity: 0.8 }), { sx: 1, sy: 0.6, sz: 0.45 });
    sph(group, 0.10, 0.50, 0.32, 0.05, mat(0xef7a9a, { transparent: true, opacity: 0.8 }), { sx: 1, sy: 0.6, sz: 0.45 });
    var halo = torus(group, 0, 1.02, 0, 0.20, 0.03, goldMat, { rx: Math.PI / 2 - 0.35 });
    cone(group, -0.34, 0.52, 0, 0.09, 0.22, whiteMat, { rx: -0.3, z: -0.3 });
    cone(group, 0.34, 0.52, 0, 0.09, 0.22, whiteMat, { rx: -0.3, z: 0.3 });
    sph(group, -0.30, 0.52, 0, 0.04, whiteMat, { smooth: true });
    sph(group, 0.30, 0.52, 0, 0.04, whiteMat, { smooth: true });
    torus(group, 0, 0.52, 0, 0.10, 0.025, tealMat);
    box(group, 0, 0.44, 0.10, 0.05, 0.22, 0.04, tealMat);
    sph(group, 0, 0.22, 0.28, 0.09, glowMat);

    group.userData.halo = halo;
    group.userData.body = group;
    blobShadow(group, 0, 0, 0.4, 0.4);
    return group;
  }

  function addWalker(person, pathPoints, speed, phase) {
    if (!person || !pathPoints) return null;
    var w = {
      obj: person,
      path: pathPoints,
      speed: speed !== undefined ? speed : 1.0,
      phase: phase !== undefined ? phase : rand(0, Math.PI * 2),
      dist: rand(0, 6),
      loop: true
    };
    state.walkers.push(w);
    state.anim.push(function (t) {
      var L = person.userData.limbs;
      if (!L) return;
      var sway = Math.sin(t * 2 + w.phase) * 0.05;
      if (L.body) L.body.rotation.z = sway;
      if (L.head) L.head.rotation.z = sway * 0.5;
    });
    return w;
  }

  function reseedForMode(mode) {
    var seeds = { cover: 1414, town: 1515, map: 1616, inventory: 1717, boss: 1818 };
    reseed(seeds[mode] || 1515);
  }

  function disposeGroup(g) {
    if (!g) return;
    g.traverse(function (o) { if (o.geometry) o.geometry.dispose(); });
    if (g.parent) g.parent.remove(g);
  }

  function beam(parent, x1, y1, z1, x2, y2, z2, r, material) {
    var dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    var len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    if (len < 0.0001) return null;
    var m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), material);
    m.position.set((x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
    m.castShadow = true; m.receiveShadow = true;
    if (parent) parent.add(m);
    return m;
  }

  function triGeo(ax, ay, az, bx, by, bz, cx, cy, cz) {
    var g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([ax, ay, az, bx, by, bz, cx, cy, cz], 3));
    g.computeVertexNormals();
    return g;
  }

  function flagMesh(color) {
    return new THREE.Mesh(triGeo(0, 0, 0, -0.24, -0.36, 0, 0.24, -0.36, 0), mat(color, { flatShading: false }));
  }

  function texRepeat(texture, rx, ry) {
    var t = texture.clone();
    t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry); t.needsUpdate = true;
    return t;
  }

  function buildStage(mode) {
    if (!mode) mode = 'town';
    reseedForMode(mode);
    if (state.group) disposeGroup(state.group);
    state.group = new THREE.Group();
    state.group.name = 'v14-stage';
    if (state.scene) state.scene.add(state.group);
    state.anim.length = 0;
    state.walkers.length = 0;
    state.waterMats.length = 0;
    state.foamMats.length = 0;
    state.people.length = 0;
    state.time = 0;
    if (mode === 'boss') {
      buildSky();
      buildLights();
      buildBossArena();
      buildBoss();
      placeTrafficBoss();
      return state.group;
    }
    buildSky();
    buildLights();
    buildMeadow();
    buildPlaza();
    buildStalls();
    buildHouses();
    buildRiver();
    buildBridge();
    buildBoats();
    buildBackdrop();
    placeTraffic(mode);
    return state.group;
  }

  function buildBackdrop() {
    var stoneMat = mat(0xa8a296);
    var tealRoof = mat(0x3a8fa0);
    var goldMat = mat(GOLD);
    var wood = texMat(getTex('wood'), 2, 1);
    // Castle
    var castle = new THREE.Group();
    castle.position.set(24, 0, -62);
    castle.scale.setScalar(0.62);
    state.group.add(castle);
    sph(castle, 0, -4, 0, 1, mat(0x5d8a3e), { sx: 26, sy: 8, sz: 26, castShadow: false, receiveShadow: true });
    box(castle, 0, 6, 0, 40, 12, 40, texMat(getTex('stone'), 3, 3), { receiveShadow: true });
    for (var ci = -19; ci <= 19; ci += 3) {
      box(castle, ci, 13.2, 20, 2.0, 1.6, 2.0, stoneMat);
      box(castle, ci, 13.2, -20, 2.0, 1.6, 2.0, stoneMat);
      box(castle, 20, 13.2, ci, 2.0, 1.6, 2.0, stoneMat);
      box(castle, -20, 13.2, ci, 2.0, 1.6, 2.0, stoneMat);
    }
    box(castle, 0, 3.5, 20.1, 6, 7, 0.6, mat(0x1a1a1a));
    for (var pi = -2; pi <= 2; pi++) box(castle, pi * 1.2, 3.5, 20.05, 0.18, 7, 0.18, mat(0x3e3e3e));
    box(castle, 0, 12, 0, 14, 24, 14, texMat(getTex('stone'), 3, 3));
    for (var ti = 0; ti < 4; ti++) {
      var tx = (ti % 2 === 0 ? 1 : -1) * 18;
      var tz = (ti < 2 ? 1 : -1) * 18;
      cyl(castle, tx, 10, tz, 3, 3, 20, texMat(getTex('stone'), 3, 3));
      cone(castle, tx, 21.5, tz, 3.6, 4.5, tealRoof);
      sph(castle, tx, 26.2, tz, 0.4, goldMat);
    }
    for (var wi = 0; wi < 12; wi++) {
      var pane = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 1.0 }));
      pane.position.set(rand(-16, 16), rand(5, 18), 19.9);
      castle.add(pane);
    }
    var banners = [];
    for (var bi = 0; bi < 6; bi++) {
      var bg = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.2), mat(0x3a8fa0));
      bg.position.set(-15 + bi * 6, 14, 19.9);
      castle.add(bg); banners.push(bg);
    }
    state.anim.push(function (t) { for (var i = 0; i < banners.length; i++) banners[i].rotation.y = Math.sin(t * 1.5 + i) * 0.12; });
    var flag = new THREE.Mesh(triGeo(0, 0, 0, -1.2, -1.8, 0, 1.2, -1.8, 0), mat(0xd94a4a));
    flag.position.set(0, 26, 0); castle.add(flag);
    state.anim.push(function (t) { flag.rotation.z = Math.sin(t * 3) * 0.25; });
    var streak = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 14), new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    streak.rotation.x = -Math.PI / 2; streak.position.set(18, 0.13, -20.5); state.group.add(streak);

    // Windmill
    var wm = new THREE.Group(); wm.position.set(-27, 0, -44); wm.scale.setScalar(0.8); state.group.add(wm);
    cyl(wm, 0, 5, 0, 2.6, 3.4, 10, stoneMat);
    cone(wm, 0, 11.2, 0, 3.2, 3.4, mat(0x7a5a3a));
    var bladeGroup = new THREE.Group(); bladeGroup.position.set(0, 10.6, 3.4); wm.add(bladeGroup);
    for (var b = 0; b < 4; b++) {
      var ang = b * Math.PI / 2;
      box(bladeGroup, Math.cos(ang) * 1.6, 0, Math.sin(ang) * 1.6, 3.2, 0.18, 0.35, mat(0x8d6a4a), { ry: ang });
    }
    state.anim.push(function (t) { bladeGroup.rotation.z = t * 1.2; });
    box(wm, 0, 1.6, 3.0, 1.6, 2.4, 0.4, mat(0x5d4037));
    box(wm, -1.4, 6.5, 2.9, 0.9, 1.1, 0.2, mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 0.7 }));
    box(wm, 1.4, 6.5, 2.9, 0.9, 1.1, 0.2, mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 0.7 }));
    torus(wm, 0, 8.0, 0, 3.0, 0.18, wood, { rx: Math.PI / 2 });

    // Mountains
    var mCols = [0x4a6fa5, 0x3d5f8f, 0x5a7fb5, 0x6b8fc5, 0x3a5080, 0x7a9fd5, 0x2e4a75];
    var mHeights = [34, 22, 40, 28, 36, 19, 44];
    for (var mi = 0; mi < 7; mi++) {
      var mz = -92 - mi * 4 + (mi % 2) * 6;
      var mx = -58 + mi * 19 + (mi % 3) * 4;
      var mh = mHeights[mi];
      var r = 11 + (mi % 4) * 3;
      cone(state.group, mx, mh / 2 - 6, mz, r, mh, mat(mCols[mi % mCols.length], { flatShading: true, emissive: 0x16283f, emissiveIntensity: 0.35 }));
      var capH = Math.min(4.0, mh * 0.14);
      var capR = r * 0.2;
      cone(state.group, mx, mh - 6 - 0.4 + capH / 2, mz, capR, capH, mat(0xe2eef8, { flatShading: true }));
      // tree line band
      for (var tl = 0; tl < 6; tl++) {
        var ta = (tl / 6) * Math.PI * 2;
        cone(state.group, mx + Math.cos(ta) * (r * 0.7), 4, mz + Math.sin(ta) * (r * 0.7), 1.2, 3.5, mat(0x2e6b3a));
      }
    }

    // Pines 44
    for (var pi2 = 0; pi2 < 44; pi2++) {
      var px = (pi2 % 2 === 0 ? 1 : -1) * (27 + Math.floor(pi2 / 2) * 1.8);
      var pz = -18 - (pi2 * 1.05);
      if (pz < -64) pz = -64 + (pi2 % 5);
      cyl(state.group, px, 1.2, pz, 0.25, 0.35, 2.4, mat(0x5d4037));
      for (var k = 0; k < 3; k++) cone(state.group, px, 2.6 + k * 1.6, pz, 2.2 - k * 0.5, 2.0, mat(0x2e6b3a));
    }
    // Round trees 16
    var greens = [0x57b34d, 0x6cc25e, 0x47a047, 0x7cc96e];
    for (var ri = 0; ri < 16; ri++) {
      var rx = (ri % 2 === 0 ? 1 : -1) * (17 + (ri % 5) * 3);
      var rz = -2 - (ri % 6) * 4;
      sph(state.group, rx, 3.0, rz, 1.35, mat(greens[ri % greens.length]), { smooth: true });
      cyl(state.group, rx, 1.5, rz, 0.2, 0.25, 3.0, mat(0x5d4037));
      sph(state.group, rx + 0.65, 3.25, rz + 0.45, 0.7, mat(0xef7a9a), { smooth: true });
    }
    // bushes + rocks
    for (var bu = 0; bu < 30; bu++) {
      var bx = rand(-55, 55);
      var bz = rand(-30, 5);
      if (bx * bx + (bz + 4.5) * (bz + 4.5) < 140) bx = (bx >= 0 ? 1 : -1) * (15 + Math.abs(bx) % 18);
      sph(state.group, bx, 0.35, bz, 0.45, mat(0x4f7a35), { smooth: true, castShadow: false });
    }
    for (var ro = 0; ro < 24; ro++) {
      var dodec = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.4, 1.0), 0), mat(0x8a8578));
      dodec.position.set(rand(-60, 60), 0.3, rand(-40, 5)); dodec.scale.set(1, 0.6, 0.9);
      state.group.add(dodec);
    }

    // Particles petals
    var petalGeo = new THREE.BufferGeometry();
    var petalPos = [];
    for (var ppi = 0; ppi < 240; ppi++) petalPos.push(rand(-25, 25), rand(0.5, 8), rand(-25, 5));
    petalGeo.setAttribute('position', new THREE.Float32BufferAttribute(petalPos, 3));
    var petalMat = new THREE.PointsMaterial({ color: 0xffd9ec, map: getTex('sun-glow'), size: 0.4, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    var petals = new THREE.Points(petalGeo, petalMat);
    state.group.add(petals);
    var basePetals = petalPos.slice();
    state.anim.push(function (t) {
      var arr = petals.geometry.attributes.position.array;
      for (var i = 0; i < 240; i++) {
        arr[i * 3] = basePetals[i * 3] + Math.sin(t * 0.6 + i) * 0.6;
        arr[i * 3 + 1] = basePetals[i * 3 + 1] - ((t * 0.3 + i * 0.1) % 8);
        if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] += 8;
        arr[i * 3 + 2] = basePetals[i * 3 + 2] + Math.cos(t * 0.4 + i) * 0.4;
      }
      petals.geometry.attributes.position.needsUpdate = true;
    });

    // Butterflies
    for (var bf = 0; bf < 6; bf++) {
      var bGroup = new THREE.Group();
      var wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.25), mat(0xff8ac8, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      var wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.25), mat(0xff8ac8, { side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
      wingL.position.set(-0.18, 0, 0); wingR.position.set(0.18, 0, 0);
      bGroup.add(wingL); bGroup.add(wingR);
      var bx0 = rand(-15, 15), by0 = rand(1.5, 4), bz0 = rand(-12, 2);
      bGroup.position.set(bx0, by0, bz0);
      state.group.add(bGroup);
      (function (bg, wl, wr, x0, y0, z0, ph) {
        state.anim.push(function (t) {
          bg.position.x = x0 + Math.sin(t * 0.7 + ph) * 4;
          bg.position.y = y0 + Math.sin(t * 1.1 + ph) * 1.2;
          bg.position.z = z0 + Math.cos(t * 0.5 + ph) * 3;
          wl.rotation.y = Math.sin(t * 12 + ph) * 0.9;
          wr.rotation.y = -Math.sin(t * 12 + ph) * 0.9;
        });
      })(bGroup, wingL, wingR, bx0, by0, bz0, bf);
    }
  }

  function townBridgeY(z) { return 2.0 * Math.sin(Math.PI * (-12.5 - z) / 18.0); }

  function crowdSpot(x, z, minD, occupied) {
    if (x < -13 || x > 13 || z < -13.5 || z > 3.5) return false;
    var dx = x + 3.5, dz = z + 5;
    if (dx * dx + dz * dz < 12) return false;
    dx = x + 6.4; dz = z - 3.0;
    if (dx * dx + dz * dz < 3.2) return false;
    dx = x + 4.9; dz = z - 3.4;
    if (dx * dx + dz * dz < 2.2) return false;
    if (x > -1.5 && x < 7.5 && z < -11.0) return false;
    for (var i = 0; i < occupied.length; i++) {
      var ox = occupied[i].x, oz = occupied[i].z;
      var ddx = ox - x, ddz = oz - z;
      if (ddx * ddx + ddz * ddz < minD * minD) return false;
    }
    return true;
  }

  function addCrowdPerson(x, z, ry, opts, occupied, minD) {
    if (!crowdSpot(x, z, minD || 1.5, occupied)) return null;
    var p = buildPerson(opts || {});
    p.position.set(x, 0, z);
    p.rotation.y = ry;
    state.group.add(p);
    occupied.push({ x: x, z: z });
    return p;
  }

  function addChatPair(x1, z1, x2, z2, opts1, opts2, occupied) {
    addCrowdPerson(x1, z1, Math.atan2(x2 - x1, z2 - z1), opts1 || {}, occupied, 1.5);
    addCrowdPerson(x2, z2, Math.atan2(x1 - x2, z1 - z2), opts2 || {}, occupied, 1.5);
  }

  function addChatGroup(cx, cz, n, spread, occupied) {
    var placed = 0;
    for (var i = 0; i < n * 6 && placed < n; i++) {
      var a = (i / Math.max(1, n)) * Math.PI * 2 + rand(-0.35, 0.35);
      var r = spread * (0.55 + rand(0.0, 0.8));
      var x = cx + Math.cos(a) * r;
      var z = cz + Math.sin(a) * r;
      if (addCrowdPerson(x, z, Math.atan2(cx - x, cz - z), { scale: rand(0.95, 1.1), child: chance(0.14) }, occupied, 1.15)) placed++;
    }
    return placed;
  }

  function addVendor(x, z, ry, occupied) {
    return addCrowdPerson(x, z, ry, {
      prop: pick(['basket', 'jug', 'staff', 'satchel', 'book']),
      pose: pick(['idle', 'wave', 'carry'])
    }, occupied, 1.4);
  }

  function addPathWalker(points, speed, phase, opts) {
    var p = buildPerson(opts || {});
    p.userData.type = 'pedestrian';
    state.group.add(p);
    addWalker(p, points, speed, phase);
    return p;
  }

  function placeTraffic(mode) {
    mode = mode || 'town';
    var hero = buildHero();
    var companion = buildCompanion();
    if (mode === 'cover') {
      hero.position.set(-2.6, 0, 3.4); hero.rotation.y = 0.15;
      companion.position.set(-0.1, 2.0, 3.6); companion.scale.setScalar(1.2);
      state.group.add(hero); state.group.add(companion);
       for (var i = 0; i < 4; i++) {
         var p = buildPerson({ scale: rand(1.1, 1.3) });
         var cx = rand(-12, 12), cz = rand(-10, -2);
         p.position.set(cx, 0, cz); p.rotation.y = rand(0, Math.PI * 2);
         state.group.add(p);
       }
      for (var i = 0; i < 10; i++) {
        var p = buildPerson({ scale: rand(0.95, 1.1), child: chance(0.2) });
        var x = rand(-9, 9), z = rand(-14, -4);
        p.position.set(x, 0, z); state.group.add(p);
        addWalker(p, [[x, 0.05, z], [x + rand(-4, 4), 0.05, z + rand(-3, 3)]], 0.7, i + 10);
      }
      for (var i = 0; i < 3; i++) {
        var p = buildPerson({ scale: rand(0.85, 0.95) });
        p.position.set(3, 1.9 - Math.abs(i - 1) * 0.5, -16 - i * 3); state.group.add(p);
      }
      for (var i = 0; i < 3; i++) {
        var p = buildPerson({ pose: 'wave', prop: 'basket' });
        var sp = [[11, -4], [13.5, -9], [-11, -5]][i];
        p.position.set(sp[0] + 1.4, 0, sp[1]); p.rotation.y = Math.PI; state.group.add(p);
      }
      var bankP = buildPerson({ child: false });
      bankP.position.set(-4, 0, -14); bankP.rotation.y = Math.PI / 2; state.group.add(bankP);
      var bankChild = buildPerson({ child: true });
      bankChild.position.set(-2.5, 0, -14); bankChild.rotation.y = Math.PI / 2 + 0.3; state.group.add(bankChild);
    } else {
      hero.position.set(-6.4, 0, 3.0); hero.scale.setScalar(0.82); hero.rotation.y = 0.3;
      companion.position.set(-4.9, 1.8, 3.4); companion.scale.setScalar(1.0);
      state.group.add(hero); state.group.add(companion);
      var occupied = [{ x: -6.4, z: 3.0 }, { x: -4.9, z: 3.4 }];
      addChatPair(-1.1, -2.1, -2.9, -3.0,
        { scale: rand(0.98, 1.08), child: chance(0.25), prop: pick(['none', 'bouquet']) },
        { scale: rand(0.62, 0.75), child: true, prop: pick(['none', 'basket']) }, occupied);
      addChatPair(3.9, -1.3, 5.6, -1.9,
        { scale: rand(0.95, 1.1) }, { scale: rand(0.9, 1.05), prop: pick(['lantern', 'book']) }, occupied);
      addChatGroup(6.6, -5.6, 3, 1.9, occupied);
      addChatPair(-5.2, -7.2, -7.0, -8.0,
        { scale: rand(0.95, 1.08) }, { scale: rand(0.9, 1.0), prop: pick(['none', 'satchel']) }, occupied);
      addChatGroup(-2.0, -9.5, 2, 1.4, occupied);
      addVendor(12.7, -2.2, Math.atan2(11 - 12.7, -4 + 2.2), occupied);
      addVendor(15.3, -6.9, Math.atan2(13.5 - 15.3, -9 + 6.9), occupied);
      addVendor(-12.7, -2.2, Math.atan2(-11 + 12.7, -5 + 2.2), occupied);
      addVendor(-15.3, -6.9, Math.atan2(-13.5 + 15.3, -10 + 6.9), occupied);
      addVendor(12.6, -11.4, Math.atan2(10 - 12.6, -12.5 + 11.4), occupied);
      addVendor(-12.6, -11.4, Math.atan2(-10 + 12.6, -12.5 + 11.4), occupied);
      var scatterPlaced = 0;
      for (var s = 0; s < 140 && scatterPlaced < 16; s++) {
        var x = rand(-11.5, 11.5), z = rand(-12.5, 2.5);
        if (addCrowdPerson(x, z, rand(0, Math.PI * 2), {
          scale: rand(0.92, 1.15),
          child: chance(0.14),
          prop: pick(['none', 'basket', 'lantern', 'book', 'satchel', 'jug']),
          pose: pick(['idle', 'idle', 'wave', 'carry'])
        }, occupied, 1.75)) scatterPlaced++;
      }
      addPathWalker([[-1.0, 0.05, 0.5], [3.5, 0.05, -6.0], [3, 0.05, -13.0]], 0.95, rand(0, 6), { scale: rand(0.98, 1.08) });
      addPathWalker([[0.5, 0.05, 1.0], [-5.5, 0.05, -4.5], [-10.5, 0.05, -7.0]], 0.85, rand(0, 6), { scale: rand(0.95, 1.08) });
      addPathWalker([[2.0, 0.05, -1.0], [7.5, 0.05, -5.5], [11.0, 0.05, -8.0]], 1.0, rand(0, 6), { scale: rand(0.95, 1.1) });
      addPathWalker([[-2.5, 0.05, -7.0], [-8.0, 0.05, -10.5], [-12.0, 0.05, -14.0]], 0.8, rand(0, 6), { scale: rand(0.9, 1.05) });
      addPathWalker([[1.0, 0.05, -15.0], [4.0, 0.05, -21.0], [8.0, 0.05, -28.0]], 0.9, rand(0, 6), { scale: rand(0.95, 1.08) });
      var bankA = buildPerson({ scale: rand(0.95, 1.08) });
      bankA.position.set(-8.0, 0, -32.5); bankA.rotation.y = 0; state.group.add(bankA);
      var bankB = buildPerson({ scale: rand(0.62, 0.75), child: true });
      bankB.position.set(-6.4, 0, -33.0); bankB.rotation.y = 0.4; state.group.add(bankB);
      var bankC = buildPerson({ scale: rand(0.95, 1.08), prop: pick(['none', 'basket']) });
      bankC.position.set(10.0, 0, -32.5); bankC.rotation.y = 0; state.group.add(bankC);
    }
    var baseY = companion.position.y;
    state.anim.push(function (t) {
      companion.position.y = baseY + Math.sin(t * 2) * 0.12;
    });
  }

  function buildSky() {
    var skyTex = tex('sky-grad', 32, 512, function (ctx, w, h) {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#2a6fd4'); g.addColorStop(0.35, '#5ea9e6');
      g.addColorStop(0.72, '#bfe3f7'); g.addColorStop(1, '#f2fbff');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    skyTex.magFilter = THREE.LinearFilter;
    skyTex.minFilter = THREE.LinearMipmapLinearFilter;
    skyTex.needsUpdate = true;
    var dome = new THREE.Mesh(new THREE.SphereGeometry(160, 32, 20), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
    dome.position.set(0, 30, 0);
    state.group.add(dome);

    var sunTex = tex('sun-glow', 256, 256, function (ctx, w, h) {
      var g = ctx.createRadialGradient(w / 2, h / 2, 4, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,250,220,1)');
      g.addColorStop(0.18, 'rgba(255,235,170,0.95)');
      g.addColorStop(0.45, 'rgba(255,210,130,0.35)');
      g.addColorStop(1, 'rgba(255,210,130,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    var sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, color: 0xfff3c4, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sun.position.set(55, 48, -140);
    sun.scale.set(26, 26, 1);
    state.group.add(sun);
    var sunCore = new THREE.Sprite(new THREE.SpriteMaterial({ map: sunTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    sunCore.position.copy(sun.position);
    sunCore.scale.set(10, 10, 1);
    state.group.add(sunCore);

    var cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
    var shadeMat = new THREE.MeshBasicMaterial({ color: 0xdfeaf2, fog: false });
    var cloudSpots = [[-70, 62, -120], [-35, 72, -130], [20, 66, -120], [65, 76, -120], [-95, 56, -120], [90, 60, -120], [-55, 80, -140], [45, 84, -145], [10, 58, -120]];
    for (var ci = 0; ci < cloudSpots.length; ci++) {
      var c = new THREE.Group();
      sph(c, 0, -0.6, 0, 2.2, shadeMat, { sx: 2.4, sy: 0.5, sz: 1.8, castShadow: false, receiveShadow: false });
      var n = 4 + Math.floor(rand(0, 3));
      for (var k = 0; k < n; k++) {
        var x = rand(-3, 3), y = rand(-0.7, 0.7), z = rand(-1.5, 1.5);
        sph(c, x, y, z, rand(1.2, 2.6), k % 3 === 2 ? shadeMat : cloudMat, { sx: rand(1.6, 2.6), sy: rand(0.5, 0.9), sz: rand(1.2, 2.0), castShadow: false, receiveShadow: false });
      }
      c.position.set(cloudSpots[ci][0], cloudSpots[ci][1], cloudSpots[ci][2]);
      state.group.add(c);
    }

    var birdMat = mat(0x2b2b33);
    for (var bi = 0; bi < 7; bi++) {
      var b = new THREE.Group();
      var wl = box(b, -0.18, 0, 0, 0.34, 0.05, 0.06, birdMat, { castShadow: false });
      var wr = box(b, 0.18, 0, 0, 0.34, 0.05, 0.06, birdMat, { castShadow: false });
      wl.rotation.z = 0.5; wr.rotation.z = -0.5;
      var bx = rand(-70, 70), by = rand(24, 48), bz = rand(-100, -25);
      b.position.set(bx, by, bz);
      state.group.add(b);
      state.anim.push(function (t) {
        b.position.x = bx + Math.sin(t * 0.12 + bi) * 10;
        b.position.y = by + Math.sin(t * 0.3 + bi * 1.7) * 1.5;
        b.rotation.z = Math.sin(t * 0.2 + bi) * 0.18;
      });
    }
    state.scene.fog = new THREE.Fog(0xc9e2ee, 70, 190);
  }

  function buildLights() {
  state.group.add(new THREE.HemisphereLight(0x9fd4ff, 0x6f9a4a, 0.9));
  var sun = new THREE.DirectionalLight(0xfff1d6, 1.45);
    sun.position.set(30, 42, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -45;
    sun.shadow.camera.right = 45;
    sun.shadow.camera.top = 45;
    sun.shadow.camera.bottom = -45;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 160;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.025;
    state.group.add(sun);
    var rim = new THREE.DirectionalLight(0x5fd6d0, 0.35);
    rim.position.set(-25, 18, -40);
    state.group.add(rim);
    state.group.add(new THREE.AmbientLight(0xffffff, 0.22));
  }

  function buildMeadow() {
    var ground = new THREE.Mesh(new THREE.CircleGeometry(150, 48), texMat(getTex('grass'), 30, 30));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    state.group.add(ground);
    var hillMats = [mat(0x5d8a3e), mat(0x6f9c48), mat(0x4f7a35)];
    var hills = [[-125, -4, -55, 34, 10, 34], [125, -4, -35, 38, 12, 36], [-110, -4, 95, 40, 14, 38], [115, -4, 90, 42, 13, 40], [0, -10, 150, 60, 18, 60], [-150, -6, 20, 45, 12, 45], [150, -6, -80, 48, 14, 48]];
    for (var hi = 0; hi < hills.length; hi++) {
      var h = hills[hi];
      sph(state.group, h[0], h[1], h[2], 1, hillMats[hi % 3], { sx: h[3], sy: h[4], sz: h[5], castShadow: false, receiveShadow: true });
    }
    var flowerCols = [0xff6fa5, 0xf4d03f, 0xffffff, 0xb07aa1, 0x7ac7ff];
    var tuftMat = mat(0x4f7a35);
    var placed = 0, guard = 0;
    while (placed < 320 && guard < 3000) {
      guard++;
      var x = rand(-60, 60), z = rand(8, -4);
      if (Math.abs(x) < 3.2) continue;
      if (chance(0.3)) x = rand(-60, -35) + (chance(0.5) ? 0 : 0);
      if (chance(0.35)) z = rand(4, 8);
      var r = rand(0.05, 0.12);
      sph(state.group, x, 0.08 + r * 0.4, z, r, pick(flowerCols), { smooth: true, castShadow: false, receiveShadow: false });
      if (chance(0.5)) cone(state.group, x, 0.12, z, 0.02, 0.18, tuftMat, { castShadow: false });
      placed++;
    }
    for (var ti = 0; ti < 140; ti++) {
      var tx = rand(-70, 70), tz = rand(10, -6);
      if (Math.abs(tx) < 3) continue;
      cone(state.group, tx, 0.12, tz, rand(0.05, 0.12), rand(0.25, 0.55), tuftMat, { castShadow: false });
    }
    var pathMat = texMat(getTex('plaza'), 3, 2);
    [[0,6],[0.3,4],[0.6,2],[0.9,0],[1.2,-2]].forEach(function (p) {
      var d = new THREE.Mesh(new THREE.CircleGeometry(0.7, 20), pathMat);
      d.rotation.x = -Math.PI / 2;
      d.position.set(p[0], 0.04, p[1]);
      d.receiveShadow = true;
      state.group.add(d);
    });
  }

  function buildPlaza() {
    var plazaMat = texMat(getTex('plaza'), 7, 7);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(10.5, 48), plazaMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(0, 0.03, -4.5);
    disc.receiveShadow = true;
    state.group.add(disc);
    torus(state.group, 0, 0.02, -4.5, 10.5, 0.12, mat(0xd9b25a, { roughness: 0.45 }), { rx: Math.PI / 2 });
    var innerMat = texMat(getTex('plaza'), 3, 3, 0xf0ead8);
    var inner = new THREE.Mesh(new THREE.CircleGeometry(4.5, 40), innerMat);
    inner.rotation.x = -Math.PI / 2;
    inner.position.set(0, 0.05, -4.5);
    inner.receiveShadow = true;
    state.group.add(inner);

    var stoneMat = mat(0xa8a296);
    var waterMat = mat(0x6fd3c8, { transparent: true, opacity: 0.9, emissive: 0x2e7a6e, emissiveIntensity: 0.35, roughness: 0.25 });
    waterMat.map = texRepeat(getTex('water'), 4, 1);
    waterMat.needsUpdate = true;
    state.waterMats.push(waterMat);
    cyl(state.group, -3.5, 0.45, -5, 1.7, 1.7, 0.9, stoneMat);
    torus(state.group, -3.5, 0.92, -5, 1.7, 0.18, stoneMat, { rx: Math.PI / 2 });
    var waterDisc = new THREE.Mesh(new THREE.CircleGeometry(1.5, 32), waterMat);
    waterDisc.rotation.x = -Math.PI / 2;
    waterDisc.position.set(-3.5, 0.95, -5);
    state.group.add(waterDisc);
    cyl(state.group, -3.5, 1.1, -5, 0.35, 0.3, 1.6, stoneMat);
    cyl(state.group, -3.5, 2.0, -5, 0.8, 0.8, 0.4, stoneMat);
    torus(state.group, -3.5, 2.52, -5, 1.05, 0.12, stoneMat, { rx: Math.PI / 2 });
    for (var fa = 0; fa < 6; fa++) {
      var a = fa / 6 * Math.PI * 2;
      var arc = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.05, 6, 24, Math.PI * 0.7), mat(0x7fe8e0, { transparent: true, opacity: 0.75 }));
      arc.position.set(-3.5 + Math.cos(a) * 0.9, 1.55 + Math.sin(a) * 0.15, -5 + Math.sin(a) * 0.9);
      arc.rotation.set(Math.PI / 2, 0, a);
      state.group.add(arc);
    }
    var sparkGeo = new THREE.BufferGeometry();
    var sp = [];
    for (var si = 0; si < 40; si++) sp.push(rand(-2, 2), rand(0.96, 1.2), rand(-2, 2));
    sparkGeo.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
    var sparkMat = new THREE.PointsMaterial({ color: 0xfff6c8, map: getTex('sun-glow'), size: 0.12, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    var sparks = new THREE.Points(sparkGeo, sparkMat);
    sparks.position.set(-3.5, 1.4, -5);
    state.group.add(sparks);
    state.anim.push(function (t) { sparkMat.opacity = 0.55 + Math.sin(t * 3) * 0.25; });
    torus(state.group, -3.5, 0.96, -5, 2.5, 0.08, mat(0xffffff, { transparent: true, opacity: 0.5 }), { rx: Math.PI / 2 });

    var lampPositions = [[10, -2], [-10, -3], [9, -12], [-9, -11], [0, -16], [13, -6]];
    for (var li = 0; li < lampPositions.length; li++) {
      var lp = lampPositions[li];
      var lg = new THREE.Group();
      lg.position.set(lp[0], 0, lp[1]);
      state.group.add(lg);
      cyl(lg, 0, 1.6, 0, 0.12, 0.16, 3.2, mat(0x1f5f5a));
      sph(lg, 0, 3.35, 0, 0.28, mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 1.6 }));
      cone(lg, 0, 3.8, 0, 0.5, 0.35, mat(0x1f5f5a));
      if (li === 0 || li === 3) {
        var pl = new THREE.PointLight(0xffd54f, 10, 20, 2);
        pl.position.set(lp[0], 3.2, lp[1]);
        state.group.add(pl);
      }
    }

    var pairs = [[0, 1], [2, 3], [0, 2], [1, 3]];
    var flagObjs = [];
    for (var pi2 = 0; pi2 < pairs.length; pi2++) {
      var pa = lampPositions[pairs[pi2][0]], pb = lampPositions[pairs[pi2][1]];
      for (var fi2 = 0; fi2 < 16; fi2++) {
        var t2 = fi2 / 16;
        var fx = pa[0] + (pb[0] - pa[0]) * t2;
        var fz = pa[1] + (pb[1] - pa[1]) * t2;
        var fy = 3.3 - Math.sin(Math.PI * t2) * 1.1;
        var f = flagMesh(pick([0xff6a6a, 0xffb347, 0x6fd3c8, 0xb07aa1, 0xf4d03f]));
        f.position.set(fx, fy, fz);
        f.rotation.y = Math.atan2(pb[0] - pa[0], pb[1] - pa[1]);
        state.group.add(f);
        flagObjs.push(f);
      }
    }
    state.anim.push(function (t) {
      for (var i2 = 0; i2 < flagObjs.length; i2++) flagObjs[i2].rotation.z = Math.sin(t * 3 + i2 * 0.7) * 0.12;
    });

    function bench(x, z, ry) {
      var g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = ry;
      state.group.add(g);
      box(g, 0, 0.55, 0, 1.8, 0.12, 0.5, mat(0x8d5a2c));
      box(g, 0, 0.85, 0, 1.8, 0.1, 0.5, mat(0x8d5a2c));
      for (var lx = -0.7; lx <= 0.71; lx += 0.7) {
        box(g, lx, 0.28, 0, 0.14, 0.56, 0.45, mat(0x6e421e));
        box(g, lx, 0.28, -0.25, 0.14, 0.3, 0.08, mat(0x6e421e));
      }
    }
    bench(8, -4, 0.3);
    bench(-8, -9, -0.4);

    sph(state.group, -5.8, 0.5, 5.4, 0.35, mat(0x8d6a4a), { sx: 1, sy: 1.2, sz: 0.8 });

    var sign = new THREE.Group();
    sign.position.set(8.2, 0, 0.5);
    sign.scale.setScalar(0.8);
    state.group.add(sign);
    cyl(sign, 0, 1.6, 0, 0.12, 0.18, 3.2, mat(0x5d4037));
    box(sign, 0, 2.4, 0, 1.6, 0.12, 0.12, mat(0xd9b25a));
    box(sign, 0, 2.4, 0.18, 1.2, 0.5, 0.06, mat(0xe8e0c8));
    box(sign, 0, 1.7, 0, 1.4, 0.12, 0.12, mat(0xd9b25a));
    box(sign, 0, 1.7, -0.18, 1.0, 0.45, 0.06, mat(0xe8e0c8));
    box(sign, 0.8, 2.4, 0.1, 0.12, 0.5, 0.06, mat(0x8d5a2c));
    box(sign, -0.8, 1.7, -0.1, 0.12, 0.45, 0.06, mat(0x8d5a2c));

    var nb = new THREE.Group();
    nb.position.set(-11.5, 0, -1);
    nb.rotation.y = 0.5;
    nb.scale.setScalar(0.85);
    state.group.add(nb);
    box(nb, 0, 1.6, 0, 2.2, 2.6, 0.15, mat(0x5d4037));
    box(nb, 0, 1.7, 0.12, 1.9, 1.7, 0.06, mat(0xe8e0c8));
    for (var nbi = 0; nbi < 6; nbi++) sph(nb, -0.7 + (nbi % 3) * 0.7, 2.2 - Math.floor(nbi / 3) * 0.7, 0.18, 0.04, mat(0xd94a4a));

    var well = new THREE.Group();
    well.position.set(-13.5, 0, 1.5);
    well.scale.setScalar(0.8);
    state.group.add(well);
    cyl(well, 0, 0.8, 0, 1.6, 1.4, 1.6, stoneMat);
    torus(well, 0, 1.65, 0, 1.65, 0.18, stoneMat, { rx: Math.PI / 2 });
    cyl(well, 0, 2.2, 0, 0.08, 0.08, 2.2, mat(0x5d4037));
    cyl(well, 0, 3.35, 0, 0.9, 1.0, 0.12, mat(0x8d5a2c));
    cyl(well, -0.9, 1.2, 0.2, 0.22, 0.18, 0.45, mat(0x8d6a4a));
    sph(well, 0.4, 1.75, 0.3, 0.12, mat(0x6fd3c8));
  }

  function buildStalls() {
    var spots = [[11, -4], [13.5, -9], [-11, -5], [-13.5, -10], [10, -12.5], [-10, -12.5]];
    for (var i = 0; i < spots.length; i++) {
      var s = spots[i];
      var g = new THREE.Group();
      g.position.set(s[0], 0, s[1]);
      g.rotation.y = Math.atan2(-s[0], 7 - s[1]);
      state.group.add(g);
      var rug = new THREE.Mesh(new THREE.CircleGeometry(1.9, 24), texMat(getTex('rug#' + 0x5a2e10), 1, 1));
      rug.rotation.x = -Math.PI / 2;
      rug.position.y = 0.02;
      g.add(rug);
      box(g, 0, 0.45, 0, 2.0, 0.9, 1.0, texMat(getTex('wood'), 2, 1));
      box(g, -1.0, 2.1, -1.0, 0.14, 1.8, 0.14, texMat(getTex('wood'), 1, 1));
      box(g, 1.0, 2.1, -1.0, 0.14, 1.8, 0.14, texMat(getTex('wood'), 1, 1));
      box(g, -1.0, 2.1, 1.1, 0.14, 1.8, 0.14, texMat(getTex('wood'), 1, 1));
      box(g, 1.0, 2.1, 1.1, 0.14, 1.8, 0.14, texMat(getTex('wood'), 1, 1));
      var awning = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 2.6), texMat(getTex('awning#' + 0xff6a6a + '#' + 0xffb347), 3, 1));
      awning.position.set(0, 2.55, 0.2);
      awning.rotation.x = -0.35;
      g.add(awning);
      for (var sc = 0; sc < 9; sc++) sph(g, -1.3 + sc * 0.325, 2.42, 1.55, 0.16, mat(0xff6a6a));
      box(g, 0, 1.0, 0.62, 1.8, 0.7, 0.08, mat(0xe8e0c8));
      for (var gi = 0; gi < 5; gi++) {
        var gx = -0.7 + gi * 0.35;
        if (gi % 3 === 0) sph(g, gx, 1.15, 0.68, 0.16, mat(0xf4d03f));
        else if (gi % 3 === 1) cyl(g, gx, 1.12, 0.68, 0.07, 0.07, 0.25, mat(0x6fd3c8, { emissive: 0x2e8f86, emissiveIntensity: 0.8 }));
        else sph(g, gx, 1.12, 0.68, 0.13, mat(0xef7a9a, { smooth: true }));
      }
      cyl(g, 0.7, 0.7, -0.4, 0.35, 0.3, 1.0, mat(0x8d6a4a));
      box(g, -0.8, 0.55, -0.4, 0.6, 0.5, 0.6, texMat(getTex('wood'), 1, 1));
      cyl(g, 0, 1.4, 0.9, 0.03, 0.03, 1.8, mat(0x3e3e3e));
      sph(g, 0, 2.3, 0.9, 0.16, mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 1.4 }));
    }
  }

  function buildHouses() {
    var walls = [0xf3e2c8, 0xf2c9a8, 0xc9e4d0, 0xc9dcf0, 0xf0b8c0, 0xe8d8b0, 0xd8e8c8, 0xe6d8c0, 0xd4e4d4, 0xd8dcec, 0xf4e0c8];
    var roofs = [0xb05a3a, 0x3a7a7a, 0x4a5a7a];
    for (var ti = 0; ti < walls.length; ti++) {
      if (!getTex('wall#' + walls[ti])) {
        (function (wc) {
          var base = '#' + ('000000' + wc.toString(16)).slice(-6);
          var r = parseInt(base.slice(1, 3), 16);
          var gg = parseInt(base.slice(3, 5), 16);
          var b = parseInt(base.slice(5, 7), 16);
          tex('wall#' + wc, 256, 256, function (ctx, w, h) {
            ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
            for (var i = 0; i < 700; i++) {
              ctx.fillStyle = chance(0.5) ?
                'rgb(' + Math.max(0, r - 30) + ',' + Math.max(0, gg - 30) + ',' + Math.max(0, b - 30) + ')' :
                'rgb(' + Math.min(255, r + 30) + ',' + Math.min(255, gg + 30) + ',' + Math.min(255, b + 30) + ')';
              ctx.globalAlpha = rand(0.15, 0.45);
              ctx.fillRect(rand(0, w - 1), rand(0, h - 1), rand(1, 3), rand(1, 3));
            }
            ctx.globalAlpha = 1;
            ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2;
            for (var i = 0; i < 3; i++) {
              var by = h - 30 - i * 18;
              ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(w, by); ctx.stroke();
            }
          });
        })(walls[ti]);
      }
    }
    var spots = [[-21, -8, 0.6], [-19, -14, 0.55], [-16, -16, 0.6], [17, -8, -0.6], [20, -13, -0.55], [23, -15, -0.6], [15, -15, -0.5], [-18, -32, 0.15], [-8, -34, 0.1], [8, -33, -0.1], [20, -31, -0.15]];
    for (var i = 0; i < spots.length; i++) {
      var s = spots[i];
      var g = new THREE.Group();
      g.position.set(s[0], 0, s[1]);
      g.rotation.y = s[2];
      if (i >= 7) g.scale.setScalar(0.85);
      state.group.add(g);
      var w = 4.5, d = 4.0, h = 3.6;
      box(g, 0, 0.45, 0, w, 0.9, d, texMat(getTex('stone'), 2, 2));
      box(g, 0, 0.9 + h / 2, 0, w, h, d, texMat(getTex('wall#' + walls[i]), 2, 2));
      var roof = new THREE.Mesh(new THREE.ConeGeometry(3.4, 2.6, 4), mat(roofs[i % 3]));
      roof.position.set(0, 0.9 + h + 1.3, 0);
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1, 1, 1.15);
      roof.castShadow = true;
      roof.receiveShadow = true;
      g.add(roof);
      box(g, 0, 0.9 + h + 0.1, d / 2 + 0.1, w + 0.4, 0.12, 0.2, mat(0x6e421e));
      for (var wi = 0; wi < 4; wi++) {
        var wx = -1.6 + (wi % 2) * 3.2;
        var wz = (wi < 2 ? d / 2 + 0.06 : -d / 2 - 0.06);
        box(g, wx, 2.2, wz, 1.0, 1.2, 0.12, mat(0x3e3e3e));
        var pane = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 0.9 }));
        pane.position.set(wx, 2.2, wz + (wz > 0 ? 0.07 : -0.07));
        g.add(pane);
        box(g, wx, 2.2, wz + (wz > 0 ? 0.14 : -0.14), 0.08, 1.0, 0.04, mat(0x3e3e3e));
        box(g, wx, 2.72, wz + (wz > 0 ? 0.14 : -0.14), 1.0, 0.08, 0.04, mat(0x3e3e3e));
        box(g, wx + 0.9, 1.15, wz + (wz > 0 ? 0.25 : -0.25), 0.7, 0.45, 0.25, mat(0xe8e0c8));
        for (var fl = 0; fl < 3; fl++) sph(g, wx + 0.55 + (fl % 2) * 0.25, 1.32 + Math.floor(fl / 2) * 0.18, wz + (wz > 0 ? 0.38 : -0.38), 0.09, mat(fl % 2 ? 0xff6fa5 : 0xf4d03f), { smooth: true });
      }
      box(g, 0, 1.0, d / 2 + 0.08, 1.2, 2.0, 0.16, mat(0x5d4037));
      var doorTop = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.2, 16, 1, false, 0, Math.PI), mat(0x5d4037));
      doorTop.position.set(0, 2.0, d / 2 + 0.16);
      doorTop.rotation.y = Math.PI;
      g.add(doorTop);
      box(g, 0, 2.7, d / 2 + 0.1, 2.0, 0.12, 0.4, mat(0x8d5a2c));
      box(g, 1.2, 0.9 + h + 1.7, -0.8, 0.7, 1.6, 0.7, texMat(getTex('stone'), 1, 1));
      var smokeMat = mat(0xe8e8e8, { transparent: true, opacity: 0.35 });
      var smoke = sph(g, 1.2, 6.0, -0.8, 0.5, smokeMat, { smooth: true, castShadow: false });
      state.anim.push(function (t) {
        var yy = 5.0 + (t * 0.8 + i * 1.7) % 2.5;
        smoke.position.y = yy;
        smoke.material.opacity = 0.35 * (1 - (yy - 5.0) / 2.5);
        smoke.scale.setScalar(0.8 + Math.sin(t * 2 + i) * 0.15);
      });
      for (var fz = -d / 2 - 0.6; fz <= d / 2 + 0.61; fz += 1.2) box(g, -w / 2 - 0.7, 0.5, fz, 0.14, 1.0, 0.14, mat(0x8d6a4a));
      for (var bz2 = -d / 2 - 0.6; bz2 <= d / 2 + 0.61; bz2 += 1.2) box(g, w / 2 + 0.7, 0.5, bz2, 0.14, 1.0, 0.14, mat(0x8d6a4a));
      sph(g, -w / 2 - 1.2, 0.8, -d / 2 - 0.8, 1.1, mat(0x4f7a35), { smooth: true, castShadow: false });
      sph(g, w / 2 + 1.2, 0.8, d / 2 + 0.8, 1.0, mat(0x4f7a35), { smooth: true, castShadow: false });
    }
  }

  function buildRiver() {
    var river = new THREE.Group();
    river.rotation.y = 0.06;
    state.group.add(river);

    var waterMat = mat(0x2fb9d8, { transparent: true, opacity: 0.96, emissive: 0x1a7a9a, emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.1 });
    waterMat.map = texRepeat(getTex('water'), 26, 3.0);
    waterMat.needsUpdate = true;
    state.waterMats.push(waterMat);
    var water = new THREE.Mesh(new THREE.PlaneGeometry(160, 18), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(0, 0.07, -21);
    water.receiveShadow = true;
    river.add(water);

    box(river, 0, 0.05, -11.6, 160, 0.22, 1.8, texMat(getTex('sand'), 30, 1), { receiveShadow: true });
    box(river, 0, 0.05, -30.4, 160, 0.22, 1.8, texMat(getTex('sand'), 30, 1), { receiveShadow: true });

    var foamMat = mat(0xffffff, { transparent: true, opacity: 0.7, roughness: 0.4, side: THREE.DoubleSide });
    foamMat.map = texRepeat(getTex('foam'), 30, 2.4);
    foamMat.needsUpdate = true;
    var foamN = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.8), foamMat);
    foamN.rotation.x = -Math.PI / 2;
    foamN.position.set(0, 0.14, -12.2);
    river.add(foamN);
    var foamS = new THREE.Mesh(new THREE.PlaneGeometry(160, 1.8), foamMat);
    foamS.rotation.x = -Math.PI / 2;
    foamS.position.set(0, 0.16, -29.8);
    river.add(foamS);
    state.anim.push(function (t) { foamMat.map.offset.x = -t * 0.08; });

    var stoneMat2 = mat(0x8a8578);
    for (var si = 0; si < 14; si++) {
      var dm = new THREE.Mesh(new THREE.DodecahedronGeometry(rand(0.35, 0.8), 0), stoneMat2);
      dm.position.set(rand(-70, 70), 0.16, rand(-29, -12));
      dm.scale.set(1, 0.5, 0.9);
      dm.castShadow = false;
      dm.receiveShadow = true;
      river.add(dm);
    }
    for (var ri = 0; ri < 22; ri++) {
      var rg = new THREE.Group();
      rg.position.set(rand(-75, 75), 0, chance(0.5) ? rand(-13.2, -12.1) : rand(-29.9, -28.8));
      river.add(rg);
      var n = 2 + Math.floor(rand(0, 3));
      for (var rj = 0; rj < n; rj++) {
        cyl(rg, rand(-0.4, 0.4), rand(0.6, 1.4), rand(-0.4, 0.4), 0.03, 0.04, rand(1.2, 2.2), mat(0x4f7a35), { castShadow: false });
        cyl(rg, rand(-0.4, 0.4), rand(1.2, 1.8), rand(-0.4, 0.4), 0.05, 0.05, 0.45, mat(0x8a5a2a), { castShadow: false });
      }
    }
    for (var li = 0; li < 24; li++) {
      var pad = new THREE.Mesh(new THREE.CircleGeometry(rand(0.35, 0.8), 12), mat(0x4f9a4a));
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(rand(-70, 70), 0.12, rand(-29, -12));
      river.add(pad);
      if (chance(0.4)) sph(river, pad.position.x, 0.18, pad.position.z, 0.18, mat(0xef7a9a, { smooth: true }));
    }
    var rippleMat = mat(0xffffff, { transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    var ripples = [];
    for (var rri = 0; rri < 14; rri++) {
      var ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 40), rippleMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(rand(-70, 70), 0.18, rand(-29, -12));
      river.add(ring);
      ripples.push(ring);
    }
    state.anim.push(function (t) {
      for (var i4 = 0; i4 < ripples.length; i4++) {
        var p = (t * 0.25 + i4 / 14) % 1;
        ripples[i4].scale.setScalar(1 + p * 6);
        ripples[i4].material.opacity = 0.5 * (1 - p);
      }
    });
    var spGeo = new THREE.BufferGeometry();
    var spPos = [];
    for (var spi = 0; spi < 120; spi++) spPos.push(rand(-75, 75), 0.2, rand(-29, -12));
    spGeo.setAttribute('position', new THREE.Float32BufferAttribute(spPos, 3));
    var sparkMat2 = new THREE.PointsMaterial({ color: 0xffffff, map: getTex('sun-glow'), size: 0.25, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    var sparks2 = new THREE.Points(spGeo, sparkMat2);
    river.add(sparks2);
    state.anim.push(function (t) { sparkMat2.opacity = 0.5 + Math.sin(t * 2) * 0.2; });

    function streak(x, z, len, wid, color, op) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(wid, len), new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.13, z);
      river.add(m);
    }
    streak(3, -20.5, 9, 1.2, 0xffd54f, 0.28);
    streak(-9.5, -20, 6, 0.9, 0x6fd3c8, 0.25);
    streak(14.5, -23, 5, 0.8, 0xffffff, 0.22);
    streak(8, -16.5, 4, 0.7, 0xffffff, 0.2);
    streak(-30, -20.5, 10, 1.4, 0xffc98a, 0.2);
    streak(-15, -21, 8, 1.1, 0xffc98a, 0.18);
    streak(25, -20, 8, 1.0, 0xffc98a, 0.18);
    streak(0, -21, 14, 1.8, 0xe8f6ff, 0.16);
    streak(40, -22, 10, 1.2, 0xffc98a, 0.16);
    streak(-45, -20, 12, 1.4, 0xffc98a, 0.16);
    streak(-12, -27, 7, 1.0, 0xffc98a, 0.16);
    streak(18, -27.5, 6, 0.9, 0xffffff, 0.14);
    for (var dsu = 0; dsu < 12; dsu++) {
      var d = new THREE.Mesh(new THREE.CircleGeometry(rand(0.4, 1.1), 16), mat(0x2e6b6a));
      d.rotation.x = -Math.PI / 2;
      d.position.set(rand(-70, 70), 0.02, rand(-29, -12));
      river.add(d);
    }
  }

  function buildBridge() {
    var deckMat = texMat(getTex('wood'), 2, 1);
    var stoneMat = mat(0xa8a296);
    var yAt = townBridgeY;
    var BRIDGE_Z0 = -12.5, BRIDGE_Z1 = -30.5, BRIDGE_LEN = 18, SEGMENTS = 9;
    for (var i = 0; i < SEGMENTS; i++) {
      var t = (i + 0.5) / SEGMENTS;
      var zc = BRIDGE_Z0 - BRIDGE_LEN * t;
      var yc = yAt(zc) + 0.12;
      var slope = (yAt(zc + 0.3) - yAt(zc - 0.3)) / 0.6;
      box(state.group, 3, yc, zc, 4.2, 0.26, BRIDGE_LEN / SEGMENTS + 0.06, deckMat, { rx: -Math.atan(slope), receiveShadow: true });
    }
    for (var side = -1; side <= 1; side += 2) {
      for (var bi = 0; bi < SEGMENTS; bi++) {
        var ta = bi / SEGMENTS, tb = (bi + 1) / SEGMENTS;
        var za = BRIDGE_Z0 - BRIDGE_LEN * ta, zb = BRIDGE_Z0 - BRIDGE_LEN * tb;
        beam(state.group, 3 + side * 2.1, yAt(za) + 0.1, za, 3 + side * 2.1, yAt(zb) + 0.1, zb, 0.22, deckMat);
      }
    }
    var pierZs = [-14.5, -18, -22, -26, -29.5];
    for (var pi = 0; pi < pierZs.length; pi++) {
      var pz = pierZs[pi];
      box(state.group, 3, 0.7, pz, 1.6, 1.6, 2.2, stoneMat, { receiveShadow: true });
      torus(state.group, 3, 0.25, pz, 1.5, 0.12, mat(0xffffff, { transparent: true, opacity: 0.55 }), { rx: Math.PI / 2 });
    }
    for (var side2 = -1; side2 <= 1; side2 += 2) {
      for (var pz2 = -14; pz2 <= -29.51; pz2 += 2.2) {
        box(state.group, 3 + side2 * 2.35, yAt(pz2) + 0.55, pz2, 0.16, 1.1, 0.16, deckMat);
      }
      for (var rl = 0; rl < 2; rl++) {
        var ry2 = 1.05 + rl * 0.22;
        for (var ri2 = 0; ri2 < SEGMENTS; ri2++) {
          var ta2 = ri2 / SEGMENTS, tb2 = (ri2 + 1) / SEGMENTS;
          var za2 = BRIDGE_Z0 - BRIDGE_LEN * ta2, zb2 = BRIDGE_Z0 - BRIDGE_LEN * tb2;
          beam(state.group, 3 + side2 * 2.35, yAt(za2) + ry2, za2, 3 + side2 * 2.35, yAt(zb2) + ry2, zb2, 0.12, deckMat);
        }
      }
    }
    var lanternZ = [-17, -24];
    for (var li3 = 0; li3 < lanternZ.length; li3++) {
      for (var side3 = -1; side3 <= 1; side3 += 2) {
        var lz = lanternZ[li3], lx3 = 3 + side3 * 2.35, ly3 = yAt(lz);
        box(state.group, lx3, ly3 + 1.5, lz, 0.18, 3.0, 0.18, mat(0x1f5f5a));
        sph(state.group, lx3, ly3 + 3.15, lz, 0.32, mat(0xffd54f, { emissive: 0xffb347, emissiveIntensity: 1.8 }));
        var glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: getTex('sun-glow'), color: 0xffe6a0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 }));
        glow.position.set(lx3, ly3 + 3.15, lz);
        glow.scale.set(4, 4, 1);
        state.group.add(glow);
      }
    }
    var bannerMats = [mat(0x3a8fa0), mat(0xd9b25a)];
    var banners = [];
    for (var bnd = 0; bnd < 8; bnd++) {
      var side4 = bnd % 2 === 0 ? -1 : 1;
      var bzz = -15 - (bnd % 3) * 4.5;
      var byy = yAt(bzz) + 1.9;
      var bg = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.6), bannerMats[bnd % 2]);
      bg.position.set(3 + side4 * 2.35, byy, bzz);
      bg.rotation.y = side4 * Math.PI / 2;
      state.group.add(bg);
      banners.push(bg);
    }
    state.anim.push(function (t) {
      for (var i4 = 0; i4 < banners.length; i4++) banners[i4].rotation.z = Math.sin(t * 2 + i4) * 0.15;
    });
    for (var fb = 0; fb < 8; fb++) {
      var side5 = fb % 2 === 0 ? -1 : 1;
      var fbz = -15 - (fb % 3) * 4.5;
      var fby = yAt(fbz) + 1.05;
      box(state.group, 3 + side5 * 2.35, fby, fbz, 0.9, 0.35, 0.4, mat(0x8d5a2c));
      for (var flw = 0; flw < 4; flw++) sph(state.group, 3 + side5 * 2.35 - 0.35 + flw * 0.23, fby + 0.35, fbz, 0.12, mat(flw % 2 ? 0xff6fa5 : 0xf4d03f), { smooth: true });
    }
    function bridgePerson() {
      var p = buildPerson({ scale: rand(0.8, 0.95), prop: pick(['none', 'staff', 'basket']) });
      p.userData.type = 'pedestrian';
      state.people.push(p);
      return p;
    }
    var p1 = bridgePerson();
    var path1 = [];
    for (var k1 = 0; k1 <= 10; k1++) {
      var zz1 = -13 - 17.5 * (k1 / 10);
      path1.push([3, yAt(zz1) + 0.15, zz1]);
    }
    state.group.add(p1);
    addWalker(p1, path1, 1.1, 0.5);
    var p2 = bridgePerson();
    var path2 = [];
    for (var k2 = 0; k2 <= 10; k2++) {
      var zz2 = -29 + 16 * (k2 / 10);
      path2.push([3, yAt(zz2) + 0.15, zz2]);
    }
    state.group.add(p2);
    addWalker(p2, path2, 1.1, 2.0);
    var bridgeStaticA = buildPerson({ scale: rand(0.88, 0.98), prop: pick(['none', 'book', 'jug']) });
    bridgeStaticA.position.set(3.35, yAt(-17.5) + 0.3, -17.5);
    bridgeStaticA.rotation.y = Math.PI;
    state.group.add(bridgeStaticA);
    var bridgeStaticB = buildPerson({ scale: rand(0.88, 0.98), prop: pick(['none', 'staff', 'basket']) });
    bridgeStaticB.position.set(2.65, yAt(-24.5) + 0.3, -24.5);
    bridgeStaticB.rotation.y = 0;
    state.group.add(bridgeStaticB);
    var refl = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 20), new THREE.MeshBasicMaterial({ color: 0x2b4a55, transparent: true, opacity: 0.22, depthWrite: false }));
    refl.rotation.x = -Math.PI / 2;
    refl.position.set(3, 0.12, -21.5);
    state.group.add(refl);
  }

  function buildBoat(parent, x, z, scale, sailColor, emblemColor, emblemKind) {
    var b = new THREE.Group();
    b.position.set(x, 0, z);
    b.scale.setScalar(scale);
    parent.add(b);
    var wood = texMat(getTex('wood'), 2, 1);
    box(b, 0, 0.55, 0, 4.2, 0.65, 1.9, wood);
    box(b, 0, 0.8, 0, 4.6, 0.16, 2.1, texMat(getTex('wood'), 1, 1));
    box(b, 0, 1.0, 0, 3.8, 0.12, 1.4, mat(0xd9b25a));
    box(b, 0, 1.1, 0, 3.4, 0.1, 1.2, mat(0x8d6a4a));
    box(b, 0, 1.6, -0.9, 0.16, 0.9, 1.0, wood);
    box(b, 0, 1.6, 0.9, 0.16, 0.9, 1.0, wood);
    box(b, 0, 3.6, 0, 0.14, 5.0, 0.14, mat(0x5d4037));
    var sail = new THREE.Mesh(triGeo(0, 5.2, 0, -2.6, 1.1, 0, 2.6, 1.1, 0), mat(sailColor, { side: THREE.DoubleSide, flatShading: false }));
    sail.castShadow = false;
    b.add(sail);
    var emblem = new THREE.Mesh(new THREE.CircleGeometry(0.55, 24), mat(emblemColor, { emissive: emblemColor, emissiveIntensity: 0.35 }));
    emblem.position.set(0, 3.0, 0.01);
    b.add(emblem);
    if (emblemKind === 'rose') {
      sph(b, -0.12, 2.7, 0.02, 0.12, mat(0xef7a9a, { smooth: true }));
      sph(b, 0.12, 2.7, 0.02, 0.12, mat(0xef7a9a, { smooth: true }));
      sph(b, 0, 2.82, 0.02, 0.12, mat(0xef7a9a, { smooth: true }));
    }
    var trim = new THREE.LineLoop(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 4.6, 0, -2.4, 1.1, 0, 2.4, 1.1, 0, 0, 4.6, 0], 3)), new THREE.LineBasicMaterial({ color: 0xd9b25a }));
    b.add(trim);
    var flag = new THREE.Mesh(triGeo(0, 5.4, 0, 1.0, 5.0, 0, 0, 4.7, 0), mat(0xd94a4a));
    b.add(flag);
    beam(b, 0, 4.6, 0, 0, 1.1, -1.9, 0.025, mat(0x3e3e3e));
    beam(b, 0, 4.6, 0, 0, 1.1, 1.9, 0.025, mat(0x3e3e3e));
    box(b, -1.4, 1.4, -0.6, 0.9, 0.6, 0.7, texMat(getTex('wood'), 1, 1));
    cyl(b, 1.4, 1.4, 0.5, 0.35, 0.3, 1.0, mat(0x8d6a4a));
    var boatman = buildPerson({ scale: 0.8 / scale, prop: 'staff' });
    boatman.position.set(0, 1.1, -1.0);
    b.add(boatman);
    var wakeMat = mat(0xffffff, { transparent: true, opacity: 0.45 });
    var wake = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 32), wakeMat);
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.18, 1.8);
    b.add(wake);
    var baseX = x;
    state.anim.push(function (t) {
      b.position.x = baseX + Math.sin(t * 0.18) * 2.5;
      b.position.y = Math.sin(t * 1.3) * 0.16;
      b.rotation.z = Math.sin(t * 0.9) * 0.04;
      b.rotation.x = Math.sin(t * 0.7) * 0.02;
      var p = (t * 0.4 + 0.2) % 1;
      wake.scale.setScalar(1 + p * 5);
      wake.material.opacity = 0.45 * (1 - p);
      flag.rotation.z = Math.sin(t * 4) * 0.3;
      boatman.position.y = 1.1 + Math.sin(t * 1.3) * 0.12;
    });
    return b;
  }

  function buildRowboat() {
    var b = new THREE.Group();
    b.position.set(8.5, 0, -15.8);
    state.group.add(b);
    var wood = texMat(getTex('wood'), 2, 1);
    box(b, 0, 0.45, 0, 3.4, 0.5, 1.3, wood);
    box(b, 0, 0.7, 0, 3.7, 0.14, 1.5, texMat(getTex('wood'), 1, 1));
    box(b, 0, 0.85, 0, 3.0, 0.08, 1.1, mat(0xd9b25a));
    for (var oi = -1; oi <= 1; oi += 2) beam(b, oi * 0.9, 1.1, -0.8, oi * 1.8, 1.6, 0.9, 0.05, mat(0x5d4037));
    var fisher = buildPerson({ scale: 1.0, prop: 'fishing' });
    fisher.position.set(0, 1.0, 0.1);
    b.add(fisher);
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 6), mat(0x5d4037));
    pole.position.set(1.6, 2.2, 0.5);
    pole.rotation.z = -0.5;
    b.add(pole);
    var wake = new THREE.Mesh(new THREE.TorusGeometry(1, 0.025, 6, 24), mat(0xffffff, { transparent: true, opacity: 0.4 }));
    wake.rotation.x = -Math.PI / 2;
    wake.position.set(0, 0.15, 1.6);
    b.add(wake);
    state.anim.push(function (t) {
      b.position.y = Math.sin(t * 1.1) * 0.12;
      b.rotation.z = Math.sin(t * 0.8) * 0.03;
      var p = (t * 0.5) % 1;
      wake.scale.setScalar(1 + p * 4);
      wake.material.opacity = 0.4 * (1 - p);
    });
    return b;
  }

  function buildBoats() {
    buildBoat(state.group, -8.5, -20.0, 2.0, 0xffffff, 0x4fd1c5, 'teal');
    buildBoat(state.group, 13.0, -23.0, 1.65, 0xf7f1df, 0xef7a9a, 'rose');
    buildRowboat();
    box(state.group, 10.5, 1.0, -16.0, 0.3, 2.0, 0.3, mat(0x5d4037));
    box(state.group, 5.5, 1.0, -18.0, 0.3, 2.0, 0.3, mat(0x5d4037));
    beam(state.group, 10.5, 1.6, -16.0, 9.2, 0.7, -16.0, 0.04, mat(0xd9c9a0));
  }

  HD.artV14 = {
    init: init,
    setupShot: setupShot,
    update: update,
    hideLegacy: hideLegacy,
    buildPerson: buildPerson,
    buildHero: buildHero,
    buildCompanion: buildCompanion,
    addWalker: addWalker,
    buildHUD: buildHUD,
    buildStage: buildStage,
    CAMS: CAMS,
    state: state,
    reseed: reseed,
    rand: rand,
    pick: pick,
    mat: mat,
    texMat: texMat,
    box: box, cyl: cyl, sph: sph, cone: cone, torus: torus,
    blobShadow: blobShadow,
    getTex: getTex
  };
  function buildBossArena() {
    var stone = texMat(getTex('stone'), 4, 4);
    var grassDisc = new THREE.Mesh(new THREE.CircleGeometry(90, 48), texMat(getTex('grass'), 24, 24));
    grassDisc.rotation.x = -Math.PI / 2; grassDisc.position.set(0, -0.08, -17); grassDisc.receiveShadow = true; state.group.add(grassDisc);
    var disc = new THREE.Mesh(new THREE.CircleGeometry(19, 48), stone);
    disc.rotation.x = -Math.PI / 2; disc.position.set(0,0.02,-17); disc.receiveShadow = true; state.group.add(disc);
    torus(state.group, 0, 0.08, -17, 18, 0.25, mat(0x6fd3c8, { emissive: 0x6fd3c8, emissiveIntensity: 1.0 }));
    var water = texMat(getTex('water'));
    var wr = new THREE.Mesh(new THREE.RingGeometry(19, 30, 48), water);
    wr.rotation.x = -Math.PI / 2; wr.position.set(0, 0.05, -17); state.group.add(wr);
    var mXs = [-55, -28, 0, 28, 55];
    for (var mi = 0; mi < 5; mi++) {
      var mx = mXs[mi];
      cone(state.group, mx, 9, -78, 16, 24, mat(0x4a6fa5, { emissive: 0x1a2f4f, emissiveIntensity: 0.3 }));
      cone(state.group, mx, 17.5, -78, 5, 7, mat(0xffffff));
    }
    box(state.group, -22, 6, -40, 8, 12, 6, texMat(getTex('stone'), 2, 2));
    var fall = new THREE.Mesh(new THREE.PlaneGeometry(5, 12), texMat(getTex('water'), 1, 3));
    fall.position.set(-22, 6, -36.5); state.group.add(fall);
    box(state.group, 24, 6, -40, 8, 12, 6, texMat(getTex('stone'), 2, 2));
    var fall2 = new THREE.Mesh(new THREE.PlaneGeometry(5, 12), texMat(getTex('water'), 1, 3));
    fall2.position.set(24, 6, -36.5); state.group.add(fall2);
    for (var c = 0; c < 8; c++) {
      var a = (c / 8) * Math.PI * 2;
      var line = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 12), mat(0x6fd3c8, { emissive: 0x6fd3c8, emissiveIntensity: 1.2 }));
      line.rotation.x = -Math.PI / 2; line.position.set(Math.cos(a)*6, 0.04, -17 + Math.sin(a)*6); line.rotation.z = a; state.group.add(line);
    }
    var mist = new THREE.Mesh(new THREE.RingGeometry(14, 19, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
    mist.rotation.x = -Math.PI / 2; mist.position.set(0, 0.4, -17); state.group.add(mist);
    box(state.group, -22, 6, -40, 8, 12, 6, texMat(getTex('stone'), 2, 2));
    var fall = new THREE.Mesh(new THREE.PlaneGeometry(5, 12), texMat(getTex('water'), 1, 3));
    fall.position.set(-22, 6, -36.5); state.group.add(fall);
    for (var p = 0; p < 8; p++) {
      var px2 = -30 + p * 7, pz2 = -50 - (p % 3) * 4;
      cyl(state.group, px2, 1.2, pz2, 0.25, 0.35, 2.4, mat(0x5d4037));
      for (var k = 0; k < 3; k++) cone(state.group, px2, 2.6 + k * 1.6, pz2, 2.2 - k * 0.5, 2.0, mat(0x2e6b3a));
    }
  }

  function buildBoss() {
    var g = new THREE.Group();
    g.position.set(0, 0, -17);
    state.group.add(g);
    var slate = mat(0x54677f);
    var crystal = mat(0x19b8d8, { emissive: 0x6fd3c8, emissiveIntensity: 1.2 });
    var core = mat(0x19b8d8, { emissive: 0x6fd3c8, emissiveIntensity: 1.6 });
    box(g, -1.6, 1.5, 0, 1.6, 3.0, 1.6, mat(0x3d6b7a));
    box(g, 1.6, 1.5, 0, 1.6, 3.0, 1.6, mat(0x3d6b7a));
    box(g, -1.6, 0.15, 0.3, 1.9, 0.3, 2.0, mat(0x3d6b7a));
    box(g, 1.6, 0.15, 0.3, 1.9, 0.3, 2.0, mat(0x3d6b7a));
    cyl(g, 0, 5.0, 0, 2.2, 2.8, 4.0, slate);
    var coreMesh = sph(g, 0, 5.2, 2.05, 0.8, core);
    box(g, 0, 5.6, 1.25, 2.6, 2.2, 0.5, mat(0x2a7a8a));
    sph(g, -2.6, 7.4, 0, 1.1, slate);
    sph(g, 2.6, 7.4, 0, 1.1, slate);
    cone(g, -2.6, 8.6, 0, 0.5, 1.7, crystal);
    cone(g, 2.6, 8.6, 0, 0.5, 1.7, crystal);
    box(g, -3.4, 4.6, 0, 1.2, 3.6, 1.2, mat(0x44586e));
    box(g, 3.4, 4.6, 0, 1.2, 3.6, 1.2, mat(0x44586e));
    sph(g, -3.4, 2.6, 0.2, 0.85, crystal);
    sph(g, 3.4, 2.6, 0.2, 0.85, crystal);
    torus(g, 0, 3.2, 0, 2.5, 0.18, mat(GOLD));
    box(g, 0, 8.6, 0, 2.0, 1.6, 1.8, mat(0x6a7f96));
    for (var h = -2; h <= 2; h++) cone(g, h * 0.6, 10.0, -0.4, 0.25, 1.4, crystal);
    sph(g, -0.5, 8.8, 1.0, 0.30, core);
    sph(g, 0.5, 8.8, 1.0, 0.30, core);
    for (var m = -3; m <= 3; m++) box(g, m * 0.3, 8.2, 1.0, 0.15, 0.08, 0.1, mat(0x1a1a1a));
    torus(g, -3.4, 6.0, 0, 1.0, 0.08, crystal);
    torus(g, 3.4, 6.0, 0, 1.0, 0.08, crystal);
    var arcMat = new THREE.MeshBasicMaterial({ color: 0x6fd3c8, transparent: true, opacity: 0.5, side: THREE.DoubleSide });
    var arcL = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3.0), arcMat); arcL.position.set(-2.6, 5.0, 0.6); arcL.rotation.z = 0.4; g.add(arcL);
    var arcR = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 3.0), arcMat); arcR.position.set(2.6, 5.0, 0.6); arcR.rotation.z = -0.4; g.add(arcR);
    var orbs = [];
    for (var o = 0; o < 6; o++) orbs.push(sph(g, 0, 6, 0, 0.35, core));
    state.anim.push(function (t) {
      g.scale.set(1, 1 + Math.sin(t * 1.2) * 0.02, 1);
      coreMesh.material.emissiveIntensity = 1.4 + Math.sin(t * 2) * 0.6;
      for (var i = 0; i < orbs.length; i++) {
        var ang = t * 0.8 + i * Math.PI / 3;
        orbs[i].position.set(Math.cos(ang) * 4.5, 6 + Math.sin(t * 1.5 + i) * 0.6, Math.sin(ang) * 4.5);
      }
      arcL.rotation.z = 0.4 + Math.sin(t) * 0.1;
      arcR.rotation.z = -0.4 - Math.sin(t) * 0.1;
    });
    var bg = new THREE.BufferGeometry();
    var bp = [];
    for (var b = 0; b < 80; b++) bp.push(rand(-6, 6), rand(0, 11), rand(-6, 6));
    bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3));
    var bubbles = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0x6fd3c8, size: 0.15, transparent: true, opacity: 0.7 }));
    g.add(bubbles);
    state.anim.push(function (t) {
      var arr = bubbles.geometry.attributes.position.array;
      for (var i = 0; i < 80; i++) { arr[i * 3 + 1] += 0.02; if (arr[i * 3 + 1] > 11) arr[i * 3 + 1] = 0; }
      bubbles.geometry.attributes.position.needsUpdate = true;
    });
  }

  function placeTrafficBoss() {
    var hero = buildHero();
    hero.position.set(-4.4, 0, 3.2); hero.rotation.y = 0.5;
    state.group.add(hero);
    var companion = buildCompanion();
    companion.position.set(-2.3, 2.9, 3.6);
    state.group.add(companion);
    var baseY = companion.position.y;
    state.anim.push(function (t) { companion.position.y = baseY + Math.sin(t * 2) * 0.12; });
  }

  HD.artV14 = {
    init: init,
    setupShot: setupShot,
    update: update,
    hideLegacy: hideLegacy,
    buildPerson: buildPerson,
    buildHero: buildHero,
    buildCompanion: buildCompanion,
    addWalker: addWalker,
    buildHUD: buildHUD,
    buildStage: buildStage,
    CAMS: CAMS,
    state: state,
    reseed: reseed,
    rand: rand,
    pick: pick,
    mat: mat,
    texMat: texMat,
    box: box, cyl: cyl, sph: sph, cone: cone, torus: torus,
    blobShadow: blobShadow,
    getTex: getTex
  };
})();
//__V14_NEXT__
