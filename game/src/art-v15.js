(function(){
  'use strict';
  var HD = window.HD || (window.HD = {});
  var THREE = window.THREE;

  /*============================ seeded rng ============================*/
  var seedState = 1;
  function reseed(s){ seedState = (s >>> 0) || 1; }
  function rand(a,b){
    var t = (seedState += 0x6D2B79F5) | 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    var r = ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    return a + r * (b - a);
  }
  function ri(n){ return Math.floor(rand(0, n)); }
  function pick(arr){ return arr[Math.floor(rand(0, arr.length))]; }
  function clamp(v, lo, hi){ return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t){ return a + (b - a) * t; }

  /*============================ material helpers ======================*/
  var matCache = {};
  function mat(color, opts){
    opts = opts || {};
    var key = String(color) + '|' + (opts.smooth === true ? 's' : 'f') +
      '|' + (opts.emissive != null ? String(opts.emissive) : '-') +
      '|' + (opts.transparent === true ? 't' : '-') +
      '|' + (opts.map ? 'm' + opts.map.id : '-') +
      '|' + (opts.roughness == null ? '-' : String(opts.roughness)) +
      '|' + (opts.opacity == null ? '-' : String(opts.opacity)) +
      '|' + (opts.side ? 'side' : '-');
    if (matCache[key]) return matCache[key];
    var m = new THREE.MeshStandardMaterial({
      color: color,
      flatShading: opts.smooth !== true,
      roughness: opts.roughness == null ? 0.72 : opts.roughness,
      metalness: opts.metalness == null ? 0.05 : opts.metalness,
      emissive: opts.emissive || 0x000000,
      transparent: opts.transparent === true,
      opacity: opts.opacity == null ? 1 : opts.opacity,
      map: opts.map || null,
      side: opts.side || THREE.FrontSide
    });
    matCache[key] = m;
    return m;
  }

  function box(parent,x,y,z,w,h,d,material,opts){
    opts = opts || {};
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w,h,d), material || mat(0x888888));
    mesh.position.set(x,y,z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow !== true){ mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function cyl(parent,x,y,z,rTop,rBot,h,material,opts){
    opts = opts || {};
    var mesh = new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBot,h,10), material || mat(0x888888));
    mesh.position.set(x,y,z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow !== true){ mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function sph(parent,x,y,z,r,material,opts){
    opts = opts || {};
    var mesh = new THREE.Mesh(new THREE.SphereGeometry(r,10,8), material || mat(0x888888));
    mesh.position.set(x,y,z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow !== true){ mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function cone(parent,x,y,z,r,h,material,opts){
    opts = opts || {};
    var mesh = new THREE.Mesh(new THREE.ConeGeometry(r,h,8), material || mat(0x888888));
    mesh.position.set(x,y,z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow !== true){ mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function torus(parent,x,y,z,r,t,material,opts){
    opts = opts || {};
    var mesh = new THREE.Mesh(new THREE.TorusGeometry(r,t,10,8), material || mat(0x888888));
    mesh.position.set(x,y,z);
    if (opts.rx) mesh.rotation.x = opts.rx;
    if (opts.ry) mesh.rotation.y = opts.ry;
    if (opts.rz) mesh.rotation.z = opts.rz;
    if (opts.noShadow !== true){ mesh.castShadow = true; mesh.receiveShadow = true; }
    parent.add(mesh);
    return mesh;
  }
  function blob(parent,x,z,r,opacity){
    var g = new THREE.CircleGeometry(r == null ? 1 : r, 14);
    var m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: opacity == null ? 0.35 : opacity });
    var mesh = new THREE.Mesh(g, m);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, 0.03, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  function flat(parent,w,d,x,z,y,material,rotY){
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w,d), material);
    mesh.rotation.order='YXZ';
    mesh.rotation.x = -Math.PI / 2;
    if (rotY) mesh.rotation.y = rotY;
    mesh.position.set(x, y == null ? 0 : y, z);
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function tree(parent,x,z,s,palette){
    s = (s == null ? 1 : s) * 1.25;
    var trunk = box(parent, x, 0.8*s, z, 0.22*s, 1.6*s, 0.22*s, mat(0x5d503c), {noShadow:false});
    trunk.position.y = 0.8*s;
    var pal = palette || [0x4d8a3a, 0x6aa84f, 0x3e7033, 0x9bbf7a];
    var n = 2 + Math.floor(rand(0, 2));
    for (var i = 0; i < n; i++){
      var c = pal[Math.floor(rand(0, pal.length))];
      var cy = 1.35*s + rand(0, 0.9*s);
      var cr = 0.7*s + rand(0, 0.55*s);
      var cb = sph(parent, x + rand(-0.55*s, 0.55*s), cy, z + rand(-0.55*s, 0.55*s), cr, mat(c));
      cb.castShadow = true; cb.receiveShadow = true;
    }
    blob(parent, x, z, 0.95*s + rand(0, 0.45*s), 0.3);
    return trunk;
  }

  /*============================ procedural textures ===================*/
  var texCache = {};
  function tex(name, w, h, draw){
    if (texCache[name]) return texCache[name];
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    var ctx = c.getContext('2d');
    draw(ctx, w, h);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    if (THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
    t.needsUpdate = true;
    texCache[name] = t;
    return t;
  }

  var grassTex = tex('grass', 256, 256, function(ctx,w,h){
    ctx.fillStyle = '#6aa34a'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < 44; i++){
      ctx.fillStyle = 'rgba(34,62,20,' + (0.10 + rand(0, 0.14)) + ')';
      ctx.beginPath(); ctx.arc(ri(w), ri(h), 10 + ri(26), 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(88,144,56,0.55)';
    for (var i = 0; i < 360; i++){
      ctx.beginPath(); ctx.moveTo(ri(w), ri(h));
      ctx.lineTo(ri(w) + (ri(4) - 2), ri(h) - (ri(6) + 2));
      ctx.stroke();
    }
    ['#f4a7c2', '#e8b45c', '#d48cf5'].forEach(function(col){
      ctx.fillStyle = col;
      for (var i = 0; i < 18; i++){ ctx.beginPath(); ctx.arc(ri(w), ri(h), 1.6 + ri(3), 0, Math.PI * 2); ctx.fill(); }
    });
  });
  var flowerTex = tex('flower', 256, 256, function(ctx,w,h){
    ctx.fillStyle = '#8fd160'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < 30; i++){
      ctx.fillStyle = 'rgba(34,62,20,' + (0.10 + rand(0, 0.14)) + ')';
      ctx.beginPath(); ctx.arc(ri(w), ri(h), 10 + ri(26), 0, Math.PI * 2); ctx.fill();
    }
    ['#ff7fa3', '#ffd166', '#b388ff', '#ff9aa2'].forEach(function(col){
      ctx.fillStyle = col;
      for (var i = 0; i < 26; i++){ ctx.beginPath(); ctx.arc(ri(w), ri(h), 1.6 + ri(3), 0, Math.PI * 2); ctx.fill(); }
    });
  });
  var plazaTex = tex('plaza', 512, 512, function(ctx,w,h){
    ctx.fillStyle = '#c9c4b8'; ctx.fillRect(0,0,w,h);
    var ts = 96;
    for (var y = 0; y < h; y += ts){
      for (var x = 0; x < w; x += ts){
        var tone = 0.88 + rand(0, 0.10);
        ctx.fillStyle = 'rgb(' + Math.round(190*tone) + ',' + Math.round(184*tone) + ',' + Math.round(170*tone) + ')';
        ctx.fillRect(x+2, y+2, ts-4, ts-4);
        if (rand(0,1) > 0.88){
          ctx.fillStyle = '#e6dfc8';
          ctx.fillRect(x+6, y+6, ts-12, ts-12);
        }
      }
    }
    ctx.strokeStyle = 'rgba(70,64,52,0.55)'; ctx.lineWidth = 4;
    for (var y = 0; y <= h; y += ts){ ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    for (var x = 0; x <= w; x += ts){ ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
  });
  var cobbleTex = tex('cobble', 256, 256, function(ctx,w,h){
    ctx.fillStyle = '#b8b4a8'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < 900; i++){
      var cx = ri(w), cy = ri(h), cr = 2 + ri(5);
      ctx.fillStyle = 'rgba(140,134,120,' + (0.35 + rand(0, 0.25)) + ')';
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(90,84,72,0.5)'; ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(220,212,190,0.35)';
    for (var i = 0; i < 400; i++){ ctx.fillRect(ri(w), ri(h), 1 + ri(2), 1); }
  });
  function wallTex(base){
     if(typeof base==='number') base='#'+('000000'+base.toString(16)).slice(-6);
    var name = 'wall-' + String(base);
    if (texCache[name]) return texCache[name];
    return tex(name, 512, 512, function(ctx,w,h){
      ctx.fillStyle = base || '#e8e4d8'; ctx.fillRect(0,0,w,h);
      for (var i = 0; i < 2200; i++){
        ctx.fillStyle = 'rgba(0,0,0,' + (0.025 + rand(0, 0.045)) + ')';
        ctx.fillRect(ri(w), ri(h), 1, 1);
      }
      ctx.strokeStyle = 'rgba(70,50,30,0.28)'; ctx.lineWidth = 3;
      for (var i = 0; i < 12; i++){
        var x = ri(w);
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + (ri(40) - 20), h); ctx.stroke();
      }
      ctx.fillStyle = '#b8a988';
      for (var i = 0; i < w; i += 34){
        ctx.fillRect(i, h - 28, 28 + ri(10), 28);
      }
    });
  }
  function roofTex(base){
     if(typeof base==='number') base='#'+('000000'+base.toString(16)).slice(-6);
    var name = 'roof-' + String(base);
    if (texCache[name]) return texCache[name];
    return tex(name, 512, 256, function(ctx,w,h){
      ctx.fillStyle = base || '#a67c52'; ctx.fillRect(0,0,w,h);
      var rowH = 14;
      for (var y = 0; y < h; y += rowH){
        var off = (y / rowH) % 2 === 0 ? 0 : 16;
        ctx.fillStyle = 'rgba(0,0,0,' + (0.12 + rand(0, 0.10)) + ')';
        for (var x = off; x < w; x += 32){
          ctx.beginPath(); ctx.arc(x + 16, y + rowH, 11, 0, Math.PI); ctx.fill();
        }
      }
      ctx.fillStyle = 'rgba(60,42,24,0.25)';
      for (var i = 0; i < 300; i++){ ctx.fillRect(ri(w), ri(h), 1 + ri(2), 1); }
    });
  }
  var woodTex = tex('wood', 256, 256, function(ctx,w,h){
    ctx.fillStyle = '#c9a666'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < w; i += 30){
      ctx.fillStyle = 'rgba(110,78,40,' + (0.25 + rand(0, 0.2)) + ')';
      ctx.fillRect(i, 0, 3, h);
    }
    ctx.strokeStyle = 'rgba(90,60,28,0.45)'; ctx.lineWidth = 2;
    for (var i = 0; i < 220; i++){
      ctx.beginPath(); ctx.moveTo(ri(w), ri(h)); ctx.lineTo(ri(w) + (ri(10)-5), ri(h) + (ri(6)-3)); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(50,30,10,0.5)';
    for (var i = 0; i < 26; i++){ ctx.beginPath(); ctx.arc(ri(w), ri(h), 2 + ri(4), 0, Math.PI*2); ctx.fill(); }
  });
  var waterTex = tex('water', 512, 256, function(ctx,w,h){
    ctx.fillStyle = '#5fb8d4'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < 14; i++){
      ctx.fillStyle = 'rgba(140,200,220,' + (0.12 + rand(0, 0.22)) + ')';
      ctx.fillRect(0, ri(h), w, 2 + ri(6));
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 3;
    for (var i = 0; i < 44; i++){
      ctx.beginPath(); ctx.arc(ri(w), ri(h), 8 + ri(22), 0, Math.PI); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (var i = 0; i < 56; i++){ ctx.fillRect(ri(w), ri(h), 2 + ri(3), 1 + ri(2)); }
  });
  var sandTex = tex('sand', 256, 256, function(ctx,w,h){
    ctx.fillStyle = '#e8d4a8'; ctx.fillRect(0,0,w,h);
    for (var i = 0; i < 1400; i++){
      ctx.fillStyle = 'rgba(150,120,70,' + (0.10 + rand(0, 0.18)) + ')';
      ctx.fillRect(ri(w), ri(h), 1 + ri(2), 1 + ri(2));
    }
    ctx.fillStyle = 'rgba(220,200,150,0.3)';
    for (var i = 0; i < 260; i++){ ctx.fillRect(ri(w), ri(h), 1, 1); }
  });
  var stoneTex = tex('stone', 512, 512, function(ctx,w,h){
    ctx.fillStyle = '#a8a8a8'; ctx.fillRect(0,0,w,h);
    var ts = 64;
    for (var y = 0; y < h; y += ts){
      for (var x = 0; x < w; x += ts){
        ctx.strokeStyle = 'rgba(60,60,56,0.5)'; ctx.lineWidth = 4;
        ctx.strokeRect(x, y, ts, ts);
        ctx.fillStyle = 'rgba(0,0,0,' + (0.06 + rand(0, 0.08)) + ')';
        ctx.fillRect(x+4, y+4, ts-8, 2);
      }
    }
  });
  function awningTex(a, b){
    var name = 'awning-' + String(a) + '-' + String(b);
    if (texCache[name]) return texCache[name];
    return tex(name, 256, 128, function(ctx,w,h){
      for (var i = 0; i < w; i += 18){
        ctx.fillStyle = (Math.floor(i/18) % 2 === 0) ? a : b;
        ctx.fillRect(i, 0, 18, h);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.16)';
      for (var i = 0; i < w; i += 20){ ctx.beginPath(); ctx.arc(i + 10, h, 10, 0, Math.PI, true); ctx.fill(); }
    });
  }
  function rugTex(color){
    var name = 'rug-' + String(color);
    if (texCache[name]) return texCache[name];
    return tex(name, 256, 256, function(ctx,w,h){
      ctx.fillStyle = color || '#c9a666'; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 6;
      ctx.strokeRect(14, 14, w-28, h-28);
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(26, 26, w-52, h-52);
      ctx.fillStyle = 'rgba(255,255,255,0.3)';
      for (var i = 0; i < 60; i++){ ctx.fillRect(ri(w), ri(h), 2, 2); }
    });
  }
  var doorTex = tex('door', 128, 256, function(ctx,w,h){
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(0,0,w,h);
    ctx.strokeStyle = '#4a2e18'; ctx.lineWidth = 4;
    for (var i = 0; i < w; i += 26){ ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); }
    ctx.fillStyle = '#8b6a42';
    for (var y = 30; y < h; y += 52){ ctx.fillRect(8, y, 10, 10); ctx.fillRect(w-18, y, 10, 10); }
  });
  function signTex(symbolColor){
    var name = 'sign-' + String(symbolColor);
    if (texCache[name]) return texCache[name];
    return tex(name, 256, 128, function(ctx,w,h){
      ctx.fillStyle = '#f3e7c8'; ctx.fillRect(0,0,w,h);
      ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 6; ctx.strokeRect(4,4,w-8,h-8);
      ctx.fillStyle = symbolColor || '#c9a666';
      // simple star icon
      var cx = w/2, cy = h/2, r = 34;
      ctx.beginPath();
      for (var i = 0; i < 5; i++){
        var a = -Math.PI/2 + i * (Math.PI*2/5);
        ctx.lineTo(cx + Math.cos(a)*r, cy + Math.sin(a)*r);
        a += Math.PI/5;
        ctx.lineTo(cx + Math.cos(a)*(r*0.42), cy + Math.sin(a)*(r*0.42));
      }
      ctx.closePath(); ctx.fill();
    });
  }

  var texMatCache = {};
  function texMat(tex, rx, ry, tint){
    var id = String(tex.id);
    var entry = texMatCache[id];
    var t;
    if (entry && entry.rx === rx && entry.ry === ry){ t = entry.tex; }
    else {
      t = tex.clone();
      t.repeat.set(rx, ry);
      texMatCache[id] = { tex: t, rx: rx, ry: ry };
    }
    return new THREE.MeshStandardMaterial({ map: t, color: tint != null ? tint : 0xffffff });
  }

  /*============================ state =================================*/
  var state = {
    scene: null, camera: null, renderer: null, group: null,
    mode: null, anim: [], walkers: [], boats: [], time: 0,
    hud: null, waterMats: [], built: false, bossBuilt: false, hudBuilt: false
  };

  /*============================ cameras ===============================*/
  var CAMS = {
    town:     { pos: new THREE.Vector3(0, 36, 66),   look: new THREE.Vector3(0, 0, -32) },
    cover:    { pos: new THREE.Vector3(22, 4.5, 34), look: new THREE.Vector3(48, 4, -8) },
    boss:     { pos: new THREE.Vector3(-3, 4.5, 16),  look: new THREE.Vector3(0, 5, -16) },
    map:      { pos: new THREE.Vector3(14, 21, 46),  look: new THREE.Vector3(0, 0, -26) },
    inventory:{ pos: new THREE.Vector3(-15, 7, 42),  look: new THREE.Vector3(-27, 3, -2) }
  };

  /*============================ stubs (replaced by later chunks) ======*/
  var buildCity = function(){
    buildSky(state.group);
    buildGround(state.group);
  };
  var buildBoss = function(){
    buildSky(state.group);
    buildGround(state.group);
  };
  var buildHUD;
  var updateHUD;
  var stepWalkers = function(dt){};

  /*============================ init ==================================*/
  function init(scene, camera, renderer){
    state.scene = scene;
    state.camera = camera;
    state.renderer = renderer;
    state.group = new THREE.Group();
    scene.add(state.group);
    var r = renderer;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.15;
    if (THREE.sRGBEncoding !== undefined) r.outputEncoding = THREE.sRGBEncoding;
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    reseed(1507);
    return state;
  }

  /*============================ setupShot =============================*/
  function setupShot(mode){
    var valid = ['cover','town','boss','map','inventory'];
    if (valid.indexOf(mode) === -1) return null;
    state.mode = mode;
    reseed(1507);
    if (state.group){
      while (state.group.children.length > 0){
        state.group.remove(state.group.children[0]);
      }
    }
    if (mode === 'boss') buildBoss(); else buildCity();
    hideLegacy();
    if (!state.hudBuilt){ buildHUD(); state.hudBuilt = true; }
    updateHUD(mode);
    var c = CAMS[mode];
    return { pos: c.pos.clone(), look: c.look.clone() };
  }

  /*============================ update ================================*/
  function update(dt){
    if (!state.mode) return;
    state.time += Math.min(dt, 0.05);
    var t = state.time;
    for (var i = 0; i < state.anim.length; i++){
      try {
        var a = state.anim[i];
        if (typeof a === "function") a(t, dt);
        else if (a && a.f) a.f(dt, t, a.o);
      } catch (e) {}
    }
    try { stepWalkers(dt); } catch (e) {}
    for (var i = 0; i < state.boats.length; i++){
      var b = state.boats[i];
      b.time += dt * 0.5;
      b.mesh.position.y = b.baseY + Math.sin(b.time + b.off) * 0.14;
      b.mesh.position.x += Math.cos(b.time) * 0.008 * b.dir;
      b.mesh.position.z += Math.sin(b.time) * 0.008 * b.dir;
      if (b.mesh.position.x > 115) b.mesh.position.x = -115;
      if (b.mesh.position.x < -115) b.mesh.position.x = 115;
      if (b.mesh.position.z > 50) b.mesh.position.z = -110;
      if (b.mesh.position.z < -110) b.mesh.position.z = 50;
    }
    for (var i = 0; i < state.waterMats.length; i++){
      var m = state.waterMats[i];
      if (m.map){
        m.map.offset.x += dt * 0.018;
        m.map.offset.y += dt * 0.014;
      }
    }
    hideLegacy();
  }

  /*============================ hideLegacy ============================*/
  function hideLegacy(){
    var scene = state.scene;
    if (!scene) return;
    if (state.group) state.group.visible = true;
    var vh=document.getElementById('v15-hud'); if(vh) vh.style.display='block';
    for (var i = scene.children.length - 1; i >= 0; i--){
      var ch = scene.children[i];
      if (ch !== state.group) ch.visible = false;
    }
    ['title-ribbon','compass','minimap-wrap','hd-ui','quest-card','minimap','bars','clock','toast','boss-bar','phase-banner','touch-buttons','title-screen','v9-hud','v10-hud','v11-hud','v12-hud','v13-hud','v14-hud','artV9Grade','joy-base','joy-stick','menu-map','menu-inventory','menu-pause','menu-skills','menu-journal','menu-settings','win-screen','lose-screen'].forEach(function(id){
      var el = (document && document.getElementById) ? document.getElementById(id) : null;
      if (el) el.style.display = 'none';
    });
  }

  /*============================ sky + lights ==========================*/
  function buildSky(parent, opts){
    opts = opts || {};
    var vert = [
      'varying vec3 vWorldPosition;',
      'void main(){',
      '  vWorldPosition = (modelMatrix * vec4(position,1.0)).xyz;',
      '  gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);',
      '}'
    ].join('\n');
    var frag = [
      'varying vec3 vWorldPosition;',
      'uniform vec3 uZenith;',
      'uniform vec3 uHorizon;',
      'uniform vec3 uSunDir;',
      'void main(){',
      '  float h = normalize(vWorldPosition).y;',
      '  vec3 sky = mix(uHorizon, uZenith, smoothstep(-0.2, 0.95, h));',
      '  float sun = pow(clamp(dot(normalize(vWorldPosition), uSunDir),0.0,1.0), 80.0);',
      '  sky += vec3(1.0, 0.88, 0.62) * sun * 0.55;',
      '  gl_FragColor = vec4(sky, 1.0);',
      '}'
    ].join('\n');
    var uniforms = {
      uZenith: { value: new THREE.Color(0x2f7fe0) },
      uHorizon: { value: new THREE.Color(0xcfeeff) },
      uSunDir: { value: new THREE.Vector3(0.5, 0.72, 0.34).normalize() }
    };
    var skyMat = new THREE.ShaderMaterial({
      uniforms: uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      side: THREE.BackSide,
      fog: false
    });
    var sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 24), skyMat);
    sky.name = 'sky';
    sky.frustumCulled = false;
    parent.add(sky);

    state.scene.fog = new THREE.Fog(0xcfe8f5, 150, 420);

    var hemi = new THREE.HemisphereLight(0xcfeeff, 0x5a7a90, 0.6);
    parent.add(hemi);

    var sunLight = new THREE.DirectionalLight(0xfff8e0, 1.25);
    sunLight.position.set(60, 90, 40);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 1024;
    sunLight.shadow.mapSize.height = 1024;
    sunLight.shadow.camera.left = -120;
    sunLight.shadow.camera.right = 120;
    sunLight.shadow.camera.top = 60;
    sunLight.shadow.camera.bottom = -120;
    sunLight.shadow.bias = -0.0005;
    parent.add(sunLight);

    var rim = new THREE.DirectionalLight(0x40c8e0, 0.35);
    rim.position.set(-70, 40, -80);
    rim.castShadow = false;
    parent.add(rim);

    var sunDir = uniforms.uSunDir.value.clone();
    var sunMesh = new THREE.Mesh(new THREE.SphereGeometry(6, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffd966 }));
    sunMesh.position.copy(sunDir).multiplyScalar(380);
    sunMesh.position.y += 10;
    sunMesh.frustumCulled = false;
    parent.add(sunMesh);

    /* clouds */
    function cloudDrift(group, startX, speed){
      state.anim.push(function(t, dt){
        group.position.x = startX + Math.sin(t * 0.35) * 30 + t * speed;
        if (group.position.x > 260) group.position.x = startX - 260;
      });
    }
    for (var i = 0; i < 26; i++){
      var cgroup = new THREE.Group();
      var n = 4 + Math.floor(rand(0, 4));
      for (var j = 0; j < n; j++){
        var cs = new THREE.Mesh(new THREE.SphereGeometry(3 + rand(0, 3), 8, 6),
          new THREE.MeshBasicMaterial({ color: 0xffffff }));
        cs.scale.set(1, 0.35 + rand(0, 0.4), 1);
        cs.position.set(rand(-14, 14), rand(0, 5), rand(-10, 10));
        cgroup.add(cs);
      }
      cgroup.position.set(rand(-220, 220), rand(72, 112), rand(-260, -130));
      cgroup.scale.setScalar(rand(0.7, 1.3));
      cloudDrift(cgroup, cgroup.position.x, rand(0.02, 0.07));
      parent.add(cgroup);
    }

    /* birds */
    function addBird(group, cx, cz, rad, sp, flap){
      state.anim.push(function(t, dt){
        var a = t * sp;
        group.position.x = cx + Math.cos(a) * rad;
        group.position.z = cz + Math.sin(a) * rad;
        group.position.y = 68 + Math.sin(t * 3 + flap) * 2;
        group.rotation.y = a + Math.PI / 2;
        var f = Math.abs(Math.sin(t * 12 + flap));
        group.children[0].scale.x = f;
        group.children[1].scale.x = f;
      });
    }
    for (var i = 0; i < 14; i++){
      var cx = i % 2 === 0 ? 5 : 72;
      var cz = i % 2 === 0 ? -78 : 2;
      var bgroup = new THREE.Group();
      var wmat = new THREE.MeshBasicMaterial({ color: 0x1e2a33 });
      var wingA = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.6, 3), wmat);
      wingA.rotation.x = Math.PI / 2; wingA.position.set(0.28, 0, 0);
      var wingB = wingA.clone(); wingB.position.set(-0.28, 0, 0); wingB.rotation.z = Math.PI;
      bgroup.add(wingA); bgroup.add(wingB);
      bgroup.position.set(cx, 60 + rand(0, 20), cz);
      addBird(bgroup, cx, cz, rand(14, 26), rand(0.03, 0.07), rand(0, Math.PI * 2));
      parent.add(bgroup);
    }
  }

  /*============================ ground ================================*/
  function buildGround(parent){
    var riverAngle = Math.atan2(-32, 180);

    var grassM = mat(0x5aa040, { map: grassTex });
    flat(parent, 460, 340, 0, -12, -0.05, grassM);

    for (var i = 0; i < 12; i++){
      var h = sph(parent, rand(-190, 190), -0.05 + rand(0, 10), rand(-250, -18), rand(14, 26), mat(0x4d8a3a), { rx: -Math.PI/2 });
      h.scale.set(1, 0.34, 1);
    }

    for (var i = 0; i < 40; i++){
      var fm = new THREE.Mesh(new THREE.CircleGeometry(6, 12), mat(0x8fd160, { map: flowerTex }));
      fm.rotation.x = -Math.PI / 2;
      fm.position.set(rand(-210, 210), 0.04, rand(-245, 0));
      parent.add(fm);
    }

    /* sand banks */
    var sandM = mat(0xe8d4a8, { map: sandTex });
    flat(parent, 280, 40, -20, -22, 0.0, sandM, riverAngle);
    flat(parent, 84, 60, 72, 2, 0.0, sandM);

    /* river */
    var riverMat = new THREE.MeshPhongMaterial({
      color: 0x4fb3c8, shininess: 90, specular: 0xffffff,
      transparent: true, opacity: 0.94
    });
    riverMat.map = waterTex;
    waterTex.repeat.set(30, 3);
    state.waterMats.push(riverMat);
    var river = new THREE.Mesh(new THREE.PlaneGeometry(270, 27), riverMat);
    river.rotation.x = -Math.PI / 2;
    river.rotation.order='YXZ';
    river.rotation.y = riverAngle;
    river.position.set(-20, 0.12, -22);
    river.receiveShadow = true;
    parent.add(river);

    /* lake */
    var lakeMat = riverMat.clone();
    lakeMat.map = waterTex.clone();
    lakeMat.map.repeat.set(10, 7);
    state.waterMats.push(lakeMat);
    var lake = new THREE.Mesh(new THREE.CircleGeometry(1, 32), lakeMat);
    lake.rotation.x = -Math.PI / 2;
    lake.scale.set(38, 24, 1);
    lake.position.set(72, 0.13, 2);
    lake.receiveShadow = true;
    parent.add(lake);

    /* underwater depth */
    var deepM = new THREE.MeshBasicMaterial({ color: 0x2d6b82, transparent: true, opacity: 0.55 });
    flat(parent, 280, 40, -20, -22, 0.02, deepM, riverAngle);
    flat(parent, 84, 60, 72, 2, 0.02, deepM);

    /* foam */
    var foamTex = tex('foam', 256, 64, function(ctx,w,h){
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (var i = 0; i < 120; i++){ ctx.fillRect(ri(w), ri(h), 2 + ri(4), 1 + ri(2)); }
    });
    var foamM = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0.7 });
    foamM.map.repeat.set(40, 1);
    state.waterMats.push(foamM);
    var foam = new THREE.Mesh(new THREE.PlaneGeometry(270, 4), foamM);
    foam.rotation.x = -Math.PI / 2;
    foam.rotation.order='YXZ';
    foam.rotation.y = riverAngle;
    foam.position.set(-20, 0.125, -22);
    parent.add(foam);
    var lakeFoam = new THREE.Mesh(new THREE.RingGeometry(36, 38, 64), foamM);
    lakeFoam.rotation.x = -Math.PI / 2;
    lakeFoam.position.set(72, 0.126, 2);
    parent.add(lakeFoam);

    /* reeds */
    for (var i = 0; i < 90; i++){
      var rx = rand(-115, 75);
      var rz = rand(-40, 16);
      var reed = cone(parent, rx, 0.5, rz, 0.14, 0.5, mat(0x4d8a3a), { noShadow: true });
      reed.rotation.x = rand(-0.3, 0.3);
    }

    /* lily pads + flowers */
    for (var i = 0; i < 24; i++){
      var lx = rand(40, 106);
      var lz = rand(-22, 26);
      var pad = new THREE.Mesh(new THREE.CircleGeometry(1.4, 10), new THREE.MeshBasicMaterial({ color: 0x3e7a5a }));
      pad.rotation.x = -Math.PI / 2;
      pad.position.set(lx, 0.135, lz);
      parent.add(pad);
      sph(parent, lx, 0.15, lz, 0.35, mat(0xff8aa8));
    }

    /* rocks */
    for (var i = 0; i < 50; i++){
      var kx = rand(-120, 110);
      var kz = rand(-44, 44);
      var s = 0.6 + rand(0, 1.4);
      var rock = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), mat(0x969688));
      rock.position.set(kx, 0.15 + s*0.3, kz);
      rock.castShadow = true; rock.receiveShadow = true;
      parent.add(rock);
      blob(parent, kx, kz, s * 0.9, 0.3);
    }
  }

  /*============================ roads =================================*/
  function buildRoads(parent){
    var cobbleM = mat(0xb8b4a8, { map: cobbleTex });
    var curbM = mat(0xe8e4d8);
    var goldM = mat(0xe8c45c);

    /* main avenue horizontal z=16 width 9 x[-98,98] */
    flat(parent, 196, 9, 0, 16, 0.06, cobbleM);
    box(parent, -99, 0.1, 16, 3, 0.3, 9, curbM);
    box(parent, 99, 0.1, 16, 3, 0.3, 9, curbM);
    flat(parent, 196, 1.6, 0, 16, 0.07, goldM);

    /* harbour avenue z=30 width 8 x[20,98], 3 segments slight angles */
    var segs = [
      { x: 59, z: 30, w: 78, ry: 0 },
      { x: 86, z: 40, w: 44, ry: 0.12 },
      { x: 96, z: 52, w: 24, ry: 0.22 }
    ];
    segs.forEach(function(s){
      flat(parent, s.w, 8, s.x, s.z, 0.06, cobbleM, s.ry);
    });

    /* vertical streets */
    var streetX = [-78, -58, -30, 2, 34, 62];
    streetX.forEach(function(x){
      flat(parent, 7, 56, x, -18, 0.06, cobbleM);
    });
    var northX = [-58, -30, 2, 34, 62];
    northX.forEach(function(x){
      flat(parent, 7, 46, x, -46, 0.06, cobbleM);
    });

    /* plaza */
    flat(parent, 42, 42, -30, 10, 0.06, plazaTex);
    torus(parent, -30, 0.065, 10, 21, 1.2, goldM, { rx: -Math.PI/2, noShadow: true });
    torus(parent, -30, 0.07, 10, 26, 1.0, cobbleM, { rx: -Math.PI/2, noShadow: true });

    /* harbour quay */
    box(parent, 52, 0.1, 10, 6, 0.4, 40, mat(0xa8a8a8));
    box(parent, 52, 0.1, -2, 6, 0.4, 40, mat(0xa8a8a8));
    box(parent, 72, 0.1, 22, 40, 0.4, 6, mat(0xa8a8a8));
    box(parent, 72, 0.1, -16, 40, 0.4, 6, mat(0xa8a8a8));

    /* bridge approach ramps */
    box(parent, -38, 1.6, -22, 10, 0.6, 14, mat(0xa8a8a8));
    box(parent, -28, 1.6, -22, 10, 0.6, 14, mat(0xa8a8a8));
    box(parent, 24, 1.2, -22, 10, 0.6, 14, mat(0x9aa080));
    box(parent, 36, 1.2, -22, 10, 0.6, 14, mat(0x9aa080));

    /* lamp posts */
    var lightCount = 0;
    function lamp(x, z, ry){
      box(parent, x, 1.5, z, 0.14, 3, 0.14, mat(0x408aa0));
      sph(parent, x, 3.1, z, 0.22, mat(0xe8c45c, { emissive: 0xffd966 }));
      if (lightCount < 4){
        var pl = new THREE.PointLight(0xfff0c8, 0.9, 14);
        pl.position.set(x, 3.1, z);
        parent.add(pl);
        lightCount++;
      }
    }
    for (var x = -96; x <= 96; x += 16){
      var side = (x / 16) % 2 === 0 ? 1 : -1;
      lamp(x, 16 + side * 5.2, 0);
    }
    streetX.forEach(function(x){
      for (var z = -10; z >= -60; z -= 16){
        lamp(x + ((x/2)|0) % 2 === 0 ? 4 : -4, z, 0);
      }
    });

    /* benches, planters, signposts */
    for (var i = 0; i < 14; i++){
      var bx = rand(-92, 92);
      var bz = rand(-60, 34);
      box(parent, bx, 0.75, bz, 1.4, 0.5, 0.3, mat(0x6b4a2e));
      box(parent, bx, 1.05, bz, 0.1, 0.3, 0.3, mat(0x4a341e));
      box(parent, bx + 1.3, 1.05, bz, 0.1, 0.3, 0.3, mat(0x4a341e));
    }
    for (var i = 0; i < 12; i++){
      var px = rand(-90, 90);
      var pz = rand(-58, 32);
      cyl(parent, px, 0.9, pz, 0.22, 0.22, 1.4, mat(0x8a6d3b));
      sph(parent, px, 2.0, pz, 0.5, mat(pick([0xff7fa3, 0xffd166, 0xb388ff])));
    }
    var junctions = [[-78, 34], [-58, 34], [-30, 34], [2, 34], [34, 34], [62, 34], [-30, 10], [52, 10], [72, 10]];
    junctions.forEach(function(j){
      var sign = box(parent, j[0], 1.6, j[1], 0.1, 1.0, 0.16, mat(0x8a6d3b));
      var board = box(parent, j[0], 2.4, j[1], 1.1, 0.5, 0.04, new THREE.MeshBasicMaterial({ map: signTex(0xc9a666) }));
    });

    /* fences along river bank gaps */
    for (var x = -112; x <= 68; x += 10){
      box(parent, x, 0.35, -44, 0.1, 0.7, 0.1, mat(0x7a6a50));
      box(parent, x + 5, 0.35, -44, 0.1, 0.7, 0.1, mat(0x7a6a50));
    }

    /* avenue trees ~70 */
    var treeX = [-90, -74, -60, -44, -30, -14, 2, 18, 34, 50, 66, 82];
    treeX.forEach(function(x){
      tree(parent, x, 26, 0.9 + rand(0, 0.4));
      tree(parent, x, 6, 0.9 + rand(0, 0.4));
    });
    streetX.forEach(function(x){
      for (var z = -8; z >= -56; z -= 14){
        tree(parent, x + (rand(0,1)===0 ? -5 : 5), z, 0.8 + rand(0, 0.3));
      }
    });
    for (var i = 0; i < 16; i++){
      tree(parent, rand(-30, 30), rand(-8, 28), 1.0 + rand(0, 0.4));
    }
  }

  /*============================ bridges ===============================*/
  function buildBridges(parent){
    var stoneM = mat(0xa8a8a8, { map: stoneTex });
    var lanternM = mat(0xe8c45c, { emissive: 0xffd966 });
    var clothM = mat(0x408aa0);

    /* stone arch bridge x=-34 */
    var segCount = 9;
    for (var i = 0; i < segCount; i++){
      var frac = i / (segCount - 1);
      var dx = (i - (segCount - 1) / 2) * 1.6;
      var dy = 3.2 * Math.sin(frac * Math.PI);
      box(parent, -34 + dx, 0.9 + dy, -22, 5.2, 1.6, 3.2, stoneM);
    }
    box(parent, -34, 3.6, -22, 5.6, 0.5, 3.6, stoneM); /* parapet centre */
    box(parent, -37.5, 3.6, -22, 0.5, 0.6, 3.6, stoneM);
    box(parent, -30.5, 3.6, -22, 0.5, 0.6, 3.6, stoneM);
    /* arch supports into water */
    cyl(parent, -37, 1.0, -22, 1.4, 1.4, 2.6, stoneM);
    cyl(parent, -31, 1.0, -22, 1.4, 1.4, 2.6, stoneM);
    /* steps */
    box(parent, -41, 0.5, -29, 6, 0.5, 3.6, stoneM);
    box(parent, -41, 1.0, -29, 6, 0.5, 3.6, stoneM);
    box(parent, -27, 0.5, -29, 6, 0.5, 3.6, stoneM);
    box(parent, -27, 1.0, -29, 6, 0.5, 3.6, stoneM);
    /* lamps + banners */
    box(parent,-31,4.8,-22,0.14,2.6,0.14,mat(0x408aa0));
    sph(parent,-31,6.2,-22,0.26,mat(0xe8c45c,{emissive:0xffd966}));
    box(parent,-37,4.8,-22,0.14,2.6,0.14,mat(0x408aa0));
    sph(parent,-37,6.2,-22,0.26,mat(0xe8c45c,{emissive:0xffd966}));
    box(parent, -34, 3.0, -24.2, 0.1, 1.4, 0.1, clothM);
    box(parent, -34, 3.0, -19.8, 0.1, 1.4, 0.1, clothM);

    /* wooden bridge x=30 */
    var woodM = mat(0xffffff, { map: woodTex });
    for (var i = 0; i < 7; i++){
      var frac = i / 6;
      var dx = (i - 3) * 1.2;
      var dy = 2.4 * Math.sin(frac * Math.PI);
      box(parent, 30 + dx, 0.85 + dy, -22, 5.0, 0.2, 3.0, woodM);
    }
    box(parent, 30, 1.25, -22, 5.4, 0.18, 3.4, mat(0x7a5a32));
    /* rope rails */
    torus(parent, 30, 1.32, -24.4, 0.09, 2.6, mat(0x5a4224), { rx: Math.PI/2, noShadow: true });
    torus(parent, 30, 1.32, -19.6, 0.09, 2.6, mat(0x5a4224), { rx: Math.PI/2, noShadow: true });
    /* posts */
    for (var i = 0; i < 5; i++){
      var px = 30 + (i - 2) * 1.6;
      cyl(parent, px, 1.0, -24.4, 0.12, 0.12, 0.6, mat(0x5a4224));
      cyl(parent, px, 1.0, -19.6, 0.12, 0.12, 0.6, mat(0x5a4224));
    }
    /* hanging lanterns */
    sph(parent, 30, 1.7, -22, 0.18, lanternM);
    sph(parent, 30, 1.7, -22, 0.18, lanternM);

    /* river bank fill under bridges */
    box(parent, -44, 0.05, -22, 16, 0.4, 14, mat(0xe8d4a8,{map:sandTex}));
    box(parent, 20, 0.05, -22, 20, 0.4, 14, mat(0x9aa080));
  }

  /*============================ export ================================*/
  HD.artV15 = {
    init: init,
    setupShot: setupShot,
    update: update,
    state: state
  };
/* CHUNK2_START */
var buildCity = function(){
  state.anim = [];
  state.walkers = [];
  state.boats = [];
  state.waterMats = [];
  if (!state.group){
    state.group = new THREE.Group();
    state.scene.add(state.group);
  }
  reseed(1507);
  buildSky(state.group);
  buildGround(state.group);
  buildRoads(state.group);
  buildBridges(state.group);

  /* helper: house */
  function house(parent, x, z, rotY, w, d, floors, wallColor, roofColor, opts){
    opts = opts || {};
    w*=1.45; d*=1.45;
    var h = 4.3 * (floors || 1);
    /* base */
    box(parent, x, 0.15, z, w+0.6, 0.3, d+0.6, mat(0xffffff, {map: stoneTex}));
    /* walls */
    var wallM = mat(0xffffff, {map: wallTex(wallColor || '#e8e4d8')});
    box(parent, x, 0.3 + h/2, z, w, h, d, wallM, {ry: rotY});
    /* corner beams */
    var beamM = mat(0x5a3a1e);
    box(parent, x + (w/2-0.18)*Math.cos(rotY) - (d/2-0.18)*Math.sin(rotY), 0.3+h/2, z + (w/2-0.18)*Math.sin(rotY) + (d/2-0.18)*Math.cos(rotY), 0.22, h, 0.22, beamM);
    /* roof: two sloped boxes */
    var roofM = mat(0xffffff, {map: roofTex(roofColor || '#408aa0')});
    var over = 0.6;
    var roofH = 1.6 + (w*0.12);
    var roofMesh = cone(parent, x, 0.3 + h + roofH*0.75, z, Math.max(w,d)*0.74, roofH*1.5, roofM, {ry: rotY + Math.PI/4});
    roofMesh.scale.set((w+over*2)/(Math.max(w,d)*1.05), 1, (d+over*2)/(Math.max(w,d)*1.05));
    /* ridge */
    box(parent, x, 0.3 + h + roofH + 0.12, z, w+over+0.1, 0.24, 0.24, mat(0x4a341e), {ry: rotY});
    /* chimney */
    box(parent, x + 0.6*Math.cos(rotY) - 0.6*Math.sin(rotY), 0.3 + h + roofH*0.6, z + 0.6*Math.sin(rotY) + 0.6*Math.cos(rotY), 0.5, 1.4, 0.5, mat(0xa8a8a8));
    /* smoke puffs */
    (function(){
      var smokeGroup = new THREE.Group();
      smokeGroup.position.set(x + 0.6*Math.cos(rotY) - 0.6*Math.sin(rotY), 0.3 + h + roofH*0.6 + 0.9, z + 0.6*Math.sin(rotY) + 0.6*Math.cos(rotY));
      parent.add(smokeGroup);
      for (var si=0; si<4; si++){
        var sp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 6, 4), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.5}));
        sp.position.set(0, si*0.6, 0);
        smokeGroup.add(sp);
      }
      state.anim.push(function(t,dt){
        for (var i=0;i<smokeGroup.children.length;i++){
          var m = smokeGroup.children[i];
          var phase = (t*0.6 + i*0.35) % 2.0;
          m.position.y = phase * 1.6;
          m.scale.setScalar(0.6 + phase*0.6);
          m.material.opacity = Math.max(0, 0.5 - phase*0.25);
        }
      });
    })();
    /* door */
    var doorM = mat(0x6b4a2e, {map: doorTex});
    box(parent, x + Math.sin(rotY)*0, 0.3 + 1.1, z + 0, 1.1, 2.2, 0.12, doorM, {ry: rotY});
    /* windows */
    var winM = mat(0xffe8a0, {emissive: 0xffd966});
    for (var f=0; f<(floors||1); f++){
      for (var wi=0; wi<2; wi++){
        var wx = x + (wi===0 ? -w*0.25 : w*0.25)*Math.cos(rotY) + 0.0;
        var wz = z + (wi===0 ? -w*0.25 : w*0.25)*Math.sin(rotY);
        box(parent, wx, 0.6 + f*3.2 + 1.6, wz, 0.7, 0.8, 0.1, winM, {ry: rotY});
      }
    }
    /* shutters */
    for (var f=0; f<(floors||1); f++){
      for (var wi=0; wi<2; wi++){
        var wx = x + (wi===0 ? -w*0.25 : w*0.25)*Math.cos(rotY);
        var wz = z + (wi===0 ? -w*0.25 : w*0.25)*Math.sin(rotY);
        box(parent, wx - 0.42*Math.cos(rotY), 0.6 + f*3.2 + 1.6, wz - 0.42*Math.sin(rotY), 0.12, 0.8, 0.06, mat(0x408aa0), {ry: rotY});
        box(parent, wx + 0.42*Math.cos(rotY), 0.6 + f*3.2 + 1.6, wz + 0.42*Math.sin(rotY), 0.12, 0.8, 0.06, mat(0x408aa0), {ry: rotY});
      }
    }
    /* flower box under window */
    if (Math.random() > 0.4){
      box(parent, x + (Math.cos(rotY))*0, 0.4 + 1.0, z, w*0.6, 0.18, 0.18, mat(0x8a6d3b), {ry: rotY});
      for (var fi=0; fi<4; fi++){
        sph(parent, x - 0.5 + fi*0.35, 0.65, z + 0.3, 0.12, mat(pick([0xff7fa3,0xffd166,0xb388ff,0xff9aa2])));
      }
    }
    /* balcony */
    if (opts.balcony){
      var by = 0.3 + (floors||1)*3.2 - 0.2;
      box(parent, x, by, z + 0.6*Math.sin(rotY)+0.0, w*0.9, 0.18, 0.9, mat(0x9a7a4e), {ry: rotY});
      for (var bi=0; bi<5; bi++){
        box(parent, x - w*0.35 + bi*(w*0.175), by+0.4, z + d*0.45, 0.08, 0.8, 0.08, mat(0x9a7a4e));
      }
    }
    /* shopfront */
    if (opts.shop){
      var awnM = mat(0xffffff, {map: awningTex('#c0392b', '#f1c40f')});
      box(parent, x, 0.3 + 2.0, z + 0.55, w+0.4, 0.12, 1.0, awnM, {ry: rotY, rx: -0.3});
      /* sign board */
      box(parent, x, 0.3 + 2.6, z + 0.6, 1.4, 0.7, 0.06, new THREE.MeshBasicMaterial({map: signTex(0xc9a666)}), {ry: rotY});
      /* crates/barrels/goods */
      for (var gi=0; gi<5; gi++){
        box(parent, x + rand(-w/2+0.6, w/2-0.6), 0.45, z + 0.9 + rand(-0.3,0.3), 0.5, 0.5, 0.5, mat(0x9a7a4e));
      }
      cyl(parent, x + rand(-w/2+0.6, w/2-0.6), 0.5, z + 0.9 + rand(-0.3,0.3), 0.3, 0.3, 0.7, mat(0x6b4a2e));
      /* fruit spheres */
      for (var fi=0; fi<8; fi++){
        sph(parent, x + rand(-w/2+0.6, w/2-0.6), 0.75, z + 0.9 + rand(-0.3,0.3), 0.14, mat(pick([0xff6b6b,0xffd166,0x6bcf7f,0xb388ff])));
      }
    }
    /* blob shadow */
    blob(parent, x, z, Math.max(w,d)*0.55, 0.32);
    return null;
  }
  state.house = house;

  /* District A: Market plaza */
  {
    var plazaX = -30, plazaZ = 10;
    /* ring of 8 shop houses */
    for (var i=0; i<8; i++){
      var ang = (i/8)*Math.PI*2;
      var r = 29;
      var hx = plazaX + Math.cos(ang)*r;
      var hz = plazaZ + Math.sin(ang)*r;
      var rot = Math.atan2(plazaX - hx, plazaZ - hz);
      house(state.group, hx, hz, rot, 6 + (i%3)*1.2, 6 + (i%2)*1.5, 2, pick([0xf0ead8,0xffe0d0,0xd8f0e0,0xe0e8ff]), pick([0x408aa0,0xc0392b,0xe8c45c,0x8e44ad]), {shop: true});
    }
    /* fountain centre */
    cyl(state.group, plazaX, 0.15, plazaZ, 4.5, 5, 0.3, mat(0xffffff, {map: stoneTex}));
    cyl(state.group, plazaX, 0.6, plazaZ, 3.2, 3.6, 0.8, mat(0xffffff, {map: stoneTex}));
    cyl(state.group, plazaX, 1.6, plazaZ, 1.6, 2.0, 1.4, mat(0xffffff, {map: stoneTex}));
    sph(state.group, plazaX, 3.2, plazaZ, 0.5, mat(0xe8c45c, {emissive: 0xffd966}));
    /* water jets */
    for (var j=0; j<6; j++){
      var jang = (j/6)*Math.PI*2;
      var coneM = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 6), new THREE.MeshBasicMaterial({color:0x8fd1ff, transparent:true, opacity:0.55}));
      coneM.position.set(plazaX + Math.cos(jang)*1.6, 1.2, plazaZ + Math.sin(jang)*1.6);
      coneM.rotation.x = Math.PI;
      state.group.add(coneM);
    }
    state.anim.push(function(t,dt){
      for (var i=0;i<6;i++){
        var c = state.group.children[state.group.children.length-6+i];
        if (c && c.geometry && c.geometry.type==='ConeGeometry'){
          c.scale.y = 0.8 + Math.sin(t*4 + i)*0.4;
          c.material.opacity = 0.4 + Math.sin(t*4+i)*0.2;
        }
      }
    });
    /* market stalls scattered */
    for (var s=0; s<14; s++){
      var sa = rand(0, Math.PI*2);
      var sr = 8 + rand(0, 12);
      var sx = plazaX + Math.cos(sa)*sr;
      var sz = plazaZ + Math.sin(sa)*sr;
      /* awning roof */
      box(state.group, sx, 1.6, sz, 2.6, 0.12, 1.6, mat(0xffffff, {map: awningTex(pick(['#c0392b','#2980b9','#27ae60','#f39c12']), '#ffffff')}));
      /* counter */
      box(state.group, sx, 0.75, sz, 2.6, 0.9, 0.7, mat(0x9a7a4e));
      /* goods */
      var gtype = ri(6);
      if (gtype===0){ for(var gi=0;gi<5;gi++) sph(state.group, sx-0.9+gi*0.45, 1.35, sz, 0.18, mat(pick([0xff6b6b,0xffd166,0x6bcf7f]))); }
      else if (gtype===1){ for(var gi=0;gi<3;gi++) box(state.group, sx-0.6+gi*0.6, 1.3, sz, 0.4, 0.25, 0.25, mat(0xe8c45c)); }
      else if (gtype===2){ for(var gi=0;gi<4;gi++) cyl(state.group, sx-0.8+gi*0.5, 1.2, sz, 0.12, 0.12, 0.5, mat(0x40c8e0, {transparent:true, opacity:0.7})); }
      else if (gtype===3){ for(var gi=0; gi<6; gi++) sph(state.group, sx-0.9+gi*0.35, 1.25, sz, 0.12, mat(0xff7fa3)); }
      else if (gtype===4){ box(state.group, sx, 1.3, sz, 1.4, 0.4, 0.4, mat(0x8a6d3b)); box(state.group, sx, 1.3, sz+0.3, 1.2, 0.3, 0.3, mat(0x6b4a2e)); }
      else { for(var gi=0;gi<4;gi++) box(state.group, sx-0.8+gi*0.45, 1.2, sz, 0.35, 0.25, 0.25, mat(0x9a7a4e)); }
      /* crates */
      box(state.group, sx+1.5, 0.35, sz-0.4, 0.6, 0.7, 0.6, mat(0x9a7a4e));
      box(state.group, sx-1.6, 0.35, sz+0.3, 0.6, 0.6, 0.6, mat(0x9a7a4e));
    }
    /* bunting poles */
    var poles = [];
    for (var p=0; p<8; p++){
      var pang = (p/8)*Math.PI*2;
      var px = plazaX + Math.cos(pang)*24;
      var pz = plazaZ + Math.sin(pang)*24;
      cyl(state.group, px, 2.5, pz, 0.08, 0.08, 5.0, mat(0x8a6d3b));
      poles.push([px, pz]);
    }
    /* bunting strings between adjacent poles */
    for (var p=0; p<8; p++){
      var a = poles[p], b = poles[(p+1)%8];
      var segs = 12;
      for (var k=0; k<segs; k++){
        var t2 = k/segs;
        var x = lerp(a[0], b[0], t2);
        var z = lerp(a[1], b[1], t2);
        var y = 5.0 - Math.sin(t2*Math.PI)*1.2;
        var flag = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.34, 3), mat(pick([0x40c8e0,0xe8c45c,0xc0392b])));
        flag.rotation.x = Math.PI/2;
        flag.position.set(x, y, z);
        state.group.add(flag);
      }
    }
    /* notice board, well, cart, benches, planters */
    box(state.group, plazaX+18, 1.0, plazaZ-18, 1.6, 2.0, 0.12, mat(0x8a6d3b));
    cyl(state.group, plazaX-18, 0.6, plazaZ+18, 1.0, 1.0, 1.2, mat(0xffffff, {map: stoneTex}));
    box(state.group, plazaX-20, 0.4, plazaZ+20, 1.8, 0.6, 0.9, mat(0x9a7a4e));
    /* cart with hay */
    box(state.group, plazaX+22, 0.6, plazaZ+14, 2.0, 0.4, 1.0, mat(0x9a7a4e));
    cyl(state.group, plazaX+21, 0.3, plazaZ+13.3, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
    cyl(state.group, plazaX+23, 0.3, plazaZ+13.3, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
    for (var hi=0; hi<6; hi++) sph(state.group, plazaX+22+rand(-0.6,0.6), 0.9, plazaZ+14+rand(-0.3,0.3), 0.22, mat(0xe8c45c));
    /* benches */
    for (var bi=0; bi<6; bi++){
      var ba = (bi/6)*Math.PI*2 + 0.3;
      box(state.group, plazaX+Math.cos(ba)*16, 0.4, plazaZ+Math.sin(ba)*16, 1.6, 0.15, 0.4, mat(0x6b4a2e));
      box(state.group, plazaX+Math.cos(ba)*16-0.6, 0.2, plazaZ+Math.sin(ba)*16, 0.1, 0.4, 0.4, mat(0x6b4a2e));
      box(state.group, plazaX+Math.cos(ba)*16+0.6, 0.2, plazaZ+Math.sin(ba)*16, 0.1, 0.4, 0.4, mat(0x6b4a2e));
    }
    /* planters */
    for (var pi=0; pi<10; pi++){
      var pa = rand(0, Math.PI*2);
      var pr = 14 + rand(0, 9);
      cyl(state.group, plazaX+Math.cos(pa)*pr, 0.45, plazaZ+Math.sin(pa)*pr, 0.45, 0.45, 0.9, mat(0xffffff, {map: stoneTex}));
      sph(state.group, plazaX+Math.cos(pa)*pr, 1.1, plazaZ+Math.sin(pa)*pr, 0.55, mat(pick([0xff7fa3,0xffd166,0xb388ff,0xff9aa2,0x6bcf7f])));
    }
    /* hero statue */
    box(state.group, plazaX-12, 1.2, plazaZ+8, 0.6, 2.4, 0.6, mat(0xa8a8a8));
    sph(state.group, plazaX-12, 2.8, plazaZ+8, 0.5, mat(0xe8c45c));
    /* fisher statue at harbour later */
  }

  /* District C: Residential west (placed before harbour for ordering) */
  {
    var walls = [0xf0ead8,0xffe0d0,0xd8f0e0,0xe0e8ff,0xfff0e0];
    var roofs = [0x408aa0,0xc0392b,0xe8c45c,0x8e44ad,0x27ae60];
    /* two streets of houses x -95..-52 */
    for (var i=0; i<14; i++){
      var street = (i < 7) ? -16 : 6;
      var xi = -92 + (i % 7) * 6.5;
      var zi = street;
      house(state.group, xi, zi, Math.PI/2, 6 + (i%3)*1.0, 6 + (i%2)*1.2, 1 + (i%3===0?1:0), walls[i%walls.length], roofs[i%roofs.length], {balcony: (i%4===0)});
    }
    /* gardens fences */
    for (var i=0; i<14; i++){
      var street = (i < 7) ? -16 : 6;
      var xi = -92 + (i % 7) * 6.5;
      for (var f=0; f<4; f++){
        box(state.group, xi-2.5+f*1.2, 0.35, street+4.5, 1.0, 0.7, 0.1, mat(0x7a6a50));
      }
      /* flower beds */
      for (var fb=0; fb<3; fb++){
        box(state.group, xi-1.5+fb*1.2, 0.2, street+5.2, 1.0, 0.2, 0.6, mat(0x8fd160));
        for (var fs=0; fs<4; fs++) sph(state.group, xi-1.5+fb*1.2+rand(-0.3,0.3), 0.35, street+5.2+rand(-0.2,0.2), 0.12, mat(pick([0xff7fa3,0xffd166,0xb388ff])));
      }
    }
    /* windmill hill */
    {
      var wx = -78, wz = -66;
      /* tapered tower */
      cyl(state.group, wx, 5, wz, 1.2, 2.4, 10, mat(0xe8e4d8, {map: wallTex('#e8e4d8')}));
      /* door */
      box(state.group, wx, 1.1, wz+2.0, 1.0, 2.2, 0.12, mat(0x6b4a2e, {map: doorTex}));
      /* windows */
      box(state.group, wx+1.2, 5, wz, 0.6, 0.6, 0.1, mat(0xffe8a0,{emissive:0xffd966}));
      box(state.group, wx-1.2, 5, wz, 0.6, 0.6, 0.1, mat(0xffe8a0,{emissive:0xffd966}));
      /* roof cap */
      cone(state.group, wx, 10.6, wz, 2.6, 2.0, mat(0xc0392b));
      /* blades */
      var bladeGroup = new THREE.Group();
      bladeGroup.position.set(wx, 8.6, wz+2.2);
      state.group.add(bladeGroup);
      for (var b=0; b<4; b++){
        var ang = (b/4)*Math.PI*2;
        var blade = box(bladeGroup, Math.cos(ang)*2.6, 0, Math.sin(ang)*2.6, 5.2, 0.12, 0.35, mat(0x9a7a4e));
        blade.rotation.z = ang;
      }
      state.anim.push(function(t,dt){
        bladeGroup.rotation.z = t*0.9;
      });
      /* path */
      for (var pi=0; pi<8; pi++){
        box(state.group, wx, 0.05, wz+3.5+pi*1.2, 1.6, 0.1, 1.0, mat(0xb8b4a8,{map:cobbleTex}));
      }
    }
    /* chapel */
    {
      var cx = -58, cz = -66;
      box(state.group, cx, 1.6, cz, 6, 3.2, 8, mat(0xf0ead8,{map:wallTex('#f0ead8')}));
      /* bell gable */
      box(state.group, cx, 4.0, cz, 6, 1.2, 0.4, mat(0xa8a8a8));
      cyl(state.group, cx, 4.6, cz, 0.6, 0.6, 1.0, mat(0xc9a666,{emissive:0xffd966}));
      /* roof */
      box(state.group, cx, 3.6, cz, 7, 1.2, 9, mat(0x408aa0,{map:roofTex('#408aa0')}), {rx:0.35});
      box(state.group, cx, 3.6, cz, 7, 1.2, 9, mat(0x408aa0,{map:roofTex('#408aa0')}), {rx:-0.35});
    }
    /* playground */
    {
      var pgx = -88, pgz = -52;
      /* swing frame */
      box(state.group, pgx, 2.0, pgz, 0.15, 4.0, 0.15, mat(0x8a6d3b));
      box(state.group, pgx+3, 2.0, pgz, 0.15, 4.0, 0.15, mat(0x8a6d3b));
      box(state.group, pgx+1.5, 4.0, pgz, 3.3, 0.15, 0.15, mat(0x8a6d3b));
      /* swing seat */
      var seat = box(state.group, pgx+1.5, 2.2, pgz, 1.0, 0.1, 0.4, mat(0x6b4a2e));
      state.anim.push(function(t,dt){
        seat.rotation.x = Math.sin(t*1.4)*0.25;
        seat.position.y = 2.2 + Math.sin(t*1.4)*0.05;
      });
      /* slide */
      box(state.group, pgx+6, 1.5, pgz, 0.8, 0.15, 2.6, mat(0xc0392b), {rx:-0.5});
      box(state.group, pgx+6, 0.8, pgz-1.3, 0.8, 1.6, 0.15, mat(0xc0392b));
    }
    /* laundry lines */
    for (var li=0; li<4; li++){
      var lxa = -90 + li*8, lxb = lxa+6;
      var lza = 8, lzb = 8;
      box(state.group, lxa, 2.6, lza, 0.08, 0.08, 0.08, mat(0x7a6a50));
      box(state.group, lxb, 2.6, lzb, 0.08, 0.08, 0.08, mat(0x7a6a50));
      for (var ci=0; ci<5; ci++){
        var cloth = box(state.group, lerp(lxa,lxb,ci/4), 2.3, lza, 0.7, 0.9, 0.04, mat(pick([0xffffff,0xffe0d0,0xd8f0e0,0xe0e8ff])));
        state.anim.push((function(m, phase){
          return function(t,dt){ m.rotation.z = Math.sin(t*1.2+phase)*0.08; };
        })(cloth, ci));
      }
    }
  }

  /* District B: Harbour (east) */
  {
    /* warehouses */
    for (var i=0; i<6; i++){
      var wx = 42 + i*7;
      var wz = -2 + (i%2)*6;
      box(state.group, wx, 2.0, wz, 9, 4.0, 6, mat(0xffffff,{map:stoneTex}));
      /* big door */
      box(state.group, wx, 1.2, wz+3.1, 2.4, 2.4, 0.12, mat(0x6b4a2e,{map:doorTex}));
      /* hoist */
      box(state.group, wx, 4.6, wz, 0.15, 1.2, 0.15, mat(0x5a3a1e));
      box(state.group, wx, 5.2, wz, 1.2, 0.15, 0.15, mat(0x5a3a1e));
    }
    /* fish market hall open sides */
    {
      var hx = 70, hz = 14;
      box(state.group, hx, 2.0, hz, 14, 4.0, 8, mat(0xffffff,{map:wallTex('#ffffff')}));
      /* striped roof */
      box(state.group, hx, 4.6, hz, 16, 0.3, 10, mat(0xffffff,{map:awningTex('#c0392b','#ffffff')}));
      /* open sides: pillars */
      for (var pi=0; pi<4; pi++){
        box(state.group, hx-6+pi*4, 2.0, hz-4.2, 0.3, 4.0, 0.3, mat(0x8a6d3b));
        box(state.group, hx-6+pi*4, 2.0, hz+4.2, 0.3, 4.0, 0.3, mat(0x8a6d3b));
      }
      /* fish crates inside */
      for (var ci=0; ci<8; ci++){
        box(state.group, hx-5+ci*1.3, 0.4, hz+rand(-2,2), 0.9, 0.5, 0.6, mat(0x9a7a4e));
      }
    }
    /* lighthouse */
    {
      var lx = 78, lz = -16;
      cyl(state.group, lx, 6, lz, 1.6, 2.0, 12, mat(0xffffff));
      /* stripes: horizontal bands */
      for (var bi=0; bi<4; bi++){
        cyl(state.group, lx, 1.5+bi*2.6, lz, 2.05, 2.05, 0.6, mat(0x408aa0));
      }
      /* gallery */
      cyl(state.group, lx, 12.4, lz, 2.4, 2.4, 0.4, mat(0xa8a8a8));
      /* lantern room */
      cyl(state.group, lx, 13.2, lz, 1.4, 1.4, 1.4, mat(0xe8c45c,{emissive:0xffd966, transparent:true, opacity:0.85}));
      /* rotating beam */
      var beam = new THREE.Mesh(new THREE.ConeGeometry(0.4, 28, 6), new THREE.MeshBasicMaterial({color:0xfff0c8, transparent:true, opacity:0.25}));
      beam.rotation.x = Math.PI/2;
      beam.position.set(lx, 13.2, lz);
      state.group.add(beam);
      state.anim.push(function(t,dt){
        beam.rotation.y = t*1.2;
      });
      /* roof cone */
      cone(state.group, lx, 14.6, lz, 1.6, 1.4, mat(0xc0392b));
    }
    /* docks: 4 piers */
    for (var di=0; di<4; di++){
      var dx = 52 + di*6;
      var dz = 10 + di*4;
      /* planks */
      for (var pl=0; pl<12; pl++){
        box(state.group, dx, 0.15, dz - 20 + pl*1.4, 4.0, 0.12, 1.2, mat(0xffffff,{map:woodTex}));
      }
      /* posts */
      for (var pp=0; pp<6; pp++){
        cyl(state.group, dx-1.8, 0.6, dz-20+pp*4, 0.14, 0.14, 1.2, mat(0x5a3a1e));
        cyl(state.group, dx+1.8, 0.6, dz-20+pp*4, 0.14, 0.14, 1.2, mat(0x5a3a1e));
      }
      /* lanterns */
      sph(state.group, dx, 1.6, dz-2, 0.18, mat(0xe8c45c,{emissive:0xffd966}));
      /* crates/barrels/nets */
      box(state.group, dx, 0.45, dz-6, 0.7, 0.6, 0.6, mat(0x9a7a4e));
      cyl(state.group, dx+1.2, 0.5, dz-4, 0.3, 0.3, 0.7, mat(0x6b4a2e));
      /* net pile (torus) */
      torus(state.group, dx-1.0, 0.3, dz-8, 0.6, 0.08, mat(0xc9a666), {rx:Math.PI/2, noShadow:true});
    }
    /* cranes */
    for (var ci=0; ci<2; ci++){
      var cx = 60 + ci*16;
      var cz = 26;
      /* A-frame */
      box(state.group, cx, 2.5, cz, 0.2, 5.0, 0.2, mat(0x5a3a1e), {rz: 0.25});
      box(state.group, cx+0.4, 2.5, cz, 0.2, 5.0, 0.2, mat(0x5a3a1e), {rz: -0.25});
      /* jib */
      box(state.group, cx+3.5, 4.8, cz, 7.0, 0.18, 0.18, mat(0x5a3a1e), {rz: 0.08});
      /* rope */
      box(state.group, cx+3.5, 2.4, cz, 0.06, 4.8, 0.06, mat(0x8a6d3b));
      /* hanging crate */
      var crate = box(state.group, cx+3.5, 0.4, cz, 0.8, 0.8, 0.8, mat(0x9a7a4e));
      state.anim.push((function(m, base){
        return function(t,dt){ m.position.y = base + Math.sin(t*1.1)*0.35; };
      })(crate, 0.4));
    }
    /* boats on lake/river */
    function makeBoat(parent, x, y, z, scale, sailColor){
      scale = scale || 1;
      var hull = box(parent, x, y, z, 2.4*scale, 0.7*scale, 6.0*scale, mat(0xffffff,{map:woodTex}));
      hull.position.y = y;
      /* mast */
      box(parent, x, y + 2.0*scale, z - 0.5*scale, 0.12*scale, 4.0*scale, 0.12*scale, mat(0x5a3a1e));
      /* sail triangle via box scaled */
      var sail = box(parent, x + 0.0, y + 2.6*scale, z - 0.5*scale, 2.6*scale, 3.0*scale, 0.06*scale, mat(sailColor || 0xffffff));
      /* emblem disc */
      var disc = new THREE.Mesh(new THREE.CircleGeometry(0.4*scale, 16), new THREE.MeshBasicMaterial({color:0x40c8e0}));
      disc.position.set(x, y + 2.6*scale, z - 0.5*scale + 0.04*scale);
      parent.add(disc);
      /* rigging lines */
      box(parent, x + 1.2*scale, y + 1.8*scale, z - 0.5*scale, 0.04*scale, 3.6*scale, 0.04*scale, mat(0x8a6d3b));
      box(parent, x - 1.2*scale, y + 1.8*scale, z - 0.5*scale, 0.04*scale, 3.6*scale, 0.04*scale, mat(0x8a6d3b));
      /* wake foam */
      var foam = new THREE.Mesh(new THREE.PlaneGeometry(3*scale, 1.2*scale), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.4}));
      foam.rotation.x = -Math.PI/2;
      foam.position.set(x, 0.13, z + 3.2*scale);
      parent.add(foam);
      return { mesh: hull, baseY: y, time: rand(0,6), off: rand(0,6), dir: 1 };
    }
    /* sail boats */
    for (var bi=0; bi<3; bi++){
      var bx = 50 + bi*14;
      var bz = 2 + bi*6;
      var b = makeBoat(state.group, bx, 0.35, bz, 1.0, 0xffffff);
      state.boats.push(b);
    }
    /* rowboats at docks */
    for (var ri2=0; ri2<4; ri2++){
      var rx = 54 + ri2*5;
      var rz = 16 + ri2*2;
      box(state.group, rx, 0.25, rz, 1.4, 0.4, 2.6, mat(0xffffff,{map:woodTex}));
      box(state.group, rx, 0.45, rz, 1.2, 0.1, 0.3, mat(0x6b4a2e));
      /* oars */
      box(state.group, rx-0.9, 0.35, rz, 0.06, 0.06, 1.6, mat(0x5a3a1e), {ry: 0.3});
      box(state.group, rx+0.9, 0.35, rz, 0.06, 0.06, 1.6, mat(0x5a3a1e), {ry: -0.3});
      /* barrel */
      cyl(state.group, rx, 0.45, rz+0.6, 0.22, 0.22, 0.45, mat(0x6b4a2e));
    }
    /* big trading ship */
    {
      var tx = 86, tz = -6;
      box(state.group, tx, 0.5, tz, 4.0, 1.0, 12.0, mat(0x6b4a2e,{map:woodTex}));
      /* stern castle */
      box(state.group, tx, 2.0, tz-4.5, 3.6, 3.0, 3.0, mat(0x8a6d3b));
      /* two masts */
      box(state.group, tx, 4.0, tz-2, 0.18, 8.0, 0.18, mat(0x5a3a1e));
      box(state.group, tx, 4.0, tz+3, 0.18, 8.0, 0.18, mat(0x5a3a1e));
      /* sails */
      box(state.group, tx+0.0, 5.0, tz-2, 3.0, 4.0, 0.06, mat(0xffffff));
      box(state.group, tx+0.0, 5.0, tz+3, 3.0, 4.0, 0.06, mat(0xffffff));
      /* flags */
      box(state.group, tx, 8.2, tz-2, 1.2, 0.6, 0.04, mat(0x40c8e0));
      /* emblem discs */
      var d1 = new THREE.Mesh(new THREE.CircleGeometry(0.5,16), new THREE.MeshBasicMaterial({color:0x40c8e0}));
      d1.position.set(tx, 5.0, tz-2+0.04); state.group.add(d1);
      var d2 = new THREE.Mesh(new THREE.CircleGeometry(0.5,16), new THREE.MeshBasicMaterial({color:0x40c8e0}));
      d2.position.set(tx, 5.0, tz+3+0.04); state.group.add(d2);
    }
    /* fish drying racks */
    for (var fri=0; fri<3; fri++){
      var fx = 46 + fri*8;
      var fz = 28;
      box(state.group, fx, 0.8, fz, 3.0, 0.1, 0.1, mat(0x5a3a1e));
      box(state.group, fx, 0.8, fz+1.2, 3.0, 0.1, 0.1, mat(0x5a3a1e));
      for (var fi=0; fi<6; fi++){
        box(state.group, fx-1.2+fi*0.5, 0.6, fz+0.6, 0.06, 0.3, 0.06, mat(0x8a6d3b));
      }
    }
    /* lobster pots */
    for (var lpi=0; lpi<6; lpi++){
      cyl(state.group, 50 + lpi*3, 0.4, 32 + (lpi%2)*1.2, 0.35, 0.25, 0.6, mat(0x6b4a2e));
    }
    /* seagulls circling harbour */
    for (var gi=0; gi<8; gi++){
      var ggroup = new THREE.Group();
      var gw = new THREE.MeshBasicMaterial({color:0xffffff});
      var wA = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.0, 3), gw);
      wA.rotation.x = Math.PI/2; wA.position.set(0.18,0,0);
      var wB = wA.clone(); wB.position.set(-0.18,0,0); wB.rotation.z = Math.PI;
      ggroup.add(wA); ggroup.add(wB);
      ggroup.position.set(60 + rand(-12,12), 18 + rand(0,8), 10 + rand(-12,12));
      state.group.add(ggroup);
      var ccx = ggroup.position.x, ccz = ggroup.position.z;
      state.anim.push(function(g, cx, cz, flap){
        return function(t,dt){
          var a = t*0.6;
          g.position.x = cx + Math.cos(a)*12;
          g.position.z = cz + Math.sin(a)*12;
          g.position.y = 18 + Math.sin(t*2+flap)*3;
          g.rotation.y = a + Math.PI/2;
          var f = Math.abs(Math.sin(t*10+flap));
          g.children[0].scale.x = f;
          g.children[1].scale.x = f;
        };
      }(ggroup, ccx, ccz, rand(0,6)));
    }
    /* fisher statue */
    box(state.group, 78, 1.2, -10, 0.6, 2.4, 0.6, mat(0xa8a8a8));
    sph(state.group, 78, 2.8, -10, 0.45, mat(0xe8c45c));
    /* net at feet */
    torus(state.group, 78, 0.3, -8.5, 0.8, 0.06, mat(0xc9a666), {rx:Math.PI/2, noShadow:true});
  }

  /* District D: North bank town */
  {
    var walls = [0xf0ead8,0xffe0d0,0xd8f0e0,0xe0e8ff,0xfff0e0,0xf5f0e8];
    var roofs = [0x408aa0,0xc0392b,0xe8c45c,0x8e44ad,0x27ae60,0x7f8c8d];
    for (var i=0; i<12; i++){
      var xi = -56 + i*10;
      var zi = -48;
      house(state.group, xi, zi, Math.PI, 6 + (i%3)*1.1, 6 + (i%2)*1.3, 1 + (i%4===0?1:0), walls[i%walls.length], roofs[i%roofs.length], {shop: (i%3===0), balcony: (i%5===0)});
    }
    /* inn with big sign + stable + horses */
    {
      var ix = -18, iz = -48;
      house(state.group, ix, iz, Math.PI, 11, 9, 2, 0xffe0d0, 0xc0392b, {shop: true, balcony: true});
      /* big sign */
      box(state.group, ix, 3.6, iz+5.2, 2.6, 1.0, 0.08, new THREE.MeshBasicMaterial({map: signTex(0xc0392b)}));
      /* stable */
      box(state.group, ix+12, 1.6, iz, 8, 3.2, 6, mat(0xffffff,{map:woodTex}));
      /* horses */
      function makeHorse(parent, x, z){
        var body = box(parent, x, 1.2, z, 1.6, 0.9, 0.6, mat(0x8b5a2b));
        box(parent, x+0.9, 1.7, z, 0.5, 0.6, 0.4, mat(0x8b5a2b)); /* neck */
        box(parent, x+1.2, 2.0, z, 0.6, 0.5, 0.5, mat(0x8b5a2b)); /* head */
        for (var li=0; li<4; li++){
          box(parent, x -0.5 + (li%2)*1.0, 0.5, z -0.2 + Math.floor(li/2)*0.4, 0.2, 1.0, 0.2, mat(0x8b5a2b));
        }
        box(parent, x-0.9, 1.3, z, 0.6, 0.2, 0.2, mat(0x5a3a1e)); /* tail */
        box(parent, x+0.95, 2.2, z, 0.08, 0.3, 0.5, mat(0x5a3a1e)); /* mane */
        box(parent, x+0.7, 1.3, z+0.25, 0.5, 0.15, 0.6, mat(0xc0392b)); /* saddle */
        return body;
      }
      for (var hi=0; hi<3; hi++){
        var horse = makeHorse(state.group, ix+9+hi*2.2, iz+1.5);
        state.anim.push((function(m, phase){
          return function(t,dt){ m.rotation.x = Math.sin(t*2+phase)*0.04; };
        })(horse, hi));
      }
    }
    /* blacksmith */
    {
      var bx = 14, bz = -48;
      house(state.group, bx, bz, Math.PI, 8, 7, 1, 0xa8a8a8, 0x7f8c8d, {shop: true});
      /* forge glow */
      box(state.group, bx, 1.0, bz+2.0, 1.6, 1.2, 1.0, mat(0xff6b3a, {emissive:0xff3a00}));
      /* anvil */
      box(state.group, bx+2.5, 0.5, bz+1.0, 0.8, 0.4, 0.5, mat(0x4a4a4a));
      /* chimney sparks particles via small spheres */
      for (var si=0; si<12; si++){
        var sp = sph(state.group, bx+0.5, 3.2, bz, 0.08, mat(0xffd966,{emissive:0xffd966}), {noShadow:true});
        state.anim.push((function(m, phase){
          return function(t,dt){
            var p = (t*1.4 + phase) % 2.0;
            m.position.y = 3.2 + p*2.5;
            m.position.x = bx + 0.5 + Math.sin(t*3+phase)*0.4;
            m.material.opacity = Math.max(0, 1 - p/2.0);
            m.visible = (m.material.opacity > 0.05);
          };
        })(sp, si*0.17));
      }
    }
    /* bakery */
    house(state.group, 30, -48, Math.PI, 8, 7, 1, 0xf5f0e8, 0xc0392b, {shop: true});
    /* library tower */
    {
      var lx2 = 52, lz2 = -48;
      cyl(state.group, lx2, 6, lz2, 2.0, 2.4, 12, mat(0xe8e4d8,{map:wallTex('#e8e4d8')}));
      cone(state.group, lx2, 13.5, lz2, 2.6, 2.0, mat(0x408aa0));
      for (var wi=0; wi<4; wi++){
        var wa = (wi/4)*Math.PI*2;
        box(state.group, lx2 + Math.cos(wa)*2.0, 6, lz2 + Math.sin(wa)*2.0, 0.6, 0.8, 0.1, mat(0xffe8a0,{emissive:0xffd966}));
      }
    }
    /* town wall segments + gate towers */
    for (var wi=0; wi<8; wi++){
      var wx2 = -60 + wi*15;
      box(state.group, wx2, 1.5, -72, 14, 3.0, 1.2, mat(0xffffff,{map:stoneTex}));
    }
    /* gate towers flanking stone bridge north end */
    box(state.group, -40, 3.0, -72, 3.0, 6.0, 3.0, mat(0xffffff,{map:stoneTex}));
    box(state.group, -28, 3.0, -72, 3.0, 6.0, 3.0, mat(0xffffff,{map:stoneTex}));
    box(state.group, -34, 4.5, -72, 1.0, 1.2, 0.4, mat(0x408aa0));
    /* banners */
    for (var bi=0; bi<6; bi++){
      box(state.group, -60+bi*22, 4.0, -72, 0.1, 2.0, 0.06, mat(0x408aa0));
      box(state.group, -60+bi*22, 3.0, -72, 1.0, 0.6, 0.04, mat(0xe8c45c));
    }
  }

  /* District E: Castle hill */
  {
    /* elevated platform y=6 */
    var platform = box(state.group, 5, 3.0, -80, 26, 6.0, 20, mat(0xffffff,{map:stoneTex}));
    /* retaining walls */
    box(state.group, 5, 1.5, -70, 26, 3.0, 1.2, mat(0xffffff,{map:stoneTex}));
    box(state.group, 5, 1.5, -90, 26, 3.0, 1.2, mat(0xffffff,{map:stoneTex}));
    box(state.group, -8, 1.5, -80, 1.2, 3.0, 20, mat(0xffffff,{map:stoneTex}));
    box(state.group, 18, 1.5, -80, 1.2, 3.0, 20, mat(0xffffff,{map:stoneTex}));
    /* switchback path/stairs */
    for (var si=0; si<12; si++){
      box(state.group, -12 + (si%2)*2, 0.5 + si*0.5, -78 + si*0.6, 4.0, 0.3, 2.0, mat(0xb8b4a8,{map:cobbleTex}));
    }
    /* keep with 4 corner towers */
    var corners = [[-6,-88],[16,-88],[-6,-72],[16,-72]];
    corners.forEach(function(c){
      cyl(state.group, c[0], 9.0, c[1], 1.6, 2.0, 12, mat(0xffffff,{map:stoneTex}));
      cone(state.group, c[0], 16.0, c[1], 2.4, 2.0, mat(0x408aa0));
      sph(state.group, c[0], 18.2, c[1], 0.35, mat(0xe8c45c,{emissive:0xffd966}));
    });
    /* central keep taller */
    box(state.group, 5, 12.0, -80, 9, 12, 9, mat(0xffffff,{map:stoneTex}));
    box(state.group, 5, 20.0, -80, 7, 4, 7, mat(0xffffff,{map:stoneTex}));
    cone(state.group, 5, 24.5, -80, 5.0, 3.0, mat(0x408aa0));
    sph(state.group, 5, 27.8, -80, 0.5, mat(0xe8c45c,{emissive:0xffd966}));
    /* arched gate */
    box(state.group, 5, 7.0, -70.5, 4.0, 5.0, 1.4, mat(0x6b4a2e,{map:doorTex}));
    /* lit windows many */
    for (var wi=0; wi<8; wi++){
      var wa = (wi/8)*Math.PI*2;
      box(state.group, 5 + Math.cos(wa)*4.6, 10 + (wi%2)*4, -80 + Math.sin(wa)*4.6, 0.6, 0.8, 0.1, mat(0xffe8a0,{emissive:0xffd966}));
    }
    /* banners teal/gold hanging sway */
    for (var bi=0; bi<4; bi++){
      var ba = (bi/4)*Math.PI*2;
      var bx2 = 5 + Math.cos(ba)*5.5;
      var bz2 = -80 + Math.sin(ba)*5.5;
      var banner = box(state.group, bx2, 10.0, bz2, 0.1, 3.0, 1.0, mat(bi%2===0?0x408aa0:0xe8c45c));
      state.anim.push((function(m, phase){
        return function(t,dt){ m.rotation.y = Math.sin(t*1.1+phase)*0.12; };
      })(banner, bi));
    }
    /* flag on top waving */
    var flagGroup = new THREE.Group();
    flagGroup.position.set(5, 28.5, -80);
    state.group.add(flagGroup);
    for (var fi=0; fi<6; fi++){
      var seg = box(flagGroup, fi*0.35, 0, 0, 0.35, 0.06, 1.2, mat(0x408aa0));
      state.anim.push((function(m, i){
        return function(t,dt){ m.rotation.y = Math.sin(t*2.2 + i*0.4)*0.25; };
      })(seg, fi));
    }
    /* courtyard trees/lamps */
    for (var ti=0; ti<4; ti++){
      var ta = (ti/4)*Math.PI*2;
      tree(state.group, 5 + Math.cos(ta)*6, -80 + Math.sin(ta)*6, 0.8);
    }
    for (var li=0; li<4; li++){
      var la = (li/4)*Math.PI*2 + 0.78;
      cyl(state.group, 5 + Math.cos(la)*7, 1.5, -80 + Math.sin(la)*7, 0.12, 0.12, 3.0, mat(0x408aa0));
      sph(state.group, 5 + Math.cos(la)*7, 3.1, -80 + Math.sin(la)*7, 0.22, mat(0xe8c45c,{emissive:0xffd966}));
    }
  }

  /* District F: Bell temple east-back */
  {
    var tx = 66, tz = -62;
    /* raised terrace */
    box(state.group, tx, 0.6, tz, 16, 1.2, 16, mat(0xe8e4d8,{map:stoneTex}));
    /* pagoda 3 tiers */
    for (var tier=0; tier<3; tier++){
      var tw = 9 - tier*2;
      var ty = 1.2 + tier*3.4;
      box(state.group, tx, ty+1.2, tz, tw, 2.4, tw, mat(0xffffff,{map:wallTex('#ffffff')}));
      /* roof */
      box(state.group, tx, ty+2.6, tz, tw+1.6, 0.3, tw+1.6, mat(0x408aa0,{map:roofTex('#408aa0')}), {rx:0.3});
      box(state.group, tx, ty+2.6, tz, tw+1.6, 0.3, tw+1.6, mat(0x408aa0,{map:roofTex('#408aa0')}), {rx:-0.3});
      /* gold trim torus */
      torus(state.group, tx, ty+2.6, tz, (tw+1.6)*0.5, 0.08, mat(0xe8c45c,{emissive:0xffd966}), {rx:Math.PI/2, noShadow:true});
    }
    /* belfry open: big bronze bell visible */
    cyl(state.group, tx, 1.2+3*3.4+1.2, tz, 1.0, 1.0, 1.4, mat(0xc9a666,{emissive:0xffd966, metalness:0.6}));
    /* lanterns */
    for (var li=0; li<6; li++){
      var la = (li/6)*Math.PI*2;
      sph(state.group, tx + Math.cos(la)*7, 1.8, tz + Math.sin(la)*7, 0.22, mat(0xe8c45c,{emissive:0xffd966}));
    }
    /* cherry trees pink around */
    for (var ci=0; ci<8; ci++){
      var ca = (ci/8)*Math.PI*2;
      var cx2 = tx + Math.cos(ca)*9;
      var cz2 = tz + Math.sin(ca)*9;
      var trunk = box(state.group, cx2, 1.2, cz2, 0.18, 2.4, 0.18, mat(0x5a3a1e));
      trunk.position.y = 1.2;
      for (var b=0; b<5; b++){
        sph(state.group, cx2 + rand(-0.8,0.8), 2.6 + rand(0,1.0), cz2 + rand(-0.8,0.8), 0.7, mat(0xff8aa8));
      }
      blob(state.group, cx2, cz2, 0.9, 0.3);
    }
    /* stone lanterns path */
    for (var pi=0; pi<6; pi++){
      cyl(state.group, tx - 14 + pi*2.2, 0.6, tz + 4, 0.2, 0.2, 1.2, mat(0xffffff,{map:stoneTex}));
      sph(state.group, tx - 14 + pi*2.2, 1.3, tz + 4, 0.18, mat(0xe8c45c,{emissive:0xffd966}));
    }
  }

  /* District G: Nature frame */
  {
    /* snow mountains back row */
    for (var mi=0; mi<9; mi++){
      var mx = -160 + mi*40;
      var mz = -120 - (mi%3)*18;
      var mh = 40 + rand(0, 22);
      var mr = 18 + rand(0, 10);
      cone(state.group, mx, mh/2, mz, mr, mh, mat(0x9aa0b8));
      /* white cap */
      cone(state.group, mx, mh - 3, mz, mr*0.27, 7, mat(0xffffff));
      /* ridge shading second darker cone offset */
      cone(state.group, mx + 3, mh/2 - 2, mz + 2, mr*0.7, mh*0.85, mat(0x7a88a0));
    }
    /* nearer green hills */
    for (var hi=0; hi<6; hi++){
      var hx = -120 + hi*45;
      var hz = -135;
      var hh = 6 + rand(0, 6);
      var hr = 22 + rand(0, 10);
      var hill=sph(state.group, hx, -hr*0.72, hz, hr, mat(0x4d8a3a)); hill.scale.set(1,0.22,1);
    }
    /* pine forests clusters west/east edges */
    for (var pi=0; pi<60; pi++){
      var px = (pi < 30) ? rand(-118, -95) : rand(95, 118);
      var pz = rand(-90, 40);
      var h = 1.6 + rand(0, 1.2);
      cyl(state.group, px, h/2, pz, 0.12, 0.18, h, mat(0x5d503c));
      cone(state.group, px, h + 0.6, pz, 0.9 + rand(0,0.5), 2.2, mat(0x2f6b3a));
      cone(state.group, px, h + 2.0, pz, 0.6 + rand(0,0.3), 1.6, mat(0x3e7a48));
    }
    /* blossom trees near temple/plaza */
    for (var bi=0; bi<12; bi++){
      var bx = (bi < 6) ? rand(58, 74) : rand(-38, -22);
      var bz = (bi < 6) ? rand(-58, -46) : rand(2, 16);
      var trunk = box(state.group, bx, 1.2, bz, 0.18, 2.4, 0.18, mat(0x5d503c));
      trunk.position.y = 1.2;
      for (var b=0; b<6; b++){
        sph(state.group, bx + rand(-0.9,0.9), 2.6 + rand(0,1.2), bz + rand(-0.9,0.9), 0.7, mat(0xff8aa8));
      }
      blob(state.group, bx, bz, 0.9, 0.3);
    }
    /* park grove SE foreground */
    {
      var gx = 70, gz = 38;
      for (var ti=0; ti<8; ti++){
        tree(state.group, gx + rand(-6,6), gz + rand(-6,6), 0.9 + rand(0,0.4));
      }
      /* picnic blankets */
      flat(state.group, 2.4, 2.0, gx-2, gz-2, 0.04, mat(0xc0392b));
      flat(state.group, 2.0, 1.8, gx+3, gz+1, 0.04, mat(0x408aa0));
      /* baskets */
      box(state.group, gx-2, 0.2, gz-2, 0.5, 0.4, 0.5, mat(0x9a7a4e));
      box(state.group, gx+3, 0.2, gz+1, 0.5, 0.4, 0.5, mat(0x9a7a4e));
    }
    /* foreground framing bottom corners */
    /* bottom-left cart + signpost */
    box(state.group, -110, 0.6, 40, 2.0, 0.4, 1.0, mat(0x9a7a4e));
    cyl(state.group, -109, 0.3, 39.3, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
    cyl(state.group, -111, 0.3, 39.3, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
    cyl(state.group, -108, 1.6, 40, 0.1, 0.1, 3.2, mat(0x8a6d3b));
    box(state.group, -108, 3.4, 40, 1.2, 0.5, 0.06, new THREE.MeshBasicMaterial({map: signTex(0xc9a666)}));
    /* flower beds bottom-left */
    box(state.group, -100, 0.2, 42, 3.0, 0.2, 1.2, mat(0x8fd160));
    for (var f=0; f<8; f++) sph(state.group, -100+rand(-1.2,1.2), 0.35, 42+rand(-0.4,0.4), 0.12, mat(pick([0xff7fa3,0xffd166,0xb388ff,0xff9aa2])));
    /* bottom-right crates */
    box(state.group, 108, 0.35, 42, 0.7, 0.7, 0.7, mat(0x9a7a4e));
    box(state.group, 110, 0.35, 42.5, 0.6, 0.6, 0.6, mat(0x9a7a4e));
    box(state.group, 109, 0.95, 42.2, 0.5, 0.5, 0.5, mat(0x9a7a4e));
    /* fence bottom-right */
    for (var fi=0; fi<6; fi++){
      box(state.group, 104 + fi*1.4, 0.35, 44, 0.1, 0.7, 0.1, mat(0x7a6a50));
    }
    /* grass tufts */
    for (var ti=0; ti<40; ti++){
      cone(state.group, rand(-118,118), 0.25, rand(36, 46), 0.12, 0.5, mat(0x4d8a3a), {noShadow:true});
    }
  }

  /* Props everywhere: barrels, crates, sacks, pots, hay bales, carts, fences, hedges, flower planters, statues, obelisk */
  {
    /* barrels */
    for (var i=0; i<40; i++){
      cyl(state.group, rand(-110,110), 0.5, rand(-78,44), 0.35, 0.35, 0.9, mat(0x6b4a2e));
    }
    /* crates */
    for (var i=0; i<50; i++){
      box(state.group, rand(-110,110), 0.35, rand(-78,44), 0.6, 0.7, 0.6, mat(0x9a7a4e));
    }
    /* sacks */
    for (var i=0; i<24; i++){
      sph(state.group, rand(-110,110), 0.3, rand(-78,44), 0.35, mat(0xc9a666));
    }
    /* pots */
    for (var i=0; i<18; i++){
      cyl(state.group, rand(-110,110), 0.4, rand(-78,44), 0.25, 0.3, 0.6, mat(0xc0392b));
      sph(state.group, rand(-110,110), 0.75, rand(-78,44), 0.25, mat(0x6bcf7f));
    }
    /* hay bales */
    for (var i=0; i<12; i++){
      cyl(state.group, rand(-110,110), 0.45, rand(-78,44), 0.6, 0.6, 0.9, mat(0xe8c45c), {rz: Math.PI/2});
    }
    /* carts */
    for (var i=0; i<6; i++){
      var cx = rand(-100,100);
      var cz = rand(-70,40);
      box(state.group, cx, 0.6, cz, 2.0, 0.4, 1.0, mat(0x9a7a4e));
      cyl(state.group, cx-0.9, 0.3, cz-0.6, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
      cyl(state.group, cx+0.9, 0.3, cz-0.6, 0.4, 0.4, 0.18, mat(0x4a341e), {rz: Math.PI/2});
      for (var gi=0; gi<4; gi++) box(state.group, cx+rand(-0.6,0.6), 0.9, cz+rand(-0.3,0.3), 0.4, 0.4, 0.4, mat(0x8a6d3b));
    }
    /* fences */
    for (var i=0; i<60; i++){
      box(state.group, rand(-115,115), 0.35, rand(-80,46), 0.1, 0.7, 0.1, mat(0x7a6a50));
    }
    /* hedges (rounded boxes green) */
    for (var i=0; i<20; i++){
      box(state.group, rand(-110,110), 0.5, rand(-78,44), 2.4, 1.0, 0.6, mat(0x3e7a48));
    }
    /* flower planters */
    for (var i=0; i<16; i++){
      cyl(state.group, rand(-110,110), 0.45, rand(-78,44), 0.4, 0.4, 0.9, mat(0xffffff,{map:stoneTex}));
      sph(state.group, rand(-110,110), 1.0, rand(-78,44), 0.5, mat(pick([0xff7fa3,0xffd166,0xb388ff,0xff9aa2])));
    }
    /* statues */
    box(state.group, -20, 1.2, 26, 0.6, 2.4, 0.6, mat(0xa8a8a8));
    sph(state.group, -20, 2.8, 26, 0.5, mat(0xe8c45c));
    box(state.group, 34, 1.2, 20, 0.6, 2.4, 0.6, mat(0xa8a8a8));
    sph(state.group, 34, 2.8, 20, 0.45, mat(0x40c8e0));
    /* obelisk / waystone with glowing rune ring */
    {
      var ox = -8, oz = -30;
      box(state.group, ox, 2.5, oz, 0.6, 5.0, 0.6, mat(0xffffff,{map:stoneTex}));
      torus(state.group, ox, 3.0, oz, 1.2, 0.08, mat(0x40c8e0,{emissive:0x40c8e0}), {rx:Math.PI/2, noShadow:true});
      state.anim.push(function(t,dt){
        /* find torus by name? just animate last water? skip */
      });
    }
  }

  /* walkers: simple villagers */
  for (var i=0; i<18; i++){
    var wgroup = new THREE.Group();
    var body = box(wgroup, 0, 0.9, 0, 0.5, 1.2, 0.4, mat(pick([0xc0392b,0x408aa0,0x27ae60,0x8e44ad,0xf39c12])));
    box(wgroup, 0, 1.9, 0, 0.35, 0.35, 0.35, mat(0xf5d0a9));
    wgroup.position.set(rand(-90,90), 0, rand(-70,40));
    state.group.add(wgroup);
    state.walkers.push({ mesh: wgroup, x: wgroup.position.x, z: wgroup.position.z, dir: rand(0, Math.PI*2), speed: 0.6 + rand(0,0.6) });
  }
  function stepWalkers(dt){
    for (var i=0; i<state.walkers.length; i++){
      var w = state.walkers[i];
      w.dir += rand(-0.02, 0.02);
      w.x += Math.cos(w.dir)*w.speed*dt;
      w.z += Math.sin(w.dir)*w.speed*dt;
      if (w.x > 105 || w.x < -105) w.dir += Math.PI;
      if (w.z > 44 || w.z < -82) w.dir += Math.PI;
      w.mesh.position.x = w.x;
      w.mesh.position.z = w.z;
      w.mesh.rotation.y = w.dir;
      w.mesh.position.y = Math.sin(state.time*4 + i)*0.02;
    }
  }
  state.stepWalkers = stepWalkers;

  /* hide boss group if present */
  if (state.bossGroup) state.bossGroup.visible = false;
  state.built = true;
};

/* patch stepWalkers reference in update() is via state.stepWalkers; but update calls stepWalkers(dt) global. Define global alias: */
var stepWalkers = function(dt){ if (state.stepWalkers) state.stepWalkers(dt); };

/* keep buildBoss stub until chunk4; ensure city visible */
var _buildCity15 = buildCity;
buildCity = function () {
  _buildCity15();
  if (!state.group) return;
  if (state.mode === 'boss') return;
  buildSouth(state.group);
  buildPeople(state.group);
};

function pBox(w,h,d,m){var q=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);q.castShadow=true;q.receiveShadow=true;return q;}
function pCyl(rt,rb,h,m,s){var q=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s||10),m);q.castShadow=true;q.receiveShadow=true;return q;}
function pSph(r,m,s){var q=new THREE.Mesh(new THREE.SphereGeometry(r,s||12,Math.max(6,(s||12)*2/3|0)),m);q.castShadow=true;q.receiveShadow=true;return q;}
function pCone(r,h,m,s){var q=new THREE.Mesh(new THREE.ConeGeometry(r,h,s||8),m);q.castShadow=true;q.receiveShadow=true;return q;}
function pTorus(r,t,m,s){var q=new THREE.Mesh(new THREE.TorusGeometry(r,t,10,s||20),m);q.castShadow=true;q.receiveShadow=true;return q;}
function person(parent, x, z, opts) {
  opts = opts || {};
  var g = new THREE.Group();
  g.position.set(x, 0, z);
  parent.add(g);
  g.scale.setScalar(1.35);
  var skin = opts.skin || '#f0c39b';
  var cloth = opts.cloth || '#2b7fa8';
  var cloth2 = opts.cloth2 || '#1f5f7a';
  var hair = opts.hair || '#2a1a12';
  var legMat = mat(opts.leg || '#4a3b32');
  var shoeMat = mat('#2b2b2b');
  var clothMat = mat(cloth);
  var cloth2Mat = mat(cloth2);
  var hairMat = mat(hair);
  var skinMat = mat(skin);
  var hip = 1.02;
  var legL = new THREE.Group();
  legL.position.set(-0.27, hip, 0);
  var legR = new THREE.Group();
  legR.position.set(0.27, hip, 0);
  g.add(legL);
  g.add(legR);
  var legLMesh = pCyl(0.11, 0.075, 1.0, legMat, 6);
  legLMesh.position.y = -0.5;
  legL.add(legLMesh);
  var legRMesh = pCyl(0.11, 0.075, 1.0, legMat, 6);
  legRMesh.position.y = -0.5;
  legR.add(legRMesh);
  var shoeL = pBox(0.18, 0.1, 0.3, shoeMat);
  shoeL.position.set(0, -1.0, 0.08);
  legL.add(shoeL);
  var shoeR = pBox(0.18, 0.1, 0.3, shoeMat);
  shoeR.position.set(0, -1.0, 0.08);
  legR.add(shoeR);
  var body = new THREE.Group();
  body.position.y = hip;
  g.add(body);
  var tunicMat = mat(opts.tunic || cloth);
  var tunic = pCone(0.52, 0.62, tunicMat, 8);
  tunic.position.y = 0.32;
  body.add(tunic);
  var torso = pSph(0.4, clothMat, 10);
  torso.scale.set(1, 0.9, 0.9);
  torso.position.y = 0.78;
  body.add(torso);
  var belt = pBox(0.86, 0.12, 0.5, mat(opts.belt || '#6b4a2f'));
  belt.position.y = 0.56;
  body.add(belt);
  if (opts.apron) {
    var apron = pBox(0.5, 0.62, 0.06, mat(opts.apronColor || '#e8e2d4'));
    apron.position.set(0, 0.36, 0.36);
    body.add(apron);
  }
  if (opts.scarf) {
    var scarf = pBox(0.5, 0.12, 0.08, mat(opts.scarfColor || '#b33a3a'));
    scarf.position.set(0, 1.02, 0.3);
    body.add(scarf);
  }
  if (opts.cape) {
    var cape = pSph(0.55, mat(opts.capeColor || '#7a2e2e'), 8);
    cape.scale.set(1, 1.35, 0.35);
    cape.position.set(0, 0.9, -0.35);
    body.add(cape);
  }
  var armL = new THREE.Group();
  armL.position.set(-0.6, 1.62, 0);
  var armR = new THREE.Group();
  armR.position.set(0.6, 1.62, 0);
  g.add(armL);
  g.add(armR);
  var upperL = pCyl(0.1, 0.08, 0.46, clothMat, 6);
  upperL.position.y = -0.23;
  armL.add(upperL);
  var foreL = new THREE.Group();
  foreL.position.y = -0.46;
  armL.add(foreL);
  var foreLMesh = pCyl(0.08, 0.06, 0.4, skinMat, 6);
  foreLMesh.position.y = -0.2;
  foreL.add(foreLMesh);
  var handL = pSph(0.1, skinMat, 8);
  handL.position.y = -0.44;
  foreL.add(handL);
  var upperR = pCyl(0.1, 0.08, 0.46, clothMat, 6);
  upperR.position.y = -0.23;
  armR.add(upperR);
  var foreR = new THREE.Group();
  foreR.position.y = -0.46;
  armR.add(foreR);
  var foreRMesh = pCyl(0.08, 0.06, 0.4, skinMat, 6);
  foreRMesh.position.y = -0.2;
  foreR.add(foreRMesh);
  var handR = pSph(0.1, skinMat, 8);
  handR.position.y = -0.44;
  foreR.add(handR);
  var head = new THREE.Group();
  head.position.y = 1.98;
  g.add(head);
  var skull = pSph(0.31, skinMat, 12);
  head.add(skull);
  var earL = pSph(0.07, skinMat, 8);
  earL.position.set(-0.31, -0.02, 0);
  head.add(earL);
  var earR = pSph(0.07, skinMat, 8);
  earR.position.set(0.31, -0.02, 0);
  head.add(earR);
  var eyeL = pSph(0.035, mat('#1a1a1a'), 8);
  eyeL.scale.set(1, 0.8, 0.5);
  eyeL.position.set(-0.11, 0.06, 0.27);
  head.add(eyeL);
  var eyeR = pSph(0.035, mat('#1a1a1a'), 8);
  eyeR.scale.set(1, 0.8, 0.5);
  eyeR.position.set(0.11, 0.06, 0.27);
  head.add(eyeR);
  var hiL = pSph(0.012, mat('#ffffff'), 6);
  hiL.position.set(-0.12, 0.08, 0.3);
  head.add(hiL);
  var hiR = pSph(0.012, mat('#ffffff'), 6);
  hiR.position.set(0.1, 0.08, 0.3);
  head.add(hiR);
  var browL = pBox(0.12, 0.025, 0.02, mat('#3a2418'));
  browL.position.set(-0.11, 0.14, 0.28);
  head.add(browL);
  var browR = pBox(0.12, 0.025, 0.02, mat('#3a2418'));
  browR.position.set(0.11, 0.14, 0.28);
  head.add(browR);
  var nose = pCone(0.035, 0.09, mat('#d99b77'), 6);
  nose.position.set(0, -0.02, 0.33);
  nose.rotation.x = Math.PI / 2;
  head.add(nose);
  var mouth = pBox(0.14, 0.035, 0.02, mat('#8a4a4a'));
  mouth.position.set(0, -0.12, 0.3);
  head.add(mouth);
  var blushL = pSph(0.06, mat('#e88a8a'), 8);
  blushL.scale.set(1, 0.6, 0.3);
  blushL.position.set(-0.2, -0.06, 0.27);
  head.add(blushL);
  var blushR = pSph(0.06, mat('#e88a8a'), 8);
  blushR.scale.set(1, 0.6, 0.3);
  blushR.position.set(0.2, -0.06, 0.27);
  head.add(blushR);
  var hairCap = pSph(0.34, hairMat, 10);
  hairCap.scale.set(1, 0.72, 1);
  hairCap.position.set(0, 0.12, -0.02);
  head.add(hairCap);
  var hairBack = pSph(0.33, hairMat, 10);
  hairBack.scale.set(1, 1.15, 0.75);
  hairBack.position.set(0, -0.02, -0.1);
  head.add(hairBack);
  if (opts.hairStyle === 'twin') {
    var tlL = pSph(0.12, hairMat, 8);
    tlL.position.set(-0.3, 0.08, -0.02);
    head.add(tlL);
    var tlR = pSph(0.12, hairMat, 8);
    tlR.position.set(0.3, 0.08, -0.02);
    head.add(tlR);
    var tailL = pCone(0.1, 0.42, hairMat, 6);
    tailL.position.set(-0.32, -0.2, -0.08);
    tailL.rotation.z = 0.5;
    head.add(tailL);
    var tailR = pCone(0.1, 0.42, hairMat, 6);
    tailR.position.set(0.32, -0.2, -0.08);
    tailR.rotation.z = -0.5;
    head.add(tailR);
  } else if (opts.hairStyle === 'long') {
    var back = pSph(0.34, hairMat, 10);
    back.scale.set(1, 1.7, 0.7);
    back.position.set(0, -0.35, -0.12);
    head.add(back);
    var sideL = pSph(0.14, hairMat, 8);
    sideL.position.set(-0.3, -0.1, 0);
    head.add(sideL);
    var sideR = pSph(0.14, hairMat, 8);
    sideR.position.set(0.3, -0.1, 0);
    head.add(sideR);
  } else if (opts.hairStyle === 'bun') {
    var bun = pSph(0.16, hairMat, 8);
    bun.position.set(0, 0.38, -0.08);
    head.add(bun);
  } else if (opts.hairStyle === 'mohawk') {
    var moh = pCone(0.14, 0.42, hairMat, 6);
    moh.position.set(0, 0.34, -0.02);
    head.add(moh);
    for (var mi = 0; mi < 5; mi++) {
      var spike = pBox(0.05, 0.16, 0.06, hairMat);
      spike.position.set(-0.14 + mi * 0.07, 0.34 + mi * 0.04, -0.02);
      head.add(spike);
    }
  } else if (opts.hairStyle === 'bald') {
    var hatMat = mat(opts.hatColor || '#c9a36a');
    if (opts.hat === 'wizard') {
      var coneHat = pCone(0.42, 0.8, hatMat, 8);
      coneHat.position.set(0, 0.55, 0);
      head.add(coneHat);
      var band = pTorus(0.4, 0.04, mat('#6b4a2f'), 12);
      band.rotation.x = Math.PI / 2;
      band.position.set(0, 0.18, 0);
      head.add(band);
    } else if (opts.hat === 'straw') {
      var brim = pCyl(0.5, 0.5, 0.04, hatMat, 16);
      brim.position.set(0, 0.1, 0);
      head.add(brim);
      var crown = pCyl(0.2, 0.24, 0.18, hatMat, 12);
      crown.position.set(0, 0.22, 0);
      head.add(crown);
    } else if (opts.hat === 'hood') {
      var hood = pSph(0.4, hairMat, 10);
      hood.scale.set(1, 1.15, 0.9);
      hood.position.set(0, 0.12, -0.05);
      head.add(hood);
      var hoodOpen = pSph(0.24, skinMat, 10);
      hoodOpen.position.set(0, -0.02, 0.16);
      head.add(hoodOpen);
    } else if (opts.hat === 'helmet') {
      var helm = pCyl(0.36, 0.38, 0.24, mat('#4a5560'), 12);
      helm.position.set(0, 0.22, 0);
      head.add(helm);
      var visor = pBox(0.5, 0.08, 0.18, mat('#2b333b'));
      visor.position.set(0, 0.12, 0.28);
      head.add(visor);
    } else if (opts.hat === 'flower') {
      var crown = pTorus(0.3, 0.04, mat('#d94f8a'), 12);
      crown.rotation.x = Math.PI / 2;
      crown.position.set(0, 0.24, 0);
      head.add(crown);
      for (var fi = 0; fi < 6; fi++) {
        var petal = pSph(0.06, mat(['#e86a9a', '#f2c94c', '#9a6ade'][fi % 3]), 6);
        var ang = fi * Math.PI / 3;
        petal.position.set(Math.cos(ang) * 0.3, 0.26 + Math.sin(ang * 2) * 0.08, Math.sin(ang) * 0.3);
        head.add(petal);
      }
    } else {
      var wide = pCyl(0.5, 0.52, 0.08, hatMat, 16);
      wide.position.set(0, 0.12, 0);
      head.add(wide);
      var top = pCyl(0.24, 0.28, 0.22, hatMat, 12);
      top.position.set(0, 0.26, 0);
      head.add(top);
    }
  } else if (opts.hairStyle === 'cap') {
    var cap = pSph(0.34, hairMat, 10);
    cap.scale.set(1, 0.6, 1);
    cap.position.set(0, 0.2, 0);
    head.add(cap);
    var brim = pBox(0.55, 0.06, 0.16, hairMat);
    brim.position.set(0, 0.12, 0.28);
    head.add(brim);
  }
  var held = null;
  if (opts.held === 'basket') {
    held = pCyl(0.22, 0.16, 0.28, mat('#a9743f'), 10);
    held.position.set(0.65, 1.25, 0);
    armR.add(held);
  } else if (opts.held === 'staff') {
    held = pCyl(0.035, 0.035, 1.6, mat('#6b4a2f'), 6);
    held.position.set(0.72, 1.15, 0);
    held.rotation.z = -0.18;
    armR.add(held);
    var orb = pSph(0.12, mat('#f2c94c'), 8);
    orb.position.set(0.82, 1.95, 0);
    armR.add(orb);
  } else if (opts.held === 'lute') {
    held = pCyl(0.05, 0.05, 0.9, mat('#8a5a32'), 8);
    held.position.set(0.68, 1.25, 0);
    held.rotation.z = -0.6;
    armR.add(held);
    var soundbox = pSph(0.16, mat('#d9b382'), 8);
    soundbox.position.set(0.82, 1.6, 0);
    armR.add(soundbox);
  } else if (opts.held === 'fish') {
    held = pBox(0.16, 0.3, 0.04, mat('#b9d8e8'));
    held.position.set(0.7, 1.15, 0);
    held.rotation.z = 0.2;
    armR.add(held);
    var tail = pCone(0.05, 0.18, mat('#9cc4d4'), 6);
    tail.position.set(0.7, 1.32, 0);
    armR.add(tail);
  } else if (opts.held === 'book') {
    held = pBox(0.28, 0.36, 0.03, mat('#f2e6c9'));
    held.position.set(0.68, 1.3, 0);
    held.rotation.x = 0.2;
    armR.add(held);
    var pages = pBox(0.24, 0.32, 0.02, mat('#fff8e8'));
    pages.position.set(0.68, 1.3, 0.02);
    armR.add(pages);
  } else if (opts.held === 'hammer') {
    held = pCyl(0.05, 0.05, 0.9, mat('#6b4a2f'), 6);
    held.position.set(0.7, 1.15, 0);
    armR.add(held);
    var headHammer = pBox(0.18, 0.22, 0.12, mat('#8a8f98'));
    headHammer.position.set(0.78, 1.62, 0);
    armR.add(headHammer);
  } else if (opts.held === 'tray') {
    held = pCyl(0.28, 0.28, 0.04, mat('#c9a36a'), 12);
    held.position.set(0.72, 1.35, 0);
    armR.add(held);
    var food = pSph(0.12, mat('#e8a24a'), 8);
    food.position.set(0, 0.06, 0);
    held.add(food);
  } else if (opts.held === 'flowers') {
    held = pCyl(0.12, 0.1, 0.3, mat('#d94f8a'), 8);
    held.position.set(0.68, 1.25, 0);
    armR.add(held);
    for (var fl = 0; fl < 5; fl++) {
      var petal = pSph(0.05, mat(['#f2c94c', '#e86a9a', '#9a6ade'][fl % 3]), 6);
      petal.position.set(-0.05 + fl * 0.03, 0.25 + (fl % 2) * 0.08, 0);
      held.add(petal);
    }
  } else if (opts.held === 'umbrella') {
    held = pCyl(0.04, 0.04, 1.5, mat('#6b4a2f'), 6);
    held.position.set(0.7, 1.2, 0);
    held.rotation.z = 0.25;
    armR.add(held);
    var canopy = pCone(0.5, 0.3, mat(opts.umbrellaColor || '#b33a3a'), 12);
    canopy.position.set(0.85, 1.95, 0);
    canopy.rotation.x = Math.PI;
    armR.add(canopy);
  }
  blob(g, 0, 0, 0.95, 0.3);
  return { group: g, legL: legL, legR: legR, armL: armL, armR: armR, head: head, body: body };
}

function buildSouth(parent){
 for(var x=-84;x<=84;x+=15){
  if(x>-38&&x<10) continue;
        state.house(parent,x+rand(-2,2),43+rand(-1,3),Math.PI,7+rand(0,2.5),7,2,pick([0xf0ead8,0xffe0d0,0xd8f0e0,0xe0e8ff,0xfff3c9]),pick([0x408aa0,0xc0392b,0xe8a33d,0x7d5ba6,0x2a9d8f]),{shop:(x%30===0)});
  tree(parent,x+7,36,rand(0.9,1.4));
 }
 for(var i=0;i<26;i++){
  var tx=rand(-92,92); if(tx>-30&&tx<6) tx+=44; tree(parent,tx,rand(34,46),rand(0.8,1.5), i%5===0?[0xf2a7c3,0xf7c8d8,0xe88ab0]:undefined);
 }
 for(var cx=-72;cx<=72;cx+=18){ if(cx>-24&&cx<12) continue; box(parent,cx,0.8,21,3.2,1.0,1.8,mat(0xffffff,{map:woodTex})); box(parent,cx,2.0,21,3.6,0.18,2.4,mat(pick([0xc0392b,0x2a9d8f,0xe8a33d])),{rx:0.18}); cyl(parent,cx-1.2,0.45,22,0.45,0.45,0.18,mat(0x5a4224),{rx:Math.PI/2}); cyl(parent,cx+1.2,0.45,22,0.45,0.45,0.18,mat(0x5a4224),{rx:Math.PI/2}); for(var gi=0;gi<6;gi++) sph(parent,cx-1.2+gi*0.48,1.45,21,0.2,mat(pick([0xff6b6b,0xffd166,0x6bcf7f,0xff7fa3]))); }
}
function buildPeople(parent) {
  if (state.peopleGroup) {
    state.peopleGroup.removeFromParent();
  }
  var cover = state.mode === 'cover';
  var heroX = 34, heroZ = 22, heroRot = 0.35;
  var compX = 37.4, compY = 4.2, compZ = 21.2, compScale = 1.25;
  if (cover) {
    var cam = CAMS.cover.pos;
    var look = CAMS.cover.look;
    var fwd = new THREE.Vector3().subVectors(look, cam).normalize();
    var right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    var left = right.clone().negate();
    var heroDist = 14.0;
    var heroSide = 3.0;
    heroX = cam.x + fwd.x * heroDist + left.x * heroSide;
    heroZ = cam.z + fwd.z * heroDist + left.z * heroSide;
    var toCam = new THREE.Vector3(cam.x - heroX, 0, cam.z - heroZ).normalize();
    heroRot = Math.atan2(toCam.x, toCam.z) - 0.8;
    compX = heroX - Math.cos(heroRot) * 3.2 + Math.sin(heroRot) * 0.6;
    compZ = heroZ + Math.sin(heroRot) * 3.2 + Math.cos(heroRot) * 0.6;
    compY = 4.4;
    clearCoverProps(cam.x, cam.z, heroX, heroZ, compX, compZ);
  }
  var pg = new THREE.Group();
  state.group.add(pg);
  state.peopleGroup = pg;
  state.walkers = [];
  state.anim = state.anim || [];
  var hero = person(pg, heroX, heroZ, {
    skin: '#f2c7a0',
    cloth: '#2a8fa8',
    cloth2: '#1b6b7d',
    hair: '#14b8c4',
    hairStyle: 'twin',
    hat: 'flower',
    belt: '#c9a36a',
    tunic: '#f2e6c9',
    scarf: true,
    scarfColor: '#b33a3a',
    cape: true,
    capeColor: '#b33a3a',
    held: cover ? null : 'staff'
  });
  hero.group.scale.setScalar(2.0);
  hero.group.position.set(heroX, 0, heroZ);
  hero.group.rotation.y = heroRot;
  var sword = pCyl(0.035, 0.035, 2.2, mat('#8fe8ff', { emissive: 0x8fe8ff }), 6);
  sword.position.set(0.15, 0.55, 0);
  sword.rotation.z = -0.7;
  hero.armR.add(sword);
  var guard = pBox(0.22, 0.12, 0.18, mat('#c9a36a'));
  guard.position.set(0.15, -0.4, 0);
  hero.armR.add(guard);
  var gem = pSph(0.08, mat('#8fe8ff'), 8);
  gem.position.set(0.15, -0.32, 0.05);
  hero.armR.add(gem);
  var shield = pCyl(0.55, 0.55, 0.12, mat('#2a8fa8'), 16);
  shield.rotation.x = Math.PI / 2;
  shield.position.set(-0.3, -0.15, 0.18);
  hero.armL.add(shield);
  var rim = pTorus(0.5, 0.05, mat('#c9a36a'), 16);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-0.3, -0.15, 0.26);
  hero.armL.add(rim);
  state.hero = hero;
  var companion = new THREE.Group();
  companion.position.set(compX, compY, compZ);
  companion.scale.setScalar(compScale);
  pg.add(companion);
  var orb = pSph(0.85, mat('#ffffff'), 16);
  companion.add(orb);
  var ce = pSph(0.12, mat('#1a1a1a'), 8);
  ce.scale.set(1, 0.8, 0.5);
  ce.position.set(-0.16, 0.12, 0.7);
  companion.add(ce);
  var ce2 = pSph(0.12, mat('#1a1a1a'), 8);
  ce2.scale.set(1, 0.8, 0.5);
  ce2.position.set(0.16, 0.12, 0.7);
  companion.add(ce2);
  var che1 = pSph(0.035, mat('#ffffff'), 6);
  che1.position.set(-0.2, 0.18, 0.74);
  companion.add(che1);
  var che2 = pSph(0.035, mat('#ffffff'), 6);
  che2.position.set(0.2, 0.18, 0.74);
  companion.add(che2);
  var cb1 = pSph(0.07, mat('#e88a8a'), 8);
  cb1.scale.set(1, 0.6, 0.3);
  cb1.position.set(-0.3, -0.1, 0.68);
  companion.add(cb1);
  var cb2 = pSph(0.07, mat('#e88a8a'), 8);
  cb2.scale.set(1, 0.6, 0.3);
  cb2.position.set(0.3, -0.1, 0.68);
  companion.add(cb2);
  var halo = pTorus(1.1, 0.04, mat('#c9a36a'), 24);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.35;
  companion.add(halo);
  var wingL = pSph(0.28, mat('#ffffff'), 8);
  wingL.scale.set(0.6, 1.4, 0.3);
  wingL.position.set(-0.9, 0.2, -0.2);
  companion.add(wingL);
  var wingR = pSph(0.28, mat('#ffffff'), 8);
  wingR.scale.set(0.6, 1.4, 0.3);
  wingR.position.set(0.9, 0.2, -0.2);
  companion.add(wingR);
  state.companion = companion;
  var npcCount = 0;
  function addNPC(x, z, opts, mode) {
    var o = opts || {};
    o.pose = o.pose || 'stand';
    o.style = o.style || 'plain';
    var p = person(pg, x, z, o);
    var w = {
      rig: p,
      pos: new THREE.Vector3(x, 0, z),
      target: new THREE.Vector3(x, 0, z),
      home: new THREE.Vector3(x, 0, z),
      speed: o.speed || 0.9,
      phase: Math.random() * Math.PI * 2,
      pause: 0,
      idle: 0,
      mode: mode || 'walk',
      baseRot: o.rot || 0,
      isHero: false
    };
    state.walkers.push(w);
    npcCount++;
    return w;
  }
  var palettes = [
    { cloth: '#2b7fa8', hair: '#2a1a12' },
    { cloth: '#b34a3a', hair: '#1b1b1b' },
    { cloth: '#6a8a3a', hair: '#3a2418' },
    { cloth: '#8a5a9a', hair: '#5a3a2a' },
    { cloth: '#c9a36a', hair: '#14b8c4' },
    { cloth: '#3a6a8a', hair: '#1b1b1b' },
    { cloth: '#a84a6a', hair: '#4a2a1a' },
    { cloth: '#5a8a6a', hair: '#2a1a12' }
  ];
  var hairStyles = ['cap', 'twin', 'long', 'bun', 'mohawk', 'bald', 'cap', 'twin'];
  var hats = [null, null, null, 'wizard', 'straw', 'hood', 'helmet', 'flower'];
  function scatter(n, cx, cz, r, opts) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2;
      var d = Math.sqrt(Math.random()) * r;
      var x = cx + Math.cos(a) * d;
      var z = cz + Math.sin(a) * d;
      var p = palettes[i % palettes.length];
      addNPC(x, z, {
        skin: ['#f0c39b', '#d9a37a', '#8a5a3a', '#f0d0b0'][i % 4],
        cloth: p.cloth,
        hair: p.hair,
        hairStyle: hairStyles[i % hairStyles.length],
        hat: hats[i % hats.length],
        apron: i % 5 === 0,
        scarf: i % 7 === 0,
        cape: i % 11 === 0,
        held: i % 6 === 0 ? 'basket' : (i % 9 === 0 ? 'staff' : (i % 13 === 0 ? 'flowers' : null)),
        speed: 0.9 + Math.random() * 0.8,
        rot: Math.random() * Math.PI * 2
      }, 'walk');
    }
  }
  scatter(22, 0, 0, 14, { district: 'plaza' });
  scatter(16, 18, 0, 12, { district: 'avenue' });
  scatter(16, -14, 8, 12, { district: 'harbour' });
  scatter(12, -18, -10, 12, { district: 'west' });
  scatter(12, 8, -20, 12, { district: 'north' });
  scatter(6, 0, 4, 10, { district: 'bridge' });
  scatter(6, 14, -14, 10, { district: 'castle' });
  scatter(6, -8, 16, 10, { district: 'park' });
  var vendorPositions = [
    [-4, -2], [-2, 2], [2, -3], [4, 1], [-8, 4], [8, -4],
    [-14, 12], [-12, 16], [12, 14], [14, 18], [-18, -12], [18, -12]
  ];
  for (var vi = 0; vi < vendorPositions.length; vi++) {
    var vp = vendorPositions[vi];
    addNPC(vp[0] - 1.2, vp[1], {
      cloth: '#c9a36a',
      hair: '#2a1a12',
      hairStyle: 'long',
      apron: true,
      apronColor: '#e8e2d4',
      held: 'tray',
      pose: 'vendor',
      rot: 0
    }, 'static');
    addNPC(vp[0] + 1.2, vp[1] + 1.0, {
      cloth: '#b34a3a',
      hair: '#1b1b1b',
      hairStyle: 'twin',
      held: 'basket',
      pose: 'browse',
      rot: Math.PI
    }, 'static');
  }
  addNPC(-6, 18, {
    cloth: '#6b4a2f',
    hair: '#4a3a2a',
    hairStyle: 'long',
    held: 'staff',
    pose: 'elder',
    speed: 0.35
  }, 'static');
  addNPC(-14, 8, {
    cloth: '#4a5560',
    hair: '#1b1b1b',
    hairStyle: 'bald',
    hat: 'helmet',
    held: 'hammer',
    pose: 'smith'
  }, 'static');
  addNPC(16, -8, {
    cloth: '#2b7fa8',
    hair: '#1b1b1b',
    hairStyle: 'cap',
    held: 'staff',
    pose: 'guard',
    speed: 0.8
  }, 'static');
  addNPC(18, -7, {
    cloth: '#6b4a2f',
    hair: '#2a1a12',
    hairStyle: 'long',
    held: 'staff',
    pose: 'guard',
    speed: 0.8
  }, 'static');
  addNPC(6, 20, {
    cloth: '#8a5a9a',
    hair: '#3a2418',
    hairStyle: 'bun',
    held: 'book',
    pose: 'keeper'
  }, 'static');
  addNPC(20, 4, {
    cloth: '#c9a36a',
    hair: '#14b8c4',
    hairStyle: 'cap',
    held: 'lute',
    pose: 'musician'
  }, 'static');
  addNPC(-20, -14, {
    cloth: '#2b7fa8',
    hair: '#1b1b1b',
    hairStyle: 'cap',
    held: 'fish',
    pose: 'fisher',
    speed: 0.4
  }, 'static');
  addNPC(-22, -12, {
    cloth: '#6b4a2f',
    hair: '#2a1a12',
    hairStyle: 'long',
    held: 'basket',
    pose: 'porter'
  }, 'static');
  addNPC(22, 12, {
    cloth: '#3a6a8a',
    hair: '#1b1b1b',
    hairStyle: 'bald',
    hat: 'wide',
    held: 'umbrella',
    pose: 'sailor'
  }, 'static');
  var children = [];
  for (var ci = 0; ci < 6; ci++) {
    var cx = -10 + (ci % 3) * 5;
    var cz = 10 + Math.floor(ci / 3) * 4;
    var child = addNPC(cx, cz, {
      skin: '#f0c39b',
      cloth: ['#e86a9a', '#f2c94c', '#6ab0e8'][ci % 3],
      hair: '#2a1a12',
      hairStyle: 'twin',
      held: ci % 2 === 0 ? 'flowers' : null,
      pose: 'child'
    }, 'child');
    children.push(child);
  }
  for (var di = 0; di < 4; di++) {
    var dog = new THREE.Group();
    dog.position.set(-12 + di * 3, 0, 14 + (di % 2) * 2);
    pg.add(dog);
    var bodyD = pBox(0.5, 0.3, 0.9, mat('#8a5a3a'));
    dog.add(bodyD);
    var headD = pSph(0.22, mat('#8a5a3a'), 8);
    headD.position.set(0, 0.28, 0.55);
    dog.add(headD);
    var earL = pSph(0.08, mat('#6a4028'), 6);
    earL.position.set(-0.12, 0.42, 0.55);
    dog.add(earL);
    var earR = pSph(0.08, mat('#6a4028'), 6);
    earR.position.set(0.12, 0.42, 0.55);
    dog.add(earR);
    var tailD = pCone(0.08, 0.4, mat('#8a5a3a'), 6);
    tailD.position.set(0, 0.35, -0.5);
    tailD.rotation.x = -0.6;
    dog.add(tailD);
    state.anim.push({ o: dog, f: function (dt, t, d) { d.rotation.y = Math.sin(t * 6 + di) * 0.5; } });
  }
  var duckMat = mat('#e8a24a');
  for (var du = 0; du < 5; du++) {
    var duck = new THREE.Group();
    duck.position.set(-10 + du * 5, 0.12, 24 + (du % 3) * 2);
    pg.add(duck);
    var db = pSph(0.35, duckMat, 10);
    duck.add(db);
    var dh = pSph(0.2, duckMat, 8);
    dh.position.set(0, 0.25, 0.45);
    duck.add(dh);
    var beak = pCone(0.08, 0.18, mat('#f2c94c'), 6);
    beak.position.set(0, 0.22, 0.68);
    beak.rotation.x = Math.PI / 2;
    duck.add(beak);
    state.anim.push({ o: duck, f: function (dt, t, d) { d.position.y = 0.12 + Math.sin(t * 2 + du) * 0.05; } });
  }
  for (var fr = 0; fr < 3; fr++) {
    var deer = new THREE.Group();
    deer.position.set(20 + fr * 2, 0, -18 + fr * 2);
    pg.add(deer);
    var dbody = pBox(0.8, 0.7, 1.6, mat('#8a5a3a'));
    deer.add(dbody);
    var dhead = pSph(0.35, mat('#8a5a3a'), 8);
    dhead.position.set(0, 1.0, 1.1);
    deer.add(dhead);
    var earL2 = pSph(0.12, mat('#6a4028'), 6);
    earL2.position.set(-0.2, 1.2, 1.1);
    deer.add(earL2);
    var earR2 = pSph(0.12, mat('#6a4028'), 6);
    earR2.position.set(0.2, 1.2, 1.1);
    deer.add(earR2);
    state.anim.push({ o: deer, f: function (dt, t, d) { d.rotation.y = Math.sin(t * 0.5 + fr) * 0.4; } });
  }
  var qNPCs = [
    [-6, 18, 'elder'],
    [-22, -12, 'fisher'],
    [-14, 8, 'smith'],
    [6, 20, 'keeper'],
    [20, 4, 'innkeeper']
  ];
  for (var qi = 0; qi < qNPCs.length; qi++) {
    var q = qNPCs[qi];
    var marker = new THREE.Group();
    marker.position.set(q[0], 2.4, q[1]);
    pg.add(marker);
    var glow = pSph(0.5, mat('#f2c94c'), 8);
    glow.material.transparent = true;
    glow.material.opacity = 0.25;
    marker.add(glow);
    var boom = pBox(0.35, 0.5, 0.12, mat('#f2c94c'));
    boom.position.set(0, 0.45, 0);
    marker.add(boom);
    var ball = pSph(0.18, mat('#ffffff'), 8);
    ball.position.set(0, 0.85, 0);
    marker.add(ball);
    state.anim.push({ o: marker, f: function (dt, t, m, xx, zz) { m.position.y = 2.4 + Math.sin(t * 2.5) * 0.25; m.rotation.y = t * 1.2; } });
    state.anim.push({ o: glow, f: function (dt, t, g) { g.material.opacity = 0.18 + Math.sin(t * 3) * 0.1; } });
  }
  var chatPairs = [
    [-8, 2, -6, 4],
    [6, -6, 8, -4],
    [-16, -16, -14, -14],
    [16, 16, 18, 14]
  ];
  for (var ch = 0; ch < chatPairs.length; ch++) {
    var cp = chatPairs[ch];
    var cv = document.createElement('canvas');
    cv.width = 128;
    cv.height = 64;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.beginPath();
    ctx.roundRect(8, 8, 112, 48, 12);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText('...', 48, 38);
    var tex = new THREE.CanvasTexture(cv);
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true }));
    sprite.position.set((cp[0] + cp[2]) / 2, 2.6, (cp[1] + cp[3]) / 2);
    pg.add(sprite);
    state.anim.push({ o: sprite, f: function (dt, t, s, x, z) { if (typeof camera !== 'undefined' && camera) { s.lookAt(camera.position.x, s.position.y, camera.position.z); } s.position.y = 2.6 + Math.sin(t * 2) * 0.1; } });
  }
  state.peopleBuilt = true;
}
function heldKind(rig) {
  if (!rig || !rig.armR || !rig.armR.children.length) return '';
  var c = rig.armR.children[0];
  if (!c || !c.geometry) return '';
  var t = c.geometry.type;
  if (t === 'CylinderGeometry') {
    if (rig.armR.children.length > 1) {
      var t2 = rig.armR.children[1].geometry.type;
      if (t2 === 'BoxGeometry') return 'hammer';
      if (t2 === 'ConeGeometry') return 'umbrella';
      if (t2 === 'SphereGeometry') return 'lute';
    }
    return 'basket';
  }
  if (t === 'BoxGeometry') {
    if (rig.armR.children.length > 1 && rig.armR.children[1].geometry.type === 'BoxGeometry') return 'book';
    if (rig.armR.children.length > 1 && rig.armR.children[1].geometry.type === 'ConeGeometry') return 'fish';
  }
  return '';
}

function pickWalkerTarget(w) {
  var best = null;
  for (var i = 0; i < 14; i++) {
    var a = Math.random() * Math.PI * 2;
    var d = Math.sqrt(Math.random()) * 8;
    var x = w.home.x + Math.cos(a) * d;
    var z = w.home.z + Math.sin(a) * d;
    if (waterBlocked(x, z, w.anchor)) continue;
    best = new THREE.Vector3(x, 0, z);
    break;
  }
  if (!best) best = new THREE.Vector3(w.home.x, 0, w.home.z);
  return best;
}

function stepWalkers(dt, t) {
  if (!state.walkers) return;
  for (var i = 0; i < state.walkers.length; i++) {
    var w = state.walkers[i];
    if (!w.rig || !w.rig.group) continue;
    var g = w.rig.group;
    if (w.mode === 'child') {
      if (!w.cradius) {
        w.cradius = 1.6 + (i % 3) * 1.4;
        w.angle = Math.random() * Math.PI * 2;
        w.cx = w.home.x;
        w.cz = w.home.z;
      }
      w.angle += dt * (2.4 + (i % 3) * 0.7);
      var cx = w.cx + Math.cos(w.angle) * w.cradius;
      var cz = w.cz + Math.sin(w.angle) * w.cradius;
      w.pos.set(cx, 0, cz);
      g.position.set(cx, 0, cz);
      var tr = Math.atan2(Math.cos(w.angle + 0.2) - Math.cos(w.angle), Math.sin(w.angle + 0.2) - Math.sin(w.angle));
      var delta = tr - w.baseRot;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      w.baseRot += delta * Math.min(1, dt * 8);
      g.rotation.y = w.baseRot;
      var swing = Math.sin(t * 9 + w.phase) * 0.7;
      w.rig.legL.rotation.x = swing;
      w.rig.legR.rotation.x = -swing;
      w.rig.armL.rotation.x = -swing * 0.8;
      w.rig.armR.rotation.x = swing * 0.8;
      g.position.y = Math.abs(Math.sin(t * 9 + w.phase)) * 0.05;
      continue;
    }
    if (w.mode === 'static') {
      var kind = heldKind(w.rig);
      g.position.y = Math.sin(t * 1.8 + w.phase) * 0.015;
      if (kind === 'hammer') {
        w.rig.armR.rotation.x = Math.sin(t * 7 + w.phase) * 0.9;
        w.rig.head.rotation.y = Math.sin(t * 1.4 + w.phase) * 0.3;
      } else if (kind === 'lute') {
        w.rig.armR.rotation.x = Math.sin(t * 3 + w.phase) * 0.35;
        w.rig.head.rotation.y = Math.sin(t * 2 + w.phase) * 0.25;
      } else if (kind === 'tray' || kind === 'basket') {
        w.rig.armR.rotation.z = Math.sin(t * 2.5 + w.phase) * 0.35;
        w.rig.armL.rotation.z = Math.sin(t * 2.1 + w.phase) * 0.2;
      } else if (kind === 'fish') {
        w.rig.armR.rotation.x = Math.sin(t * 1.2 + w.phase) * 0.15;
        w.rig.head.rotation.y = Math.sin(t * 0.8 + w.phase) * 0.2;
      } else if (kind === 'book') {
        w.rig.head.rotation.x = 0.3 + Math.sin(t * 1.1 + w.phase) * 0.08;
        w.rig.armR.rotation.x = Math.sin(t * 1.4 + w.phase) * 0.1;
      } else if (kind === 'umbrella') {
        w.rig.armR.rotation.x = Math.sin(t * 1.1 + w.phase) * 0.2;
      } else {
        w.rig.armR.rotation.z = Math.sin(t * 2.4 + w.phase) * 0.35;
        w.rig.head.rotation.y = Math.sin(t * 1.3 + w.phase) * 0.3;
      }
      continue;
    }
    if (w.pause > 0) {
      w.pause -= dt;
      g.position.y = Math.sin(t * 2 + w.phase) * 0.02;
      w.rig.armR.rotation.z = Math.sin(t * 2 + w.phase) * 0.15;
      continue;
    }
    var dx = w.target.x - w.pos.x;
    var dz = w.target.z - w.pos.z;
    var dist = Math.sqrt(dx * dx + dz * dz);
    if (dist < 0.35) {
      w.pause = 1 + Math.random() * 3;
      w.target = pickWalkerTarget(w);
      w.rig.armR.rotation.z = Math.sin(t * 2 + w.phase) * 0.2;
      continue;
    }
    var speed = w.speed || 1;
    var step = Math.min(dt * speed, dist);
    w.pos.x += (dx / dist) * step;
    w.pos.z += (dz / dist) * step;
    g.position.set(w.pos.x, 0, w.pos.z);
    var targetRot = Math.atan2(dx, dz);
    var delta = targetRot - w.baseRot;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta < -Math.PI) delta += Math.PI * 2;
    w.baseRot += delta * Math.min(1, dt * 6);
    g.rotation.y = w.baseRot;
    var swing = Math.sin(t * (6 + speed * 2) + w.phase) * 0.55;
    w.rig.legL.rotation.x = swing;
    w.rig.legR.rotation.x = -swing;
    w.rig.armL.rotation.x = -swing * 0.7;
    w.rig.armR.rotation.x = swing * 0.7;
    g.position.y = Math.abs(Math.sin(t * (6 + speed * 2) + w.phase)) * 0.035;
  }
}

function waterBlocked(x, z, anchor) {
  if (anchor) return false;
  if (Math.abs(x * 0.8 + z * 0.6) < 2.2) return true;
  var lx = x / 34;
  var lz = (z - 12) / 26;
  if (lx * lx + lz * lz < 1) return true;
  return false;
}

function propNearAny(o, points) {
  var check = function(v) {
    for (var i = 0; i < points.length; i++) {
      var dx = v.x - points[i][0];
      var dz = v.z - points[i][1];
      var r = points[i][2];
      if (dx * dx + dz * dz <= r * r) return true;
    }
    return false;
  };
  if (check(o.position)) return true;
  for (var i = 0; i < o.children.length; i++) {
    if (propNearAny(o.children[i], points)) return true;
  }
  return false;
}

function isLargeGround(o) {
  if (!o || !o.geometry) return false;
  if (o.geometry.type === 'SphereGeometry' && o.geometry.parameters.radius > 100) return true;
  if (o.geometry.type === 'PlaneGeometry') {
    var w = o.geometry.parameters.width || 0;
    var h = o.geometry.parameters.height || 0;
    if (w > 80 || h > 80) return true;
  }
  return false;
}

function clearCoverProps(camX, camZ, hx, hz, cx, cz) {
  if (!state.group) return;
  var points = [[hx, hz, 12], [cx, cz, 8]];
  var segLen = Math.sqrt((hx - camX) * (hx - camX) + (hz - camZ) * (hz - camZ));
  var steps = Math.max(2, Math.ceil(segLen / 3));
  for (var i = 0; i <= steps; i++) {
    var t = i / steps;
    points.push([camX + (hx - camX) * t, camZ + (hz - camZ) * t, 6]);
  }
  var remove = [];
  var kids = state.group.children;
  for (var k = 0; k < kids.length; k++) {
    var o = kids[k];
    if (o === state.peopleGroup) continue;
    if (o.userData && o.userData.noClear) continue;
    if (isLargeGround(o)) continue;
    if (propNearAny(o, points)) remove.push(o);
  }
  for (var j = 0; j < remove.length; j++) {
    var m = remove[j];
    state.group.remove(m);
    if (m.geometry) m.geometry.dispose();
  }
}

function buildHUD() {
  if (document.getElementById('v15-hud')) return;
  var hud = document.createElement('div');
  hud.id = 'v15-hud';
  hud.style.cssText = 'position:absolute;inset:0;pointer-events:none;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#fff;';
  document.body.appendChild(hud);

  var title = document.createElement('div');
  title.className = 'v15-title';
  title.style.cssText = 'position:absolute;top:18px;left:50%;transform:translateX(-50%);text-align:center;letter-spacing:0.18em;font-weight:800;font-size:34px;text-shadow:0 2px 12px rgba(0,0,0,0.65),0 0 30px rgba(80,220,255,0.35);';
  title.innerHTML = 'AETHERIA<div class="v15-sub" style="font-size:13px;letter-spacing:0.32em;color:#f2c94c;font-weight:600;margin-top:4px;text-shadow:0 1px 8px rgba(0,0,0,0.8);">Song of the Skybound Isles</div>';
  hud.appendChild(title);

  var quest = document.createElement('div');
  quest.className = 'v15-quest';
  quest.style.cssText = 'position:absolute;top:20px;left:20px;width:250px;padding:12px 14px;border:1px solid rgba(242,201,76,0.75);border-radius:10px;background:rgba(8,38,44,0.72);backdrop-filter:blur(6px);box-shadow:0 4px 18px rgba(0,0,0,0.35);font-size:12px;line-height:1.45;';
  quest.innerHTML = '<div style="font-weight:800;color:#f2c94c;letter-spacing:0.08em;margin-bottom:4px;">CHAPTER 1 &mdash; THE CITY OF TWO BRIDGES</div><div>Deliver the bell token across the river and light the harbour beacon.</div><div style="margin-top:6px;color:#bfe9ef;">[<span style="color:#f2c94c;">1</span>] Cross the bridge &nbsp; [<span style="color:#f2c94c;">2</span>] Speak to the fisher &nbsp; [<span style="color:#f2c94c;">3</span>] Light the beacon</div><div style="margin-top:6px;color:#9fc6cc;">Progress 1/3 &nbsp;+0 gold</div>';
  hud.appendChild(quest);

  var miniWrap = document.createElement('div');
  miniWrap.className = 'v15-mini';
  miniWrap.style.cssText = 'position:absolute;top:20px;right:20px;width:154px;height:154px;border-radius:50%;border:none;background:transparent;box-shadow:0 4px 18px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;';
  var mini = document.createElement('canvas');
  mini.width = 150;
  mini.height = 150;
  mini.style.cssText = 'width:150px;height:150px;border-radius:50%;border:2px solid rgba(242,201,76,0.85);background:rgba(8,38,44,0.72);';
  miniWrap.appendChild(mini);
  hud.appendChild(miniWrap);

  var hp = document.createElement('div');
  hp.className = 'v15-hp';
  hp.style.cssText = 'position:absolute;left:20px;bottom:24px;width:260px;font-size:12px;';
  hp.innerHTML = '<div style="display:flex;align-items:center;gap:8px;margin-bottom:5px;"><span style="font-weight:800;">HERO</span><div style="flex:1;height:10px;border-radius:6px;background:rgba(0,0,0,0.5);overflow:hidden;border:1px solid rgba(255,255,255,0.25);"><div id="v15-hpbar" style="width:82%;height:100%;background:linear-gradient(90deg,#e85a4a,#f28a5a);"></div></div><span>82</span></div><div style="display:flex;align-items:center;gap:8px;"><span style="font-weight:800;">STA</span><div style="flex:1;height:8px;border-radius:5px;background:rgba(0,0,0,0.5);overflow:hidden;border:1px solid rgba(255,255,255,0.25);"><div id="v15-stabar" style="width:68%;height:100%;background:linear-gradient(90deg,#5ac8e8,#8fe8ff);"></div></div><span>68</span></div>';
  hud.appendChild(hp);

  var coin = document.createElement('div');
  coin.className = 'v15-coin';
  coin.style.cssText = 'position:absolute;top:94px;left:50%;transform:translateX(-50%);font-size:12px;letter-spacing:0.12em;color:#f2c94c;text-shadow:0 1px 6px rgba(0,0,0,0.9);';
  coin.textContent = '128g  \u00b7  COMPASS N  \u00b7  DAY I';
  hud.appendChild(coin);

  var controls = document.createElement('div');
  controls.className = 'v15-controls';
  controls.style.cssText = 'position:absolute;bottom:18px;left:50%;transform:translateX(-50%);padding:7px 14px;border-radius:20px;background:rgba(8,38,44,0.72);border:1px solid rgba(242,201,76,0.5);font-size:11px;letter-spacing:0.06em;white-space:nowrap;';
  controls.textContent = 'WASD Move \u00b7 Shift Sprint \u00b7 E Talk \u00b7 F Attack \u00b7 M Map \u00b7 I Bag';
  hud.appendChild(controls);

  var abil = document.createElement('div');
  abil.className = 'v15-abilities';
  abil.style.cssText = 'position:absolute;right:24px;bottom:24px;display:flex;gap:8px;';
  var abils = ['Q', 'W', 'E', 'R'];
  for (var ai = 0; ai < 4; ai++) {
    var d = document.createElement('div');
    d.style.cssText = 'width:44px;height:44px;border-radius:50%;border:2px solid rgba(242,201,76,0.85);background:rgba(8,38,44,0.72);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;color:#f2c94c;box-shadow:0 3px 12px rgba(0,0,0,0.4);';
    d.textContent = abils[ai];
    abil.appendChild(d);
  }
  hud.appendChild(abil);

  var mapPanel = document.createElement('div');
  mapPanel.className = 'v15-map';
  mapPanel.style.cssText = 'position:absolute;left:2%;top:8%;width:62%;height:84%;display:none;border:1px solid rgba(120,80,40,0.8);border-radius:14px;background:rgba(232,214,178,0.96);color:#3a2a1a;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,0.45);';
  mapPanel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;"><div style="font-weight:800;font-size:18px;letter-spacing:0.08em;">WORLD MAP</div><div style="font-size:11px;">AETHERIA \u2014 THE SKYBOUND ISLES</div></div><div style="display:flex;gap:10px;height:calc(100% - 40px);"><div style="flex:1.4;position:relative;"><canvas id="v15-mapcanvas" width="720" height="420" style="width:100%;height:100%;border-radius:8px;border:1px solid rgba(120,80,40,0.5);background:#e8d6b2;"></canvas></div><div style="flex:0.8;display:flex;flex-direction:column;gap:8px;font-size:11px;"><div style="font-weight:800;color:#8a5a2a;">LEGEND</div><div>\u25cf settlement &nbsp; \u25cf landmark &nbsp; \u25cf route</div><div>\u25cf quest &nbsp; \u25cf water &nbsp; \u25cf bridge</div><div style="font-weight:800;color:#8a5a2a;margin-top:4px;">QUESTS</div><div>1. Cross the bridge</div><div>2. Speak to the fisher</div><div>3. Light the beacon</div><div style="font-weight:800;color:#8a5a2a;margin-top:4px;">REGIONS</div><div id="v15-regionbars"></div></div></div>';
  hud.appendChild(mapPanel);

  var invPanel = document.createElement('div');
  invPanel.className = 'v15-inventory';
  invPanel.style.cssText = 'position:absolute;left:2%;top:6%;width:54%;height:88%;display:none;border:1px solid rgba(242,201,76,0.7);border-radius:14px;background:rgba(10,32,40,0.94);color:#e8f4f6;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,0.5);';
  invPanel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px;"><div style="font-weight:800;font-size:18px;letter-spacing:0.08em;color:#f2c94c;">INVENTORY</div><div style="font-size:11px;">128g \u00b7 3 slots</div></div><div style="display:flex;gap:10px;height:calc(100% - 40px);"><div style="flex:1;display:flex;flex-direction:column;gap:8px;"><div style="height:120px;border-radius:8px;background:linear-gradient(140deg,#1b4b5a,#2a8fa8);border:1px solid rgba(242,201,76,0.4);position:relative;overflow:hidden;"><div style="position:absolute;left:12px;top:10px;font-weight:800;font-size:14px;color:#e8f4f6;">HERO</div><div style="position:absolute;right:12px;top:10px;font-size:11px;color:#bfe9ef;">Lv 7</div><canvas id="v15-invcanvas" width="360" height="120" style="width:100%;height:100%;border-radius:8px;"></canvas></div><div style="font-size:11px;line-height:1.5;"><div>STR 12 &nbsp; DEX 14 &nbsp; INT 9</div><div>VIT 15 &nbsp; END 11 &nbsp; CHA 13</div><div>Attack +6 &nbsp; Defense +4 &nbsp; Speed +3</div></div></div><div style="flex:1.2;display:flex;flex-direction:column;gap:8px;"><div style="font-weight:800;color:#f2c94c;font-size:12px;">EQUIPMENT \u2014 RARITY GRID</div><canvas id="v15-gridcanvas" width="420" height="240" style="width:100%;border-radius:8px;background:rgba(0,0,0,0.25);"></canvas><div style="font-weight:800;color:#f2c94c;font-size:12px;">SKILL TREE \u2014 4 BRANCHES</div><div id="v15-skilltree" style="font-size:11px;line-height:1.6;">Warrior \u25cf\u25cf\u25cf &nbsp; Hunter \u25cf\u25cf&hellip;<br>Explorer \u25cf\u25cf&hellip; &nbsp; Crafter \u25cf&hellip;</div><div style="font-size:11px;color:#bfe9ef;">Coins: 128g &nbsp; Wight: 42</div></div></div>';
  hud.appendChild(invPanel);

  var bossBar = document.createElement('div');
  bossBar.className = 'v15-boss';
  bossBar.style.cssText = 'position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:520px;display:none;text-align:center;';
  bossBar.innerHTML = '<div style="font-weight:800;font-size:16px;letter-spacing:0.1em;color:#f2c94c;text-shadow:0 2px 8px rgba(0,0,0,0.8);">AURELION, WARDEN OF TIDES</div><div style="height:16px;margin:6px 0 4px;border-radius:8px;background:rgba(0,0,0,0.6);border:1px solid rgba(242,201,76,0.7);overflow:hidden;"><div id="v15-bossbar" style="width:74%;height:100%;background:linear-gradient(90deg,#2a8fa8,#8fe8ff,#f2c94c);"></div></div><div id="v15-phasepips" style="font-size:11px;letter-spacing:0.2em;color:#bfe9ef;">\u25cf\u25cf\u25cf PHASE I</div>';
  hud.appendChild(bossBar);
}

function drawMinimap(canvas) {
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var w = canvas.width;
  var h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, Math.min(w, h) / 2 - 4, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#123b44';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(242,201,76,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(w * 0.15, h * 0.1);
  ctx.bezierCurveTo(w * 0.35, h * 0.4, w * 0.25, h * 0.7, w * 0.75, h * 0.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,190,220,0.35)';
  ctx.beginPath();
  ctx.ellipse(w * 0.7, h * 0.3, w * 0.22, h * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();
  var districts = [['Plaza', 0.5, 0.5], ['Avenue', 0.72, 0.45], ['Harbour', 0.25, 0.7], ['West', 0.2, 0.3], ['North', 0.65, 0.2], ['Castle', 0.8, 0.75]];
  for (var i = 0; i < districts.length; i++) {
    ctx.fillStyle = i % 2 ? '#f2c94c' : '#8fe8ff';
    ctx.beginPath();
    ctx.arc(w * districts[i][1], h * districts[i][2], 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e86a9a';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.5);
  ctx.lineTo(w * 0.5, h * 0.18);
  ctx.stroke();
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 10px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('N', w * 0.94, h * 0.1);
  ctx.restore();
  ctx.strokeStyle = 'rgba(242,201,76,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, Math.min(w, h) / 2 - 4, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMapPanel(canvas) {
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var w = canvas.width;
  var h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#e8d6b2';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(120,80,40,0.25)';
  ctx.lineWidth = 1;
  for (var x = 0; x < w; x += 30) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (var y = 0; y < h; y += 30) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = '#4a8aa8';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(w * 0.18, h * 0.1);
  ctx.bezierCurveTo(w * 0.35, h * 0.4, w * 0.25, h * 0.7, w * 0.75, h * 0.9);
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,190,220,0.55)';
  ctx.beginPath();
  ctx.ellipse(w * 0.7, h * 0.3, w * 0.22, h * 0.16, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a36a';
  ctx.lineWidth = 5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(w * 0.5, h * 0.5);
  ctx.lineTo(w * 0.5, h * 0.18);
  ctx.stroke();
  ctx.setLineDash([]);
  var places = [
    ['Plaza', 0.5, 0.5, '#b34a3a'],
    ['Avenue', 0.72, 0.45, '#2b7fa8'],
    ['Harbour', 0.25, 0.7, '#6ab0e8'],
    ['West', 0.2, 0.3, '#6a8a3a'],
    ['North', 0.65, 0.2, '#8a5a9a'],
    ['Castle', 0.8, 0.75, '#c9a36a'],
    ['Bridge', 0.5, 0.55, '#d94f8a'],
    ['Temple', 0.55, 0.35, '#e86a9a']
  ];
  for (var i = 0; i < places.length; i++) {
    var p = places[i];
    ctx.fillStyle = p[3];
    ctx.beginPath();
    ctx.arc(w * p[1], h * p[2], i === 0 ? 9 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p[0], w * p[1], h * p[2] - 14);
  }
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.5, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1a';
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.fillText('!', w * 0.5, h * 0.5 + 4);
  ctx.textAlign = 'left';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.fillStyle = '#8a5a2a';
  ctx.fillText('THE CITY OF TWO BRIDGES', 18, 30);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#5a4430';
  ctx.fillText('Route: gold dotted line \u00b7 Legend: \u25cf settlement \u25cf \u25cf landmark \u25cf \u25cf quest', 18, h - 18);
  var bars = document.getElementById('v15-regionbars');
  if (bars) {
    bars.innerHTML = '<div>Plaza 62%</div><div style="height:6px;background:rgba(0,0,0,0.2);border-radius:3px;margin:2px 0 6px;"><div style="width:62%;height:100%;background:#2b7fa8;border-radius:3px;"></div></div><div>Harbour 48%</div><div style="height:6px;background:rgba(0,0,0,0.2);border-radius:3px;margin:2px 0 6px;"><div style="width:48%;height:100%;background:#6ab0e8;border-radius:3px;"></div></div><div>Castle 35%</div><div style="height:6px;background:rgba(0,0,0,0.2);border-radius:3px;margin:2px 0 6px;"><div style="width:35%;height:100%;background:#c9a36a;border-radius:3px;"></div></div>';
  }
}

function drawInventoryGrid(canvas) {
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var w = canvas.width;
  var h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  var cols = 6;
  var rows = 4;
  var cellW = w / cols;
  var cellH = h / rows;
  var icons = [
    ['sword', '#8fe8ff', 'rare'],
    ['shield', '#c9a36a', 'epic'],
    ['potion', '#e86a9a', 'common'],
    ['gem', '#9a6ade', 'legendary'],
    ['bow', '#6ab0e8', 'rare'],
    ['boots', '#8a5a3a', 'common'],
    ['staff', '#f2c94c', 'epic'],
    ['lute', '#d94f8a', 'rare'],
    ['basket', '#a9743f', 'common'],
    ['book', '#f2e6c9', 'epic'],
    ['fish', '#b9d8e8', 'common'],
    ['hammer', '#8a8f98', 'legendary']
  ];
  var rarityColors = {
    common: 'rgba(200,200,200,0.6)',
    rare: 'rgba(106,176,232,0.9)',
    epic: 'rgba(154,106,222,0.95)',
    legendary: 'rgba(242,201,76,1)'
  };
  for (var i = 0; i < icons.length; i++) {
    var c = i % cols;
    var r = Math.floor(i / cols);
    var x = c * cellW + 4;
    var y = r * cellH + 4;
    var cw = cellW - 8;
    var ch = cellH - 8;
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = rarityColors[icons[i][2]];
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, cw, ch);
    ctx.fillStyle = '#e8f4f6';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var label = icons[i][0];
    ctx.fillText(label, x + cw / 2, y + ch / 2 - 4);
    ctx.font = '9px system-ui, sans-serif';
    ctx.fillStyle = rarityColors[icons[i][2]];
    ctx.fillText(icons[i][2].toUpperCase(), x + cw / 2, y + ch - 10);
  }
}

function drawHeroPreview(canvas) {
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  var w = canvas.width;
  var h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  var g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#1b4b5a');
  g.addColorStop(1, '#2a8fa8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#f2c7a0';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.28, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.22, 22, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a8fa8';
  ctx.fillRect(w * 0.4, h * 0.42, 20, 70);
  ctx.fillStyle = '#f2e6c9';
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.5);
  ctx.lineTo(w * 0.64, h * 0.5);
  ctx.lineTo(w * 0.7, h);
  ctx.lineTo(w * 0.3, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b33a3a';
  ctx.fillRect(w * 0.46, h * 0.5, 8, 60);
  ctx.strokeStyle = '#8fe8ff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(w * 0.62, h * 0.55);
  ctx.lineTo(w * 0.82, h * 0.18);
  ctx.stroke();
  ctx.fillStyle = '#c9a36a';
  ctx.fillRect(w * 0.78, h * 0.14, 8, 24);
  ctx.fillStyle = '#2a8fa8';
  ctx.beginPath();
  ctx.arc(w * 0.2, h * 0.55, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a36a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.2, h * 0.55, 24, 0, Math.PI * 2);
  ctx.stroke();
}

function updateHUD(mode) {
  if (!document.getElementById('v15-hud')) buildHUD();
  var hud = document.getElementById('v15-hud');
  if (!hud) return;
  var m = mode || 'cover';
  hud.setAttribute('data-mode', m);
  var show = function (sel, on) {
    var el = hud.querySelector(sel);
    if (el) el.style.display = on ? '' : 'none';
  };
  var isMap = m === 'map';
  var isInv = m === 'inventory';
  var isBoss = m === 'boss';
  var isCoverTown = m === 'cover' || m === 'town';
  show('.v15-title', isCoverTown && !isBoss);
  show('.v15-sub', isCoverTown);
  show('.v15-quest', isCoverTown || isMap || isInv);
  show('.v15-mini', isCoverTown || isMap || isInv);
  show('.v15-hp', !isBoss);
  show('.v15-coin', isCoverTown || isMap || isInv);
  show('.v15-controls', isCoverTown || isMap || isInv);
  show('.v15-abilities', isCoverTown || isMap || isInv);
  show('.v15-map', isMap);
  show('.v15-inventory', isInv);
  show('.v15-boss', isBoss);
  var mc = document.getElementById('v15-mapcanvas');
  if (mc && isMap) drawMapPanel(mc);
  var gc = document.getElementById('v15-gridcanvas');
  if (gc && isInv) drawInventoryGrid(gc);
  var pc = document.querySelector('.v15-inventory canvas');
  if (pc && isInv) drawHeroPreview(pc);
  var mini = document.querySelector('.v15-mini canvas');
  if (mini) drawMinimap(mini);
}
/*============================ chunk 4: boss stage ==================*/
  // wrap buildCity to hide boss group
  var _bc = buildCity;
  buildCity = function(){
    _bc();
    if (state.bossGroup) state.bossGroup.visible = false;
    if (state.group) state.group.visible = true;
  };

  buildBoss = function(){
    state.anim = [];
    state.walkers = [];
    state.boats = [];
    state.waterMats = [];
    if (!state.group){ state.group = new THREE.Group(); state.scene.add(state.group); }
    reseed(1511);
    var G = state.group;
    state.group.visible = true;
    buildSky(G);
    // arena platform
    var platM = mat(0x7a7a80, {map: stoneTex});
    var plat = new THREE.Mesh(new THREE.CircleGeometry(24, 48), platM);
    plat.rotation.x = -Math.PI/2; plat.position.set(0, 0.22, -16); plat.receiveShadow = true; G.add(plat);
    // gold rune ring torus pulsing teal
    var runeM = mat(0x40c8e0, {emissive: 0x40c8e0, transparent: true, opacity: 0.85});
    var runeRing = torus(G, 0, 0.12, -16, 22, 0.6, runeM, {rx: -Math.PI/2, noShadow: true});
    state.anim.push(function(t){ runeRing.material.opacity = 0.55 + Math.sin(t*2.2)*0.25; runeRing.scale.setScalar(1 + Math.sin(t*2.2)*0.03); });
    // shallow water ring r24..34
    var wM = new THREE.MeshPhongMaterial({color:0x4fb3c8, shininess:90, specular:0xffffff, transparent:true, opacity:0.8});
    wM.map = waterTex; waterTex.repeat.set(8,2); state.waterMats.push(wM);
    var wRing = new THREE.Mesh(new THREE.RingGeometry(24, 34, 48), wM);
    wRing.rotation.x = -Math.PI/2; wRing.position.set(0, 0.04, -16); G.add(wRing);
    // outer lake
    var lakeM = wM.clone(); lakeM.map = waterTex.clone(); lakeM.map.repeat.set(20,12);
    state.waterMats.push(lakeM);
    var lake = new THREE.Mesh(new THREE.CircleGeometry(1, 48), lakeM);
    lake.rotation.x = -Math.PI/2; lake.scale.set(90, 60, 1); lake.position.set(0, 0.02, -16); G.add(lake);
    // broken pillars ring 8
    for (var i=0; i<8; i++){
      var ang = (i/8)*Math.PI*2;
      var px = Math.cos(ang)*20, pz = -16 + Math.sin(ang)*20;
      if (pz > -2) continue;
      var hh = 2 + rand(0, 5);
      cyl(G, px, hh/2, pz, 0.7, 0.9, hh, mat(0x888888,{map:stoneTex}));
      if (rand(0,1) < 0.4){
        // fallen
        box(G, px+rand(-1,1), 0.4, pz+rand(-1,1), hh*0.6, 0.5, 0.9, mat(0x888888,{map:stoneTex}), {ry: rand(0,Math.PI)});
      }
    }
    // crystals
    for (var i=0; i<14; i++){
      var ang = rand(0,Math.PI*2);
      var r = 10 + rand(0, 12);
      var cx = Math.cos(ang)*r, cz = -16 + Math.sin(ang)*r;
      var h = 0.8 + rand(0, 2.4);
      cone(G, cx, h/2, cz, 0.25 + rand(0,0.3), h, mat(0x40c8e0, {emissive: 0x40c8e0, transparent:true, opacity:0.85}));
    }
    // mist ring
    var mistM = new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:0.18});
    var mist = torus(G, 0, 0.3, -16, 26, 2.0, mistM, {rx: -Math.PI/2, noShadow:true});
    state.anim.push(function(t){ mist.position.x = Math.sin(t*0.4)*2; mist.material.opacity = 0.12 + (Math.sin(t*0.6)+1)*0.06; });
    // waterfall cliffs behind boss
    for (var i=0; i<6; i++){
      var bx = -10 + i*4;
      var coneH = 8 + rand(0,6);
      cone(G, bx, coneH/2, -40, 2.5 + rand(0,1.5), coneH, mat(0x5a5a60));
      // falling water plane
      var wm = new THREE.MeshBasicMaterial({color:0x8fd1ff, transparent:true, opacity:0.35});
      var wp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, coneH*0.9), wm);
      wp.position.set(bx, coneH*0.45, -38.5); G.add(wp);
      state.anim.push((function(m, base){ return function(t){ m.position.y = base + Math.sin(t*1.2)*0.4; m.material.opacity = 0.25 + (Math.sin(t*2)+1)*0.1; }; })(wp, coneH*0.45));
    }
    // distant mountains
    for (var i=0; i<8; i++){
      var mx = -60 + i*16;
      cone(G, mx, 14, -90, 12 + rand(0,6), 28, mat(0x3a4a5a));
    }
    // rain of light particles
    for (var i=0; i<60; i++){
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 4, 3), new THREE.MeshBasicMaterial({color:0xfff0c8, transparent:true, opacity:0.7}));
      p.position.set(rand(-30,30), rand(4, 28), rand(-40, -8));
      G.add(p);
      state.anim.push((function(m){ return function(t,dt){ m.position.y -= dt*4; if (m.position.y < 0){ m.position.y = 28; } m.material.opacity = 0.4 + Math.sin(t*3)*0.3; }; })(p));
    }
    // orbiting water orbs
    var orbs = [];
    for (var i=0; i<6; i++){
      var o = sph(G, 0, 6, -16, 0.5, mat(0x40c8e0, {emissive: 0x40c8e0}));
      orbs.push(o);
    }
    state.anim.push(function(t){
      for (var i=0; i<orbs.length; i++){
        var a = t*0.6 + (i/6)*Math.PI*2;
        orbs[i].position.set(Math.cos(a)*7, 5 + Math.sin(t*1.2+i)*0.6, -16 + Math.sin(a)*7);
      }
    });
    // ground crack glow lines
    for (var i=0; i<8; i++){
      var ang = (i/8)*Math.PI*2;
      var lx = Math.cos(ang)*6, lz = -16 + Math.sin(ang)*6;
      var line = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.02, 3), mat(0x40c8e0, {emissive: 0x40c8e0}));
      line.position.set(lx, 0.07, lz); line.rotation.y = ang; G.add(line);
    }

    // AURELION boss
    var bossX = 0, bossZ = -16;
    // torso
    var torsoM = mat(0x9fc4d4, {map: stoneTex, tint: null});
    var torso = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.2, 6, 8), torsoM);
    torso.position.set(bossX, 3.5, bossZ); torso.castShadow = true; G.add(torso);
    // core
    var core = sph(G, bossX, 3.8, bossZ+2.6, 1.0, mat(0x40c8e0, {emissive: 0x40c8e0}));
    var coreRing = torus(G, bossX, 3.8, bossZ+2.6, 1.3, 0.12, mat(0xe8c45c, {emissive: 0xffd966}), {ry: Math.PI/2, noShadow:true});
    state.anim.push(function(t){ core.scale.setScalar(0.9 + Math.sin(t*2.5)*0.12); coreRing.rotation.z = t*1.4; });
    // shoulders
    sph(G, bossX-2.6, 6.2, bossZ, 1.6, mat(0x86a8b8));
    sph(G, bossX+2.6, 6.2, bossZ, 1.6, mat(0x86a8b8));
    // arms: left planted, right raised telegraph
    var armL = box(G, bossX-3.4, 4.0, bossZ, 1.4, 4.0, 1.4, mat(0x86a8b8));
    armL.rotation.z = 0.3;
    var fistL = sph(G, bossX-4.2, 1.6, bossZ, 1.0, mat(0x3a4a5a));
    var armR = box(G, bossX+3.4, 5.6, bossZ, 1.4, 4.6, 1.4, mat(0x86a8b8));
    armR.rotation.z = -1.0;
    var fistR = sph(G, bossX+4.6, 7.6, bossZ, 1.1, mat(0x3a4a5a));
    state.anim.push(function(t){ armR.rotation.z = -1.0 + Math.sin(t*1.6)*0.15; });
    // legs
    box(G, bossX-1.2, 0.9, bossZ, 1.6, 1.8, 1.6, mat(0x86a8b8));
    box(G, bossX+1.2, 0.9, bossZ, 1.6, 1.8, 1.6, mat(0x86a8b8));
    // head
    var head = sph(G, bossX, 7.4, bossZ+0.6, 1.5, mat(0x86a8b8));
    // horns
    cone(G, bossX-0.9, 9.0, bossZ+0.6, 0.25, 1.6, mat(0x3a4a5a), {rx: -0.3});
    cone(G, bossX+0.9, 9.0, bossZ+0.6, 0.25, 1.6, mat(0x3a4a5a), {rx: -0.3});
    // eyes
    sph(G, bossX-0.5, 7.6, bossZ+2.0, 0.22, mat(0x40c8e0, {emissive: 0x40c8e0}));
    sph(G, bossX+0.5, 7.6, bossZ+2.0, 0.22, mat(0x40c8e0, {emissive: 0x40c8e0}));
    // beard waterfalls
    for (var i=0; i<4; i++){
      var wm2 = new THREE.MeshBasicMaterial({color:0x8fd1ff, transparent:true, opacity:0.4});
      var wplane = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 2.4), wm2);
      wplane.position.set(bossX -1.2 + i*0.8, 5.6, bossZ+1.6);
      G.add(wplane);
      state.anim.push((function(m){ return function(t){ m.position.y = 5.6 + Math.sin(t*1.8)*0.2; m.material.opacity = 0.3 + (Math.sin(t*2)+1)*0.1; }; })(wplane));
    }
    // rune carvings emissive lines on arms/torso
    for (var i=0; i<6; i++){
      var rl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.05), mat(0x40c8e0, {emissive: 0x40c8e0}));
      rl.position.set(bossX + (i<3?-3.2:3.2), 3.0 + i*0.6, bossZ+1.5);
      G.add(rl);
    }
    // blob shadow
    blob(G, bossX, bossZ, 4.5, 0.4);
    // breathing
    state.anim.push(function(t){ torso.scale.y = 1 + Math.sin(t*0.9)*0.04; torso.scale.x = 1 - Math.sin(t*0.9)*0.02; });

    // telegraph ring around hero position red/gold expanding
    var heroX = -6.5, heroZ = 8;
    var teleM = mat(0xff4444, {emissive: 0xff8844, transparent:true, opacity:0.6});
    var tele = torus(G, heroX, 0.12, heroZ, 2.0, 0.25, teleM, {rx: -Math.PI/2, noShadow:true});
    state.anim.push(function(t){ var s = 1 + (t*0.8 % 2); tele.scale.setScalar(s); tele.material.opacity = Math.max(0.1, 0.7 - (t*0.8%2)*0.3); });

    // hero foreground
    function person(parent, x, z, opts){
      opts = opts || {};
      var g = new THREE.Group();
      g.position.set(x, 0, z);
      var bodyM = mat(opts.bodyColor || 0x408aa0);
      var skinM = mat(0xf0c8a0);
      // legs
      box(g, -0.2, 0.45, 0, 0.25, 0.9, 0.25, bodyM);
      box(g, 0.2, 0.45, 0, 0.25, 0.9, 0.25, bodyM);
      // torso
      box(g, 0, 1.2, 0, 0.7, 0.9, 0.4, bodyM);
      // head
      sph(g, 0, 1.95, 0, 0.3, skinM);
      // hair
      sph(g, 0, 2.1, 0, 0.32, mat(opts.hairColor || 0x2a1a0a));
      // arms
      box(g, -0.45, 1.1, 0, 0.2, 0.7, 0.2, bodyM);
      box(g, 0.45, 1.1, 0, 0.2, 0.7, 0.2, bodyM);
      // cape
      if (opts.cape){
        var cape = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.4), mat(opts.capeColor || 0xc0392b, {side: THREE.DoubleSide}));
        cape.position.set(0, 1.0, -0.3); cape.rotation.x = 0.2; g.add(cape);
        state.anim.push((function(m){ return function(t){ m.rotation.x = 0.2 + Math.sin(t*1.6)*0.08; }; })(cape));
      }
      parent.add(g);
      return g;
    }
    var hero = person(G, heroX, heroZ, {bodyColor: 0x408aa0, hairColor: 0x2a1a0a, cape: true, capeColor: 0xc0392b});
    hero.scale.setScalar(1.25);
    hero.rotation.y = Math.PI; // facing boss (+z? boss at -z, hero facing -z => rotation y PI)
    // sword raised glowing
    var sword = box(G, heroX+0.5, 1.9, heroZ-0.3, 0.08, 1.6, 0.08, mat(0xe8c45c, {emissive: 0xffd966}));
    sword.rotation.z = -0.6;
    // companion orb
    var orb = sph(G, heroX-0.9, 1.6, heroZ, 0.22, mat(0x40c8e0, {emissive: 0x40c8e0}));
    state.anim.push((function(m){ return function(t){ m.position.y = 1.6 + Math.sin(t*2.4)*0.3; }; })(orb));
    // dodge dust particles
    for (var i=0; i<12; i++){
      var d = new THREE.Mesh(new THREE.SphereGeometry(0.12, 4, 3), new THREE.MeshBasicMaterial({color:0xcccccc, transparent:true, opacity:0.4}));
      d.position.set(heroX + rand(-0.8,0.8), 0.1, heroZ + rand(-0.8,0.8));
      G.add(d);
    }
    // damage number sprite canvas
    function makeTextSprite(text){
      var c = document.createElement('canvas'); c.width = 128; c.height = 64;
      var ctx = c.getContext('2d'); ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.fillRect(0,0,128,64);
      ctx.fillStyle = '#ffd966'; ctx.font = 'bold 28px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(text, 64, 40);
      var t = new THREE.CanvasTexture(c);
      var m = new THREE.MeshBasicMaterial({map: t, transparent:true});
      var mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 1), m);
      mesh.position.set(bossX, 9.5, bossZ); G.add(mesh);
      return mesh;
    }
    makeTextSprite('128!');
    makeTextSprite('CRIT');

    // boss HUD handled by updateHUD('boss') in setupShot
  };

  // CAMS already correct; ensure clones in setupShot (already clones). 
  // update bossGroup anims: state.anim already includes them. Good.

  // export version
  HD.artV15.version = '15.0.0';
  HD.artV15.state = state;
})();
