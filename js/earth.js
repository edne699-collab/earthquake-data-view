// earth.js

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* ═══ 大气层 Shader（仅备用，主大气用 MeshPhongMaterial） ═══ */
const atmosVS = `
varying vec3 vNormal; varying vec3 vPosition;
void main(){
  vNormal=normalize(normalMatrix*normal);
  vec4 mv=modelViewMatrix*vec4(position,1.); vPosition=mv.xyz;
  gl_Position=projectionMatrix*mv; }`;

const atmosFS = `
uniform vec3 glowColor; varying vec3 vNormal; varying vec3 vPosition;
void main(){
  vec3 vd=normalize(-vPosition);
  float i=pow(0.68-dot(vNormal,vd),8.);
  gl_FragColor=vec4(glowColor*i,i); }`;

const R = 2;

function calcCamDist() {
    const ew = document.getElementById('EW');
    if (!ew) return 7.5;
    const aspect = ew.clientWidth / ew.clientHeight;
    if (aspect > 1.5) return 6.5;
    if (aspect > 1.0) return 7.0;
    if (aspect > 0.7) return 7.5;
    return 8.5;
}
function getDefaultCam() { return new THREE.Vector3(0, 0, calcCamDist()); }

function ll(lng, lat, r = R * 1.006) {
    const phi   = (90 - lat) * Math.PI / 180;
    const theta = (lng + 180) * Math.PI / 180;
    return new THREE.Vector3(
        -r * Math.sin(phi) * Math.cos(theta),
         r * Math.cos(phi),
         r * Math.sin(phi) * Math.sin(theta));
}
function easeIO(t) { return t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t+2, 3)/2; }

/* ═══ 场景 ═══ */
const ew = document.getElementById('EW');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x000000);
const clock = new THREE.Clock();

const camera = new THREE.PerspectiveCamera(35, ew.clientWidth / ew.clientHeight, .1, 500);
camera.position.copy(getDefaultCam());

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(ew.clientWidth, ew.clientHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0x000000);
renderer.outputColorSpace = THREE.SRGBColorSpace;
ew.insertBefore(renderer.domElement, ew.firstChild);

const ctl = new OrbitControls(camera, renderer.domElement);
ctl.enableDamping = true;
ctl.dampingFactor = .055;
ctl.minDistance = 4.0;
ctl.maxDistance = 18;
ctl.enablePan = false;

/* ═══ 灯光系统（和同学一致） ═══ */
const ambientLight = new THREE.AmbientLight(0x404060, 0.6);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xFFFFFF, 1.1);
dirLight.position.set(5, 10, 7);
scene.add(dirLight);

const backLight = new THREE.PointLight(0x4466aa, 0.3);
backLight.position.set(-3, -1, -5);
scene.add(backLight);

/* 切面模式专用核心光——默认关闭 */
const coreLight = new THREE.PointLight(0xffaa44, 0);
coreLight.position.set(0, 0, 0);
scene.add(coreLight);

/* ═══ 星空 ═══ */
{
    const N = 2500, pos = new Float32Array(N*3), col = new Float32Array(N*3);
    for (let i = 0; i < N; i++) {
        const p = Math.acos(2*Math.random()-1), t = Math.random()*Math.PI*2, r = 80+Math.random()*60;
        pos[i*3]   = r*Math.sin(p)*Math.cos(t);
        pos[i*3+1] = r*Math.sin(p)*Math.sin(t);
        pos[i*3+2] = r*Math.cos(p);
        const w = Math.random();
        col[i*3] = .7+w*.3;
        col[i*3+1] = .75+(1-w)*.15;
        col[i*3+2] = .85+(1-w)*.15;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    scene.add(new THREE.Points(g, new THREE.PointsMaterial({
        size: .18, vertexColors: true, transparent: true, opacity: .8, sizeAttenuation: true
    })));
}

/* ═══ 地球（MeshStandardMaterial，和同学一致） ═══ */
const earthGrp = new THREE.Group();
scene.add(earthGrp);
const earthGeo = new THREE.SphereGeometry(R, 128, 128);

const earthTex = new THREE.TextureLoader().load('images/day.jpg',
    () => {
        document.getElementById('lbar').style.width = '100%';
        document.getElementById('ltxt').textContent = '加载完成！';
        setTimeout(() => document.getElementById('loader').classList.add('out'), 400);
    },
    xhr => {
        if (xhr.total > 0) {
            const p = Math.round(xhr.loaded / xhr.total * 100);
            document.getElementById('lbar').style.width = p + '%';
            document.getElementById('ltxt').textContent = `加载纹理 ${p}%...`;
        }
    },
    () => {
        document.getElementById('ltxt').textContent = '纹理加载失败';
        setTimeout(() => document.getElementById('loader').classList.add('out'), 800);
    }
);
earthTex.colorSpace = THREE.SRGBColorSpace;

/* 地球材质——MeshStandardMaterial，和同学完全一致 */
const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.5,
    metalness: 0.05,
    emissive: new THREE.Color(0x1a2a3a),
    emissiveIntensity: 0.1,
    transparent: true,
    opacity: 1.0
});
const earthMesh = new THREE.Mesh(earthGeo, earthMat);
earthGrp.add(earthMesh);

/* 大气层——MeshPhongMaterial，颜色 #bee0d0，和同学一致 */
const atmosGeo = new THREE.SphereGeometry(R * 1.03, 64, 64);
const atmosMat = new THREE.MeshPhongMaterial({
    color: 0xbee0d0,
    transparent: true,
    opacity: 0.1,
    side: THREE.BackSide
});
const atmosMesh = new THREE.Mesh(atmosGeo, atmosMat);
earthGrp.add(atmosMesh);

const seismicGrp = new THREE.Group(); earthGrp.add(seismicGrp);
const volcanoGrp = new THREE.Group(); earthGrp.add(volcanoGrp);

/* ═══ 地震带 ═══ */
D.ZONES.forEach(z => {
    const pts = z.pts.map(([a,b]) => ll(a, b, R*1.007));
    const cv = new THREE.CatmullRomCurve3(pts, false), cp = cv.getPoints(300);
    const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(cp),
        new THREE.LineBasicMaterial({ color: z.color, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    line.userData = { zoneId: z.id }; seismicGrp.add(line);

    const glow = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(cp.map(p => p.clone().multiplyScalar(1.008))),
        new THREE.LineBasicMaterial({ color: z.color, transparent: true, opacity: .2, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glow.userData = { zoneId: z.id }; seismicGrp.add(glow);

    const dp = new Float32Array(cp.filter((_, i) => i%8===0).flatMap(p => [p.x, p.y, p.z]));
    const dg = new THREE.BufferGeometry();
    dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
    const dots = new THREE.Points(dg, new THREE.PointsMaterial({
        color: z.color, size: .04, transparent: true, opacity: .95,
        sizeAttenuation: true, depthWrite: false, blending: THREE.AdditiveBlending
    }));
    dots.userData = { zoneId: z.id }; seismicGrp.add(dots);
});

/* ═══ 火山 ═══ */
D.VOLCANOS.forEach(v => {
    const pos = ll(v.lng, v.lat, R*1.007);
    const cone = new THREE.Mesh(
        new THREE.ConeGeometry(.024, .056, 6),
        new THREE.MeshBasicMaterial({ color: v.on ? 0xe08850 : 0x886644 })
    );
    cone.position.copy(pos); cone.lookAt(new THREE.Vector3(0,0,0)); cone.rotateX(Math.PI/2);
    cone.userData = { volcano: v }; volcanoGrp.add(cone);

    if (v.on) {
        const h = new THREE.Mesh(
            new THREE.SphereGeometry(.044, 8, 8),
            new THREE.MeshBasicMaterial({ color: 0xe08850, transparent: true, opacity: .22, depthWrite: false, blending: THREE.AdditiveBlending })
        );
        h.position.copy(pos); h.userData = { isVolcanoHalo: true, phase: Math.random()*Math.PI*2 };
        volcanoGrp.add(h);
    }
});

/* ═══ 内部结构切面 ═══ */
const cutGrp = new THREE.Group();
scene.add(cutGrp);

const LAYER_VIS = {
    'inner-core':  { color:'#f0c040', emissive:'#c08020', emI:0.6,  hl:'#fffbe0', hlEm:'#f0c040', hlEmI:2.5 },
    'outer-core':  { color:'#e07020', emissive:'#a04010', emI:0.5,  hl:'#ffd8b0', hlEm:'#e08030', hlEmI:2.5 },
    'mantle':      { color:'#b02020', emissive:'#601010', emI:0.4,  hl:'#ff9090', hlEm:'#d04040', hlEmI:2.5 },
    'astheno':     { color:'#d04818', emissive:'#802010', emI:0.45, hl:'#ffb888', hlEm:'#e06030', hlEmI:2.5 },
    'lithosphere': { color:'#686058', emissive:'#302820', emI:0.3,  hl:'#c0b8a8', hlEm:'#908070', hlEmI:2.0 },
    'crust':       { color:'#807060', emissive:'#403020', emI:0.3,  hl:'#d8d0c0', hlEm:'#a09080', hlEmI:2.0 }
};

let hlTimer = null, hlMesh = null, hlOrig = null;

const clipPlanes = [
    new THREE.Plane(new THREE.Vector3(-1,0,0), 0),
    new THREE.Plane(new THREE.Vector3(0,0,-1), 0),
    new THREE.Plane(new THREE.Vector3(0,-1,0), 0)
];

function buildCut() {
    cutGrp.clear();
    renderer.localClippingEnabled = true;

    D.LAYERS.forEach(l => {
        const r = l.r * R;
        const lv = LAYER_VIS[l.id];
        const geo = new THREE.SphereGeometry(r, 64, 64);
        let mat;
        if (l.id === 'crust') {
            mat = new THREE.MeshStandardMaterial({
                map: earthTex, roughness: 0.75, metalness: 0.05,
                side: THREE.DoubleSide, transparent: true, opacity: 0.98,
                clippingPlanes: clipPlanes, clipIntersection: true
            });
        } else {
            mat = new THREE.MeshStandardMaterial({
                color: lv.color, emissive: lv.emissive, emissiveIntensity: lv.emI,
                roughness: 0.7, metalness: 0.02,
                side: THREE.DoubleSide, transparent: true, opacity: 0.97,
                clippingPlanes: clipPlanes, clipIntersection: true
            });
        }
        const mesh = new THREE.Mesh(geo, mat);
        mesh.userData = { layerId: l.id };
        cutGrp.add(mesh);
    });

    const sortedLayers = [...D.LAYERS].sort((a,b) => b.r - a.r);
    sortedLayers.forEach((l, idx) => {
        const outerR = l.r * R;
        const innerR = (idx < sortedLayers.length - 1) ? sortedLayers[idx+1].r * R : 0;
        const lv = LAYER_VIS[l.id];
        const capGeo = new THREE.RingGeometry(innerR, outerR, 64, 1, 0, Math.PI/2);
        const capMat = new THREE.MeshStandardMaterial({
            color: lv.color, emissive: lv.emissive, emissiveIntensity: lv.emI * 0.7,
            roughness: 0.5, metalness: 0.0, side: THREE.DoubleSide,
            transparent: true, opacity: 0.9
        });

        const capXY = new THREE.Mesh(capGeo.clone(), capMat.clone());
        capXY.userData = { layerId: l.id, isCap: true }; cutGrp.add(capXY);

        const capXZ = new THREE.Mesh(capGeo.clone(), capMat.clone());
        capXZ.rotation.x = -Math.PI / 2;
        capXZ.userData = { layerId: l.id, isCap: true }; cutGrp.add(capXZ);

        const capYZ = new THREE.Mesh(capGeo.clone(), capMat.clone());
        capYZ.rotation.y = Math.PI / 2;
        capYZ.rotation.z = Math.PI / 2;
        capYZ.userData = { layerId: l.id, isCap: true }; cutGrp.add(capYZ);
    });

    D.LAYERS.forEach(l => {
        const r = l.r * R;
        const lv = LAYER_VIS[l.id];
        const lm = new THREE.LineBasicMaterial({ color: lv.color, transparent: true, opacity: 0.4, depthWrite: false });
        const a1 = []; for (let a=0; a<=Math.PI/2; a+=Math.PI/60) a1.push(new THREE.Vector3(r*Math.cos(a), r*Math.sin(a), 0));
        cutGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(a1), lm.clone()));
        const a2 = []; for (let a=0; a<=Math.PI/2; a+=Math.PI/60) a2.push(new THREE.Vector3(r*Math.cos(a), 0, r*Math.sin(a)));
        cutGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(a2), lm.clone()));
        const a3 = []; for (let a=0; a<=Math.PI/2; a+=Math.PI/60) a3.push(new THREE.Vector3(0, r*Math.cos(a), r*Math.sin(a)));
        cutGrp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(a3), lm.clone()));
    });
}

/* ═══ 模式切换 ═══ */
let autoRot = true, userWantsRot = true, currentMode = null;

function hideAll() {
    seismicGrp.visible = false; volcanoGrp.visible = false; cutGrp.visible = false;
    earthMesh.visible = true; atmosMesh.visible = true;
    renderer.localClippingEnabled = false; currentMode = null;
    coreLight.intensity = 0;
}
hideAll();

window._earthSetMode = m => {
    if (currentMode === m) return;
    hideAll(); currentMode = m; autoRot = false;
    switch (m) {
        case 'structure':
            earthMesh.visible = false; atmosMesh.visible = false;
            cutGrp.visible = true; coreLight.intensity = 1.5; buildCut();
            tweenCam(new THREE.Vector3(5.0, 2.2, 5.0), 1200); break;
        case 'seismic':
            seismicGrp.visible = true; tweenCam(getDefaultCam(), 800); break;
        case 'volcano':
            volcanoGrp.visible = true; tweenCam(getDefaultCam(), 800); break;
    }
};
window._earthClearMode = () => { hideAll(); autoRot = userWantsRot; tweenCam(getDefaultCam(), 800); };
window._earthReset = () => { tweenCam(getDefaultCam(), 800); ctl.target.set(0, 0, 0); };
window._earthSetRotate = v => { userWantsRot = v; if (!currentMode) autoRot = v; };

/* ═══ 高亮 ═══ */
window._earthHL = id => {
    if (!cutGrp.visible) return;
    restoreHL();
    if (hlTimer) { clearTimeout(hlTimer); hlTimer = null; }
    const lv = LAYER_VIS[id]; if (!lv) return;
    const targets = cutGrp.children.filter(c => c.isMesh && c.userData?.layerId === id);
    if (!targets.length) return;
    hlMesh = targets;
    hlOrig = targets.map(m => ({
        mesh: m,
        color: m.material.color.clone(),
        emissive: m.material.emissive ? m.material.emissive.clone() : null,
        emI: m.material.emissiveIntensity || 0
    }));
    targets.forEach(m => {
        m.material.color.set(lv.hl);
        if (m.material.emissive) { m.material.emissive.set(lv.hlEm); m.material.emissiveIntensity = lv.hlEmI; }
    });
    hlTimer = setTimeout(() => { restoreHL(); hlTimer = null; }, 2500);
};

function restoreHL() {
    if (!hlOrig) return;
    hlOrig.forEach(o => {
        o.mesh.material.color.copy(o.color);
        if (o.emissive && o.mesh.material.emissive) { o.mesh.material.emissive.copy(o.emissive); o.mesh.material.emissiveIntensity = o.emI; }
    });
    hlMesh = null; hlOrig = null;
}

function tweenCam(target, dur) {
    const s = camera.position.clone(), t0 = performance.now();
    const tick = n => { const t = Math.min((n-t0)/dur, 1); camera.position.lerpVectors(s, target, easeIO(t)); if (t<1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
}

/* ═══ 射线拾取 ═══ */
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
let isDragging = false, mouseDownPos = {x:0,y:0}, mouseDownTime = 0;

renderer.domElement.addEventListener('pointerdown', e => {
    mouseDownPos = {x:e.clientX, y:e.clientY}; mouseDownTime = performance.now(); isDragging = false;
});
renderer.domElement.addEventListener('pointermove', e => {
    if (Math.hypot(e.clientX-mouseDownPos.x, e.clientY-mouseDownPos.y) > 5) isDragging = true;
});
renderer.domElement.addEventListener('pointerup', e => {
    if (isDragging || performance.now()-mouseDownTime > 400) return;
    const rect = renderer.domElement.getBoundingClientRect();
    mouse.x = ((e.clientX-rect.left)/rect.width)*2-1;
    mouse.y = -((e.clientY-rect.top)/rect.height)*2+1;
    ray.setFromCamera(mouse, camera);

    if (seismicGrp.visible) {
        ray.params.Line = { threshold: 0.12 };
        for (const h of ray.intersectObjects(seismicGrp.children, false))
            if (h.object.userData.zoneId) { window._clickZone?.(h.object.userData.zoneId); return; }
    }
    if (volcanoGrp.visible) {
        for (const h of ray.intersectObjects(volcanoGrp.children, false))
            if (h.object.userData.volcano) { window._clickVolcano?.(h.object.userData.volcano); return; }
    }
    if (cutGrp.visible) {
        const meshes = cutGrp.children.filter(c => c.isMesh && c.userData.layerId);
        const hits = ray.intersectObjects(meshes, false);
        if (hits.length > 0) {
            const lid = hits[0].object.userData.layerId;
            if (lid) { window._clickLayer?.(lid); return; }
        }
    }
});

/* ═══ 渲染循环 ═══ */
(function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (autoRot) earthGrp.rotation.y += 0.002;
    atmosMesh.scale.setScalar(1.03 + .002 * Math.sin(t * .8));
    volcanoGrp.children.forEach(o => {
        if (o.userData.isVolcanoHalo) {
            o.material.opacity = .15 + .1 * Math.sin(t*2.5 + o.userData.phase);
            o.scale.setScalar(1 + .1 * Math.sin(t*2 + o.userData.phase));
        }
    });
    /* 核心灯微弱脉冲 */
    if (cutGrp.visible) {
        coreLight.intensity = 1.3 + .3 * Math.sin(t * 1.5);
    }
    ctl.update(); renderer.render(scene, camera);
})();

/* ═══ 窗口缩放 ═══ */
function onResize() {
    const w = ew.clientWidth, h = ew.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h; camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (!currentMode) {
        const d = calcCamDist(), cur = camera.position.length();
        if (Math.abs(cur-d) > 2) camera.position.setLength(d);
    }
}
window.addEventListener('resize', onResize);
setTimeout(onResize, 100);
