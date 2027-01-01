const html = String.raw`<!doctype html>
<html lang="uk">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#090b12">
  <title>Focus Room — гіперреалістичний таймер</title>
  <style>
    :root {
      color-scheme: dark;
      font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #090b12;
      color: #f2f5fb;
    }
    * { box-sizing: border-box; }
    html, body { width: 100%; height: 100%; margin: 0; overflow: hidden; }
    body { background: radial-gradient(circle at 50% 30%, #182136 0%, #090b12 68%); }
    button, input { font: inherit; }
    button { cursor: pointer; }
    #scene { position: fixed; inset: 0; }
    #scene canvas { display: block; width: 100%; height: 100%; touch-action: none; cursor: grab; }
    .vignette {
      position: fixed; inset: 0; pointer-events: none;
      background: radial-gradient(circle at 50% 45%, transparent 35%, rgba(2, 4, 10, .22) 72%, rgba(2, 4, 10, .72) 110%);
    }
    .topbar {
      position: fixed; top: 26px; left: 30px; right: 30px;
      display: flex; align-items: flex-start; justify-content: space-between; gap: 20px;
      pointer-events: none;
    }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-mark {
      width: 36px; height: 36px; border: 1px solid rgba(157, 187, 255, .45); border-radius: 11px;
      display: grid; place-items: center; color: #b8ccff; background: rgba(12, 18, 32, .55);
      box-shadow: 0 0 28px rgba(91, 133, 255, .16); backdrop-filter: blur(14px);
    }
    .brand-mark::after { content: ""; width: 10px; height: 10px; border: 2px solid currentColor; border-radius: 50%; }
    .brand-name { font-size: 14px; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; }
    .brand-sub { margin-top: 4px; color: #8290a9; font-size: 11px; letter-spacing: .08em; }
    .hint {
      max-width: 330px; padding: 11px 15px; border: 1px solid rgba(255, 255, 255, .09); border-radius: 12px;
      color: #a5b1c5; background: rgba(9, 13, 23, .48); backdrop-filter: blur(14px);
      font-size: 12px; line-height: 1.5; text-align: right;
    }
    .panel {
      position: fixed; top: 94px; right: 30px; width: min(340px, calc(100vw - 32px));
      padding: 22px; border: 1px solid rgba(157, 187, 255, .18); border-radius: 20px;
      background: linear-gradient(145deg, rgba(20, 28, 45, .91), rgba(9, 13, 23, .88));
      box-shadow: 0 24px 80px rgba(0, 0, 0, .42), inset 0 1px 0 rgba(255, 255, 255, .06);
      backdrop-filter: blur(24px); transform: translateX(calc(100% + 50px)); opacity: 0;
      transition: transform .35s cubic-bezier(.2, .8, .2, 1), opacity .35s ease;
    }
    .panel.open { transform: translateX(0); opacity: 1; }
    .panel-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
    .eyebrow { color: #8da9e8; font-size: 10px; font-weight: 800; letter-spacing: .18em; }
    .panel h1 { margin: 7px 0 0; font-size: 21px; letter-spacing: -.03em; }
    .icon-button {
      width: 30px; height: 30px; padding: 0; border: 1px solid rgba(255, 255, 255, .1); border-radius: 9px;
      color: #aab7cc; background: rgba(255, 255, 255, .04); font-size: 21px; line-height: 1;
    }
    .icon-button:hover { color: white; background: rgba(255, 255, 255, .1); }
    .time-display {
      margin: 24px 0 20px; color: #eef4ff; font-family: "SFMono-Regular", Consolas, "Liberation Mono", monospace;
      font-size: 54px; font-weight: 700; letter-spacing: -.07em; line-height: 1;
      text-shadow: 0 0 28px rgba(117, 158, 255, .25);
    }
    .field { display: grid; gap: 8px; margin-top: 15px; color: #aab7cc; font-size: 12px; }
    .field input[type="number"] {
      width: 100%; padding: 11px 12px; border: 1px solid rgba(255, 255, 255, .12); border-radius: 10px;
      outline: none; color: #f2f5fb; background: rgba(3, 7, 15, .42); transition: border-color .2s, box-shadow .2s;
    }
    .field input[type="number"]:focus { border-color: #7da5ff; box-shadow: 0 0 0 3px rgba(125, 165, 255, .12); }
    .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 18px; }
    .primary, .secondary {
      padding: 11px 14px; border-radius: 10px; font-size: 13px; font-weight: 700; transition: transform .2s, background .2s, box-shadow .2s;
    }
    .primary { border: 1px solid #8eafff; color: #0b1325; background: linear-gradient(135deg, #c4d5ff, #82a8ff); box-shadow: 0 8px 24px rgba(92, 137, 255, .2); }
    .primary:hover { transform: translateY(-1px); box-shadow: 0 10px 28px rgba(92, 137, 255, .32); }
    .secondary { border: 1px solid rgba(255, 255, 255, .12); color: #c3cede; background: rgba(255, 255, 255, .05); }
    .secondary:hover { background: rgba(255, 255, 255, .1); }
    .range-head { display: flex; justify-content: space-between; margin-top: 21px; color: #aab7cc; font-size: 12px; }
    .range-head output { color: #dce7ff; font-family: monospace; }
    input[type="range"] { width: 100%; margin: 12px 0 0; accent-color: #8dafff; cursor: pointer; }
    .status { margin-top: 20px; padding-top: 15px; border-top: 1px solid rgba(255, 255, 255, .08); color: #7f90aa; font-size: 11px; line-height: 1.5; }
    .open-panel {
      position: fixed; left: 30px; bottom: 28px; padding: 12px 16px; border: 1px solid rgba(157, 187, 255, .25); border-radius: 12px;
      color: #d9e5ff; background: rgba(12, 19, 34, .7); box-shadow: 0 10px 30px rgba(0, 0, 0, .25); backdrop-filter: blur(16px);
      font-size: 12px; font-weight: 650; transition: background .2s, transform .2s;
    }
    .open-panel:hover { transform: translateY(-2px); background: rgba(30, 45, 75, .8); }
    .open-panel.hidden { opacity: 0; pointer-events: none; transform: translateY(8px); }
    .tooltip {
      position: fixed; z-index: 5; padding: 8px 11px; border: 1px solid rgba(157, 187, 255, .25); border-radius: 9px;
      color: #dce8ff; background: rgba(8, 14, 27, .88); box-shadow: 0 8px 24px rgba(0, 0, 0, .3); backdrop-filter: blur(12px);
      font-size: 11px; pointer-events: none; opacity: 0; transform: translateY(5px); transition: opacity .15s, transform .15s;
    }
    .tooltip.visible { opacity: 1; transform: translateY(0); }
    .toast {
      position: fixed; left: 50%; bottom: 30px; z-index: 8; padding: 12px 18px; border: 1px solid rgba(157, 187, 255, .25); border-radius: 12px;
      color: #e4edff; background: rgba(15, 25, 45, .9); box-shadow: 0 12px 40px rgba(0, 0, 0, .35); backdrop-filter: blur(18px);
      font-size: 12px; opacity: 0; pointer-events: none; transform: translate(-50%, 12px); transition: opacity .25s, transform .25s;
    }
    .toast.visible { opacity: 1; transform: translate(-50%, 0); }
    #loading {
      position: fixed; inset: 0; z-index: 10; display: grid; place-items: center; background: #090b12;
      transition: opacity .6s ease, visibility .6s ease;
    }
    #loading.hidden { opacity: 0; visibility: hidden; }
    .loader { display: grid; justify-items: center; gap: 16px; color: #91a5c7; font-size: 12px; letter-spacing: .08em; }
    .loader-ring { width: 34px; height: 34px; border: 2px solid rgba(141, 175, 255, .18); border-top-color: #9dbbff; border-radius: 50%; animation: spin 1s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 700px) {
      .topbar { top: 18px; left: 18px; right: 18px; }
      .hint { display: none; }
      .panel { top: 82px; right: 16px; }
      .open-panel { left: 16px; bottom: 18px; }
      .time-display { font-size: 46px; }
    }
  </style>
</head>
<body>
  <main id="scene" aria-label="Інтерактивна 3D кімната для фокусування"></main>
  <div class="vignette"></div>
  <header class="topbar">
    <div class="brand">
      <div class="brand-mark"></div>
      <div>
        <div class="brand-name">Focus Room</div>
        <div class="brand-sub">HYPERREAL FOCUS ENVIRONMENT</div>
      </div>
    </div>
    <div class="hint">Перетягніть сцену, щоб оглянути кімнату.<br>Клікніть по монітору або ПК, щоб змінити таймер.</div>
  </header>
  <aside class="panel" id="panel" aria-label="Налаштування таймера">
    <div class="panel-head">
      <div>
        <div class="eyebrow">FOCUS SESSION</div>
        <h1>Таймер на ПК</h1>
      </div>
      <button class="icon-button" id="closePanel" aria-label="Закрити панель">×</button>
    </div>
    <div class="time-display" id="panelTime">25:00</div>
    <label class="field" for="duration">Тривалість сесії, хвилини
      <input id="duration" type="number" min="1" max="180" step="1" value="25">
    </label>
    <div class="actions">
      <button class="primary" id="startButton">Старт</button>
      <button class="secondary" id="resetButton">Скинути</button>
    </div>
    <div class="range-head"><label for="light">Освітлення кімнати</label><output id="lightValue">100%</output></div>
    <input id="light" type="range" min="0.4" max="1.6" step="0.05" value="1">
    <div class="status" id="status">Готово до фокусування. Клік по монітору відкриває цю панель.</div>
  </aside>
  <button class="open-panel" id="openPanel">Редагувати таймер</button>
  <div class="tooltip" id="tooltip">Клікніть, щоб редагувати таймер</div>
  <div class="toast" id="toast" role="status"></div>
  <div id="loading"><div class="loader"><div class="loader-ring"></div><div>СТВОРЮЄМО КІМНАТУ</div></div></div>
  <script type="module">
    import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

    const byId = (id) => document.getElementById(id);
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b12);
    scene.fog = new THREE.FogExp2(0x090b12, 0.026);

    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    byId('scene').appendChild(renderer.domElement);

    const target = new THREE.Vector3(0, 1.55, -1.25);
    let radius = 10.5;
    let phi = 1.22;
    let theta = 0.55;
    function updateCamera() {
      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.sin(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.cos(theta)
      );
      camera.lookAt(target);
    }
    updateCamera();

    function woodTexture(base, grain) {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 512;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, 512, 512);
      for (let row = 0; row < 8; row += 1) {
        const y = row * 64;
        ctx.fillStyle = row % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.055)';
        ctx.fillRect(0, y, 512, 64);
        ctx.strokeStyle = grain;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(512, y);
        ctx.stroke();
        for (let line = 0; line < 15; line += 1) {
          const yy = y + 5 + Math.random() * 54;
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.012 + Math.random() * 0.025) + ')';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, yy);
          ctx.bezierCurveTo(130, yy + Math.random() * 8 - 4, 360, yy + Math.random() * 8 - 4, 512, yy);
          ctx.stroke();
        }
      }
      const texture = new THREE.CanvasTexture(canvas);
      texture.wrapS = THREE.RepeatWrapping;
      texture.wrapT = THREE.RepeatWrapping;
      texture.repeat.set(3, 3);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    }

    function radialTexture(inner, outer) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext('2d');
      const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
      gradient.addColorStop(0, inner);
      gradient.addColorStop(0.45, inner);
      gradient.addColorStop(1, outer);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 256, 256);
      return new THREE.CanvasTexture(canvas);
    }

    const floorMaterial = new THREE.MeshStandardMaterial({ map: woodTexture('#30241f', '#171114'), roughness: 0.72, metalness: 0.04 });
    const deskMaterial = new THREE.MeshStandardMaterial({ map: woodTexture('#51372a', '#211512'), roughness: 0.36, metalness: 0.08 });
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x252a35, roughness: 0.94 });
    const trimMaterial = new THREE.MeshStandardMaterial({ color: 0x171b24, roughness: 0.58, metalness: 0.25 });
    const blackMetal = new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.28, metalness: 0.82 });
    const softBlack = new THREE.MeshStandardMaterial({ color: 0x171a21, roughness: 0.72, metalness: 0.18 });
    const keyMaterial = new THREE.MeshStandardMaterial({ color: 0x252b36, roughness: 0.48, metalness: 0.25 });
    const copperMaterial = new THREE.MeshStandardMaterial({ color: 0x9a6547, roughness: 0.3, metalness: 0.78 });

    function box(width, height, depth, material, x, y, z, parent = scene) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function cylinder(top, bottom, height, material, x, y, z, parent = scene) {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(top, bottom, height, 32), material);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    }

    function rod(start, end, thickness, material, parent = scene) {
      const from = new THREE.Vector3(...start);
      const to = new THREE.Vector3(...end);
      const direction = to.clone().sub(from);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(thickness, thickness, direction.length(), 16), material);
      mesh.position.copy(from).add(to).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
      mesh.castShadow = true;
      parent.add(mesh);
      return mesh;
    }

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);
    box(10, 5.5, 0.18, wallMaterial, 0, 2.75, -3.8);
    box(0.18, 5.5, 8, wallMaterial, -5, 2.75, 0);
    box(10, 0.14, 0.12, trimMaterial, 0, 0.1, -3.66);
    box(0.12, 0.14, 8, trimMaterial, -4.88, 0.1, 0);
    box(10, 0.08, 0.1, trimMaterial, 0, 5.35, -3.66);

    const windowMaterial = new THREE.MeshBasicMaterial({ color: 0x8fb9e8, toneMapped: false });
    const windowPane = new THREE.Mesh(new THREE.PlaneGeometry(2.15, 2.35), windowMaterial);
    windowPane.position.set(-2.85, 3.25, -3.68);
    scene.add(windowPane);
    box(2.42, 0.12, 0.14, trimMaterial, -2.85, 4.48, -3.58);
    box(2.42, 0.12, 0.14, trimMaterial, -2.85, 2.02, -3.58);
    box(0.12, 2.58, 0.14, trimMaterial, -4.02, 3.25, -3.58);
    box(0.12, 2.58, 0.14, trimMaterial, -1.68, 3.25, -3.58);
    box(0.08, 2.35, 0.12, trimMaterial, -2.85, 3.25, -3.56);
    box(2.15, 0.08, 0.12, trimMaterial, -2.85, 3.25, -3.56);
    for (let blind = 0; blind < 9; blind += 1) {
      box(2.12, 0.035, 0.06, new THREE.MeshStandardMaterial({ color: 0x53627a, roughness: 0.8 }), -2.85, 2.25 + blind * 0.25, -3.48);
    }

    box(1.5, 1.85, 0.1, trimMaterial, 2.65, 3.2, -3.65);
    const artwork = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 1.63), new THREE.MeshStandardMaterial({ color: 0x35445e, roughness: 0.82 }));
    artwork.position.set(2.65, 3.2, -3.58);
    scene.add(artwork);
    const artworkGlow = new THREE.Mesh(new THREE.CircleGeometry(0.36, 48), new THREE.MeshBasicMaterial({ color: 0x91a9d6, transparent: true, opacity: 0.5 }));
    artworkGlow.position.set(2.65, 3.35, -3.56);
    scene.add(artworkGlow);

    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(6.4, 3.4),
      new THREE.MeshBasicMaterial({ map: radialTexture('rgba(0,0,0,0.62)', 'rgba(0,0,0,0)'), transparent: true, depthWrite: false })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, 0.018, -1.25);
    scene.add(contactShadow);

    box(5.4, 0.18, 2, deskMaterial, 0, 1.25, -1.45);
    box(5.05, 0.12, 1.65, trimMaterial, 0, 1.12, -1.45);
    [-2.35, 2.35].forEach((x) => {
      [-2.18, -0.72].forEach((z) => box(0.16, 1.18, 0.16, blackMetal, x, 0.59, z));
    });
    box(4.7, 0.55, 0.1, deskMaterial, 0, 0.82, -2.18);

    const interactive = [];
    const monitor = new THREE.Group();
    monitor.position.set(-0.65, 0, -1.55);
    scene.add(monitor);
    const monitorBody = box(2.75, 1.7, 0.18, blackMetal, 0, 2.35, 0, monitor);
    box(0.18, 0.72, 0.18, blackMetal, 0, 1.62, -0.02, monitor);
    box(0.95, 0.08, 0.58, blackMetal, 0, 1.36, 0.08, monitor);
    interactive.push(monitorBody);

    const screenCanvas = document.createElement('canvas');
    screenCanvas.width = 1024;
    screenCanvas.height = 576;
    const screenTexture = new THREE.CanvasTexture(screenCanvas);
    screenTexture.colorSpace = THREE.SRGBColorSpace;
    const screenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 2.3),
      new THREE.MeshBasicMaterial({ map: radialTexture('rgba(91,139,255,0.42)', 'rgba(91,139,255,0)'), transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    screenGlow.position.set(0, 2.35, 0.096);
    monitor.add(screenGlow);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 1.43), new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false }));
    screen.position.set(0, 2.35, 0.103);
    monitor.add(screen);
    interactive.push(screen);

    const tower = new THREE.Group();
    tower.position.set(1.65, 0, -1.45);
    scene.add(tower);
    const towerBody = box(0.9, 1.25, 1, blackMetal, 0, 1.98, 0, tower);
    box(0.82, 1.12, 0.045, softBlack, 0, 1.98, 0.52, tower);
    interactive.push(towerBody);
    const fanBlades = [];
    const fanDiscMaterial = new THREE.MeshStandardMaterial({ color: 0x07111f, emissive: 0x0b2c55, emissiveIntensity: 0.8, roughness: 0.4, metalness: 0.4 });
    const fanBladeMaterial = new THREE.MeshStandardMaterial({ color: 0x29425f, emissive: 0x102d52, emissiveIntensity: 0.45, roughness: 0.35, metalness: 0.65 });
    function createFan(x, y, fanRadius) {
      const fan = new THREE.Group();
      fan.position.set(x, y, 0.56);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(fanRadius, 0.025, 12, 48), copperMaterial);
      fan.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(fanRadius * 0.88, 48), fanDiscMaterial);
      disc.position.z = -0.012;
      fan.add(disc);
      const blades = new THREE.Group();
      for (let blade = 0; blade < 5; blade += 1) {
        const angle = blade * Math.PI * 2 / 5;
        const piece = box(fanRadius * 0.72, 0.055, 0.025, fanBladeMaterial, Math.cos(angle) * fanRadius * 0.34, Math.sin(angle) * fanRadius * 0.34, 0, blades);
        piece.rotation.z = angle + 0.35;
      }
      fan.add(blades);
      fanBlades.push(blades);
      tower.add(fan);
    }
    createFan(0, 2.18, 0.29);
    createFan(0, 1.55, 0.19);
    box(0.22, 0.035, 0.03, new THREE.MeshBasicMaterial({ color: 0x79a8ff, toneMapped: false }), 0.27, 2.42, 0.57, tower);

    const keyboard = new THREE.Group();
    keyboard.position.set(-0.65, 1.39, -0.42);
    scene.add(keyboard);
    box(1.9, 0.08, 0.6, softBlack, 0, 0, 0, keyboard);
    for (let row = 0; row < 4; row += 1) {
      for (let column = 0; column < 12; column += 1) {
        box(0.125, 0.035, 0.105, keyMaterial, -0.79 + column * 0.143, 0.057, -0.19 + row * 0.125, keyboard);
      }
    }
    const mouse = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), softBlack);
    mouse.scale.set(1, 0.55, 1.4);
    mouse.position.set(0.9, 1.43, -0.35);
    mouse.castShadow = true;
    scene.add(mouse);
    box(0.025, 0.025, 0.09, copperMaterial, 0.9, 1.52, -0.35);

    const lamp = new THREE.Group();
    lamp.position.set(-2.25, 1.36, -1.6);
    scene.add(lamp);
    cylinder(0.3, 0.3, 0.08, blackMetal, 0, 0, 0, lamp);
    rod([0, 0.04, 0], [0, 1.12, 0], 0.035, copperMaterial, lamp);
    rod([0, 1.12, 0], [0.52, 1.58, 0.18], 0.035, copperMaterial, lamp);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.42, 0.42, 32, 1, true), blackMetal);
    shade.position.set(0.52, 1.48, 0.18);
    shade.rotation.z = -0.45;
    shade.castShadow = true;
    lamp.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 12), new THREE.MeshBasicMaterial({ color: 0xffd29a, toneMapped: false }));
    bulb.position.set(0.61, 1.35, 0.18);
    lamp.add(bulb);

    const chair = new THREE.Group();
    chair.position.set(3.25, 0, 0.65);
    chair.rotation.y = -0.45;
    scene.add(chair);
    box(1.2, 0.18, 1.05, softBlack, 0, 0.78, 0, chair);
    box(1.2, 1.25, 0.16, softBlack, 0, 1.48, 0.46, chair);
    rod([0, 0.68, 0], [0, 0.18, 0], 0.07, blackMetal, chair);
    for (let leg = 0; leg < 5; leg += 1) {
      const angle = leg * Math.PI * 2 / 5;
      rod([0, 0.18, 0], [Math.cos(angle) * 0.55, 0.08, Math.sin(angle) * 0.55], 0.035, blackMetal, chair);
    }

    const plant = new THREE.Group();
    plant.position.set(-4.15, 0, -2.75);
    scene.add(plant);
    cylinder(0.34, 0.26, 0.62, copperMaterial, 0, 0.31, 0, plant);
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x285443, roughness: 0.82 });
    for (let leaf = 0; leaf < 12; leaf += 1) {
      const angle = leaf * 2.4;
      const height = 0.75 + (leaf % 5) * 0.16;
      rod([0, 0.58, 0], [Math.cos(angle) * 0.42, height + 0.35, Math.sin(angle) * 0.42], 0.018, leafMaterial, plant);
      const leafMesh = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10), leafMaterial);
      leafMesh.scale.set(0.55, 1.5, 0.35);
      leafMesh.position.set(Math.cos(angle) * 0.42, height + 0.35, Math.sin(angle) * 0.42);
      leafMesh.rotation.z = Math.cos(angle) * 0.7;
      leafMesh.castShadow = true;
      plant.add(leafMesh);
    }

    const hemisphere = new THREE.HemisphereLight(0x9db7ff, 0x17110d, 0.52);
    scene.add(hemisphere);
    const ambient = new THREE.AmbientLight(0xffffff, 0.13);
    scene.add(ambient);
    const sun = new THREE.DirectionalLight(0xffd7a0, 3.1);
    sun.position.set(-3.5, 7, 4);
    sun.target.position.set(0, 0, -1);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 25;
    sun.shadow.bias = -0.00015;
    sun.shadow.normalBias = 0.035;
    sun.shadow.radius = 4;
    scene.add(sun);
    scene.add(sun.target);
    const windowLight = new THREE.SpotLight(0x9fc5ff, 42, 18, Math.PI / 4, 0.65, 1.4);
    windowLight.position.set(-3.5, 4.8, -3.2);
    windowLight.target.position.set(0, 1, -0.5);
    scene.add(windowLight);
    scene.add(windowLight.target);
    const lampLight = new THREE.PointLight(0xffb36b, 22, 8, 2);
    lampLight.position.set(-1.65, 2.85, -1.4);
    scene.add(lampLight);
    const monitorLight = new THREE.PointLight(0x75a7ff, 4, 4, 2);
    monitorLight.position.set(-0.65, 2.4, -1.15);
    scene.add(monitorLight);
    const pcLight = new THREE.PointLight(0x3978ff, 3, 3, 2);
    pcLight.position.set(1.65, 2, -0.72);
    scene.add(pcLight);

    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(210 * 3);
    for (let particle = 0; particle < 210; particle += 1) {
      dustPositions[particle * 3] = (Math.random() - 0.5) * 9;
      dustPositions[particle * 3 + 1] = Math.random() * 5;
      dustPositions[particle * 3 + 2] = (Math.random() - 0.5) * 7;
    }
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xffd9a0, size: 0.018, transparent: true, opacity: 0.42, depthWrite: false }));
    scene.add(dust);

    let durationMinutes = 25;
    let remaining = durationMinutes * 60;
    let running = false;
    let lastTick = performance.now();
    let toastTimer;
    const panelTime = byId('panelTime');
    const status = byId('status');
    const startButton = byId('startButton');

    function formatTime(seconds) {
      const total = Math.max(0, Math.ceil(seconds));
      const minutes = Math.floor(total / 60);
      const secs = total % 60;
      return String(minutes).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    }

    function showToast(message) {
      const toast = byId('toast');
      toast.textContent = message;
      toast.classList.add('visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => toast.classList.remove('visible'), 2600);
    }

    function drawScreen() {
      const ctx = screenCanvas.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 1024, 576);
      gradient.addColorStop(0, '#101b31');
      gradient.addColorStop(0.55, '#0a1223');
      gradient.addColorStop(1, '#070c17');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 1024, 576);
      ctx.strokeStyle = 'rgba(141,175,255,0.28)';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 28, 968, 520);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#8da9e8';
      ctx.font = '700 23px Arial';
      ctx.fillText('FOCUS ROOM / DEEP WORK', 64, 82);
      ctx.textAlign = 'right';
      ctx.fillStyle = running ? '#9fd7ff' : '#71839f';
      ctx.font = '600 20px Arial';
      ctx.fillText(running ? 'SESSION ACTIVE' : 'READY WHEN YOU ARE', 960, 82);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#f2f6ff';
      ctx.font = '700 164px monospace';
      ctx.fillText(formatTime(remaining), 512, 302);
      ctx.fillStyle = '#8295b4';
      ctx.font = '500 23px Arial';
      ctx.fillText(running ? 'Stay with the work.' : 'Click the monitor to edit', 512, 360);
      const progress = durationMinutes > 0 ? 1 - remaining / (durationMinutes * 60) : 0;
      ctx.fillStyle = 'rgba(141,175,255,0.14)';
      ctx.fillRect(64, 440, 896, 8);
      ctx.fillStyle = '#8db7ff';
      ctx.fillRect(64, 440, 896 * clamp(progress, 0, 1), 8);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#71839f';
      ctx.font = '500 19px monospace';
      ctx.fillText('DURATION ' + durationMinutes + ' MIN', 64, 500);
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(clamp(progress, 0, 1) * 100) + '% COMPLETE', 960, 500);
      screenTexture.needsUpdate = true;
      panelTime.textContent = formatTime(remaining);
      startButton.textContent = running ? 'Пауза' : 'Старт';
      status.textContent = running ? 'Сесія триває. Залишайтеся з роботою.' : remaining === 0 ? 'Сесію завершено. Час зробити перерву.' : 'Готово до фокусування. Клік по монітору відкриває цю панель.';
    }

    function openEditor() {
      byId('panel').classList.add('open');
      byId('openPanel').classList.add('hidden');
      byId('tooltip').classList.remove('visible');
    }

    function closeEditor() {
      byId('panel').classList.remove('open');
      byId('openPanel').classList.remove('hidden');
    }

    byId('openPanel').addEventListener('click', openEditor);
    byId('closePanel').addEventListener('click', closeEditor);
    startButton.addEventListener('click', () => {
      if (remaining <= 0) remaining = durationMinutes * 60;
      running = !running;
      lastTick = performance.now();
      drawScreen();
    });
    byId('resetButton').addEventListener('click', () => {
      remaining = durationMinutes * 60;
      running = false;
      drawScreen();
      showToast('Таймер скинуто');
    });
    byId('duration').addEventListener('change', (event) => {
      durationMinutes = clamp(Math.round(Number(event.target.value)) || 25, 1, 180);
      event.target.value = durationMinutes;
      remaining = durationMinutes * 60;
      running = false;
      drawScreen();
      showToast('Тривалість оновлено: ' + durationMinutes + ' хв');
    });
    byId('light').addEventListener('input', (event) => {
      const value = Number(event.target.value);
      renderer.toneMappingExposure = value;
      sun.intensity = 3.1 * value;
      lampLight.intensity = 22 * value;
      byId('lightValue').textContent = Math.round(value * 100) + '%';
    });
    window.addEventListener('keydown', (event) => {
      if (event.target.tagName === 'INPUT') return;
      if (event.code === 'Space') {
        event.preventDefault();
        startButton.click();
      }
      if (event.key.toLowerCase() === 'r') byId('resetButton').click();
    });

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const tooltip = byId('tooltip');
    let dragging = false;
    let moved = false;
    let downX = 0;
    let downY = 0;
    let previousX = 0;
    let previousY = 0;

    function hitTest(event) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObjects(interactive, false)[0];
    }

    renderer.domElement.addEventListener('pointerdown', (event) => {
      dragging = true;
      moved = false;
      downX = event.clientX;
      downY = event.clientY;
      previousX = event.clientX;
      previousY = event.clientY;
      renderer.domElement.setPointerCapture(event.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
      tooltip.classList.remove('visible');
    });
    renderer.domElement.addEventListener('pointermove', (event) => {
      if (dragging) {
        const dx = event.clientX - previousX;
        const dy = event.clientY - previousY;
        if (Math.hypot(event.clientX - downX, event.clientY - downY) > 5) moved = true;
        theta -= dx * 0.005;
        phi = clamp(phi - dy * 0.005, 0.42, 1.46);
        previousX = event.clientX;
        previousY = event.clientY;
        updateCamera();
        return;
      }
      const hit = hitTest(event);
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      if (hit) {
        tooltip.style.left = (event.clientX + 15) + 'px';
        tooltip.style.top = (event.clientY + 15) + 'px';
        tooltip.classList.add('visible');
      } else {
        tooltip.classList.remove('visible');
      }
    });
    renderer.domElement.addEventListener('pointerup', (event) => {
      dragging = false;
      renderer.domElement.style.cursor = 'grab';
      if (!moved && hitTest(event)) openEditor();
    });
    renderer.domElement.addEventListener('pointerleave', () => tooltip.classList.remove('visible'));
    renderer.domElement.addEventListener('wheel', (event) => {
      event.preventDefault();
      radius = clamp(radius + event.deltaY * 0.01, 6.5, 16);
      updateCamera();
    }, { passive: false });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    });

    window.setInterval(() => {
      const now = performance.now();
      if (running) {
        remaining -= (now - lastTick) / 1000;
        if (remaining <= 0) {
          remaining = 0;
          running = false;
          showToast('Сесію завершено. Час для перерви.');
        }
      }
      lastTick = now;
      drawScreen();
    }, 200);

    const clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      fanBlades.forEach((fan, index) => {
        fan.rotation.z += delta * (running ? 8 : 2) * (index % 2 ? -1 : 1);
      });
      dust.rotation.y += delta * 0.008;
      dust.position.y = Math.sin(elapsed * 0.18) * 0.06;
      sun.position.x = -3.5 + Math.sin(elapsed * 0.18) * 0.18;
      monitorLight.intensity = 4 + Math.sin(elapsed * 1.4) * 0.12;
      renderer.render(scene, camera);
    }

    drawScreen();
    animate();
    requestAnimationFrame(() => byId('loading').classList.add('hidden'));
  </script>
</body>
</html>
`;

export default {
  async fetch(request) {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method Not Allowed', { status: 405 });
    }
    return new Response(request.method === 'HEAD' ? null : html, {
      headers: {
        'Content-Type': 'text/html; charset=UTF-8',
        'Cache-Control': 'no-cache'
      }
    });
  }
};
