import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Sparkles, Music, Volume2, VolumeX, Camera, Maximize, Minimize,
  Gift, PartyPopper, Cake, Flame, Trophy, Dumbbell, Users, Play,
  RotateCcw, ChevronDown, ChevronUp, X, Download, Compass, Star,
  Heart, Zap, MessageCircle
} from 'lucide-react';

/**
 * Krrish's Magical 3D Birthday World
 * -----------------------------------
 * Single-file React + Three.js (loaded dynamically from CDN if not present,
 * using standard UMD/module script with safe error handling) + Tailwind CSS.
 * Features:
 * - 15 x 15 x 10 ft luxury black/gold/royal-blue/purple 3D birthday room
 * - Reflective floor, glowing disco tiles, animated door, neon signs, disco ball
 * - Central circular table with velvet cloth, 3-tier chocolate cake, dumbbells, candles, slice
 * - 5 articulated 3D human characters (Krrish, Choco, Juju, Kalloo, Butkuu)
 * - Cinematic entry, personalized wishes + Web Speech API, cake ceremony, dance party
 * - Gym King surprise with golden dumbbells & trophy, 4 interactive gifts
 * - Procedural Web Audio API music & SFX engine
 * - Group Photo capture (preserveDrawingBuffer: true) & Emotional Grand Finale
 */

// ---------------------------------------------------------------------------
// CONSTANTS & DATA
// ---------------------------------------------------------------------------

const WISHES = {
  Choco: {
    name: 'Choco',
    color: '#c68b59',
    text: 'Happy Birthday, Krrish! May your life be sweeter than chocolate and your gains stronger than ever!',
    giftMsg: 'Inside Choco’s Gift: A lifetime supply of Dark Chocolate Protein Bars & Golden Wrist Wraps!'
  },
  Juju: {
    name: 'Juju',
    color: '#c084fc',
    text: 'Happy Birthday, Krrish! Keep smiling, keep shining, and may every dream of yours come true!',
    giftMsg: 'Inside Juju’s Gift: A custom engraved luxury watch & endless magical wishes!'
  },
  Kalloo: {
    name: 'Kalloo',
    color: '#60a5fa',
    text: 'Happy Birthday, Gym King! May your muscles grow, your happiness multiply, and your protein never run out!',
    giftMsg: 'Inside Kalloo’s Gift: Limited-edition Royal Blue Gym Kit & Gold Shaker Bottle!'
  },
  Butkuu: {
    name: 'Butkuu',
    color: '#f472b6',
    text: 'Happy Birthday, Krrish! Today there is no diet, no calorie counting, only cake, dancing and unlimited fun!',
    giftMsg: 'Inside Butkuu’s Gift: VIP Unlimited Cake Pass & a box of mischievous party surprises!'
  }
};

const DANCE_STYLES = ['Bollywood', 'Hip-Hop', 'Freestyle', 'Group Sync', 'Moonwalk', 'Funny', 'Gym Dance'];
const MUSIC_TRACKS = ['Magical', 'Celebration', 'Birthday', 'Bollywood', 'EDM / Hip-Hop', 'Finale'];
const CAMERA_MODES = ['Third-Person', 'First-Person', 'Cinematic Orbit'];
const FORMATIONS = ['Krrish Center', 'Straight Line', 'Circle'];

const INTRO_LINES = [
  'Something magical is waiting for you...',
  'Tonight is not an ordinary night...',
  'Because tonight belongs to someone special...',
  'KRRISH'
];

const FINALE_LINES = [
  'Some birthdays are celebrated...',
  'But some birthdays become unforgettable memories.',
  'Today is all about you, Krrish.',
  'HAPPY BIRTHDAY KRRISH',
  '31 DECEMBER',
  'May your muscles grow, your dreams come true, your happiness multiply, and your smile never fade.',
  'Stay strong. Stay happy. Stay legendary.',
  'With lots of love, laughter and madness...',
  'CHOCO • JUJU • KALLOO • BUTKUU'
];

// ---------------------------------------------------------------------------
// PROCEDURAL WEB AUDIO ENGINE
// ---------------------------------------------------------------------------
class BirthdayAudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.volume = 0.5;
    this.timer = null;
    this.track = 'Magical';
    this.step = 0;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setVolume(v) {
    this.volume = v;
    if (this.master && !this.muted) {
      this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) {
      this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.05);
    }
  }

  playTone(freq, dur = 0.3, type = 'sine', gainVal = 0.18, when = 0) {
    if (!this.ctx || !this.master) return;
    const now = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(gainVal, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  playSFX(kind) {
    this.init();
    if (!this.ctx) return;
    switch (kind) {
      case 'click':
        this.playTone(880, 0.08, 'triangle', 0.12);
        break;
      case 'door':
        this.playTone(120, 0.7, 'sawtooth', 0.1);
        this.playTone(180, 0.5, 'sine', 0.12, 0.15);
        this.playTone(523, 0.4, 'triangle', 0.12, 0.35);
        break;
      case 'cheer':
        [523, 659, 784, 1046].forEach((f, i) => this.playTone(f, 0.45, 'triangle', 0.16, i * 0.08));
        break;
      case 'pop':
        this.playTone(300, 0.06, 'square', 0.2);
        this.playTone(120, 0.08, 'sine', 0.25, 0.02);
        break;
      case 'confetti':
        for (let i = 0; i < 6; i++) {
          this.playTone(600 + i * 140, 0.15, 'triangle', 0.1, i * 0.04);
        }
        break;
      case 'gift':
        [523, 659, 784, 987, 1046, 1318].forEach((f, i) => this.playTone(f, 0.35, 'sine', 0.16, i * 0.07));
        break;
      case 'trophy':
        [261, 329, 392, 523, 659, 784].forEach((f, i) => this.playTone(f, 0.6, 'sawtooth', 0.09, i * 0.1));
        break;
      case 'flash':
        this.playTone(1400, 0.12, 'sine', 0.2);
        this.playTone(220, 0.15, 'triangle', 0.15, 0.04);
        break;
      default:
        this.playTone(660, 0.12, 'sine', 0.12);
    }
  }

  stopTrack() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playTrack(name) {
    this.init();
    this.track = name;
    this.stopTrack();
    this.step = 0;

    const birthdayNotes = [
      261.6, 261.6, 293.7, 261.6, 349.2, 329.6, 0,
      261.6, 261.6, 293.7, 261.6, 392.0, 349.2, 0,
      261.6, 261.6, 523.3, 440.0, 349.2, 329.6, 293.7, 0,
      466.2, 466.2, 440.0, 349.2, 392.0, 349.2, 0
    ];
    const bollyScale = [293.7, 329.6, 370.0, 392.0, 440.0, 493.9, 554.4, 587.3];
    const edmBass = [110, 110, 130.8, 110, 146.8, 110, 164.8, 130.8];

    let intervalMs = 420;
    if (name === 'Bollywood' || name === 'EDM / Hip-Hop') intervalMs = 260;
    if (name === 'Celebration') intervalMs = 300;
    if (name === 'Magical' || name === 'Finale') intervalMs = 700;

    this.timer = setInterval(() => {
      if (!this.ctx || this.muted) return;
      const s = this.step++;
      if (name === 'Magical' || name === 'Finale') {
        const notes = name === 'Magical' ? [261.6, 329.6, 392.0, 493.9] : [220, 261.6, 329.6, 392.0];
        this.playTone(notes[s % notes.length], 1.1, 'sine', 0.08);
        if (s % 2 === 0) this.playTone(notes[(s + 2) % notes.length] * 2, 0.9, 'triangle', 0.04);
      } else if (name === 'Birthday') {
        const n = birthdayNotes[s % birthdayNotes.length];
        if (n > 0) {
          this.playTone(n, 0.36, 'triangle', 0.14);
          this.playTone(n * 0.5, 0.4, 'sine', 0.06);
        }
      } else if (name === 'Bollywood') {
        if (s % 2 === 0) this.playTone(90, 0.12, 'sine', 0.22); // dhol kick
        if (s % 4 === 2) this.playTone(220, 0.09, 'triangle', 0.14); // dholak tap
        const f = bollyScale[(s * 3) % bollyScale.length];
        this.playTone(f, 0.2, 'sawtooth', 0.05);
      } else if (name === 'EDM / Hip-Hop') {
        if (s % 2 === 0) this.playTone(70, 0.14, 'sine', 0.24);
        if (s % 4 === 2) this.playTone(180, 0.06, 'square', 0.1);
        this.playTone(edmBass[s % edmBass.length], 0.22, 'sawtooth', 0.07);
        if (s % 2 === 1) this.playTone(edmBass[s % edmBass.length] * 4, 0.12, 'triangle', 0.04);
      } else {
        const f = [392, 493.9, 587.3, 784][s % 4];
        this.playTone(f, 0.25, 'triangle', 0.12);
        if (s % 2 === 0) this.playTone(196, 0.2, 'sine', 0.1);
      }
    }, intervalMs);
  }
}

// ---------------------------------------------------------------------------
// HELPER: CREATE GLOWING CANVAS TEXTURE
// ---------------------------------------------------------------------------
function makeTextTexture(THREE, lines, opts = {}) {
  const {
    width = 1024,
    height = 256,
    bg = 'rgba(10,8,22,0.88)',
    border = '#fbbf24',
    colors = ['#fef08a', '#60a5fa'],
    fontSizes = [76, 44]
  } = opts;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, width - 20, height - 20);
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  lines.forEach((line, i) => {
    const fSize = fontSizes[i] || 48;
    const col = colors[i] || '#ffffff';
    ctx.font = `900 ${fSize}px "Segoe UI", system-ui, sans-serif`;
    ctx.shadowColor = col;
    ctx.shadowBlur = 24;
    ctx.fillStyle = col;
    const y = lines.length === 1 ? height / 2 : (height / (lines.length + 1)) * (i + 1);
    ctx.fillText(line, width / 2, y);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function makeNameSprite(THREE, name, color = '#fbbf24') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(10,10,20,0.72)';
  ctx.beginPath();
  ctx.roundRect(12, 8, 232, 48, 24);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.font = 'bold 26px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.2, 0.55, 1);
  return sprite;
}

// ---------------------------------------------------------------------------
// HELPER: CREATE ARTICULATED 3D HUMAN CHARACTER
// ---------------------------------------------------------------------------
function createCharacter(THREE, config) {
  const {
    name,
    isMale = true,
    skin = 0xf1c27d,
    outfitMain = 0x111118,
    outfitAccent = 0xfbbf24,
    hairColor = 0x1a1412,
    shoeColor = 0xffffff,
    labelColor = '#fbbf24',
    hasCrown = false,
    hasAura = false,
    prop = null
  } = config;

  const group = new THREE.Group();
  group.userData = { type: 'character', name };

  const skinMat = new THREE.MeshStandardMaterial({ color: skin, roughness: 0.55, metalness: 0.05 });
  const mainMat = new THREE.MeshStandardMaterial({ color: outfitMain, roughness: 0.35, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: outfitAccent,
    roughness: 0.2,
    metalness: 0.75,
    emissive: outfitAccent,
    emissiveIntensity: 0.15
  });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.65 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: shoeColor, roughness: 0.4 });
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111111 });

  const scaleBody = isMale ? 1.0 : 0.94;
  const shoulderW = isMale ? 0.52 : 0.4;

  // Pelvis / Hips
  const hips = new THREE.Mesh(
    new THREE.CylinderGeometry(isMale ? 0.24 : 0.22, isMale ? 0.22 : 0.28, 0.32, 16),
    isMale ? new THREE.MeshStandardMaterial({ color: outfitMain === 0x111118 ? 0x14141c : 0x18181f, roughness: 0.5 }) : mainMat
  );
  hips.position.y = 1.65 * scaleBody;
  hips.castShadow = true;
  group.add(hips);

  // Legs (left & right)
  const makeLeg = (side) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.16, 1.5 * scaleBody, 0);
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.72 * scaleBody, 12),
      isMale ? mainMat : skinMat
    );
    upper.position.y = -0.36 * scaleBody;
    upper.castShadow = true;
    legPivot.add(upper);

    const lower = new THREE.Mesh(
      new THREE.CylinderGeometry(0.09, 0.075, 0.7 * scaleBody, 12),
      isMale ? mainMat : skinMat
    );
    lower.position.y = -1.0 * scaleBody;
    lower.castShadow = true;
    legPivot.add(lower);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.34), shoeMat);
    shoe.position.set(0, -1.4 * scaleBody, 0.07);
    shoe.castShadow = true;
    legPivot.add(shoe);

    group.add(legPivot);
    return legPivot;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  // Dress skirt for female characters
  if (!isMale) {
    const skirt = new THREE.Mesh(
      new THREE.ConeGeometry(0.62, 1.15, 24, 1, false),
      mainMat
    );
    skirt.position.y = 1.25 * scaleBody;
    skirt.castShadow = true;
    group.add(skirt);

    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(0.61, 0.035, 10, 32),
      accentMat
    );
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.68 * scaleBody;
    group.add(trim);
  }

  // Torso group
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 1.85 * scaleBody;
  group.add(torsoGroup);

  const chest = new THREE.Mesh(
    new THREE.CylinderGeometry(isMale ? 0.34 : 0.25, isMale ? 0.24 : 0.2, 0.92 * scaleBody, 16),
    mainMat
  );
  chest.position.y = 0.45 * scaleBody;
  chest.castShadow = true;
  torsoGroup.add(chest);

  // Lapel / belt / accent stripe
  const belt = new THREE.Mesh(new THREE.TorusGeometry(isMale ? 0.245 : 0.21, 0.032, 8, 24), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 0.05;
  torsoGroup.add(belt);

  if (isMale) {
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.04), name === 'Choco' ? new THREE.MeshStandardMaterial({ color: 0xffffff }) : accentMat);
    tie.position.set(0, 0.56 * scaleBody, 0.28);
    torsoGroup.add(tie);
  }

  // Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.22, 12), skinMat);
  neck.position.y = 0.98 * scaleBody;
  torsoGroup.add(neck);

  // Head
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.32 * scaleBody;
  torsoGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 24), skinMat);
  head.scale.set(0.92, 1.05, 0.95);
  head.castShadow = true;
  headGroup.add(head);

  // Eyes (with eyelids for blinking)
  const makeEye = (side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), eyeWhiteMat);
    eye.position.set(side * 0.095, 0.04, 0.23);
    headGroup.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pupilMat);
    pupil.position.set(side * 0.095, 0.04, 0.265);
    headGroup.add(pupil);
    return { eye, pupil };
  };
  const leftEye = makeEye(-1);
  const rightEye = makeEye(1);

  // Smile mouth
  const mouth = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.015, 8, 16, Math.PI),
    new THREE.MeshBasicMaterial({ color: 0x7a2e2e })
  );
  mouth.rotation.x = Math.PI;
  mouth.position.set(0, -0.06, 0.245);
  headGroup.add(mouth);

  // Hair
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.3, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.y = 0.04;
  headGroup.add(hairCap);
  if (!isMale) {
    const backHair = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.72, 16), hairMat);
    backHair.position.set(0, -0.26, -0.1);
    headGroup.add(backHair);
  } else {
    const quiff = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.22), hairMat);
    quiff.position.set(0, 0.28, 0.12);
    quiff.rotation.x = -0.25;
    headGroup.add(quiff);
  }

  // Birthday Crown for Krrish
  let crownMesh = null;
  if (hasCrown) {
    const crownGroup = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.19, 0.14, 16, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        metalness: 0.9,
        roughness: 0.15,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        side: THREE.DoubleSide
      })
    );
    crownGroup.add(base);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), accentMat);
      spike.position.set(Math.cos(ang) * 0.2, 0.14, Math.sin(ang) * 0.2);
      crownGroup.add(spike);
    }
    crownGroup.position.set(0, 0.38, 0);
    headGroup.add(crownGroup);
    crownMesh = crownGroup;
  }

  // Arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * shoulderW, 0.8 * scaleBody, 0);

    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isMale ? 0.095 : 0.072, isMale ? 0.08 : 0.06, 0.55 * scaleBody, 12),
      mainMat
    );
    upper.position.y = -0.28 * scaleBody;
    upper.castShadow = true;
    pivot.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.56 * scaleBody;
    pivot.add(elbow);

    const fore = new THREE.Mesh(
      new THREE.CylinderGeometry(isMale ? 0.078 : 0.058, isMale ? 0.065 : 0.048, 0.5 * scaleBody, 12),
      skinMat
    );
    fore.position.y = -0.25 * scaleBody;
    fore.castShadow = true;
    elbow.add(fore);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), skinMat);
    hand.position.y = -0.52 * scaleBody;
    elbow.add(hand);

    torsoGroup.add(pivot);
    return { pivot, elbow, hand };
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Props
  if (prop === 'gift') {
    const gift = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.38), new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.3 }));
    gift.position.set(0, -0.5, 0.2);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), accentMat);
    gift.add(rib);
    rightArm.elbow.add(gift);
  } else if (prop === 'popper') {
    const pop = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.34, 12), new THREE.MeshStandardMaterial({ color: 0xc084fc, metalness: 0.6 }));
    pop.position.set(0, -0.52, 0.14);
    pop.rotation.x = Math.PI / 2;
    rightArm.elbow.add(pop);
  } else if (prop === 'bouquet') {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.32, 8), new THREE.MeshStandardMaterial({ color: 0x16a34a }));
    stem.position.set(0, -0.45, 0.18);
    const fl = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16), new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xbe123c, emissiveIntensity: 0.25 }));
    fl.position.y = 0.2;
    stem.add(fl);
    rightArm.elbow.add(stem);
  } else if (prop === 'balloon') {
    const bMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.2, metalness: 0.2, emissive: 0xdb2777, emissiveIntensity: 0.2 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), bMat);
    b.position.set(0, 0.9, 0.2);
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.35, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    str.position.y = -0.68;
    b.add(str);
    rightArm.elbow.add(b);
  }

  // Golden dumbbells for Krrish (hidden until Gym King Surprise)
  const dumbbells = [];
  if (hasCrown) {
    const makeDumbbell = () => {
      const dg = new THREE.Group();
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.56, 10), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.95, roughness: 0.15, emissive: 0xf59e0b, emissiveIntensity: 0.4 }));
      bar.rotation.z = Math.PI / 2;
      dg.add(bar);
      [-0.24, 0.24].forEach(x => {
        const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.95, roughness: 0.1, emissive: 0xd97706, emissiveIntensity: 0.6 }));
        plate.rotation.z = Math.PI / 2;
        plate.position.x = x;
        dg.add(plate);
      });
      dg.visible = false;
      dg.position.set(0, -0.52, 0.05);
      return dg;
    };
    const dl = makeDumbbell();
    const dr = makeDumbbell();
    leftArm.elbow.add(dl);
    rightArm.elbow.add(dr);
    dumbbells.push(dl, dr);
  }

  // Golden Aura ring under Krrish
  let auraRing = null;
  if (hasAura) {
    auraRing = new THREE.Mesh(
      new THREE.RingGeometry(0.85, 1.05, 36),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
    );
    auraRing.rotation.x = -Math.PI / 2;
    auraRing.position.y = 0.05;
    group.add(auraRing);
  }

  // Floating Name Label
  const label = makeNameSprite(THREE, name, labelColor);
  label.position.set(0, 3.85 * scaleBody, 0);
  group.add(label);

  // Store animation references
  group.userData.rig = {
    torsoGroup, headGroup, leftArm, rightArm, leftLeg, rightLeg,
    leftEye, rightEye, crownMesh, auraRing, dumbbells,
    targetPos: null,
    homePos: new THREE.Vector3(),
    action: 'idle'
  };

  return group;
}

// ---------------------------------------------------------------------------
// MAIN COMPONENT
// ---------------------------------------------------------------------------
export default function App() {
  const mountRef = useRef(null);
  const audioRef = useRef(new BirthdayAudioEngine());
  const sceneRef = useRef({});
  const joyRef = useRef({ x: 0, y: 0, active: false });

  // UI & Celebration State
  const [stage, setStage] = useState('intro'); // intro | entry | party | cake | finale
  const [introStep, setIntroStep] = useState(0);
  const [finaleStep, setFinaleStep] = useState(0);
  const [banner, setBanner] = useState('');
  const [activeWish, setActiveWish] = useState(null);
  const [giftModal, setGiftModal] = useState(null);
  const [openedGifts, setOpenedGifts] = useState({});
  const [panelOpen, setPanelOpen] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [musicIdx, setMusicIdx] = useState(0);
  const [danceIdx, setDanceIdx] = useState(0);
  const [formationIdx, setFormationIdx] = useState(0);
  const [cameraIdx, setCameraIdx] = useState(0);
  const [discoOn, setDiscoOn] = useState(false);
  const [candlesLit, setCandlesLit] = useState(true);
  const [cakeCut, setCakeCut] = useState(false);
  const [cakePrompt, setCakePrompt] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [photoData, setPhotoData] = useState(null);
  const [threeReady, setThreeReady] = useState(false);
  const [loadError, setLoadError] = useState('');

  const stateSyncRef = useRef({
    stage: 'intro', discoOn: false, danceIdx: 0, formationIdx: 0,
    cameraIdx: 0, candlesLit: true, cakeCut: false, gymKing: false,
    cakeGather: false, groupPhoto: false, blowAnim: 0, cutAnim: 0,
    doorOpen: false, lightsOn: false, tableSlide: 0
  });

  useEffect(() => {
    stateSyncRef.current.stage = stage;
    stateSyncRef.current.discoOn = discoOn;
    stateSyncRef.current.danceIdx = danceIdx;
    stateSyncRef.current.formationIdx = formationIdx;
    stateSyncRef.current.cameraIdx = cameraIdx;
    stateSyncRef.current.candlesLit = candlesLit;
    stateSyncRef.current.cakeCut = cakeCut;
  }, [stage, discoOn, danceIdx, formationIdx, cameraIdx, candlesLit, cakeCut]);

  // Intro text reveal sequence
  useEffect(() => {
    if (stage !== 'intro') return;
    setIntroStep(0);
    const timers = INTRO_LINES.map((_, idx) =>
      setTimeout(() => setIntroStep(idx + 1), (idx + 1) * 1400)
    );
    return () => timers.forEach(clearTimeout);
  }, [stage]);

  // Finale text reveal sequence
  useEffect(() => {
    if (stage !== 'finale') return;
    setFinaleStep(0);
    const timers = FINALE_LINES.map((_, idx) =>
      setTimeout(() => setFinaleStep(idx + 1), (idx + 1) * 1100)
    );
    return () => timers.forEach(clearTimeout);
  }, [stage]);

  // Dynamically load Three.js r128 safely
  useEffect(() => {
    if (window.THREE) {
      setThreeReady(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
    script.async = true;
    script.onload = () => setThreeReady(true);
    script.onerror = () => setLoadError('Could not load Three.js. Please check your internet connection.');
    document.body.appendChild(script);
  }, []);

  // Flash temporary banner
  const showBanner = useCallback((msg, ms = 3600) => {
    setBanner(msg);
    if (ms > 0) {
      setTimeout(() => setBanner(prev => (prev === msg ? '' : prev)), ms);
    }
  }, []);

  // Speak wish using Web Speech API (optional safe fallback)
  const speakWish = useCallback((text) => {
    try {
      if ('speechSynthesis' in window && !muted) {
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text);
        utt.rate = 0.98;
        utt.pitch = 1.05;
        window.speechSynthesis.speak(utt);
      }
    } catch (_) {}
  }, [muted]);

  // -------------------------------------------------------------------------
  // THREE.JS SCENE SETUP
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!threeReady || !mountRef.current) return;
    const THREE = window.THREE;
    const container = mountRef.current;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070514);
    scene.fog = new THREE.FogExp2(0x070514, 0.025);

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 5.2, 11.2);

    // Lights
    const ambient = new THREE.AmbientLight(0x8877aa, 0.45);
    scene.add(ambient);

    const mainGoldLight = new THREE.PointLight(0xffd27d, 1.4, 30);
    mainGoldLight.position.set(0, 8.8, 0);
    mainGoldLight.castShadow = true;
    scene.add(mainGoldLight);

    const spotCake = new THREE.SpotLight(0xffe4a0, 0, 22, Math.PI / 5, 0.45);
    spotCake.position.set(0, 9.5, 2.2);
    spotCake.target.position.set(0, 2.5, 0);
    scene.add(spotCake);
    scene.add(spotCake.target);

    const discoColors = [0xff0080, 0x00e5ff, 0xfbbf24, 0xa855f7];
    const discoLights = discoColors.map((col, i) => {
      const l = new THREE.PointLight(col, 0, 22);
      l.position.set(Math.cos((i * Math.PI) / 2) * 5, 8.2, Math.sin((i * Math.PI) / 2) * 5);
      scene.add(l);
      return l;
    });

    // -----------------------------------------------------------------------
    // 1. ROOM (15 x 15 x 10 ft)
    // -----------------------------------------------------------------------
    const ROOM_W = 15, ROOM_D = 15, ROOM_H = 10;

    // Polished Reflective Floor
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0d0b1a,
      roughness: 0.14,
      metalness: 0.65
    });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM_W, ROOM_D), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle Disco Dance Floor Grid Tiles
    const tileGroup = new THREE.Group();
    const tiles = [];
    for (let x = -4; x <= 4; x += 2) {
      for (let z = -4; z <= 4; z += 2) {
        const tm = new THREE.MeshBasicMaterial({ color: 0x1e1b4b, transparent: true, opacity: 0.16 });
        const t = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 1.86), tm);
        t.rotation.x = -Math.PI / 2;
        t.position.set(x, 0.015, z);
        tileGroup.add(t);
        tiles.push(t);
      }
    }
    scene.add(tileGroup);

    // Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x120e28, roughness: 0.65, metalness: 0.25 });
    const makeWall = (w, h, x, y, z, ry = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.3), wallMat);
      m.position.set(x, y, z);
      m.rotation.y = ry;
      m.receiveShadow = true;
      scene.add(m);
      return m;
    };
    makeWall(ROOM_W, ROOM_H, 0, ROOM_H / 2, -ROOM_D / 2); // back
    makeWall(ROOM_W, ROOM_H, 0, ROOM_H / 2, ROOM_D / 2);  // front
    makeWall(ROOM_D, ROOM_H, -ROOM_W / 2, ROOM_H / 2, 0, Math.PI / 2); // left
    makeWall(ROOM_D, ROOM_H, ROOM_W / 2, ROOM_H / 2, 0, Math.PI / 2);  // right

    // Ceiling
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(ROOM_W, ROOM_D),
      new THREE.MeshStandardMaterial({ color: 0x090717, roughness: 0.8 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = ROOM_H;
    scene.add(ceiling);

    // Golden Curtains on back wall sides
    const curtainMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.4, metalness: 0.6 });
    [-6.3, 6.3].forEach(x => {
      const c = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, ROOM_H - 0.5, 16, 1, false, 0, Math.PI), curtainMat);
      c.position.set(x, ROOM_H / 2, -ROOM_D / 2 + 0.35);
      scene.add(c);
    });

    // RGB LED Strips around ceiling & floor
    const ledMat = new THREE.MeshBasicMaterial({ color: 0x6366f1 });
    const makeLED = (w, x, y, z, ry = 0) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.08), ledMat);
      strip.position.set(x, y, z);
      strip.rotation.y = ry;
      scene.add(strip);
    };
    [ROOM_H - 0.15, 0.12].forEach(y => {
      makeLED(ROOM_W - 0.4, 0, y, -ROOM_D / 2 + 0.22);
      makeLED(ROOM_W - 0.4, 0, y, ROOM_D / 2 - 0.22);
      makeLED(ROOM_D - 0.4, -ROOM_W / 2 + 0.22, y, 0, Math.PI / 2);
      makeLED(ROOM_D - 0.4, ROOM_W / 2 - 0.22, y, 0, Math.PI / 2);
    });

    // Neon Sign on Back Wall: HAPPY BIRTHDAY KRRISH / 31 DECEMBER
    const neonTex = makeTextTexture(THREE, ['HAPPY BIRTHDAY KRRISH', '31 DECEMBER'], {
      width: 1024, height: 320,
      bg: 'rgba(12,8,28,0.92)',
      border: '#fbbf24',
      colors: ['#fde047', '#93c5fd'],
      fontSizes: [72, 54]
    });
    const neonSign = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 3.0),
      new THREE.MeshBasicMaterial({ map: neonTex })
    );
    neonSign.position.set(0, 6.2, -ROOM_D / 2 + 0.24);
    scene.add(neonSign);

    const neonGlow = new THREE.PointLight(0xfbbf24, 0.9, 10);
    neonGlow.position.set(0, 6.2, -ROOM_D / 2 + 1.5);
    scene.add(neonGlow);

    // Entrance Door (on front wall +Z, hinged)
    const doorPivot = new THREE.Group();
    doorPivot.position.set(-1.3, 0, ROOM_D / 2 - 0.25);
    const doorMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 6.2, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x2a1a12, roughness: 0.4, metalness: 0.4 })
    );
    doorMesh.position.set(1.3, 3.1, 0);
    const handle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 12), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.95, roughness: 0.1 }));
    handle.position.set(2.25, 3.0, -0.18);
    doorMesh.add(handle);
    doorPivot.add(doorMesh);
    scene.add(doorPivot);

    // Rotating Disco Ball hanging from center ceiling
    const discoGroup = new THREE.Group();
    discoGroup.position.set(0, 8.6, 0);
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), new THREE.MeshBasicMaterial({ color: 0xd1d5db }));
    chain.position.y = 0.7;
    discoGroup.add(chain);
    const ball = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.65, 2),
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.95, roughness: 0.08, emissive: 0x4f46e5, emissiveIntensity: 0.25 })
    );
    discoGroup.add(ball);
    scene.add(discoGroup);

    // Fairy Lights along walls
    const fairyLights = [];
    const fairyMatGold = new THREE.MeshBasicMaterial({ color: 0xfde68a });
    for (let i = -6; i <= 6; i += 1.2) {
      const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), fairyMatGold.clone());
      f1.position.set(i, 9.2 - Math.abs(Math.sin(i * 0.5)) * 0.5, -ROOM_D / 2 + 0.35);
      scene.add(f1);
      fairyLights.push(f1);
    }

    // Floating Helium Balloons (standard + heart + star)
    const balloons = [];
    const balloonColors = [0xfbbf24, 0x3b82f6, 0xa855f7, 0xec4899, 0x22d3ee, 0xf87171];
    const spawnBalloon = (x, y, z, col) => {
      const bGroup = new THREE.Group();
      const bMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.2, metalness: 0.3, emissive: col, emissiveIntensity: 0.12 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), bMat);
      bulb.scale.set(1, 1.18, 1);
      bGroup.add(bulb);
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.8, 6), new THREE.MeshBasicMaterial({ color: 0xe5e7eb }));
      str.position.y = -1.1;
      bGroup.add(str);
      bGroup.position.set(x, y, z);
      bGroup.userData = { type: 'balloon', baseY: y, phase: Math.random() * Math.PI * 2, speed: 0.8 + Math.random() * 0.8 };
      bulb.userData = { type: 'balloon', parent: bGroup };
      scene.add(bGroup);
      balloons.push(bGroup);
    };
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const r = 4.6 + (i % 3) * 0.9;
      spawnBalloon(Math.cos(ang) * r, 4.2 + (i % 4) * 1.1, Math.sin(ang) * r, balloonColors[i % balloonColors.length]);
    }

    // -----------------------------------------------------------------------
    // 2. CENTRAL BIRTHDAY TABLE & 3-TIER CAKE
    // -----------------------------------------------------------------------
    const tableGroup = new THREE.Group();
    tableGroup.position.set(0, 0, 0);
    scene.add(tableGroup);

    const clothMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.65, metalness: 0.15 });
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.25, 2.15, 32), clothMat);
    tableTop.position.y = 1.075;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);

    const tableTrim = new THREE.Mesh(
      new THREE.TorusGeometry(2.16, 0.055, 10, 48),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.2 })
    );
    tableTrim.rotation.x = Math.PI / 2;
    tableTrim.position.y = 2.14;
    tableGroup.add(tableTrim);

    // 3-Tier Chocolate Cake
    const cakeMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.45 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18, emissive: 0xd97706, emissiveIntensity: 0.2 });

    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.55, 28), cakeMat);
    tier1.position.y = 2.42;
    tier1.castShadow = true;
    tableGroup.add(tier1);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.5, 28), cakeMat);
    tier2.position.y = 2.94;
    tier2.castShadow = true;
    tableGroup.add(tier2);

    const tier3 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.45, 28), cakeMat);
    tier3.position.y = 3.41;
    tier3.castShadow = true;
    tableGroup.add(tier3);

    // Golden trims
    [2.68, 3.18, 3.63].forEach((y, i) => {
      const r = [0.95, 0.68, 0.42][i];
      const tr = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 8, 32), goldMat);
      tr.rotation.x = Math.PI / 2;
      tr.position.y = y;
      tableGroup.add(tr);
    });

    // Miniature golden crown on top of cake
    const miniCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.2, 12), goldMat);
    miniCrown.position.y = 3.74;
    tableGroup.add(miniCrown);

    // Separable Cake Slice
    const cakeSlice = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 0.95, 0.55, 8, 1, false, 0, Math.PI / 6),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.4 })
    );
    cakeSlice.position.set(0, 2.42, 0);
    tableGroup.add(cakeSlice);

    // Candles & Flames
    const candleFlames = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const c = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.035, 0.28, 8),
        new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x60a5fa : 0xf472b6 })
      );
      c.position.set(Math.cos(a) * 0.3, 3.77, Math.sin(a) * 0.3);
      tableGroup.add(c);

      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xfde047 })
      );
      flame.scale.set(0.7, 1.5, 0.7);
      flame.position.y = 0.2;
      c.add(flame);
      candleFlames.push(flame);
    }

    // Cake Knife
    const knife = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 1.15), goldMat);
    knife.position.set(1.45, 2.2, 0.3);
    knife.rotation.y = 0.4;
    tableGroup.add(knife);

    // Cupcakes around cake
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.1, 0.22, 10),
        new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xf472b6 : 0x60a5fa })
      );
      cup.position.set(Math.cos(a) * 1.6, 2.26, Math.sin(a) * 1.6);
      tableGroup.add(cup);
    }

    // Golden Gym King Trophy (revealed during surprise & finale)
    const trophyGroup = new THREE.Group();
    trophyGroup.position.set(0, 2.2, -3.5);
    const tBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 1.1), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    trophyGroup.add(tBase);
    const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.2, 16), goldMat);
    tStem.position.y = 0.8;
    trophyGroup.add(tStem);
    const tCup = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.3, 1.1, 20), goldMat);
    tCup.position.y = 1.8;
    trophyGroup.add(tCup);
    const tLabelTex = makeTextTexture(THREE, ['KRRISH', 'LEGENDARY GYM KING'], {
      width: 512, height: 140, bg: '#111827', border: '#fbbf24', colors: ['#fde047', '#ffffff'], fontSizes: [44, 28]
    });
    const tLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshBasicMaterial({ map: tLabelTex }));
    tLabel.position.set(0, 2.8, 0);
    trophyGroup.add(tLabel);
    trophyGroup.visible = false;
    scene.add(trophyGroup);

    // -----------------------------------------------------------------------
    // 3. FOUR INTERACTIVE GIFT BOXES
    // -----------------------------------------------------------------------
    const giftBoxes = {};
    const giftConfigs = [
      { key: 'Choco', x: -5.4, z: -4.2, color: 0x92400e },
      { key: 'Juju', x: -3.4, z: -5.2, color: 0x9333ea },
      { key: 'Kalloo', x: 3.4, z: -5.2, color: 0x2563eb },
      { key: 'Butkuu', x: 5.4, z: -4.2, color: 0xdb2777 }
    ];
    giftConfigs.forEach(gc => {
      const gg = new THREE.Group();
      gg.position.set(gc.x, 0, gc.z);
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 1.1), new THREE.MeshStandardMaterial({ color: gc.color, roughness: 0.35 }));
      box.position.y = 0.5;
      box.castShadow = true;
      box.userData = { type: 'gift', key: gc.key };
      gg.add(box);
      const lid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.22, 1.2), goldMat);
      lid.position.y = 1.1;
      lid.userData = { type: 'gift', key: gc.key };
      gg.add(lid);
      const sp = makeNameSprite(THREE, `${gc.key}'s Gift`, '#fde047');
      sp.position.y = 1.85;
      gg.add(sp);
      gg.userData = { lid, opened: false };
      scene.add(gg);
      giftBoxes[gc.key] = gg;
    });

    // -----------------------------------------------------------------------
    // 4. FIVE ARTICULATED 3D CHARACTERS
    // -----------------------------------------------------------------------
    const characters = {};
    const charDefs = [
      { name: 'Krrish', isMale: true, outfitMain: 0x111118, outfitAccent: 0xfbbf24, shoeColor: 0xf8fafc, labelColor: '#fde047', hasCrown: true, hasAura: true, pos: [0, 0, 5.2] },
      { name: 'Choco', isMale: true, outfitMain: 0x5c3317, outfitAccent: 0xfbbf24, shoeColor: 0x1f2937, labelColor: '#f59e0b', prop: 'gift', pos: [-3.2, 0, 1.4] },
      { name: 'Juju', isMale: false, outfitMain: 0x9333ea, outfitAccent: 0xe5e7eb, shoeColor: 0xd8b4fe, labelColor: '#c084fc', prop: 'popper', pos: [-2.4, 0, -2.1] },
      { name: 'Kalloo', isMale: false, outfitMain: 0x1d4ed8, outfitAccent: 0xcbd5e1, shoeColor: 0x93c5fd, labelColor: '#60a5fa', prop: 'bouquet', pos: [2.4, 0, -2.1] },
      { name: 'Butkuu', isMale: false, outfitMain: 0xec4899, outfitAccent: 0xfbbf24, shoeColor: 0xfbcfe8, labelColor: '#f472b6', prop: 'balloon', pos: [3.2, 0, 1.4] }
    ];
    charDefs.forEach(cd => {
      const c = createCharacter(THREE, cd);
      c.position.set(cd.pos[0], cd.pos[1], cd.pos[2]);
      c.userData.rig.homePos.set(cd.pos[0], cd.pos[1], cd.pos[2]);
      c.lookAt(0, 0, 0);
      scene.add(c);
      characters[cd.name] = c;
    });

    // -----------------------------------------------------------------------
    // 5. PARTICLE SYSTEMS (GOLDEN MAGIC + CONFETTI BURSTS)
    // -----------------------------------------------------------------------
    const magicCount = 260;
    const magicGeo = new THREE.BufferGeometry();
    const magicPos = new Float32Array(magicCount * 3);
    for (let i = 0; i < magicCount; i++) {
      magicPos[i * 3] = (Math.random() - 0.5) * 14;
      magicPos[i * 3 + 1] = Math.random() * 9.5;
      magicPos[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    magicGeo.setAttribute('position', new THREE.BufferAttribute(magicPos, 3));
    const magicParticles = new THREE.Points(
      magicGeo,
      new THREE.PointsMaterial({ color: 0xfde047, size: 0.14, transparent: true, opacity: 0.85 })
    );
    scene.add(magicParticles);

    const confettiPieces = [];
    const launchConfetti = () => {
      const cols = [0xfbbf24, 0xf472b6, 0x60a5fa, 0xa855f7, 0x34d399, 0xf87171];
      for (let i = 0; i < 65; i++) {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(0.18, 0.12),
          new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide })
        );
        m.position.set((Math.random() - 0.5) * 4, 7.5 + Math.random() * 1.5, (Math.random() - 0.5) * 4);
        m.userData = {
          vx: (Math.random() - 0.5) * 0.08,
          vy: -0.04 - Math.random() * 0.05,
          vz: (Math.random() - 0.5) * 0.08,
          vr: Math.random() * 0.2
        };
        scene.add(m);
        confettiPieces.push(m);
      }
      if (confettiPieces.length > 260) {
        const rm = confettiPieces.splice(0, 65);
        rm.forEach(p => scene.remove(p));
      }
    };

    // -----------------------------------------------------------------------
    // 6. INPUT CONTROLS (WASD, Mouse Orbit, Zoom, Raycast Click)
    // -----------------------------------------------------------------------
    const keys = {};
    const onKeyDown = (e) => { keys[e.code] = true; };
    const onKeyUp = (e) => { keys[e.code] = false; };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let isDragging = false, lastX = 0, lastY = 0;
    let camYaw = 0, camPitch = 0.28, camDist = 11.2;

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!isDragging) return;
      camYaw -= (e.clientX - lastX) * 0.006;
      camPitch = Math.max(0.08, Math.min(1.15, camPitch + (e.clientY - lastY) * 0.005));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerUp = () => { isDragging = false; };
    const onWheel = (e) => {
      camDist = Math.max(4.5, Math.min(14.0, camDist + e.deltaY * 0.008));
    };

    const onClick = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);

      const hits = raycaster.intersectObjects(scene.children, true);
      for (const hit of hits) {
        let obj = hit.object;
        if (obj.userData && obj.userData.type === 'balloon' && obj.userData.parent) {
          obj.userData.parent.visible = false;
          audioRef.current.playSFX('pop');
          launchConfetti();
          return;
        }
        while (obj) {
          if (obj.userData && obj.userData.type === 'gift') {
            handleOpenGift(obj.userData.key);
            return;
          }
          if (obj.userData && obj.userData.type === 'character' && obj.userData.name !== 'Krrish') {
            handleTriggerWish(obj.userData.name);
            return;
          }
          obj = obj.parent;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });
    renderer.domElement.addEventListener('click', onClick);

    // Expose references for UI buttons
    sceneRef.current = {
      renderer, scene, camera, characters, giftBoxes, balloons, tableGroup,
      cakeSlice, candleFlames, trophyGroup, launchConfetti,
      spawnBalloon: () => {
        spawnBalloon(
          (Math.random() - 0.5) * 10,
          1.2,
          (Math.random() - 0.5) * 10,
          balloonColors[Math.floor(Math.random() * balloonColors.length)]
        );
      },
      popOneBalloon: () => {
        const active = balloons.find(b => b.visible);
        if (active) {
          active.visible = false;
          audioRef.current.playSFX('pop');
          launchConfetti();
        }
      }
    };

    // -----------------------------------------------------------------------
    // 7. ANIMATION LOOP
    // -----------------------------------------------------------------------
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      const st = stateSyncRef.current;

      // Door & Room Lights
      doorPivot.rotation.y += ((st.doorOpen ? -Math.PI * 0.55 : 0) - doorPivot.rotation.y) * dt * 4;
      mainGoldLight.intensity += ((st.lightsOn || st.stage !== 'entry' ? 1.45 : 0.25) - mainGoldLight.intensity) * dt * 3;
      spotCake.intensity += ((st.stage === 'cake' ? 2.5 : 0) - spotCake.intensity) * dt * 3;

      // Table slide for Dance Party
      const tableTargetX = st.stage === 'party' && st.discoOn ? -5.0 : 0;
      const tableTargetZ = st.stage === 'party' && st.discoOn ? -4.2 : 0;
      tableGroup.position.x += (tableTargetX - tableGroup.position.x) * dt * 2.5;
      tableGroup.position.z += (tableTargetZ - tableGroup.position.z) * dt * 2.5;

      // Candles & Cake Slice
      candleFlames.forEach((f, idx) => {
        f.visible = st.candlesLit;
        if (st.candlesLit) {
          const s = 0.85 + Math.sin(t * 14 + idx) * 0.2;
          f.scale.set(0.7, 1.4 * s, 0.7);
        }
      });
      cakeSlice.position.z += ((st.cakeCut ? 1.25 : 0) - cakeSlice.position.z) * dt * 4;
      cakeSlice.position.y += ((st.cakeCut ? 2.52 : 2.42) - cakeSlice.position.y) * dt * 4;

      // Disco Ball, RGB Lights & Floor Tiles
      discoGroup.rotation.y += dt * (st.discoOn ? 1.8 : 0.35);
      discoLights.forEach((dl, i) => {
        dl.intensity = st.discoOn ? 1.4 + Math.sin(t * 6 + i * 1.5) * 0.6 : 0;
        dl.position.x = Math.cos(t * 1.2 + (i * Math.PI) / 2) * 5.2;
        dl.position.z = Math.sin(t * 1.2 + (i * Math.PI) / 2) * 5.2;
      });
      if (st.discoOn) {
        tiles.forEach((tile, i) => {
          const hue = ((t * 0.5) + i * 0.08) % 1;
          tile.material.color.setHSL(hue, 0.9, 0.55);
          tile.material.opacity = 0.38 + Math.sin(t * 8 + i) * 0.12;
        });
        ledMat.color.setHSL((t * 0.3) % 1, 0.9, 0.6);
      } else {
        tiles.forEach(tile => {
          tile.material.color.setHex(0x1e1b4b);
          tile.material.opacity = 0.14;
        });
        ledMat.color.setHex(0x6366f1);
      }

      // Trophy visibility
      trophyGroup.visible = st.gymKing || st.stage === 'finale';
      if (trophyGroup.visible) {
        trophyGroup.rotation.y = Math.sin(t * 0.8) * 0.4;
      }

      // Gift lid animation
      Object.values(giftBoxes).forEach(gb => {
        const targetLidY = gb.userData.opened ? 1.85 : 1.1;
        gb.userData.lid.position.y += (targetLidY - gb.userData.lid.position.y) * dt * 4;
        gb.userData.lid.rotation.x += ((gb.userData.opened ? -0.9 : 0) - gb.userData.lid.rotation.x) * dt * 4;
      });

      // Balloons float
      balloons.forEach(b => {
        if (!b.visible) return;
        b.position.y = Math.min(8.8, b.userData.baseY + Math.sin(t * b.userData.speed + b.userData.phase) * 0.25);
        b.rotation.y = Math.sin(t * 0.5 + b.userData.phase) * 0.2;
      });

      // Magic Particles drift
      const mp = magicParticles.geometry.attributes.position.array;
      for (let i = 0; i < magicCount; i++) {
        mp[i * 3 + 1] += dt * 0.35;
        if (mp[i * 3 + 1] > 9.5) mp[i * 3 + 1] = 0.2;
      }
      magicParticles.geometry.attributes.position.needsUpdate = true;

      // Confetti Physics
      for (let i = confettiPieces.length - 1; i >= 0; i--) {
        const p = confettiPieces[i];
        p.position.x += p.userData.vx;
        p.position.y += p.userData.vy;
        p.position.z += p.userData.vz;
        p.rotation.x += p.userData.vr;
        p.rotation.y += p.userData.vr;
        if (p.position.y < 0.08) {
          p.position.y = 0.08;
          p.userData.vy = 0;
          p.userData.vx *= 0.85;
          p.userData.vz *= 0.85;
        }
      }

      // Krrish User Movement (WASD / Arrow / Joystick)
      const krrish = characters.Krrish;
      let moveX = joyRef.current.x;
      let moveZ = joyRef.current.y;
      if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;

      if ((Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05) && st.stage !== 'intro') {
        const speed = 4.2 * dt;
        const len = Math.hypot(moveX, moveZ);
        const nx = krrish.position.x + (moveX / len) * speed;
        const nz = krrish.position.z + (moveZ / len) * speed;
        // Room boundary clamp + table collision
        const clampedX = Math.max(-6.4, Math.min(6.4, nx));
        const clampedZ = Math.max(-6.4, Math.min(6.4, nz));
        const distTable = Math.hypot(clampedX - tableGroup.position.x, clampedZ - tableGroup.position.z);
        if (distTable > 2.65) {
          krrish.position.x = clampedX;
          krrish.position.z = clampedZ;
        }
        krrish.rotation.y = Math.atan2(moveX, moveZ);
      }

      // Character Animations
      Object.entries(characters).forEach(([name, c], idx) => {
        const rig = c.userData.rig;
        const isDancing = st.stage === 'party' && st.discoOn;
        const blink = Math.sin(t * 2.5 + idx) > 0.96 ? 0.15 : 1;
        rig.leftEye.eye.scale.y = blink;
        rig.rightEye.eye.scale.y = blink;

        // Dumbbells for Krrish
        if (rig.dumbbells.length) {
          rig.dumbbells.forEach(d => { d.visible = st.gymKing; });
        }
        if (rig.auraRing) {
          rig.auraRing.rotation.z = t * 1.4;
          rig.auraRing.scale.setScalar(st.gymKing ? 1.35 + Math.sin(t * 6) * 0.1 : 1.0);
        }

        if (isDancing) {
          const bpm = 7.5 + (st.danceIdx % 3);
          const bounce = Math.abs(Math.sin(t * bpm + idx * 0.4)) * 0.22;
          c.position.y = bounce;
          rig.leftArm.pivot.rotation.z = -0.7 - Math.sin(t * bpm + idx) * 0.65;
          rig.rightArm.pivot.rotation.z = 0.7 + Math.sin(t * bpm + idx) * 0.65;
          rig.leftArm.pivot.rotation.x = Math.cos(t * bpm) * 0.5;
          rig.rightArm.pivot.rotation.x = -Math.cos(t * bpm) * 0.5;
          rig.torsoGroup.rotation.y = Math.sin(t * bpm * 0.5) * 0.25;
        } else if (name === 'Krrish' && st.gymKing) {
          rig.leftArm.pivot.rotation.z = -1.45;
          rig.rightArm.pivot.rotation.z = 1.45;
          rig.leftArm.elbow.rotation.z = 1.1;
          rig.rightArm.elbow.rotation.z = -1.1;
          c.position.y = Math.sin(t * 3) * 0.04;
        } else if (st.stage === 'finale' || st.stage === 'cake') {
          rig.leftArm.pivot.rotation.z = -0.25;
          rig.rightArm.pivot.rotation.z = 2.1 + Math.sin(t * 6 + idx) * 0.35;
          c.position.y = Math.abs(Math.sin(t * 2 + idx)) * 0.05;
        } else {
          // Natural idle sway
          c.position.y = Math.sin(t * 1.8 + idx) * 0.03;
          rig.leftArm.pivot.rotation.z = -0.18 + Math.sin(t * 1.4 + idx) * 0.06;
          rig.rightArm.pivot.rotation.z = 0.18 - Math.sin(t * 1.4 + idx) * 0.06;
          rig.leftArm.elbow.rotation.z = 0;
          rig.rightArm.elbow.rotation.z = 0;
          rig.torsoGroup.rotation.y = Math.sin(t * 0.8 + idx) * 0.06;
        }
      });

      // Camera Modes
      if (st.cameraIdx === 1) {
        // First-Person from Krrish
        camera.position.set(krrish.position.x, krrish.position.y + 3.05, krrish.position.z + 0.35);
        camera.lookAt(
          krrish.position.x - Math.sin(camYaw) * 5,
          krrish.position.y + 2.8,
          krrish.position.z - Math.cos(camYaw) * 5
        );
      } else if (st.cameraIdx === 2 || st.stage === 'intro' || st.stage === 'finale') {
        // Cinematic Orbit
        const orbitAngle = t * 0.28 + camYaw;
        camera.position.set(Math.sin(orbitAngle) * camDist, 4.6 + Math.sin(t * 0.4) * 0.5, Math.cos(orbitAngle) * camDist);
        camera.lookAt(0, 2.5, 0);
      } else {
        // Third-Person Interactive Orbit
        camera.position.set(
          Math.sin(camYaw) * Math.cos(camPitch) * camDist,
          Math.max(1.5, Math.sin(camPitch) * camDist + 1.8),
          Math.cos(camYaw) * Math.cos(camPitch) * camDist
        );
        camera.lookAt(0, 2.4, 0);
      }

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.dispose();
    };
  }, [threeReady]);

  // -------------------------------------------------------------------------
  // INTERACTION HANDLERS
  // -------------------------------------------------------------------------
  const startExperience = () => {
    audioRef.current.init();
    audioRef.current.playSFX('door');
    audioRef.current.playTrack('Celebration');
    setStage('entry');
    stateSyncRef.current.doorOpen = true;
    showBanner('SURPRISE! HAPPY BIRTHDAY KRRISH! 🎉', 4500);

    setTimeout(() => {
      stateSyncRef.current.lightsOn = true;
      audioRef.current.playSFX('cheer');
      if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
      if (sceneRef.current.characters) {
        sceneRef.current.characters.Krrish.position.set(0, 0, 3.2);
      }
      setStage('party');
    }, 1800);
  };

  const handleTriggerWish = (charName) => {
    const w = WISHES[charName];
    if (!w) return;
    audioRef.current.playSFX('click');
    setActiveWish(w);
    speakWish(w.text);
  };

  const handleOpenGift = (key) => {
    const w = WISHES[key];
    if (!w) return;
    if (sceneRef.current.giftBoxes?.[key]) {
      sceneRef.current.giftBoxes[key].userData.opened = true;
    }
    audioRef.current.playSFX('gift');
    if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
    setGiftModal({ name: key, message: w.giftMsg, color: w.color });
    setOpenedGifts(prev => {
      const next = { ...prev, [key]: true };
      if (Object.keys(next).length === 4) {
        showBanner('ALL 4 GIFTS OPENED! GRAND SURPRISE UNLOCKED! ✨', 5000);
      }
      return next;
    });
  };

  const startCakeCeremony = () => {
    audioRef.current.playSFX('click');
    audioRef.current.playTrack('Birthday');
    setStage('cake');
    setDiscoOn(false);
    setCakePrompt(true);
    showBanner('Close your eyes and make a special wish... 🎂', 5000);
  };

  const blowCandles = () => {
    audioRef.current.playSFX('cheer');
    setCandlesLit(false);
    if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
    showBanner('WISH GRANTED! HAPPY BIRTHDAY KRRISH! ✨', 4000);
  };

  const cutCake = () => {
    audioRef.current.playSFX('gift');
    setCakeCut(true);
    if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
    showBanner('Cake cut! Sharing slices with Choco, Juju, Kalloo & Butkuu! 🍰', 4500);
  };

  const startDanceParty = () => {
    audioRef.current.playSFX('cheer');
    audioRef.current.playTrack('Bollywood');
    setMusicIdx(3);
    setStage('party');
    setDiscoOn(true);
    showBanner("IT'S PARTY TIME! DANCE FLOOR ACTIVATED! 🪩", 4000);
  };

  const cycleMusic = () => {
    const next = (musicIdx + 1) % MUSIC_TRACKS.length;
    setMusicIdx(next);
    audioRef.current.playTrack(MUSIC_TRACKS[next]);
    showBanner(`Music: ${MUSIC_TRACKS[next]}`, 2000);
  };

  const cycleDance = () => {
    const next = (danceIdx + 1) % DANCE_STYLES.length;
    setDanceIdx(next);
    if (!discoOn) setDiscoOn(true);
    showBanner(`Dance Style: ${DANCE_STYLES[next]}`, 2000);
  };

  const cycleFormation = () => {
    const next = (formationIdx + 1) % FORMATIONS.length;
    setFormationIdx(next);
    showBanner(`Formation: ${FORMATIONS[next]}`, 2000);
  };

  const triggerGymKing = () => {
    audioRef.current.playSFX('trophy');
    stateSyncRef.current.gymKing = true;
    if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
    showBanner('THE LEGENDARY GYM KING HAS ARRIVED! 💪👑', 5000);
  };

  const takeGroupPhoto = () => {
    audioRef.current.playSFX('click');
    setCountdown(3);
    let c = 3;
    const iv = setInterval(() => {
      c -= 1;
      setCountdown(c);
      if (c === 0) {
        clearInterval(iv);
        audioRef.current.playSFX('flash');
        if (sceneRef.current.renderer) {
          try {
            const url = sceneRef.current.renderer.domElement.toDataURL('image/png');
            setPhotoData(url);
          } catch (_) {}
        }
      }
    }, 850);
  };

  const triggerFinale = () => {
    audioRef.current.playTrack('Finale');
    setDiscoOn(false);
    setStage('finale');
    if (sceneRef.current.launchConfetti) sceneRef.current.launchConfetti();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const replayAll = () => {
    audioRef.current.stopTrack();
    setCandlesLit(true);
    setCakeCut(false);
    setDiscoOn(false);
    setOpenedGifts({});
    stateSyncRef.current.gymKing = false;
    stateSyncRef.current.doorOpen = false;
    Object.values(sceneRef.current.giftBoxes || {}).forEach(gb => { gb.userData.opened = false; });
    setStage('intro');
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#070514] text-white font-sans select-none">
      {/* 3D CANVAS MOUNT */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full" />

      {/* LOADING ERROR FALLBACK */}
      {loadError && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/90 p-6 text-center">
          <p className="text-amber-300 text-lg">{loadError}</p>
        </div>
      )}

      {/* MAGICAL OPENING SCREEN */}
      {stage === 'intro' && (
        <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-gradient-to-b from-[#060411]/95 via-[#0d0720]/90 to-[#060411]/95 backdrop-blur-sm p-6 text-center">
          <div className="space-y-4 max-w-2xl">
            {INTRO_LINES.map((line, i) => (
              <p
                key={i}
                className={`transition-all duration-1000 ${
                  introStep >= i + 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                } ${
                  i === 3
                    ? 'text-5xl sm:text-7xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-500 drop-shadow-[0_0_25px_rgba(251,191,36,0.7)] pt-2'
                    : 'text-lg sm:text-2xl text-indigo-100/90 font-light tracking-wide'
                }`}
              >
                {line}
              </p>
            ))}
          </div>

          <button
            onClick={startExperience}
            className="mt-10 px-8 py-4 rounded-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 text-black font-black tracking-wider text-sm sm:text-base shadow-[0_0_40px_rgba(251,191,36,0.6)] hover:scale-105 active:scale-95 transition-transform flex items-center gap-3 cursor-pointer"
          >
            <Sparkles className="w-5 h-5" />
            ENTER YOUR BIRTHDAY WORLD
          </button>
          <p className="mt-4 text-xs text-amber-200/60 tracking-widest uppercase">
            31 December • Exclusive 3D Celebration
          </p>
        </div>
      )}

      {/* TOP BANNER NOTIFICATION */}
      {banner && stage !== 'intro' && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 px-6 py-2.5 rounded-full bg-black/70 border border-amber-400/60 backdrop-blur-md shadow-[0_0_25px_rgba(251,191,36,0.35)] text-center max-w-[90vw]">
          <span className="text-amber-300 font-bold text-xs sm:text-sm tracking-wide">{banner}</span>
        </div>
      )}

      {/* COUNTDOWN OVERLAY */}
      {countdown > 0 && (
        <div className="absolute inset-0 z-40 flex items-center justify-center pointer-events-none">
          <div className="text-9xl font-black text-amber-300 drop-shadow-[0_0_40px_rgba(251,191,36,0.9)] animate-pulse">
            {countdown}
          </div>
        </div>
      )}

      {/* PERSONALIZED WISH SPEECH BUBBLE */}
      {activeWish && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-md p-4 rounded-2xl bg-slate-950/90 border border-amber-400/50 backdrop-blur-xl shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: activeWish.color }}>
                {activeWish.name} says:
              </span>
              <p className="mt-1 text-sm sm:text-base text-white leading-relaxed">“{activeWish.text}”</p>
            </div>
            <button onClick={() => setActiveWish(null)} className="text-white/60 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* GIFT OPENED MODAL */}
      {giftModal && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm p-6 rounded-3xl bg-slate-950/95 border border-amber-400/60 shadow-[0_0_50px_rgba(251,191,36,0.3)] text-center">
            <Gift className="w-12 h-12 mx-auto mb-3 text-amber-400" />
            <h3 className="text-xl font-black text-amber-300">{giftModal.name}’s Gift Opened!</h3>
            <p className="mt-2 text-sm text-indigo-100 leading-relaxed">{giftModal.message}</p>
            <button
              onClick={() => setGiftModal(null)}
              className="mt-5 px-6 py-2.5 rounded-full bg-amber-400 text-black font-bold text-sm hover:bg-amber-300"
            >
              Awesome!
            </button>
          </div>
        </div>
      )}

      {/* GROUP PHOTO FRAME MODAL */}
      {photoData && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="w-full max-w-xl p-4 rounded-3xl bg-gradient-to-b from-amber-500/20 to-slate-950 border-2 border-amber-400 shadow-[0_0_60px_rgba(251,191,36,0.4)] text-center">
            <h3 className="text-lg font-black text-amber-300 mb-3 tracking-wide">
              KRRISH’S BIRTHDAY — 31 DECEMBER
            </h3>
            <img src={photoData} alt="Group Celebration" className="w-full rounded-2xl border border-amber-300/50" />
            <div className="mt-4 flex items-center justify-center gap-3">
              <a
                href={photoData}
                download="krrish-birthday-photo.png"
                className="px-5 py-2.5 rounded-full bg-amber-400 text-black font-bold text-sm flex items-center gap-2 hover:bg-amber-300"
              >
                <Download className="w-4 h-4" /> Save Photo
              </a>
              <button
                onClick={() => setPhotoData(null)}
                className="px-5 py-2.5 rounded-full bg-white/10 text-white font-semibold text-sm hover:bg-white/20"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EMOTIONAL GRAND FINALE OVERLAY */}
      {stage === 'finale' && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-gradient-to-t from-black/85 via-black/45 to-black/75 p-6 text-center pointer-events-auto">
          <div className="max-w-2xl space-y-2.5">
            {FINALE_LINES.map((line, i) => (
              <p
                key={i}
                className={`transition-all duration-1000 ${
                  finaleStep >= i + 1 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
                } ${
                  line === 'HAPPY BIRTHDAY KRRISH'
                    ? 'text-3xl sm:text-5xl font-black text-amber-300 drop-shadow-[0_0_25px_rgba(251,191,36,0.8)] pt-2'
                    : line === 'CHOCO • JUJU • KALLOO • BUTKUU'
                    ? 'text-sm sm:text-base font-bold tracking-[0.25em] text-purple-300 pt-2'
                    : 'text-sm sm:text-lg text-white/90'
                }`}
              >
                {line}
              </p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={replayAll}
              className="px-6 py-3 rounded-full bg-amber-400 text-black font-black text-xs sm:text-sm tracking-wider hover:scale-105 transition flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" /> REPLAY THE MAGIC
            </button>
            <button
              onClick={() => setStage('party')}
              className="px-6 py-3 rounded-full bg-white/15 border border-white/30 text-white font-bold text-xs sm:text-sm tracking-wider hover:bg-white/25 transition"
            >
              EXPLORE THE PARTY AGAIN
            </button>
          </div>
        </div>
      )}

      {/* FLOATING GLASSMORPHISM CONTROL PANEL */}
      {stage !== 'intro' && (
        <div className="absolute right-3 top-3 z-30 w-64 max-w-[82vw] rounded-2xl bg-slate-950/75 border border-amber-400/30 backdrop-blur-xl shadow-2xl overflow-hidden">
          <button
            onClick={() => setPanelOpen(o => !o)}
            className="w-full px-4 py-2.5 flex items-center justify-between bg-amber-500/10 border-b border-white/10 text-xs font-bold tracking-widest text-amber-300 uppercase"
          >
            <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Party Controls</span>
            {panelOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {panelOpen && (
            <div className="p-3 space-y-2.5 max-h-[75vh] overflow-y-auto text-[11px]">
              {/* Primary Stages */}
              <div className="grid grid-cols-2 gap-1.5">
                <button onClick={startCakeCeremony} className="p-2 rounded-xl bg-amber-500/20 border border-amber-400/40 hover:bg-amber-500/35 flex items-center gap-1.5 font-semibold">
                  <Cake className="w-3.5 h-3.5 text-amber-300" /> Cake Time
                </button>
                <button onClick={startDanceParty} className="p-2 rounded-xl bg-purple-500/20 border border-purple-400/40 hover:bg-purple-500/35 flex items-center gap-1.5 font-semibold">
                  <PartyPopper className="w-3.5 h-3.5 text-purple-300" /> Dance Party
                </button>
                <button onClick={blowCandles} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5 text-orange-400" /> Blow Candles
                </button>
                <button onClick={cutCake} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Cake className="w-3.5 h-3.5 text-pink-300" /> Cut Cake
                </button>
              </div>

              {/* Friends Wishes */}
              <div className="pt-1 border-t border-white/10">
                <p className="text-[10px] text-white/50 uppercase mb-1.5 flex items-center gap-1">
                  <MessageCircle className="w-3 h-3" /> Wishes & Gifts
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {Object.keys(WISHES).map(name => (
                    <button
                      key={name}
                      onClick={() => handleTriggerWish(name)}
                      className="px-2 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-amber-400/20 text-left font-medium"
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Special Surprises & FX */}
              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10">
                <button onClick={triggerGymKing} className="p-2 rounded-xl bg-yellow-500/20 border border-yellow-400/40 hover:bg-yellow-500/30 flex items-center gap-1.5 font-bold text-yellow-200">
                  <Dumbbell className="w-3.5 h-3.5" /> Gym King
                </button>
                <button onClick={() => handleOpenGift(Object.keys(WISHES).find(k => !openedGifts[k]) || 'Choco')} className="p-2 rounded-xl bg-pink-500/15 border border-pink-400/30 hover:bg-pink-500/30 flex items-center gap-1.5">
                  <Gift className="w-3.5 h-3.5 text-pink-300" /> Open Gift
                </button>
                <button onClick={cycleMusic} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-cyan-300" /> {MUSIC_TRACKS[musicIdx]}
                </button>
                <button onClick={cycleDance} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-300" /> {DANCE_STYLES[danceIdx]}
                </button>
                <button onClick={() => setDiscoOn(d => !d)} className={`p-2 rounded-xl border flex items-center gap-1.5 ${discoOn ? 'bg-indigo-500/40 border-indigo-300' : 'bg-white/5 border-white/15'}`}>
                  <Star className="w-3.5 h-3.5" /> Disco {discoOn ? 'ON' : 'OFF'}
                </button>
                <button onClick={cycleFormation} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> {FORMATIONS[formationIdx].split(' ')[0]}
                </button>
                <button onClick={() => sceneRef.current.spawnBalloon?.()} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose-400" /> +Balloon
                </button>
                <button onClick={() => sceneRef.current.popOneBalloon?.()} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Pop Balloon
                </button>
                <button onClick={() => { audioRef.current.playSFX('confetti'); sceneRef.current.launchConfetti?.(); }} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <PartyPopper className="w-3.5 h-3.5" /> Confetti
                </button>
                <button onClick={() => setCameraIdx(c => (c + 1) % CAMERA_MODES.length)} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-blue-300" /> Cam
                </button>
              </div>

              {/* Photo, Finale & Utility */}
              <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-white/10">
                <button onClick={takeGroupPhoto} className="p-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 hover:bg-emerald-500/35 flex items-center gap-1.5 font-semibold">
                  <Camera className="w-3.5 h-3.5 text-emerald-300" /> Group Photo
                </button>
                <button onClick={triggerFinale} className="p-2 rounded-xl bg-amber-500/25 border border-amber-300/50 hover:bg-amber-500/40 flex items-center gap-1.5 font-semibold">
                  <Trophy className="w-3.5 h-3.5 text-amber-300" /> Grand Finale
                </button>
                <button onClick={toggleFullscreen} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />} Screen
                </button>
                <button onClick={replayAll} className="p-2 rounded-xl bg-white/5 border border-white/15 hover:bg-white/15 flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5" /> Replay
                </button>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2 pt-1.5 border-t border-white/10">
                <button
                  onClick={() => {
                    const m = !muted;
                    setMuted(m);
                    audioRef.current.setMuted(m);
                  }}
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-amber-300" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setVolume(v);
                    audioRef.current.setVolume(v);
                  }}
                  className="w-full accent-amber-400 cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* BOTTOM LEFT HINT */}
      {stage !== 'intro' && (
        <div className="absolute left-3 bottom-3 z-20 px-3 py-1.5 rounded-full bg-black/55 border border-white/15 backdrop-blur-md text-[11px] text-white/75 hidden sm:block">
          WASD / Arrows: Move Krrish • Drag: Orbit • Scroll: Zoom • Click friends, gifts or balloons!
        </div>
      )}
    </div>
  );
}