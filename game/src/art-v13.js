(function(){
  var HD = window.HD || (window.HD = {});
  // seeded rng
  var seed = 1337;
  function reseed(s){ seed = (s>>>0)||1; }
  function rng(){ seed = (seed*1664525+1013904223)>>>0; return seed/4294967296; }
  function rngRange(a,b){ return a + (b-a)*rng(); }

  // helpers
  function mat(color, opts){
    opts = opts||{};
    var m = new THREE.MeshStandardMaterial({color:color, flatShading:true});
    if (opts.emissive !== undefined){ m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.emissiveIntensity||1; }
    if (opts.transparent){ m.transparent=true; m.opacity=opts.opacity!==undefined?opts.opacity:1; }
    if (opts.roughness!==undefined) m.roughness=opts.roughness;
    if (opts.metalness!==undefined) m.metalness=opts.metalness;
    if (opts.side!==undefined) m.side=opts.side;
    if (opts.map) m.map=opts.map;
    return m;
  }
  function box(parent,x,y,z,w,h,d,mat_,rx,ry,rz){
    var g=new THREE.BoxGeometry(w,h,d); var m=new THREE.Mesh(g,mat_); m.position.set(x,y,z);
    if(rx!==undefined)m.rotation.x=rx; if(ry!==undefined)m.rotation.y=ry; if(rz!==undefined)m.rotation.z=rz;
    m.castShadow=true; m.receiveShadow=true; if(parent)parent.add(m); return m;
  }
  function cyl(parent,x,y,z,rTop,rBot,h,seg,mat_,rx,ry,rz){
    var g=new THREE.CylinderGeometry(rTop,rBot,h,seg||12); var m=new THREE.Mesh(g,mat_); m.position.set(x,y,z);
    if(rx!==undefined)m.rotation.x=rx; if(ry!==undefined)m.rotation.y=ry; if(rz!==undefined)m.rotation.z=rz;
    m.castShadow=true; m.receiveShadow=true; if(parent)parent.add(m); return m;
  }
  function sph(parent,x,y,z,r,seg,mat_,rx,ry,rz){
    var g=new THREE.SphereGeometry(r,seg||16,seg?Math.max(8,seg-4):12); var m=new THREE.Mesh(g,mat_); m.position.set(x,y,z);
    if(rx!==undefined)m.rotation.x=rx; if(ry!==undefined)m.rotation.y=ry; if(rz!==undefined)m.rotation.z=rz;
    m.castShadow=true; m.receiveShadow=true; if(parent)parent.add(m); return m;
  }
  function cone(parent,x,y,z,r,h,seg,mat_,rx,ry,rz){
    var g=new THREE.ConeGeometry(r,h,seg||12); var m=new THREE.Mesh(g,mat_); m.position.set(x,y,z);
    if(rx!==undefined)m.rotation.x=rx; if(ry!==undefined)m.rotation.y=ry; if(rz!==undefined)m.rotation.z=rz;
    m.castShadow=true; m.receiveShadow=true; if(parent)parent.add(m); return m;
  }

  function canvasTex(drawFn,w,h,repeat){
    var c=document.createElement('canvas'); c.width=w; c.height=h; var ctx=c.getContext('2d'); drawFn(ctx,w,h);
    var t=new THREE.CanvasTexture(c); t.wrapS=THREE.RepeatWrapping; t.wrapT=THREE.RepeatWrapping;
    if(repeat){ t.repeat.set(repeat[0],repeat[1]); }
    if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding;
    return t;
  }
  function texGrass(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#57c75e'; ctx.fillRect(0,0,w,h);
    for(var i=0;i<400;i++){ ctx.fillStyle='rgba('+(50+rng()*50)+','+(180+rng()*60)+','+(70+rng()*50)+',0.6)'; ctx.fillRect(rng()*w,rng()*h,2,3); }
  },256,256,[8,8]); }
  function texPlaza(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#f0e2c0'; ctx.fillRect(0,0,w,h);
    var s=32;
    for(var y=0;y<h;y+=s)for(var x=0;x<w;x+=s){
      if(((x/s)+(y/s))%2===0){ ctx.fillStyle='rgba(217,160,106,0.16)'; ctx.fillRect(x+1,y+1,s-2,s-2); }
      else { ctx.fillStyle='rgba(240,226,192,1)'; ctx.fillRect(x+1,y+1,s-2,s-2); }
    }
    ctx.strokeStyle='rgba(196,140,96,0.35)'; ctx.lineWidth=3;
    for(var y2=0;y2<h;y2+=s){ ctx.beginPath(); ctx.moveTo(0,y2+0.5); ctx.lineTo(w,y2+0.5); ctx.stroke(); }
    for(var x2=0;x2<w;x2+=s){ ctx.beginPath(); ctx.moveTo(x2+0.5,0); ctx.lineTo(x2+0.5,h); ctx.stroke(); }
  },256,256,[6,6]); }
  function texWood(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#8b5a3c'; ctx.fillRect(0,0,w,h);
    for(var i=0;i<8;i++){ ctx.fillStyle='rgba('+(100+rng()*40)+','+(60+rng()*30)+','+(30+rng()*20)+',0.7)'; ctx.fillRect(0,i*(h/8),w,h/8-2); }
  },128,128,[6,2]); }
  function texRoof(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#c04a3a'; ctx.fillRect(0,0,w,h);
    for(var y=0;y<h;y+=12){ for(var x=(y%24?6:0);x<w;x+=12){ ctx.fillStyle='rgba('+(180+rng()*40)+','+(60+rng()*30)+','+(40+rng()*20)+',0.9)'; ctx.fillRect(x,y,11,10); } }
  },128,128,[4,4]); }
  function texWater(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#3a9bd5'; ctx.fillRect(0,0,w,h);
    for(var i=0;i<12;i++){ ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2; ctx.beginPath(); ctx.moveTo(0,i*h/12+rng()*6); ctx.lineTo(w,i*h/12+rng()*6); ctx.stroke(); }
  },128,64,[6,3]); }
  function texCastle(){ return canvasTex(function(ctx,w,h){
    ctx.fillStyle='#c8d2e0'; ctx.fillRect(0,0,w,h);
    for(var y=0;y<h;y+=16)for(var x=(y%32?8:0);x<w;x+=16){
      ctx.fillStyle='rgba('+(200+rng()*30)+','+(208+rng()*26)+','+(224+rng()*22)+',1)';
      ctx.fillRect(x+1,y+1,14,14);
      ctx.strokeStyle='rgba(120,130,150,0.55)'; ctx.strokeRect(x+1,y+1,14,14);
    }
  },256,256,[2,2]); }
  function texAwning(c1,c2){ return canvasTex(function(ctx,w,h){
    var stripe=16; for(var x=0;x<w;x+=stripe){ ctx.fillStyle=(Math.floor(x/stripe)%2===0)?c1:c2; ctx.fillRect(x,0,stripe,h); }
  },128,64,[4,1]); }

  var state = {scene:null,camera:null,renderer:null,group:null,mode:'cover',anim:[],walkers:[],time:0,hud:null};

  function hideLegacy(){
    if(!state.scene) return;
    state.scene.children.forEach(function(c){ if(c!==state.group) c.visible=false; });
    ['v11-hud','minimap','compass','quest-card','bars','clock','toast','phase-banner','boss-bar','title-ribbon'].forEach(function(id){ var el=document.getElementById(id); if(el) el.style.display='none'; });
    var tr=document.getElementById('title-ribbon'); if(tr) tr.textContent='AETHERIA';
  }

  function init(scene,camera,renderer){
    state.scene=scene; state.camera=camera; state.renderer=renderer;
    if(renderer){
      renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
      renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.28;
      if(THREE.sRGBEncoding) renderer.outputEncoding=THREE.sRGBEncoding;
    }
  }

  // sky
  function buildSky(group){
    var skyGeo=new THREE.SphereGeometry(400,32,16);
    var skyMat=new THREE.ShaderMaterial({
      side:THREE.BackSide,
      uniforms:{},
      vertexShader:'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader:'varying vec3 vP; void main(){ float h=normalize(vP).y; vec3 top=vec3(0.184,0.498,0.878); vec3 mid=vec3(0.495,0.765,0.949); vec3 bot=vec3(0.918,0.969,1.0); vec3 c=mix(bot,mid,smoothstep(-0.1,0.3,h)); c=mix(c,top,smoothstep(0.3,0.9,h)); gl_FragColor=vec4(c,1.0); }'
    });
    var sky=new THREE.Mesh(skyGeo,skyMat); group.add(sky);
    // sun
var sunMat=mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.8});
  var sun=sph(group,55,48,-120,3.5,16,sunMat);
    var glowC=document.createElement('canvas'); glowC.width=128; glowC.height=128; var gctx=glowC.getContext('2d');
    var grd=gctx.createRadialGradient(64,64,4,64,64,64); grd.addColorStop(0,'rgba(255,240,180,0.9)'); grd.addColorStop(1,'rgba(255,240,180,0)'); gctx.fillStyle=grd; gctx.fillRect(0,0,128,128);
    var glowTex=new THREE.CanvasTexture(glowC);
    var spriteMat=new THREE.SpriteMaterial({map:glowTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0.55});
    var sprite=new THREE.Sprite(spriteMat); sprite.position.set(55,48,-120); sprite.scale.set(18,18,1); group.add(sprite);
    // clouds
    var clouds=[];
    for(var i=0;i<10;i++){
      var cg=new THREE.Group();
      var n=4+Math.floor(rng()*4);
      for(var j=0;j<n;j++){
        var cs=sph(cg, (rng()-0.5)*6, (rng()-0.5)*1.5, (rng()-0.5)*4, 2+rng()*2,10, mat(0xffffff,{roughness:0.9,emissive:0xffffff,emissiveIntensity:0.12}));
        cs.scale.y=0.5;
      }
      cg.position.set(rngRange(-140,140), 34+rng()*14, -60-rng()*50);
      group.add(cg);
      clouds.push({g:cg, speed:2+rng()*2, baseX:cg.position.x});
    }
    state.anim.push(function(dt,t){ clouds.forEach(function(c){ c.g.position.x += c.speed*dt*0.3; if(c.g.position.x>160) c.g.position.x=-160; }); });
    // birds
    var birds=[];
    for(var b=0;b<8;b++){
      var bg=new THREE.Group();
      var wingMat=mat(0x3a3a4a);
      var w1=box(bg,0,0,0,1.2,0.05,0.3,wingMat); w1.rotation.z=0.4;
      var w2=box(bg,0,0,0,1.2,0.05,0.3,wingMat); w2.rotation.z=-0.4;
      bg.position.set(rngRange(-80,80), 40+rng()*20, rngRange(-120,120));
      var ang=rng()*Math.PI*2;
      bg.userData={w1:w1,w2:w2, ang:ang, r:30+rng()*40, y:45+rng()*15, speed:0.4+rng()*0.4};
      group.add(bg); birds.push(bg);
    }
    state.anim.push(function(dt,t){
      birds.forEach(function(b){
        b.userData.ang += b.userData.speed*dt;
        b.position.x = Math.cos(b.userData.ang)*b.userData.r;
        b.position.z = Math.sin(b.userData.ang)*b.userData.r;
        b.position.y = b.userData.y + Math.sin(t*2+b.userData.ang)*2;
        var flap=Math.sin(t*8+b.userData.ang)*0.6;
        b.userData.w1.rotation.z=0.4+flap; b.userData.w2.rotation.z=-0.4-flap;
      });
    });
  }

  function buildLights(group){
    var hemi=new THREE.HemisphereLight(0xcfe8ff,0x6b8e5a,0.95); group.add(hemi);
    var dir=new THREE.DirectionalLight(0xfff1d6,1.55); dir.position.set(30,45,25); dir.castShadow=true;
    dir.shadow.camera.left=-55; dir.shadow.camera.right=55; dir.shadow.camera.top=55; dir.shadow.camera.bottom=-55;
    dir.shadow.mapSize.width=2048; dir.shadow.mapSize.height=2048; group.add(dir);
    var rim=new THREE.PointLight(0x4fd1c5,1.2,40); rim.position.set(-6,6,-4); group.add(rim);
    var plaza=new THREE.PointLight(0xffb347,1.0,30); plaza.position.set(0,4,2); group.add(plaza);
  }

  // hero
  function buildHero(parent){
    // simplified rebuilt hero per spec
    var g=new THREE.Group();
    var skin=mat(0xffd9b8); var white=mat(0xffffff); var teal=mat(0x2ec4b6); var gold=mat(0xffd166,{emissive:0x664400,emissiveIntensity:0.3});
    var dark=mat(0x2a2a3a); var hair=mat(0x63e0cf); var pink=mat(0xd97a8a);
    function limb(from,to,r,color){ var dir=new THREE.Vector3().subVectors(to,from); var len=dir.length(); var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,8),color); var mid=new THREE.Vector3().addVectors(from,to).multiplyScalar(0.5); m.position.copy(mid); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()); m.castShadow=true; g.add(m); return m; }
    // legs
    limb(new THREE.Vector3(-0.12,0.45,0.25),new THREE.Vector3(-0.12,1.45,0.25),0.11,skin);
    limb(new THREE.Vector3(0.12,0.45,-0.2),new THREE.Vector3(0.12,1.45,-0.2),0.11,skin);
    // boots h0.45 so skin legs visible
    cyl(g,-0.12,0.225,0.25,0.14,0.14,0.45,10,white); cyl(g,0.12,0.225,-0.2,0.14,0.14,0.45,10,white);
    // teal cuff torus
    var t1=new THREE.TorusGeometry(0.14,0.03,8,16); var m1=new THREE.Mesh(t1,teal); m1.position.set(-0.12,0.6,0.25); m1.rotation.x=Math.PI/2; g.add(m1);
    var t2=new THREE.TorusGeometry(0.14,0.03,8,16); var m2=new THREE.Mesh(t2,teal); m2.position.set(0.12,0.6,-0.2); m2.rotation.x=Math.PI/2; g.add(m2);
    // toe boxes
    box(g,-0.12,0.12,0.42,0.2,0.18,0.28,white); box(g,0.12,0.12,-0.03,0.2,0.18,0.28,white);
    // skirt
    var sk=new THREE.Mesh(new THREE.CylinderGeometry(0.30,0.60,0.70,14,1,true),white); sk.position.set(0,1.62,0); g.add(sk);
    var us=new THREE.Mesh(new THREE.CylinderGeometry(0.34,0.64,0.34,14,1,true),teal); us.position.set(0,1.38,0); g.add(us);
    var hemT=new THREE.Mesh(new THREE.TorusGeometry(0.60,0.05,8,24),teal); hemT.position.set(0,1.27,0); hemT.rotation.x=Math.PI/2; g.add(hemT);
    // torso
    cyl(g,0,2.28,0,0.26,0.30,0.62,12,white);
    // chest panel
    box(g,0,2.28,0.30,0.32,0.45,0.04,teal);
    // gold belt
    var belt=new THREE.TorusGeometry(0.30,0.04,8,24); var bm=new THREE.Mesh(belt,gold); bm.position.set(0,1.98,0); bm.rotation.x=Math.PI/2; g.add(bm);
    // teal gem
    sph(g,0,2.42,0.32,0.08,10,teal,{emissive:0x2ec4b6,emissiveIntensity:0.6});
    // gold collar
    var col=new THREE.TorusGeometry(0.28,0.03,8,24); var cm=new THREE.Mesh(col,gold); cm.position.set(0,2.58,0); cm.rotation.x=Math.PI/2; g.add(cm);
    // head
    var head=sph(g,0,2.98,0,0.38,16,skin); head.scale.set(0.92,1,0.95);
    // face on +z
    var eyeMat=mat(0x1a8f85,{emissive:0x1a8f85,emissiveIntensity:0.2});
    var eL=sph(g,-0.14,3.02,0.33,0.085,10,eyeMat); eL.scale.set(1,1.65,0.59);
    var eR=sph(g,0.14,3.02,0.33,0.085,10,eyeMat); eR.scale.set(1,1.65,0.59);
    sph(g,-0.11,3.08,0.38,0.03,6,mat(0xffffff)); sph(g,0.11,3.08,0.38,0.03,6,mat(0xffffff));
    // lashes
    box(g,-0.14,3.10,0.33,0.16,0.03,0.05,dark,0,0,0.3);
    box(g,0.14,3.10,0.33,0.16,0.03,0.05,dark,0,0,-0.3);
    // brows
    box(g,-0.14,3.16,0.32,0.14,0.03,0.05,dark,0,0,0.1);
    box(g,0.14,3.16,0.32,0.14,0.03,0.05,dark,0,0,-0.1);
    // nose
    cone(g,0,2.96,0.38,0.03,0.08,6,skin,Math.PI/2,0,0);
    // mouth
    box(g,0,2.82,0.36,0.12,0.03,0.04,pink);
    // blush
    var blushMat=mat(0xffa8b8,{transparent:true,opacity:0.5});
    var bl=sph(g,-0.23,2.88,0.30,0.07,6,blushMat); bl.scale.set(1,0.6,0.3);
    var br=sph(g,0.23,2.88,0.30,0.07,6,blushMat); br.scale.set(1,0.6,0.3);
    // hair cap
    var cap=sph(g,0,3.10,-0.10,0.44,16,hair); cap.scale.set(1,1.08,1);
    // fringe
    for(var i=0;i<3;i++){ box(g,-0.18+i*0.18,3.30,0.30,0.22,0.12,0.06,hair,0.3,0,0); }
    // side locks
    box(g,-0.40,2.75,0.12,0.16,0.85,0.10,hair,0,0,0.2);
    box(g,0.40,2.75,0.12,0.16,0.85,0.10,hair,0,0,-0.2);
    // back hair
    for(var i=0;i<5;i++){ box(g,(i-2)*0.12,3.25-i*0.28,-0.30-i*0.03,0.24-i*0.02,0.6,0.10,hair,0.1,0,0.05*i); }
    // ahoge torus arc
    var ah=new THREE.Mesh(new THREE.TorusGeometry(0.12,0.04,6,12,Math.PI),hair); ah.position.set(0.1,3.75,0.1); ah.rotation.set(0.3,0,0.6); g.add(ah);
    // gold star ornament
    sph(g,0.15,3.7,0.15,0.07,8,gold);
    // teal gem at left side
    sph(g,-0.35,3.2,0.15,0.06,8,teal,{emissive:0x2ec4b6,emissiveIntensity:0.4});
    // arms
    limb(new THREE.Vector3(0.34,2.50,0),new THREE.Vector3(0.78,2.95,0.25),0.10,white); // right upper
    limb(new THREE.Vector3(0.78,2.95,0.25),new THREE.Vector3(0.78,2.95,0.25),0.08,skin); // hand
    limb(new THREE.Vector3(-0.34,2.50,0),new THREE.Vector3(-0.85,2.15,0.20),0.10,white);
    // hands
    sph(g,0.78,2.95,0.25,0.10,8,skin); sph(g,-0.85,2.15,0.20,0.10,8,skin);
    // sleeves cuffs
    cyl(g,0.5,2.7,0.1,0.11,0.11,0.2,10,teal); cyl(g,-0.5,2.35,0.1,0.11,0.11,0.2,10,teal);
    // forearms skin
    limb(new THREE.Vector3(0.34,2.50,0),new THREE.Vector3(0.78,2.95,0.25),0.08,skin);
    limb(new THREE.Vector3(-0.34,2.50,0),new THREE.Vector3(-0.85,2.15,0.20),0.08,skin);
    // sword
    var swordG=new THREE.Group(); swordG.position.set(0.78,2.95,0.25); g.add(swordG);
    // hilt
    cyl(swordG,0,0,0,0.04,0.04,0.25,8,gold);
    // crossguard
    box(swordG,0,0.12,0,0.35,0.06,0.06,gold);
    // teal gem
    sph(swordG,0,0.12,0,0.06,8,teal,{emissive:0x2ec4b6,emissiveIntensity:0.8});
    // blade
    var blade=box(swordG,0,0.9,0,0.11,1.35,0.04,mat(0x54f2ff,{emissive:0x54f2ff,emissiveIntensity:1.6,transparent:true,opacity:0.95}));
    var glow=box(swordG,0,0.9,0,0.12,1.35,0.08,mat(0x54f2ff,{emissive:0x54f2ff,emissiveIntensity:0.8,transparent:true,opacity:0.35}));
    var pl=new THREE.PointLight(0x54f2ff,0.8,8); pl.position.set(0,0.9,0); swordG.add(pl);
    swordG.rotation.set(0.6,-0.3,0.4);
    // cape
    for(var c=0;c<4;c++){
      var strip=box(g,0,2.55-c*0.35,-0.32,0.24,1.45,0.04,teal,0,0,0);
      strip.userData={capeIdx:c, baseZ:(c-1.5)*0.2333};
      strip.rotation.z=(c-1.5)*0.2333;
    }
    // inner lining strip
    box(g,0,2.55,-0.28,0.16,1.45,0.03,white,0,0,0);
    // scarf
    var sc=new THREE.TorusGeometry(0.28,0.04,8,24); var scm=new THREE.Mesh(sc,white); scm.position.set(0,2.62,0.1); scm.rotation.x=Math.PI/2; g.add(scm);
    box(g,-0.15,2.3,0.3,0.1,0.7,0.08,teal,0,0,0.2);
    box(g,0.15,2.3,0.3,0.1,0.7,0.08,teal,0,0,-0.2);
    // anim sway
    state.anim.push(function(dt,t){
      g.children.forEach(function(c){ if(c.userData && c.userData.capeIdx!==undefined){ c.rotation.z=c.userData.baseZ + Math.sin(t*2+c.userData.capeIdx*0.5)*0.15; }});
    });
    g.userData={cape:true};
    return g;
  }

  function buildCompanion(parent){
    var g=new THREE.Group();
    var cream=mat(0xfff5e1); var teal=mat(0x2ec4b6); var gold=mat(0xffd166);
    sph(g,0,0.6,0,0.45,16,cream);
    // eyes
    var em=mat(0x1a8f85,{emissive:0x1a8f85,emissiveIntensity:0.3});
    sph(g,-0.14,0.72,0.38,0.12,10,em).scale.set(1,0.8,0.5);
    sph(g,0.14,0.72,0.38,0.12,10,em).scale.set(1,0.8,0.5);
    sph(g,-0.11,0.76,0.42,0.04,6,mat(0xffffff)); sph(g,0.17,0.76,0.42,0.04,6,mat(0xffffff));
    box(g,0,0.55,0.38,0.08,0.04,0.04,mat(0xd97a8a));
    // blush
    var bm=mat(0xffa8b8,{transparent:true,opacity:0.5});
    sph(g,-0.25,0.62,0.3,0.08,6,bm).scale.set(1,0.5,0.3);
    sph(g,0.25,0.62,0.3,0.08,6,bm).scale.set(1,0.5,0.3);
    // ears
    cone(g,-0.4,0.95,0,0.12,0.35,8,teal,0,0,0.6);
    cone(g,0.4,0.95,0,0.12,0.35,8,teal,0,0,-0.6);
    // halo
    var tor=new THREE.TorusGeometry(0.35,0.04,8,24); var halo=new THREE.Mesh(tor,gold); halo.position.set(0,1.15,0); halo.rotation.x=Math.PI/3; halo.castShadow=true; g.add(halo);
    // wings
    var wL=box(g,-0.5,0.65,-0.1,0.4,0.04,0.3,mat(0xffffff),0,0,0.3);
    var wR=box(g,0.5,0.65,-0.1,0.4,0.04,0.3,mat(0xffffff),0,0,-0.3);
    // scarf
    box(g,0,0.2,0.3,0.25,0.08,0.08,teal);
    // feet
    sph(g,-0.18,-0.05,0.1,0.1,6,cream); sph(g,0.18,-0.05,0.1,0.1,6,cream);
    // orb in hand
    var orb=sph(g,0.55,0.35,0.3,0.12,10,mat(0x7ee8ff,{emissive:0x7ee8ff,emissiveIntensity:1.2}));
    var opl=new THREE.PointLight(0x7ee8ff,0.6,6); opl.position.set(0.55,0.35,0.3); g.add(opl);
    g.userData={wL:wL,wR:wR,halo:halo,baseY:0};
    state.anim.push(function(dt,t){
      g.position.y = g.userData.baseY + Math.sin(t*2)*0.25;
      g.rotation.y = Math.sin(t*1.2)*0.15;
      g.userData.wL.rotation.z = 0.3+Math.sin(t*10)*0.4;
      g.userData.wR.rotation.z = -0.3-Math.sin(t*10)*0.4;
      g.userData.halo.rotation.z = t*0.8;
    });
    return g;
  }

  var NPC_COLORS=['#e05a6b','#4a90d9','#f2c14e','#7bc67b','#b388ff','#ff8c42','#3ec1c9','#f7a1c4'];
  var HAT_TYPES=['straw','pointed','cap','bun','bald'];
  function buildNPC(opts){
    opts=opts||{};
    var g=new THREE.Group();
    var sc=opts.child?0.72:1.18;
    g.scale.set(sc,sc,sc);
    var color=opts.color||NPC_COLORS[Math.floor(rng()*NPC_COLORS.length)];
    var tunic=mat(color); var skin=mat(0xffd9b8); var boot=mat(0x5a3a2a);
    var height=1.7+rng()*0.2;
    // legs
    var legL=cyl(g,-0.18,0.45,0,0.11,0.11,height*0.45,10,boot);
    var legR=cyl(g,0.18,0.45,0,0.11,0.11,height*0.45,10,boot);
    // body
    var body=cyl(g,0,height*0.7,0,0.32,0.26,height*0.5,12,tunic);
    // belt
    box(g,0,height*0.48,0,0.66,0.08,0.36,mat(0x6b4a2a));
    // arms
    var armL=cyl(g,-0.42,height*0.78,0,0.09,0.08,height*0.4,10,tunic,0,0,0.2);
    var armR=cyl(g,0.42,height*0.78,0,0.09,0.08,height*0.4,10,tunic,0,0,-0.2);
    // hands
    sph(g,-0.42,height*0.55,0.05,0.1,8,skin); sph(g,0.42,height*0.55,0.05,0.1,8,skin);
    // head
    sph(g,0,height+0.1,0,0.2,14,skin);
    // eyes
    var em=mat(0x2a2a3a);
    sph(g,-0.07,height+0.14,0.18,0.04,6,em); sph(g,0.07,height+0.14,0.18,0.04,6,em);
    sph(g,-0.06,height+0.15,0.2,0.015,4,mat(0xffffff)); sph(g,0.08,height+0.15,0.2,0.015,4,mat(0xffffff));
    box(g,0,height+0.06,0.19,0.08,0.02,0.03,mat(0xd97a8a));
    // hat
    var hatType=opts.hat||HAT_TYPES[Math.floor(rng()*HAT_TYPES.length)];
    if(hatType==='straw'){
      cyl(g,0,height+0.32,0,0.35,0.35,0.06,16,mat(0xe8c97a));
      cone(g,0,height+0.45,0,0.22,0.28,12,mat(0xe8c97a));
    } else if(hatType==='pointed'){
      cone(g,0,height+0.4,0,0.25,0.5,10,mat(0x6b4a9b));
    } else if(hatType==='cap'){
      box(g,0,height+0.25,0.1,0.3,0.12,0.3,mat(0x3a6ea8));
      box(g,0,height+0.22,0.28,0.32,0.04,0.18,mat(0x3a6ea8));
    } else if(hatType==='bun'){
      sph(g,0,height+0.32,0,0.16,10,mat(0x3a2a1a));
    } else {
      // bald + beard
      box(g,0,height+0.02,0.18,0.16,0.16,0.08,mat(0xb8a890));
    }
    // optional basket
    if(opts.basket){
      var bask=cyl(g,0.5,height*0.6,0.2,0.18,0.22,0.3,12,mat(0x8b5a3c));
      for(var f=0;f<4;f++){ sph(g,0.5+(rng()-0.5)*0.2,height*0.6+0.2+(rng()-0.5)*0.05,0.2+(rng()-0.5)*0.2,0.06,6,mat(['#ff6b6b','#ffd166','#7bc67b','#b388ff'][f])); }
    }
    if(opts.staff){
      cyl(g,-0.6,height*0.9,0,0.03,0.03,height*1.1,8,mat(0x6b4a2a));
      sph(g,-0.6,height*1.45,0,0.1,8,mat(0xffd166,{emissive:0xffd166,emissiveIntensity:0.8}));
    }
    if(opts.satchel){
      box(g,0.4,height*0.55,-0.15,0.2,0.25,0.1,mat(0x6b4a2a));
    }
    if(opts.apron){
      var ap=box(g,0,height*0.62,0.28,0.5,0.5,0.04,mat(0xffffff));
      ap.material.transparent=true; ap.material.opacity=0.9;
    }
    g.userData={armL:armL,armR:armR,legL:legL,legR:legR,body:body, height:height};
    return g;
  }

  function addWalker(group, fromVec3, toVec3, speed, phase){
    var w={g:group, from:fromVec3.clone(), to:toVec3.clone(), speed:speed||1, phase:phase||0, t:Math.random(), dir:1};
    state.walkers.push(w);
    return w;
  }

  function buildHUD(mode){
    var old=document.getElementById('v13-hud'); if(old) old.remove();
    var hud=document.createElement('div'); hud.id='v13-hud'; hud.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:960;font-family:sans-serif;';
    // title
    var title=document.createElement('div'); title.style.cssText='position:absolute;top:14px;left:50%;transform:translateX(-50%);text-align:center;pointer-events:none;';
    var t1=document.createElement('div'); t1.textContent='AETHERIA'; t1.style.cssText='font-size:34px;letter-spacing:6px;font-weight:800;color:#fff8e7;text-shadow:0 2px 8px rgba(0,0,0,0.6),0 0 18px rgba(255,209,102,0.6);';
    title.appendChild(t1);
    if(mode==='cover'||mode==='town'){
      var sub=document.createElement('div'); sub.textContent='Song of the Skybound Isles'; sub.style.cssText='font-size:13px;letter-spacing:3px;color:#ffd166;margin-top:2px;text-shadow:0 1px 4px rgba(0,0,0,0.6);';
      title.appendChild(sub);
    } else if(mode==='boss'){
      t1.style.fontSize='26px';
      var sub2=document.createElement('div'); sub2.textContent='Warden of Tides'; sub2.style.cssText='font-size:12px;letter-spacing:3px;color:#ff8a8a;margin-top:2px;';
      title.appendChild(sub2);
    }
    hud.appendChild(title);

    // minimap
    var mmWrap=document.createElement('div'); mmWrap.style.cssText='position:absolute;top:14px;right:14px;width:168px;height:168px;border-radius:50%;overflow:hidden;pointer-events:none;border:3px solid #ffd166;box-shadow:0 0 12px rgba(0,0,0,0.5);';
    var mm=document.createElement('canvas'); mm.width=168; mm.height=168; mm.style.cssText='width:168px;height:168px;display:block;';
    var mctx=mm.getContext('2d');
    // land blobs
    mctx.fillStyle='#7bc67b'; mctx.fillRect(0,0,168,168);
    mctx.fillStyle='#5fb85a'; 
    for(var i=0;i<6;i++){ mctx.beginPath(); mctx.arc(20+rng()*128,20+rng()*128,15+rng()*25,0,Math.PI*2); mctx.fill(); }
    // river curve
    mctx.strokeStyle='#3a9bd5'; mctx.lineWidth=8; mctx.beginPath();
    mctx.moveTo(0,90); mctx.quadraticCurveTo(60,60,168,110); mctx.stroke();
    // plaza
    mctx.fillStyle='#c9b89a'; mctx.fillRect(70,70,30,30);
    // castle icon
    mctx.fillStyle='#8a8a92'; mctx.fillRect(120,30,14,14); mctx.fillRect(124,20,6,12);
    // quest diamond
    mctx.fillStyle='#ffd166'; mctx.beginPath(); mctx.moveTo(95,50); mctx.lineTo(102,58); mctx.lineTo(95,66); mctx.lineTo(88,58); mctx.closePath(); mctx.fill();
    // player arrow
    mctx.fillStyle='#ffffff'; mctx.beginPath(); mctx.moveTo(84,84); mctx.lineTo(90,96); mctx.lineTo(78,96); mctx.closePath(); mctx.fill();
    // N label
    mctx.fillStyle='#fff'; mctx.font='bold 12px sans-serif'; mctx.fillText('N',80,16);
    mmWrap.appendChild(mm);
    hud.appendChild(mmWrap);

    // quest panel
    var qp=document.createElement('div'); qp.style.cssText='position:absolute;top:14px;left:14px;width:260px;padding:12px 14px;border-radius:12px;background:rgba(10,40,50,0.72);border:1px solid rgba(255,209,102,0.5);color:#fff;backdrop-filter:blur(4px);';
    var qh=document.createElement('div'); qh.textContent='Chapter 1 — The Plaza of Bells'; qh.style.cssText='font-size:13px;font-weight:700;color:#ffd166;margin-bottom:4px;';
    var qt=document.createElement('div'); qt.textContent='Meet the harbormaster by the river gate.'; qt.style.cssText='font-size:12px;color:#eaf7ff;';
    var qo=document.createElement('div'); qo.textContent='Objective: Reach the river gate'; qo.style.cssText='font-size:11px;color:#9fe3dc;margin-top:6px;';
    qp.appendChild(qh); qp.appendChild(qt); qp.appendChild(qo);
    hud.appendChild(qp);

    // elemental icons
    var ei=document.createElement('div'); ei.style.cssText='position:absolute;bottom:14px;right:14px;display:flex;gap:8px;';
    var icons=[
      {c:'#4fd1c5',svg:'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 3 Q15 8 11 12 Q7 8 11 3" fill="none" stroke="white" stroke-width="1.6"/><circle cx="11" cy="15" r="2" fill="white"/></svg>'},
      {c:'#3a9bd5',svg:'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 4 C6 10 6 14 11 18 C16 14 16 10 11 4 Z" fill="none" stroke="white" stroke-width="1.6"/></svg>'},
      {c:'#ff8c42',svg:'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M11 3 C13 7 15 9 13 13 C15 15 12 19 10 17 C8 19 5 15 7 13 C5 9 7 7 11 3 Z" fill="none" stroke="white" stroke-width="1.6"/></svg>'},
      {c:'#b388ff',svg:'<svg width="22" height="22" viewBox="0 0 22 22"><path d="M12 3 L9 11 L13 11 L10 19" fill="none" stroke="white" stroke-width="1.8" stroke-linejoin="round"/></svg>'}
    ];
    icons.forEach(function(ic){
      var d=document.createElement('div'); d.style.cssText='width:34px;height:34px;border-radius:50%;background:'+ic.c+';display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.4);';
      d.innerHTML=ic.svg; ei.appendChild(d);
    });
    hud.appendChild(ei);

    // HP/stamina bars
    var bars=document.createElement('div'); bars.style.cssText='position:absolute;bottom:14px;left:14px;width:200px;';
    var hp=document.createElement('div'); hp.style.cssText='height:12px;border-radius:6px;background:rgba(0,0,0,0.5);overflow:hidden;margin-bottom:6px;border:1px solid rgba(255,255,255,0.3);';
    var hpfill=document.createElement('div'); hpfill.style.cssText='height:100%;width:82%;background:linear-gradient(90deg,#4caf50,#81c784);border-radius:6px;';
    hp.appendChild(hpfill);
    var st=document.createElement('div'); st.style.cssText='height:10px;border-radius:5px;background:rgba(0,0,0,0.5);overflow:hidden;border:1px solid rgba(255,255,255,0.3);';
    var stfill=document.createElement('div'); stfill.style.cssText='height:100%;width:65%;background:linear-gradient(90deg,#ffd166,#ffe082);border-radius:5px;';
    st.appendChild(stfill);
    bars.appendChild(hp); bars.appendChild(st);
    hud.appendChild(bars);

    // controls pill
    var pill=document.createElement('div'); pill.style.cssText='position:absolute;bottom:14px;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:16px;background:rgba(10,40,50,0.7);color:#eaf7ff;font-size:11px;letter-spacing:0.5px;border:1px solid rgba(255,255,255,0.25);';
    pill.textContent='WASD Move  Shift Sprint  E Talk  F Attack  M Map  I Bag';
    hud.appendChild(pill);

    // boss HP bar
    if(mode==='boss'){
      var bossWrap=document.createElement('div'); bossWrap.style.cssText='position:absolute;top:62px;left:50%;transform:translateX(-50%);width:420px;text-align:center;';
      var bossName=document.createElement('div'); bossName.textContent='AURELION, WARDEN OF TIDES'; bossName.style.cssText='font-size:13px;letter-spacing:3px;color:#ff8a8a;font-weight:700;margin-bottom:4px;text-shadow:0 1px 4px rgba(0,0,0,0.6);';
      var bossBar=document.createElement('div'); bossBar.style.cssText='height:16px;border-radius:8px;background:rgba(0,0,0,0.6);overflow:hidden;border:1px solid rgba(255,100,100,0.5);';
      var bossFill=document.createElement('div'); bossFill.style.cssText='height:100%;width:74%;background:linear-gradient(90deg,#c0392b,#ff6b6b);border-radius:8px;';
      bossBar.appendChild(bossFill); bossWrap.appendChild(bossName); bossWrap.appendChild(bossBar); hud.appendChild(bossWrap);
    }
    document.body.appendChild(hud);
    state.hud=hud;
  }

  var FLOWER_COLS = ['#ff8ab8', '#ffe36a', '#ffffff', '#c98ef5'];
  var FRUIT_COLS = ['#ff6b6b', '#ffd166', '#7bc67b', '#b388ff'];

  // meadow: grass circle, hills, path, flowers, tufts
  function buildMeadow(g){
    var grassMat = new THREE.MeshStandardMaterial({map: texGrass(), roughness: 0.9});
    var grass = new THREE.Mesh(new THREE.CircleGeometry(180, 64), grassMat);
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = 0.02;
    grass.receiveShadow = true;
    grass.scale.set(1, 0.05, 1);
    g.add(grass);
    // flattened green hill spheres edges x+-45..70 z-30..-70
    var hillMat = mat(0x6aa85f);
    for (var i = 0; i < 14; i++) {
      var hx = rngRange(-45, 70), hz = rngRange(-70, -30), hr = 7 + rng() * 11;
      var hill = sph(g, hx, 0.02, hz, hr, 12, hillMat);
      hill.scale.set(1, 0.3, 1);
      hill.receiveShadow = true;
    }
    // stone path flattened discs/boxes from (0,7) to plaza (3,-6) to (2,-20)
    var pathMat = mat(0xd9b878);
    var pathSegs = [{x:0,z:7},{x:3,z:-6},{x:2,z:-20}];
    for (var i = 0; i < pathSegs.length - 1; i++) {
      var a = pathSegs[i], b = pathSegs[i + 1];
      var dx = b.x - a.x, dz = b.z - a.z, len = Math.sqrt(dx * dx + dz * dz);
      box(g, (a.x + b.x) / 2, 0.015, (a.z + b.z) / 2, 2.4, 0.06, len, pathMat, 0, Math.atan2(dx, dz), 0);
    }
    // 260 flower heads tiny spheres/cones pink/yellow/white/violet
    for (var i = 0; i < 260; i++) {
      var fx = rngRange(-16, 16), fz = rngRange(-4, 6);
      if (fx > -1 && fx < 2) continue;
      var fcol = mat(FLOWER_COLS[Math.floor(rng() * 4)]);
      if (rng() < 0.5) { cone(g, fx, 0.03, fz, 0.09, 0.14 + rng() * 0.16, 6, fcol); }
      else { sph(g, fx, 0.03, fz, 0.07, 8, fcol); }
    }
    // grass tuft cones z 6..-4 x-16..16 denser bottom corners, avoid path x -1..2
    var tuftMat = mat(0x4a8a44);
    for (var i = 0; i < 140; i++) {
      var tx = rngRange(-16, 16), tz = rngRange(-4, 6);
      if (tx > -1 && tx < 2) continue;
      var weight = 1 - Math.abs(tx) / 16 + (6 - tz) / 10;
      if (rng() > weight * 0.65) continue;
      cone(g, tx, 0.02, tz, 0.1, 0.3 + rng() * 0.3, 5, tuftMat);
    }
  }

  // plaza: tiled disc, fountain, falls, sparkles
  function buildPlaza(g){
    var plaza = new THREE.Mesh(new THREE.CircleGeometry(17, 64), new THREE.MeshStandardMaterial({map: texPlaza(), roughness:0.8}));
    plaza.position.set(4, 0.02, -11);
    plaza.rotation.x = -Math.PI / 2;
    plaza.receiveShadow = true;
    g.add(plaza);
    // inner ring disc r6 lighter
    var inner = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({color:0xe8d9b8}));
    inner.position.set(4, 0.04, -11);
    inner.rotation.x = -Math.PI / 2;
    g.add(inner);
    // border ring flat
    var borderGeo = new THREE.RingGeometry(16.6, 17.3, 64);
    var border = new THREE.Mesh(borderGeo, mat(0x9a8a72));
    border.position.set(4, 0.03, -11);
    border.rotation.x = -Math.PI / 2;
    g.add(border);
    // fountain (7,-11): basin, water disc, pillar+bowl, falls, sparkles
    var fx = 7, fz = -11;
    var stone = mat(0x9a9aa2);
    cyl(g, fx, 0.35, fz, 2.2, 2.2, 0.7, 24, stone);
    var waterMat = new THREE.MeshStandardMaterial({map: texWater(), transparent: true, opacity: 0.9});
    var water = new THREE.Mesh(new THREE.CircleGeometry(2.0, 32), waterMat);
    water.position.set(fx, 0.73, fz);
    water.rotation.x = -Math.PI / 2;
    g.add(water);
    cyl(g, fx, 0.85, fz, 0.25, 0.25, 0.9, 16, stone);
    var bowl = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 16, 32), mat(0x7ec8e0));
    bowl.position.set(fx, 1.45, fz);
    bowl.rotation.x = Math.PI / 2;
    g.add(bowl);
    // 6 transparent cyan torus-arc falls
    for (var i = 0; i < 6; i++) {
      var ang = (i / 6) * Math.PI * 2;
      var fall = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 16, 32, 1.25), mat(0x4fd1c5, {transparent: true, opacity: 0.5}));
      fall.position.set(fx + Math.sin(ang) * 1.7, 1.05, fz + Math.cos(ang) * 1.7);
      fall.rotation.set(Math.PI / 2, 0, ang);
      g.add(fall);
    }
    // sparkle points
    var sparks = [];
    for (var i = 0; i < 20; i++) {
      var sp = new THREE.Sprite(mat(0xffffff, {transparent: true, opacity: 0.8}));
      sp.position.set(fx + rngRange(-1.5, 1.5), 0.75 + rng() * 1.5, fz + rngRange(-1.5, 1.5));
      sp.scale.set(0.18, 0.18, 1);
      g.add(sp);
      sparks.push(sp);
    }
    state.anim.push(function (dt, t) {
      water.material.map.offset.x += dt * 0.12;
      water.material.map.offset.y += dt * 0.06;
      sparks.forEach(function (s) { s.material.opacity = 0.5 + 0.5 * Math.sin(t * 3); });
    });
  }

  // market stall: posts, counter, awning, crates+fruit, barrels, lanterns, rug
  function buildStall(g, x, z, rotY, colorA, colorB){
    var stall = new THREE.Group();
    var wood = mat(0x8b5a3c, {map: texWood()});
    var woodLight = mat(0xcfaf7a);
    var awMat = new THREE.MeshStandardMaterial({map: texAwning(colorA, colorB), side: THREE.DoubleSide});
    // posts
    cyl(stall, -0.7, 0.9, 0, 0.14, 0.14, 1.8, 10, wood);
    cyl(stall, 0.7, 0.9, 0, 0.14, 0.14, 1.8, 10, wood);
    // counter box wood
    box(stall, 0, 0.9, 0, 1.9, 0.6, 0.9, wood);
    // striped awning slanted box
    var awning = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.45, 1.7), awMat);
    awning.position.set(0, 1.95, -0.05);
    awning.rotation.x = 0.35;
    stall.add(awning);
    // crates + fruit spheres
    var c1 = box(stall, -0.65, 0.78, 0.35, 0.5, 0.5, 0.5, woodLight);
    for (var f = 0; f < 6; f++) { sph(stall, -0.65 + (rng() - 0.5) * 0.3, 0.78 + 0.26 + (rng() - 0.5) * 0.06, 0.35 + (rng() - 0.5) * 0.3, 0.14, 6, mat(FRUIT_COLS[f % 4])); }
    var c2 = box(stall, 0.65, 0.78, -0.3, 0.5, 0.5, 0.5, woodLight);
    for (var f = 0; f < 6; f++) { sph(stall, 0.65 + (rng() - 0.5) * 0.3, 0.78 + 0.26 + (rng() - 0.5) * 0.06, -0.3 + (rng() - 0.5) * 0.3, 0.14, 6, mat(FRUIT_COLS[(f + 2) % 4])); }
    // barrels cyl
    cyl(stall, -0.1, 0.55, -0.55, 0.3, 0.3, 0.6, 12, mat(0x6b3e1f));
    // 2 hanging lantern emissive spheres
    var lanMat = mat(0xffd166, {emissive: 0xffd166, emissiveIntensity: 1.3, transparent: true, opacity: 0.95});
    sph(stall, -0.7, 1.75, 0, 0.12, 8, lanMat);
    sph(stall, 0.7, 1.75, 0, 0.12, 8, lanMat);
    var pl1 = new THREE.PointLight(0xffd166, 0.6, 5); pl1.position.set(-0.7, 1.75, 0); stall.add(pl1);
    var pl2 = new THREE.PointLight(0xffd166, 0.6, 5); pl2.position.set(0.7, 1.75, 0); stall.add(pl2);
    // rug plane
    var rug = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.3), new THREE.MeshStandardMaterial({color: 0xd48a4a}));
    rug.position.set(0, 0.015, 1.05);
    rug.rotation.x = -Math.PI / 2;
    rug.receiveShadow = true;
    stall.add(rug);
    stall.position.set(x, 0, z);
    stall.rotation.y = rotY;
    g.add(stall);
  }

  // house: stone base, pastel walls, cone roof, windows, door, chimney+smoke, flower box, awning, bushes
  function buildHouse(g, x, z, rotY, wallColor, roofColor, scale){
    scale = scale || 1;
    var h = new THREE.Group();
    var stone = mat(0x9a9aa2);
    var wall = mat(wallColor);
    var roof = mat(roofColor);
    var glass = mat(0xfff3c4, {emissive: 0xffe08a, emissiveIntensity: 1.1, transparent: true, opacity: 0.95});
    var trim = mat(0x4a3a2a);
    var wood = mat(0x6b3e1f);
    // stone base
    box(h, 0, 0.25 * scale, 0, 2.7 * scale, 0.5 * scale, 2.1 * scale, stone);
    // pastel walls box
    box(h, 0, 1.9 * scale, 0, 2.3 * scale, 2.4 * scale, 1.8 * scale, wall);
    // prism roof: 4-seg cone rotated Y 45deg scaled
    var roofGeo = new THREE.ConeGeometry(2.2 * scale, 1.15 * scale, 4, 1);
    var roofMesh = new THREE.Mesh(roofGeo, roof);
    roofMesh.position.set(0, 3.0 * scale, 0);
    roofMesh.rotation.y = Math.PI / 4;
    roofMesh.castShadow = true;
    roofMesh.receiveShadow = true;
    h.add(roofMesh);
    // emissive windows with frames
    box(h, -0.9 * scale, 2.05 * scale, 0.93 * scale, 0.5 * scale, 0.7 * scale, 0.04 * scale, glass);
    box(h, 0.9 * scale, 2.05 * scale, 0.93 * scale, 0.5 * scale, 0.7 * scale, 0.04 * scale, glass);
    box(h, -0.9 * scale, 2.05 * scale, 0.95 * scale, 0.03 * scale, 0.74 * scale, 0.06 * scale, trim);
    box(h, 0.9 * scale, 2.05 * scale, 0.95 * scale, 0.03 * scale, 0.74 * scale, 0.06 * scale, trim);
    // arched door (box + half cyl)
    box(h, 0, 1.2 * scale, 0.94 * scale, 0.5 * scale, 1.2 * scale, 0.04 * scale, wood);
    var arch = new THREE.Mesh(new THREE.CylinderGeometry(0.28 * scale, 0.28 * scale, 0.55 * scale, 12, 1, false, 0, Math.PI), wood);
    arch.position.set(0, 1.84 * scale, 0.94 * scale);
    arch.rotation.x = Math.PI / 2;
    h.add(arch);
    // chimney + smoke sprite particles rising anim
    box(h, 0.85 * scale, 2.6 * scale, -0.6 * scale, 0.4 * scale, 0.55 * scale, 0.4 * scale, stone);
    var smoke = [];
    for (var s = 0; s < 4; s++) {
      var sp = new THREE.Sprite(mat(0xececec, {transparent: true, opacity: 0.4}));
      sp.position.set(0.85 * scale, 2.95 * scale + s * 0.55, -0.6 * scale);
      sp.scale.set(0.4, 0.4, 1);
      h.add(sp);
      smoke.push({s: sp, baseY: sp.position.y, t: rng() * 5});
    }
    state.anim.push(function (dt) {
      smoke.forEach(function (sm) {
        sm.t += dt * 0.4;
        sm.s.position.y = sm.baseY + sm.t * 0.45;
        sm.s.scale.set(0.4 + sm.t * 0.35, 0.4 + sm.t * 0.35, 1);
        sm.s.material.opacity = Math.max(0, 0.4 - sm.t * 0.14);
        if (sm.t > 2.6) {
          sm.t = -0.4;
          sm.s.position.y = sm.baseY;
          sm.s.scale.set(0.4, 0.4, 1);
          sm.s.material.opacity = 0.4;
        }
      });
    });
    // flower box
    var fb = box(h, 0, 1.65 * scale, 0.95 * scale, 1.1 * scale, 0.16 * scale, 0.4 * scale, wood);
    for (var fl = 0; fl < 6; fl++) { sph(h, -0.5 * scale + rng() * 1.0 * scale, 1.7 * scale, 0.96 * scale, 0.09, 6, mat(FLOWER_COLS[fl % 4])); }
    // door awning
    var dawMat = new THREE.MeshStandardMaterial({map: texAwning(0xffe36a, 0xff8ab8), side: THREE.DoubleSide});
    var daw = new THREE.Mesh(new THREE.BoxGeometry(0.8 * scale, 0.1 * scale, 0.7 * scale), dawMat);
    daw.position.set(0, 1.95 * scale, 0.95 * scale);
    h.add(daw);
    // bushes
    var bushMat = mat(0x4a8a44);
    sph(h, -1.15 * scale, 0.45 * scale, 0.5 * scale, 0.5, 8, bushMat);
    sph(h, 1.15 * scale, 0.45 * scale, 0.5 * scale, 0.55, 8, bushMat);
    h.position.set(x, 0, z);
    h.rotation.y = rotY;
    g.add(h);
  }

  // trees: round trees, blossom, bushes, rocks
  function buildTrees(g){
    var trunkMat = mat(0x5d4037);
    var greenCols = [0x2f9e4f, 0x37b24d, 0x40c057, 0x51cf66];
    var bushMat = mat(0x2f9e4f);
    var rockMat = mat(0x8a8a92);
    var placed = [];
    function inCorridor(x,z){ return x>-9 && x<7 && z>-27 && z<-17; }
    function tooClose(x,z,r){
      for(var i=0;i<placed.length;i++){ if(Math.abs(placed[i].x-x)<r+placed[i].r && Math.abs(placed[i].z-z)<r+placed[i].r) return true; }
      return false;
    }
    function note(x,z,r){ placed.push({x:x,z:z,r:r}); }
    function nearPlaza(x,z){ var dx=x-4,dz=z+11; return dx*dx+dz*dz < 225; }
    function okSpot(x,z,margin){
      if(inCorridor(x,z)) return false;
      if(nearPlaza(x,z)) return false;
      if(tooClose(x,z,margin)) return false;
      return true;
    }
    // round trees: trunk h2.6, canopy center y>=3.6, canopy radius <=1.25, saturated greens
    for(var i=0;i<30;i++){
      var tx=rngRange(-34,38), tz=rngRange(-42,18);
      if(tx<-8 && tz>2){ tx=-18; tz=-6; }
      if(!okSpot(tx,tz,3.2)) continue;
      cyl(g,tx,1.3,tz,0.22,0.22,2.6,8,trunkMat);
      sph(g,tx+(rng()-0.5)*0.5,3.8,tz+(rng()-0.5)*0.5,1.15,10,mat(greenCols[Math.floor(rng()*greenCols.length)]));
      sph(g,tx+(rng()-0.5)*0.5,4.75,tz+(rng()-0.5)*0.5,0.85,10,mat(greenCols[Math.floor(rng()*greenCols.length)]));
      note(tx,tz,2.8);
    }
    // 2 small blossom at plaza corners
    var blossoms=[[-8,-4],[15,-17]];
    for(var bi=0;bi<blossoms.length;bi++){
      var bx=blossoms[bi][0], bz=blossoms[bi][1];
      cyl(g,bx,1.0,bz,0.18,0.18,2.0,8,trunkMat);
      sph(g,bx,2.6,bz,1.0,10,mat(0xf7a1c4));
      sph(g,bx+(rng()-0.5)*0.8,3.2,bz+(rng()-0.5)*0.8,0.7,10,mat(0xff8ab8));
      note(bx,bz,2.0);
    }
    // bushes spheres
    for(var i=0;i<24;i++){
      var bx=rngRange(-34,38), bz=rngRange(-42,18);
      if(inCorridor(bx,bz)) continue;
      var dx=bx-4,dz=bz+11;
      if(dx*dx+dz*dz < 144) continue;
      if(tooClose(bx,bz,1.8)) continue;
      sph(g,bx,0.4+rng()*0.2,bz,0.5+rng()*0.35,8,bushMat);
      note(bx,bz,1.8);
    }
    // rocks grey dodecahedron flattened
    for(var i=0;i<18;i++){
      var rx=rngRange(-34,38), rz=rngRange(-42,18);
      if(inCorridor(rx,rz)) continue;
      var dx=rx-4,dz=rz+11;
      if(dx*dx+dz*dz < 100) continue;
      if(tooClose(rx,rz,1.5)) continue;
      var rock=new THREE.Mesh(new THREE.IcosahedronGeometry(0.7+rng()*0.6,1),rockMat);
      rock.position.set(rx,0.15,rz);
      rock.scale.set(1,0.35,1);
      rock.castShadow=true; rock.receiveShadow=true;
      g.add(rock);
      note(rx,rz,1.5);
    }
  }

  // props: lamps, bunting, crates/barrels/sacks, signpost, notice board
  function buildProps(g){
    // 6 lamp posts plaza
    var poleMat = mat(0x2a4a5a);
    var orbMat = mat(0xffd166, {emissive: 0xffd166, emissiveIntensity: 1.6});
    var lampPos = [[4,-9],[14,-11],[4,-13],[-6,-11],[1,-14],[8,-6]];
    lampPos.forEach(function (lp) {
      var lg = new THREE.Group();
      cyl(lg, 0, 1.4, 0, 0.09, 0.09, 2.8, 8, poleMat);
      sph(lg, 0, 2.95, 0, 0.3, 10, orbMat);
      var pl = new THREE.PointLight(0xffd166, 0.8, 8); pl.position.set(0, 2.95, 0); lg.add(pl);
      lg.position.set(lp[0], 0.02, lp[1]);
      g.add(lg);
    });
    // bunting strings between 4 pole pairs across plaza edges: colored flattened cones along sagging line, sway anim
    var bunCols = ['#ff8ab8', '#ffe36a', '#4fd1c5', '#f7a1c4', '#ffd166'];
    var pairs = [[4,-9,14,-11],[14,-11,8,-6],[8,-6,4,-9],[-6,-11,4,-13]];
    var bunting = [];
    pairs.forEach(function (pr) {
      var cons = [];
      var steps = 9;
      for (var s = 0; s <= steps; s++) {
        var t = s / steps;
        var x = pr[0] + (pr[2] - pr[0]) * t;
        var z = pr[1] + (pr[3] - pr[1]) * t;
        var baseY = 2.05 + Math.sin(t * Math.PI) * 0.85;
        var bc = cone(g, x, baseY, z, 0.09, 0.22, 4, mat(bunCols[s % 5]), Math.PI / 2, 0, 0);
        bc.userData = {baseY: baseY, phase: s * 0.8};
        cons.push(bc);
      }
      bunting.push(cons);
    });
    state.anim.push(function (dt, t) {
      bunting.forEach(function (cons) {
        cons.forEach(function (bc) {
          bc.position.y = bc.userData.baseY + Math.sin(t * 1.8 + bc.userData.phase) * 0.1;
        });
      });
    });
    // crates/barrels/sacks near stalls
    var sackPlaces = [[11,-6],[14,-11],[10,-16],[12,-18],[12,-3],[-12,-14]];
    sackPlaces.forEach(function (sp) {
      box(g, sp[0] - 0.55, 0.28, sp[1] - 0.45, 0.5, 0.5, 0.5, mat(0x8b5a3c));
      cyl(g, sp[0] + 0.45, 0.3, sp[1] + 0.45, 0.26, 0.26, 0.5, 12, mat(0x6b3e1f));
      cone(g, sp[0], 0.28, sp[1], 0.24, 0.5, 6, mat(0xd48a4a), -Math.PI / 2, 0, 0);
    });
    // signpost (1,-3) 2 arrow boards
    var spg = new THREE.Group();
    cyl(spg, 0, 1.55, 0, 0.07, 0.07, 3.2, 8, mat(0x5d4037));
    var arMat = mat(0xe8c97a);
    var ar1 = box(spg, 0.6, 3.05, 0.02, 1.1, 0.1, 0.05, arMat); ar1.rotation.y = 0.45;
    var ar2 = box(spg, -0.6, 2.75, 0.02, 1.1, 0.1, 0.05, arMat); ar2.rotation.y = -0.45;
    cone(spg, 1.15, 3.05, 0.02, 0.15, 0.4, 6, arMat, 0, 0.45, 0);
    cone(spg, -1.15, 2.75, 0.02, 0.15, 0.4, 6, arMat, 0, -0.45, 0);
    spg.position.set(1, 0.02, -3);
    g.add(spg);
    // notice board (-6,-9)
    box(g, -6, 1.5, -9, 1.15, 0.95, 0.04, mat(0x8b5a3c));
    box(g, -6, 1.5, -8.97, 1.0, 0.8, 0.01, mat(0xf5f5dc));
  }

  // particles: petals/sparkles over plaza/meadow, soft sprite, additive, fall+sway
  function buildParticles(g){
    var count = 220;
    var cols = [0xff8ab8, 0xffe36a, 0xffffff, 0xc98ef5, 0x4fd1c5];
    var canvas = document.createElement('canvas'); canvas.width = 64; canvas.height = 64;
    var ctx = canvas.getContext('2d');
    var grd = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grd; ctx.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(canvas);
    var positions = new Float32Array(count * 3);
    var colors = new Float32Array(count * 3);
    for (var i = 0; i < count; i++) {
      positions[i * 3] = rngRange(-40, 40);
      positions[i * 3 + 1] = 0.5 + rngRange(0, 4);
      positions[i * 3 + 2] = rngRange(-30, 10);
      var c = new THREE.Color(cols[Math.floor(rng() * 5)]);
      colors[i * 3] = c.r; colors[i * 3 + 1] = c.g; colors[i * 3 + 2] = c.b;
    }
    var geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    var pmat = new THREE.PointsMaterial({map: tex, size: 0.25, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false});
    var points = new THREE.Points(geom, pmat);
    g.add(points);
    state.anim.push(function (dt, t) {
      var pos = geom.attributes.position.array;
      for (var i = 0; i < count; i++) {
        pos[i * 3 + 1] -= dt * 0.12;
        pos[i * 3] += Math.sin(t + i) * 0.02;
        if (pos[i * 3 + 1] < 0) {
          pos[i * 3 + 1] = 5;
          pos[i * 3] = rngRange(-40, 40);
          pos[i * 3 + 2] = rngRange(-30, 10);
        }
      }
      geom.attributes.position.needsUpdate = true;
    });
  }

  // placeTraffic: hero, companion, walkers, standing NPCs
  function placeTraffic(g, mode){
    var hero, comp;
    var isTown = mode === 'town';
    if (isTown) {
      hero = buildHero(); hero.position.set(-7.5, 0, 5.5); hero.rotation.y = 0.9;
      comp = buildCompanion(); comp.position.set(-5.8, 2.9, 5.8); comp.userData.baseY = 2.9;
    } else if (mode === 'map' || mode === 'inventory') {
      hero = buildHero(); hero.position.set(4, 0, -6); hero.rotation.y = 0.3;
      comp = buildCompanion(); comp.position.set(5.6, 2.6, -5.6); comp.userData.baseY = 2.6;
    } else if (mode === 'boss') {
      hero = buildHero(); hero.position.set(-4.2, 0, 3.5); hero.rotation.y = 0.5;
      comp = buildCompanion(); comp.position.set(-2.2, 2.8, 3.8); comp.userData.baseY = 2.8;
    } else {
      hero = buildHero(); hero.position.set(-3.6, 0, 6.2); hero.rotation.y = 0.30;
      comp = buildCompanion(); comp.position.set(-1.0, 3.0, 6.4); comp.userData.baseY = 3.0;
    }
    g.add(hero);
    g.add(comp);
    if(mode === 'boss') return;
    var idleNPCs = [];
    function spawn(x, z, color, hat, opts) {
      opts = opts || {};
      var n = buildNPC({color: color, hat: hat, basket: opts.basket, satchel: opts.satchel, staff: opts.staff, apron: opts.apron, child: opts.child});
      n.position.set(x, 0, z);
      g.add(n);
      return n;
    }
    function pickColor(){ return NPC_COLORS[Math.floor(rng() * NPC_COLORS.length)]; }
    function pickHat(){ return HAT_TYPES[Math.floor(rng() * HAT_TYPES.length)]; }
    // foreground walkers z 2..-3, x 1.5..11 (right of hero), never crossing hero
    var fgPaths = [[1.5,2,11,-3],[11,1.5,1.5,-2.5],[3,-3,10,-1],[11,-2,4,-2.5],[2,1,9,-2.5]];
    var fgCount = isTown ? 8 : 5;
    for (var i = 0; i < fgCount; i++) {
      var p = fgPaths[i % fgPaths.length];
      var n = spawn(p[0], p[1], pickColor(), pickHat(), {basket: i % 2 === 0});
      addWalker(n, n.position.clone(), new THREE.Vector3(p[2], 0, p[3]), 1.0 + rng() * 0.6, i);
    }
    // town +6 walkers: 3 foreground, 3 plaza through center
    if (isTown) {
      for (var i = 0; i < 3; i++) {
        var p = fgPaths[(i + 2) % fgPaths.length];
        var n = spawn(p[0] + 1.5, p[1], pickColor(), pickHat(), {basket: true});
        addWalker(n, n.position.clone(), new THREE.Vector3(p[2] + 1.5, 0, p[3]), 0.9 + rng() * 0.5, 300 + i);
      }
      var extraPlaza = [[-14,-8],[18,-9],[-12,-16]];
      for (var i = 0; i < 3; i++) {
        var a = extraPlaza[i];
        var n = spawn(a[0], a[1], pickColor(), pickHat(), {satchel: i % 2 === 0});
        addWalker(n, n.position.clone(), new THREE.Vector3(-a[0], 0, -a[1] + 2), 0.8 + rng() * 0.4, 400 + i);
      }
    }
    // 12 plaza walkers crossing plaza CENTER (4,-11), varied angles, not clumped at stalls
    var plazaPairs = [
      [[-8,-16],[16,-6]], [[16,-16],[-8,-6]], [[-10,-6],[14,-16]], [[14,-6],[-10,-16]],
      [[-6,-18],[14,-4]], [[14,-18],[-6,-4]], [[-12,-11],[20,-11]], [[20,-11],[-12,-11]],
      [[-14,-14],[18,-8]], [[18,-14],[-14,-8]], [[-10,-4],[18,-18]], [[18,-18],[-10,-4]]
    ];
    var specials = [{child:true},{staff:true},{child:true},{basket:true},{satchel:true},{apron:true},{basket:true},{staff:true},{child:true},{satchel:true},{apron:true},{basket:true}];
    for (var i = 0; i < 12; i++) {
      var pair = plazaPairs[i % plazaPairs.length];
      var n = spawn(pair[0][0], pair[0][1], pickColor(), pickHat(), specials[i % specials.length]);
      addWalker(n, n.position.clone(), new THREE.Vector3(pair[1][0], 0, pair[1][1]), 0.9 + rng() * 0.5, 100 + i);
    }
    // 4 walkers toward camera from plaza z=-14 to z=2
    var towardX=[2,5,8,11];
    for(var i=0;i<4;i++){
      var x=towardX[i];
      var n=spawn(x,-14,pickColor(),pickHat(),{basket:i%2===0});
      addWalker(n,n.position.clone(),new THREE.Vector3(x,0,2),0.9+i*0.15,700+i);
    }
    var stallStands = [[11,-6,0.3],[14,-11,-0.5],[10,-16,0.4]];
    stallStands.forEach(function (ss) {
      var n = spawn(ss[0], ss[1], pickColor(), pickHat(), {apron: true});
      n.rotation.y = ss[2];
      idleNPCs.push(n);
    });
    state.anim.push(function (dt, t) {
      idleNPCs.forEach(function (n) { n.position.y = Math.sin(t * 2) * 0.06; });
    });
  }

  function buildStage(mode, group){
    reseed(mode === 'cover' ? 1313 : mode === 'town' ? 1414 : mode === 'map' ? 1515 : mode === 'inventory' ? 1616 : 1717);
    if(mode === 'boss'){
      buildBossArena(group);
      buildBoss(group);
    } else {
      buildMeadow(group);
      buildPlaza(group);
      // stalls at plaza edges facing plaza center (corridor x -9..7 z -17..-27 kept clear)
      var stallPos = [[11,-6],[14,-11],[10,-16],[13,-3]];
      var stallColors = [['#ff8ab8','#ffe36a'],['#4a90d9','#7bc67b'],['#b388ff','#ff8c42'],['#7bc67b','#4fd1c5']];
      stallPos.forEach(function (sp, i) {
        var dx = 4 - sp[0], dz = -11 - sp[1];
        buildStall(group, sp[0], sp[1], Math.atan2(dx, dz), stallColors[i][0], stallColors[i][1]);
      });
      // 8 houses framing plaza, scaled up, at the sides (corridor clear)
      var houses = [
        [-16,-10,0.1,0xff9aa8,0xd94a3a,1.6],[-15,-20,-0.2,0x8ec5ff,0x2f6fd0,1.6],
        [-11,-21.5,0.3,0x7ee08a,0x2f9e4f,1.6],[13,-21.5,-0.4,0xffb07a,0xe07a2a,1.6],
        [19,-20,0.2,0xc49aff,0x8a5fd6,1.6],[20,-9,0.15,0x7fe0d8,0x1fa8a0,1.6],
        [16,-14,-0.1,0xff9ac0,0xc94a7a,1.6],[-18,-14,0.1,0xc2d97a,0x6a8a2a,1.6]
      ];
      houses.forEach(function (hm) {
        var dx = 4 - hm[0], dz = -11 - hm[1];
        buildHouse(group, hm[0], hm[1], Math.atan2(dx, dz), hm[3], hm[4], hm[5]);
      });
      buildTrees(group);
      buildProps(group);
      buildParticles(group);
      buildWell(group);
      buildCart(group);
    }
    placeTraffic(group, mode);
    if(mode === 'boss') buildBossBackdrop(group); else buildBackdrop(group, mode);
  }

  // village well near plaza
  function buildWell(g){
    var well = new THREE.Group();
    var stone = mat(0x9a9aa2);
    var wood = mat(0x6b3e1f);
    cyl(well, 0, 0.3, 0, 1.1, 1.1, 0.5, 16, stone);
    cyl(well, 0, 0.9, 0, 0.8, 0.8, 1.4, 16, wood);
    var roof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.7, 8, 1), mat(0xc04a3a));
    roof.position.set(0, 2.0, 0); roof.castShadow = true; well.add(roof);
    box(well, 0, 2.5, 0, 0.05, 0.05, 1.6, wood);
    sph(well, 0.6, 1.5, 0.4, 0.18, 8, mat(0x6b5b4b));
    well.position.set(-2, 0.02, -14);
    g.add(well);
  }

  // market cart near stalls
  function buildCart(g){
    var cart = new THREE.Group();
    var wood = mat(0x8b5a3c);
    box(cart, 0, 0.5, 0, 1.4, 0.7, 0.9, wood);
    cyl(cart, -0.6, 0.3, 0.35, 0.18, 0.18, 0.6, 10, mat(0x5d4037));
    cyl(cart, 0.6, 0.3, 0.35, 0.18, 0.18, 0.6, 10, mat(0x5d4037));
    cyl(cart, -0.6, 0.3, -0.35, 0.18, 0.18, 0.6, 10, mat(0x5d4037));
    cyl(cart, 0.6, 0.3, -0.35, 0.18, 0.18, 0.6, 10, mat(0x5d4037));
    box(cart, 0, 0.95, 0.45, 0.05, 0.7, 0.05, wood);
    cart.position.set(12, 0.02, -4);
    g.add(cart);
  }

  // chunk 2b: river, bridge, boat, castle, mountains (to be filled next)
  function buildBackdrop(g, mode){
    // river band: center z=-28 width 8, banks z -23.6 / -32.4
    var waterMat=new THREE.MeshStandardMaterial({map:texWater(),transparent:true,opacity:0.95,emissive:new THREE.Color(0x2ec4b6),emissiveIntensity:0.65});
    var river=new THREE.Mesh(new THREE.PlaneGeometry(150,8),waterMat); river.position.set(0,0.06,-28); river.rotation.x=-Math.PI/2; g.add(river);
    // banks
    var bankMat=mat(0xe8d9b8);
    var b1=new THREE.Mesh(new THREE.PlaneGeometry(150,3.4),bankMat); b1.position.set(0,0.03,-23.6); b1.rotation.x=-Math.PI/2; g.add(b1);
    var b2=new THREE.Mesh(new THREE.PlaneGeometry(150,3.4),bankMat); b2.position.set(0,0.03,-32.4); b2.rotation.x=-Math.PI/2; g.add(b2);
    // reeds along banks
    for(var i=0;i<70;i++){ var rx=rngRange(-70,70); var rz=(rng()<0.5)?-23.6+rng()*1.6:-32.4-rng()*1.6; cone(g,rx,0.3,rz,0.08,0.7,5,mat(0x3f8f43)); }
    // lily pads on river
    for(var i=0;i<16;i++){ var lx=rngRange(-45,45); var lz=-28+rngRange(-3,3); var pad=new THREE.Mesh(new THREE.CircleGeometry(0.45,12),mat(0x3f9e4f)); pad.position.set(lx,0.075,lz); pad.rotation.x=-Math.PI/2; g.add(pad); if(rng()<0.5){ sph(g,lx,0.1,lz,0.07,6,mat(0xff7ab8)); } }
    // sparkle points on river
    var riverSparks=[];
    for(var i=0;i<40;i++){ var sp=new THREE.Sprite(mat(0xffffff,{transparent:true,opacity:0.85})); sp.position.set(rngRange(-60,60),0.09,-28+rngRange(-3.5,3.5)); sp.scale.set(0.22,0.22,1); g.add(sp); riverSparks.push(sp); }
    // bridge x=6 z -23..-33
    for(var i=0;i<11;i++){ var t=i/10; var arc=Math.sin(t*Math.PI)*1.4; var bz=-23-t*10; box(g,6,0.9+arc,bz,7,0.25,1.4,mat(0x8b5a3c)); }
    // piers
    cyl(g,6,0.8,-24,0.3,0.3,1.6,10,mat(0x9a9aa2)); cyl(g,6,0.8,-32,0.3,0.3,1.6,10,mat(0x9a9aa2));
    // rails
    for(var z=-23;z>=-33;z-=2){ box(g,6-3.5,1.9,z,0.15,0.15,0.15,mat(0x6b4a2a)); box(g,6+3.5,1.9,z,0.15,0.15,0.15,mat(0x6b4a2a)); }
    box(g,6,2.0,-28,7.2,0.12,0.12,mat(0x6b4a2a));
    // lanterns
    sph(g,6,2.4,-23,0.18,8,mat(0xffd166,{emissive:0xffd166,emissiveIntensity:1.4})); sph(g,6,2.4,-33,0.18,8,mat(0xffd166,{emissive:0xffd166,emissiveIntensity:1.4}));
    // bridge walker
    var wNPC=buildNPC({color:'#4a90d9',hat:'cap'}); wNPC.position.set(6,0,-24.5); g.add(wNPC); addWalker(wNPC,wNPC.position.clone(),new THREE.Vector3(6,0,-32),0.8,500);
    // boat: cover x=0, town x=-1 (in corridor view), white triangle sail height 5.5, hull length 6 teal-trim, mast, gold flag, boatman
    var boatX=(mode==='town')?-1:0;
    var boat=new THREE.Group();
    box(boat,0,0.4,0,6,0.6,2.2,mat(0x6b3e1f));
    box(boat,0,0.75,0,6,0.15,2.4,mat(0x2ec4b6));
    cyl(boat,0,2.75,0.3,0.08,0.08,5.5,8,mat(0x6b4a2a));
    // white triangle sail facing +z
    var sg=new THREE.BufferGeometry(); var verts=new Float32Array([0,5.6,0.15, -2.0,1.0,0.15, 2.0,1.0,0.15]); sg.setAttribute('position',new THREE.BufferAttribute(verts,3)); sg.computeVertexNormals();
    var sail=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,transparent:true,opacity:0.95,emissive:0xffffff,emissiveIntensity:0.15}));
    boat.add(sail);
    // teal emblem disc r0.45 facing +z
    var emblem=new THREE.Mesh(new THREE.CircleGeometry(0.45,32), mat(0x2ec4b6)); emblem.position.set(0,2.6,0.2); boat.add(emblem);
    // gold flag
    box(boat,0,5.5,0.6,0.05,0.6,0.8,mat(0xffd166));
    sph(boat,0,2.7,0.6,0.15,8,mat(0x2ec4b6,{emissive:0x2ec4b6,emissiveIntensity:0.6}));
    box(boat,-2.0,0.8,0.6,0.7,0.7,0.7,mat(0x8b5a3c)); box(boat,2.2,0.8,-0.5,0.6,0.6,0.6,mat(0x8b5a3c));
    var bm=buildNPC({color:'#ff8c42',hat:'straw'}); bm.position.set(-2,0.1,0); bm.scale.set(0.9,0.9,0.9); boat.add(bm);
    cyl(boat,-2,1.5,-0.8,0.04,0.04,3.2,6,mat(0x6b4a2a));
    boat.position.set(boatX,0,-28); g.add(boat);
    // wake rings
    for(var i=0;i<3;i++){ var wr=new THREE.Mesh(new THREE.RingGeometry(0.5,0.7,16),mat(0xffffff,{transparent:true,opacity:0.3})); wr.position.set(boatX,0.07,-28); wr.rotation.x=-Math.PI/2; g.add(wr); }
    // second rowboat (12,-30)
    var rb2=new THREE.Group(); box(rb2,0,0.3,0,3,0.4,1.4,mat(0x6b3e1f)); box(rb2,0,0.55,0,3.1,0.1,1.5,mat(0x2ec4b6)); box(rb2,-0.8,0.6,0.3,0.5,0.5,0.5,mat(0x8b5a3c)); rb2.position.set(12,0,-30); g.add(rb2);
    // bob anim (no x drift)
    state.anim.push(function(dt,t){ boat.position.y=Math.sin(t*1.2)*0.15; boat.rotation.z=Math.sin(t*0.8)*0.05; riverSparks.forEach(function(s){ s.material.opacity=0.5+0.5*Math.sin(t*4+s.position.x); }); });
    // far bank meadow + path from bridge to castle gate
    var farGrassMat=new THREE.MeshStandardMaterial({map:texGrass(),roughness:0.9});
    var farGrass=new THREE.Mesh(new THREE.CircleGeometry(26,48),farGrassMat); farGrass.rotation.x=-Math.PI/2; farGrass.position.set(20,0.03,-60); farGrass.receiveShadow=true; g.add(farGrass);
    var pathMat2=mat(0xd9b878);
    var farPathSegs=[[6,-33],[12,-42],[23,-52],[23,-66]];
    for(var i=0;i<farPathSegs.length-1;i++){ var a=farPathSegs[i], b=farPathSegs[i+1]; var dx=b[0]-a[0], dz=b[1]-a[1], len=Math.sqrt(dx*dx+dz*dz); box(g,(a[0]+b[0])/2,0.03,(a[1]+b[1])/2,2.4,0.06,len,pathMat2,0,Math.atan2(dx,dz),0); }
    // castle lighten+shrink+move to (23,-72): keep h16 w10, towers h12-14 r2, walls h3.5
    var stoneMat=mat(0xe3e9f2,{map:texCastle()});
    var castle=new THREE.Group();
    // curtain wall h3.5 (14x10), keep h16 w10 flush at near face
    box(castle,0,1.75,0,14,3.5,10,stoneMat);
    // crenellations along 14x10 perimeter
    for(var i=0;i<16;i++){ var ang=i/16*Math.PI*2; box(castle,Math.cos(ang)*7,4.2,Math.sin(ang)*5,1.6,1,1.6,stoneMat); }
    // gate arch on near face (+z, toward river)
    box(castle,0,1.4,5.05,4,2.8,0.5,mat(0x2a2a3a));
    // keep h16 w10
    box(castle,0,8,0,10,16,10,stoneMat);
    // keep windows emissive bright
    for(var wx=-3;wx<=3;wx+=3) for(var wy=4;wy<=14;wy+=5){ box(castle,wx,wy,5.02,1.4,1.8,0.1,mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.6})); }
    // towers h12-14 r2 at corners, teal roofs
    var towerPos=[[6,4],[6,-4],[-6,4],[-6,-4]];
    for(var i=0;i<4;i++){
      var tx=towerPos[i][0], tz=towerPos[i][1];
      var th=12+(i%2)*2;
      cyl(castle,tx,th/2,tz,2,2,th,12,stoneMat);
      cone(castle,tx,th+1,tz,2.4,2.5,10,mat(0x17b8a6));
      for(var wy2=4;wy2<=th-3;wy2+=4){
        box(castle,tx,wy2,tz+2.02,1.0,1.4,0.1,mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.5}));
        box(castle,tx,wy2,tz-2.02,1.0,1.4,0.1,mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.5}));
      }
    }
    // banners
    for(var i=0;i<3;i++){ box(castle,-3+i*3,8,5.08,0.2,3.5,0.08,mat(0x17b8a6)); }
    // flag
    box(castle,0,19,0,0.05,1.5,0.8,mat(0xffd166));
    castle.position.set(23,0,-72);
    g.add(castle);
    // windmill (-26,-40) keep
    var wm=new THREE.Group();
    cyl(wm,0,5.5,0,1.2,2.2,11,12,mat(0xe8d9b8));
    cone(wm,0,12,0,1.6,2.5,12,mat(0xc04a3a));
    // door/window
    box(wm,0,1.5,2.1,0.8,1.4,0.1,mat(0x6b3e1f)); box(wm,1.2,6,1.9,0.5,0.5,0.1,mat(0xfff3c4,{emissive:0xffe08a,emissiveIntensity:1.1}));
    // blades
    var hub=new THREE.Group(); hub.position.set(0,9,2.2); wm.add(hub);
    for(var i=0;i<4;i++){ var b=box(hub,0,0,0,0.15,3.2,0.25,mat(0xffffff)); b.rotation.z=i*Math.PI/2; b.position.y=0; }
    wm.position.set(-26,0,-40); g.add(wm);
    state.anim.push(function(dt,t){ hub.rotation.z+=dt*1.5; });
    // mountains z -125..-145, heights 20-30, color 0x7fb2dd, snow caps top 25%
    for(var i=0;i<8;i++){
      var mh=20+rng()*10;
      var mx=rngRange(-90,90);
      var mz=-125-rng()*20;
      var mr=8+rng()*6;
      cone(g,mx,mh/2,mz,mr,mh,12,mat(0x7fb2dd));
      cone(g,mx,mh*0.875,mz,mr*0.35,mh*0.25,12,mat(0xffffff));
    }
    // pines
    for(var i=0;i<40;i++){
      var px=rngRange(-55,55), pz=rngRange(-60,-20);
      if(px>-8 && px<14 && pz>-70) continue;
      var ph=4+rng()*3; cyl(g,px,ph/2,pz,0.16,0.16,ph,8,mat(0x5d4037));
      for(var c=0;c<3;c++){ cone(g,px,ph+c*0.9,pz,1.2-c*0.25,1.6,8,mat(0x1f7a44)); }
    }
  }


  // circular stone arena r20 at (0,0,-16): stone tiles, water ring, rune ring, pillars, cracks, mist
  function buildBossArena(g){
    var cx=0, cz=-16;
    var stone=mat(0x5a6b72);
    var arena=new THREE.Mesh(new THREE.CircleGeometry(20,72),stone);
    arena.position.set(cx,0.02,cz); arena.rotation.x=-Math.PI/2; arena.receiveShadow=true; g.add(arena);
    // inner shallow water ring disc cyan transparent
    var waterMat=new THREE.MeshStandardMaterial({color:0x4fd1c5,transparent:true,opacity:0.55});
    var waterRing=new THREE.Mesh(new THREE.RingGeometry(10,16,64),waterMat);
    waterRing.position.set(cx,0.05,cz); waterRing.rotation.x=-Math.PI/2; g.add(waterRing);
    // glowing teal rune ring torus flat emissive
    var runeMat=mat(0x2ec4b6,{emissive:0x2ec4b6,emissiveIntensity:2.0,transparent:true,opacity:0.9,side:THREE.DoubleSide});
    var runeRing=new THREE.Mesh(new THREE.TorusGeometry(16.8,0.3,16,64),runeMat);
    runeRing.position.set(cx,0.09,cz); runeRing.rotation.x=Math.PI/2; g.add(runeRing);
    // ring of broken pillars
    var pillarMat=mat(0x7a8a92);
    for(var i=0;i<16;i++){
      var ang=(i/16)*Math.PI*2;
      var px=Math.cos(ang)*18.5, pz=Math.sin(ang)*18.5;
      var h=2.5+rng()*5;
      var pillar=new THREE.Mesh(new THREE.CylinderGeometry(0.75,0.45,h,12),pillarMat);
      pillar.position.set(cx+px,h/2,cz+pz);
      pillar.rotation.z=(rng()-0.5)*0.7; pillar.rotation.x=(rng()-0.5)*0.5;
      pillar.castShadow=true; pillar.receiveShadow=true; g.add(pillar);
    }
    // ground crack glow lines emissive teal boxes radial
    var crackMat=mat(0x2ec4b6,{emissive:0x2ec4b6,emissiveIntensity:1.5,transparent:true,opacity:0.9});
    for(var i=0;i<10;i++){
      var ang=(i/10)*Math.PI*2;
      var len=5+rng()*9;
      box(g,cx+Math.cos(ang)*len/2,0.06,cz+Math.sin(ang)*len/2,0.14,0.05,len,crackMat,0,ang,0);
    }
    // mist ring torus transparent white low
    var mistMat=mat(0xffffff,{transparent:true,opacity:0.22});
    var mist=new THREE.Mesh(new THREE.TorusGeometry(13.5,0.5,12,40),mistMat);
    mist.position.set(cx,0.11,cz); mist.rotation.x=Math.PI/2; g.add(mist);
  }

  // boss: Aurelion, Warden of Tides ~11 units tall grounded at (0,0,-16)
  function buildBoss(g){
    var boss = new THREE.Group();
    boss.position.set(0,0,-16);
    var slate = mat(0x4a5a62);
    var slateDark = mat(0x2a343a);
    var tealEm = mat(0x2ec4b6,{emissive:0x2ec4b6,emissiveIntensity:1.6});
    var cyan = mat(0x4fd1c5,{transparent:true,opacity:0.7});
    var crystal = mat(0x7ee8ff,{emissive:0x7ee8ff,emissiveIntensity:1.2,transparent:true,opacity:0.9});
    var eyeEm = mat(0x4fd1c5,{emissive:0x4fd1c5,emissiveIntensity:2.0});
    var grille = mat(0x16242c);

    function limb(parent, from, to, r, color){
      var dir=new THREE.Vector3().subVectors(to,from);
      var len=dir.length();
      var m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10),color);
      var mid=new THREE.Vector3().addVectors(from,to).multiplyScalar(0.5);
      m.position.copy(mid);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
      m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
    }

    // feet boxes
    box(boss,-1.1,0.3,-0.2,1.0,0.6,1.6,slateDark);
    box(boss,1.1,0.3,-0.2,1.0,0.6,1.6,slateDark);
    // legs thick cylinders
    cyl(boss,-1.0,1.9,-0.3,0.85,0.7,2.8,12,slate);
    cyl(boss,1.0,1.9,-0.3,0.85,0.7,2.8,12,slate);
    // torso tapered cylinder dark slate
    cyl(boss,0,5.0,-0.3,1.4,2.2,5.0,14,slate);
    // chest core teal crystal emissive pulsing
    var core=sph(boss,0,5.0,1.05,0.45,16,crystal);
    var coreLight=new THREE.PointLight(0x2ec4b6,1.2,10); coreLight.position.set(0,5.0,1.05); boss.add(coreLight);
    // shoulder pauldrons spheres with crystal spikes cones cyan
    sph(boss,-2.0,7.7,0.7,0.95,14,slateDark);
    cone(boss,-2.0,8.7,0.7,0.55,1.3,8,cyan,Math.PI/2,0,0);
    cone(boss,-2.0,8.7,0.7,0.4,1.0,8,tealEm,Math.PI/2,0,0);
    sph(boss,2.0,7.7,0.7,0.95,14,slateDark);
    cone(boss,2.0,8.7,0.7,0.55,1.3,8,cyan,Math.PI/2,0,0);
    cone(boss,2.0,8.7,0.7,0.4,1.0,8,tealEm,Math.PI/2,0,0);
    // waterfall arcs from shoulders (transparent cyan torus segments)
    var arcMat=mat(0x4fd1c5,{transparent:true,opacity:0.5});
    var arcL=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.07,12,32,1.6),arcMat);
    arcL.position.set(-2.1,8.0,0.3); arcL.rotation.set(Math.PI/2,0.4,0.3); boss.add(arcL);
    var arcR=new THREE.Mesh(new THREE.TorusGeometry(1.1,0.07,12,32,1.6),arcMat);
    arcR.position.set(2.1,8.0,0.3); arcR.rotation.set(Math.PI/2,-0.4,-0.3); boss.add(arcR);
    // huge arms cylinders down to big fists spheres knuckles touching ground
    var lUpper=limb(boss,new THREE.Vector3(-2.0,7.7,0.7),new THREE.Vector3(-2.9,4.6,0.4),0.75,slate);
    var lFore=limb(boss,new THREE.Vector3(-2.9,4.6,0.4),new THREE.Vector3(-3.0,0.7,0.4),0.7,slateDark);
    var rUpper=limb(boss,new THREE.Vector3(2.0,7.7,0.7),new THREE.Vector3(2.9,4.6,0.4),0.75,slate);
    var rFore=limb(boss,new THREE.Vector3(2.9,4.6,0.4),new THREE.Vector3(3.0,0.7,0.4),0.7,slateDark);
    sph(boss,-3.0,0.7,0.4,0.85,14,slateDark);
    sph(boss,3.0,0.7,0.4,0.85,14,slateDark);
    // head small under crystal crown horns cones
    var head=sph(boss,0,9.7,0.55,0.75,16,slateDark);
    // glowing cyan eyes
    sph(boss,-0.26,9.8,1.1,0.15,10,eyeEm);
    sph(boss,0.26,9.8,1.1,0.15,10,eyeEm);
    // mouth grille
    for(var i=0;i<5;i++){ box(boss,-0.3+i*0.16,9.35,1.15,0.11,0.14,0.05,grille); }
    // crystal crown torus + horns cones
    var crown=new THREE.Mesh(new THREE.TorusGeometry(0.85,0.1,10,24),crystal);
    crown.position.set(0,10.15,0.6); crown.rotation.x=Math.PI/2; boss.add(crown);
    cone(boss,-0.55,10.45,0.85,0.28,1.1,8,tealEm,0,0,0);
    cone(boss,0.55,10.45,0.85,0.28,1.1,8,tealEm,0,0,0);
    g.add(boss);
    // idle anim: breathing scale, arm sway, core pulse
    state.anim.push(function(dt,t){
      var breath=1+0.025*Math.sin(t*2);
      boss.scale.set(breath,breath,breath);
      boss.position.y=0.15*Math.sin(t*2.2);
      core.material.emissiveIntensity=1.4+0.9*Math.sin(t*3);
      core.scale.setScalar(1+0.25*Math.sin(t*3));
      lUpper.rotation.z=0.12*Math.sin(t*1.7); rUpper.rotation.z=-0.12*Math.sin(t*1.7);
      arcL.rotation.z=0.15*Math.sin(t*1.3); arcR.rotation.z=-0.15*Math.sin(t*1.3);
    });
    return boss;
  }

  // boss backdrop: cliffs/mountains sides, waterfall cliff behind boss, pine silhouettes
  function buildBossBackdrop(g){
    var cz=-16;
    var cliff=mat(0x5a6b72);
    var dark=mat(0x2a343a);
    var pineDark=mat(0x0f1a1a);
    // cliffs/mountains sides
    for(var i=0;i<6;i++){
      var sx=(i%2===0?-70:70)+rngRange(-12,12);
      var sz=cz+rngRange(-25,15);
      var mh=20+rng()*14;
      cone(g,sx,mh/2,sz,10+rng()*5,mh,10,cliff);
    }
    // waterfall cliff behind boss (rock box + white-cyan plane falls animated texture offset)
    var wfz=cz-32;
    box(g,0,14,wfz,26,28,5,cliff);
    var fallCanvas=document.createElement('canvas'); fallCanvas.width=128; fallCanvas.height=256; var fctx=fallCanvas.getContext('2d');
    var grd=fctx.createLinearGradient(0,0,0,256);
    grd.addColorStop(0,'rgba(255,255,255,0.8)'); grd.addColorStop(0.5,'rgba(140,225,240,0.55)'); grd.addColorStop(1,'rgba(140,225,240,0)');
    fctx.fillStyle=grd; fctx.fillRect(0,0,128,256);
    var fallTex=new THREE.CanvasTexture(fallCanvas);
    var fallMat=new THREE.MeshStandardMaterial({map:fallTex,transparent:true,opacity:0.6});
    var fall=new THREE.Mesh(new THREE.PlaneGeometry(20,26),fallMat);
    fall.position.set(0,12,wfz-2.5); g.add(fall);
    state.anim.push(function(dt,t){ fall.material.map.offset.y+=dt*0.25; });
    // pine silhouettes around back/sides
    for(var i=0;i<18;i++){
      var px=rngRange(-75,75), pz=cz+rngRange(-48,8);
      if(Math.abs(px)<22 && pz>cz-12) continue;
      var ph=5+rng()*6;
      cyl(g,px,ph/2,pz,0.13,0.13,ph,8,dark);
      for(var c=0;c<3;c++){ cone(g,px,ph+c*0.85,pz,0.95-c*0.2,1.3,6,pineDark); }
    }
  }

  function setupShot(mode){
    state.mode=mode;
    state.anim=[];
    state.walkers=[];
    if(state.group){ state.scene.remove(state.group); }
    var g=new THREE.Group(); g.name='artV13Group'; state.group=g; state.scene.add(g);
    state.scene.fog=new THREE.Fog(0xcfe8ff,90,300);
    buildSky(g);
    buildLights(g);
    buildStage(mode,g);
    buildHUD(mode);
    hideLegacy();
    if(mode==='town') return {pos:new THREE.Vector3(-9.5,7.5,14), look:new THREE.Vector3(3.5,0.8,-18)};
    if(mode==='map') return {pos:new THREE.Vector3(12,6,11), look:new THREE.Vector3(0,1.5,-13)};
    if(mode==='inventory') return {pos:new THREE.Vector3(11,5,10), look:new THREE.Vector3(1,1.8,-11)};
    if(mode==='boss') return {pos:new THREE.Vector3(0,4.2,15), look:new THREE.Vector3(0,4.6,-14)};
    return {pos:new THREE.Vector3(0.8,4.0,15.5), look:new THREE.Vector3(0.4,2.0,-12)};
  }

  function update(dt,t){
    state.time += dt;
    if(state.group){ state.group.visible=true; }
    hideLegacy();
    // walkers
    state.walkers.forEach(function(w){
      var speed=w.speed*dt;
      w.t += (w.dir>0? speed : -speed)/Math.max(0.01, w.from.distanceTo(w.to));
      if(w.t>=1){ w.t=1; w.dir=-1; }
      if(w.t<=0){ w.t=0; w.dir=1; }
      var p=new THREE.Vector3().lerpVectors(w.from,w.to,w.t);
      w.g.position.x=p.x; w.g.position.z=p.z;
      var dx=w.to.x-w.from.x; var dz=w.to.z-w.from.z;
      var travelDir = w.dir>0?1:-1;
      w.g.rotation.y = Math.atan2(dx*travelDir, dz*travelDir);
      w.g.position.y = Math.sin(state.time*4+w.phase)*0.04;
      var ud=w.g.userData;
      if(ud && ud.armL){
        var sw=Math.sin(state.time*6+w.phase)*0.5;
        ud.armL.rotation.x=sw; ud.armR.rotation.x=-sw;
        ud.legL.rotation.x=-sw*0.6; ud.legR.rotation.x=sw*0.6;
      }
    });
    state.anim.forEach(function(fn){ try{ fn(dt,state.time); }catch(e){} });
  }

  HD.artV13 = {init:init, setupShot:setupShot, update:update, state:state, buildHero:buildHero, buildCompanion:buildCompanion, buildNPC:buildNPC, addWalker:addWalker, reseed:reseed};
  window.HD=HD;
})();
//__V13_NEXT__
