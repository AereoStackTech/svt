'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Layers, Pause, Play, RotateCcw, Box } from 'lucide-react';
import type { Model3DType } from '@/src/data/svtCurriculum';

interface Science3DViewerProps {
  modelType: Model3DType;
  captionAr: string;
  captionFr: string;
}

interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeOffset: THREE.Vector3;
}

interface AnimatedModelRig {
  root: THREE.Group;
  explodables: ExplodablePart[];
  update: (elapsed: number, explodeFactor: number) => void;
}

function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext): boolean {
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (!ext) return false;
    const rendererStr = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return false;
  }
}

function buildDnaModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];
  const backboneA: THREE.Vector3[] = [];
  const backboneB: THREE.Vector3[] = [];

  const steps = 32;
  const height = 4.6;
  const radius = 0.85;
  const turns = 2.1;

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 2 * turns;
    const y = (t - 0.5) * height;
    backboneA.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius));
    backboneB.push(
      new THREE.Vector3(
        Math.cos(angle + Math.PI) * radius,
        y,
        Math.sin(angle + Math.PI) * radius
      )
    );
  }

  const strandMatA = new THREE.MeshStandardMaterial({
    color: 0x059669,
    roughness: 0.3,
    metalness: 0.25,
  });
  const strandMatB = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    roughness: 0.3,
    metalness: 0.25,
  });

  const strandGroupA = new THREE.Group();
  const tubeA = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backboneA), 64, 0.095, 10, false),
    strandMatA
  );
  strandGroupA.add(tubeA);
  root.add(strandGroupA);
  explodables.push({
    object: strandGroupA,
    basePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0.45, 0, 0),
  });

  const strandGroupB = new THREE.Group();
  const tubeB = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(backboneB), 64, 0.095, 10, false),
    strandMatB
  );
  strandGroupB.add(tubeB);
  root.add(strandGroupB);
  explodables.push({
    object: strandGroupB,
    basePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(-0.45, 0, 0),
  });

  // Base pair colors: A-T (amber/rose), C-G (teal/violet)
  const pairColors: Array<[number, number]> = [
    [0xf59e0b, 0xf43f5e],
    [0x14b8a6, 0x6366f1],
  ];
  const rungGroup = new THREE.Group();
  const halfCylGeo = new THREE.CylinderGeometry(0.055, 0.055, radius * 0.92, 10);
  const jointGeo = new THREE.SphereGeometry(0.1, 10, 10);
  const jointMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.1 });

  for (let i = 2; i < steps - 1; i += 2) {
    const p1 = backboneA[i];
    const p2 = backboneB[i];
    const mid = p1.clone().add(p2).multiplyScalar(0.5);
    const dir = p2.clone().sub(p1).normalize();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
    const [c1, c2] = pairColors[(i / 2) % 2];

    const half1 = new THREE.Mesh(
      halfCylGeo,
      new THREE.MeshStandardMaterial({ color: c1, roughness: 0.35, metalness: 0.15 })
    );
    half1.position.copy(p1).lerp(mid, 0.5);
    half1.quaternion.copy(quat);
    rungGroup.add(half1);

    const half2 = new THREE.Mesh(
      halfCylGeo,
      new THREE.MeshStandardMaterial({ color: c2, roughness: 0.35, metalness: 0.15 })
    );
    half2.position.copy(p2).lerp(mid, 0.5);
    half2.quaternion.copy(quat);
    rungGroup.add(half2);

    const bondSphere = new THREE.Mesh(jointGeo, jointMat);
    bondSphere.position.copy(mid);
    rungGroup.add(bondSphere);
  }
  root.add(rungGroup);
  root.rotation.z = 0.22;

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      root.rotation.y = elapsed * 0.55;
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildGeologyModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  const layers = [
    { name: 'Socle granitique', color: 0x475569, h: 0.52, y: -1.1, rough: 0.85 },
    { name: 'Grès du Trias', color: 0xb45309, h: 0.45, y: -0.58, rough: 0.78 },
    { name: 'Calcaire jurassique (Ammonites)', color: 0xd6d3d1, h: 0.52, y: -0.06, rough: 0.65 },
    { name: 'Marnes crétacées', color: 0x0f766e, h: 0.44, y: 0.44, rough: 0.72 },
    { name: 'Sol et couvert végétal', color: 0x15803d, h: 0.32, y: 0.86, rough: 0.82 },
  ];

  layers.forEach((layer, idx) => {
    const group = new THREE.Group();
    // Split block into two sides of a normal fault
    const leftMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, layer.h, 2.2),
      new THREE.MeshStandardMaterial({ color: layer.color, roughness: layer.rough, metalness: 0.05 })
    );
    leftMesh.position.set(-0.88, layer.y, 0);
    group.add(leftMesh);

    const rightMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, layer.h, 2.2),
      new THREE.MeshStandardMaterial({ color: layer.color, roughness: layer.rough, metalness: 0.05 })
    );
    rightMesh.position.set(0.88, layer.y - 0.22, 0);
    group.add(rightMesh);

    // Add stratigraphic index fossils in the limestone layer
    if (idx === 2) {
      const fossilMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        roughness: 0.35,
        metalness: 0.4,
      });
      const fossil1 = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.045, 10, 20), fossilMat);
      fossil1.position.set(-0.9, layer.y, 1.13);
      group.add(fossil1);

      const fossil2 = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 10, 20), fossilMat);
      fossil2.position.set(0.85, layer.y - 0.22, 1.13);
      group.add(fossil2);
    }

    // Add small mountain ridge + river channel on top layer
    if (idx === 4) {
      const ridge = new THREE.Mesh(
        new THREE.ConeGeometry(0.55, 0.65, 6),
        new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.85 })
      );
      ridge.position.set(-1.0, layer.y + 0.45, -0.3);
      group.add(ridge);

      const river = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.08, 2.24),
        new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.15, metalness: 0.35 })
      );
      river.position.set(0.4, layer.y + 0.14, 0);
      group.add(river);
    }

    root.add(group);
    explodables.push({
      object: group,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, (idx - 2) * 0.38, 0),
    });
  });

  // Fault plane highlight
  const faultPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.06, 2.8),
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      side: THREE.DoubleSide,
    })
  );
  faultPlane.position.set(0, -0.1, 1.12);
  faultPlane.rotation.z = -0.1;
  root.add(faultPlane);

  root.rotation.x = 0.15;
  root.rotation.y = -0.45;

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      root.rotation.y = -0.45 + Math.sin(elapsed * 0.45) * 0.38;
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildCellModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  // Translucent outer cell membrane (hemisphere cutaway + full translucent shell)
  const membrane = new THREE.Mesh(
    new THREE.SphereGeometry(1.75, 32, 24),
    new THREE.MeshPhysicalMaterial({
      color: 0x10b981,
      roughness: 0.18,
      metalness: 0.05,
      transparent: true,
      opacity: 0.22,
      transmission: 0.35,
    })
  );
  root.add(membrane);
  explodables.push({
    object: membrane,
    basePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0.55, 0),
  });

  // Nucleus + Nucleolus
  const nucleusGroup = new THREE.Group();
  const nucleus = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      roughness: 0.35,
      metalness: 0.15,
      transparent: true,
      opacity: 0.78,
    })
  );
  const nucleolus = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.25 })
  );
  nucleusGroup.add(nucleus, nucleolus);
  nucleusGroup.position.set(-0.2, 0.12, 0);
  root.add(nucleusGroup);
  explodables.push({
    object: nucleusGroup,
    basePos: nucleusGroup.position.clone(),
    explodeOffset: new THREE.Vector3(-0.55, 0.35, 0.2),
  });

  // Mitochondria (3 capsules with golden ATP cristae rings)
  const mitoPositions = [
    new THREE.Vector3(0.88, 0.45, 0.35),
    new THREE.Vector3(0.75, -0.58, -0.45),
    new THREE.Vector3(-0.92, -0.52, 0.5),
  ];

  const atpOrbs: THREE.Mesh[] = [];
  mitoPositions.forEach((pos, idx) => {
    const mitoGroup = new THREE.Group();
    const capsule = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.22, 0.52, 8, 16),
      new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.2 })
    );
    mitoGroup.add(capsule);

    for (let r = -1; r <= 1; r++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.23, 0.028, 8, 18),
        new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.3, metalness: 0.3 })
      );
      ring.position.y = r * 0.16;
      ring.rotation.x = Math.PI / 2;
      mitoGroup.add(ring);
    }

    mitoGroup.position.copy(pos);
    mitoGroup.rotation.set(0.4 * idx, 0.8 * idx, 0.5);
    root.add(mitoGroup);
    explodables.push({
      object: mitoGroup,
      basePos: pos.clone(),
      explodeOffset: pos.clone().normalize().multiplyScalar(0.7),
    });

    // Floating ATP energy sphere near each mitochondrion
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xca8a04,
        emissiveIntensity: 0.6,
        roughness: 0.2,
      })
    );
    orb.position.copy(pos).add(new THREE.Vector3(0.28, 0.22, 0));
    root.add(orb);
    atpOrbs.push(orb);
  });

  // Chloroplast stack (thylakoids)
  const chloroGroup = new THREE.Group();
  for (let d = 0; d < 4; d++) {
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.35, metalness: 0.15 })
    );
    disc.position.y = (d - 1.5) * 0.1;
    chloroGroup.add(disc);
  }
  chloroGroup.position.set(0.25, -0.82, 0.72);
  chloroGroup.rotation.z = 0.35;
  root.add(chloroGroup);
  explodables.push({
    object: chloroGroup,
    basePos: chloroGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.3, -0.55, 0.5),
  });

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      root.rotation.y = elapsed * 0.38;
      atpOrbs.forEach((orb, idx) => {
        orb.position.y += Math.sin(elapsed * 2.5 + idx * 2) * 0.004;
      });
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildAtomModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  // Nucleus cluster (protons + neutrons)
  const nucleus = new THREE.Group();
  const protonMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.28, metalness: 0.25 });
  const neutronMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.35, metalness: 0.3 });
  const nucleonGeo = new THREE.SphereGeometry(0.2, 14, 14);

  const offsets = [
    [0.14, 0.14, 0.14],
    [-0.14, -0.14, 0.14],
    [-0.14, 0.14, -0.14],
    [0.14, -0.14, -0.14],
    [0, 0.24, 0],
    [0, -0.24, 0],
    [0.24, 0, 0],
    [-0.24, 0, 0],
  ];
  offsets.forEach((o, i) => {
    const m = new THREE.Mesh(nucleonGeo, i % 2 === 0 ? protonMat : neutronMat);
    m.position.set(o[0], o[1], o[2]);
    nucleus.add(m);
  });
  root.add(nucleus);

  const orbits: Array<{ group: THREE.Group; electron: THREE.Mesh; radius: number; speed: number; phase: number }> =
    [];
  const orbitSpecs = [
    { radius: 1.25, rx: 0.9, ry: 0.2, speed: 2.0, color: 0x38bdf8 },
    { radius: 1.65, rx: -0.7, ry: 0.9, speed: 1.45, color: 0x10b981 },
    { radius: 2.05, rx: 0.35, ry: -1.1, speed: 1.05, color: 0xf59e0b },
  ];

  orbitSpecs.forEach((spec, idx) => {
    const orbitGroup = new THREE.Group();
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius, 0.022, 10, 64),
      new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.3,
        metalness: 0.5,
        transparent: true,
        opacity: 0.75,
      })
    );
    orbitGroup.add(ring);

    const electron = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 14, 14),
      new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.55,
        roughness: 0.2,
      })
    );
    orbitGroup.add(electron);
    orbitGroup.rotation.set(spec.rx, spec.ry, 0);
    root.add(orbitGroup);

    orbits.push({ group: orbitGroup, electron, radius: spec.radius, speed: spec.speed, phase: idx * 2.1 });
    explodables.push({
      object: orbitGroup,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeOffset: new THREE.Vector3(0, (idx - 1) * 0.45, 0),
    });
  });

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      nucleus.rotation.y = elapsed * 0.6;
      nucleus.rotation.x = elapsed * 0.35;
      for (const orb of orbits) {
        const angle = elapsed * orb.speed + orb.phase;
        orb.electron.position.set(Math.cos(angle) * orb.radius, Math.sin(angle) * orb.radius, 0);
      }
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildWaveModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  // Reference baseline axis
  const axis = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 4.6, 8),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.4, metalness: 0.4 })
  );
  axis.rotation.z = Math.PI / 2;
  root.add(axis);

  // Wavelength marker bar
  const lambdaGroup = new THREE.Group();
  const lambdaBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 0.05, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, roughness: 0.3 })
  );
  lambdaBar.position.set(0, 1.15, 0);
  lambdaGroup.add(lambdaBar);
  root.add(lambdaGroup);
  explodables.push({
    object: lambdaGroup,
    basePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0.45, 0),
  });

  // Animated 3D wave particles (3 parallel rows forming a vibrant wave surface)
  const nodes: Array<{ mesh: THREE.Mesh; x: number; z: number }> = [];
  const sphereGeo = new THREE.SphereGeometry(0.085, 12, 12);

  for (let row = -1; row <= 1; row++) {
    const rowColor = row === 0 ? 0x059669 : row === -1 ? 0x0ea5e9 : 0x14b8a6;
    const mat = new THREE.MeshStandardMaterial({
      color: rowColor,
      roughness: 0.25,
      metalness: 0.25,
    });
    for (let i = 0; i < 24; i++) {
      const x = -2.2 + (i / 23) * 4.4;
      const z = row * 0.55;
      const mesh = new THREE.Mesh(sphereGeo, mat);
      mesh.position.set(x, 0, z);
      root.add(mesh);
      nodes.push({ mesh, x, z });
    }
  }

  root.rotation.y = -0.35;
  root.rotation.x = 0.25;

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      const k = (Math.PI * 2) / 1.5;
      const omega = 3.1;
      for (const n of nodes) {
        const amp = 0.72 + explodeFactor * 0.28;
        n.mesh.position.y = Math.sin(k * n.x - omega * elapsed) * amp;
        n.mesh.position.z = n.z * (1 + explodeFactor * 0.7);
      }
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildCircuitModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  // PCB base board
  const board = new THREE.Mesh(
    new THREE.BoxGeometry(3.8, 0.16, 2.5),
    new THREE.MeshStandardMaterial({ color: 0x064e3b, roughness: 0.65, metalness: 0.15 })
  );
  board.position.y = -0.55;
  root.add(board);

  // Copper loop wire
  const loopPoints = [
    new THREE.Vector3(-1.4, -0.35, -0.8),
    new THREE.Vector3(1.4, -0.35, -0.8),
    new THREE.Vector3(1.4, -0.35, 0.8),
    new THREE.Vector3(-1.4, -0.35, 0.8),
    new THREE.Vector3(-1.4, -0.35, -0.8),
  ];
  const loopCurve = new THREE.CatmullRomCurve3(loopPoints, true, 'catmullrom', 0.08);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(loopCurve, 64, 0.04, 8, true),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.85 })
  );
  root.add(wireMesh);

  // Resistor R (ceramic body + color bands)
  const resistorGroup = new THREE.Group();
  const resBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, 0.85, 16),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.45 })
  );
  resBody.rotation.z = Math.PI / 2;
  resistorGroup.add(resBody);
  [-0.22, 0, 0.22].forEach((bx, i) => {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.185, 0.185, 0.07, 16),
      new THREE.MeshStandardMaterial({ color: [0xef4444, 0x0284c7, 0xd97706][i], roughness: 0.35 })
    );
    band.rotation.z = Math.PI / 2;
    band.position.x = bx;
    resistorGroup.add(band);
  });
  resistorGroup.position.set(0, -0.15, -0.8);
  root.add(resistorGroup);
  explodables.push({
    object: resistorGroup,
    basePos: resistorGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.65, -0.3),
  });

  // Capacitor C (cylinder + dual metallic plates)
  const capGroup = new THREE.Group();
  const capBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 0.82, 20),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3, metalness: 0.45 })
  );
  const capTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.31, 0.31, 0.08, 20),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.85 })
  );
  capTop.position.y = 0.42;
  capGroup.add(capBody, capTop);
  capGroup.position.set(1.4, 0.05, 0);
  root.add(capGroup);
  explodables.push({
    object: capGroup,
    basePos: capGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0.45, 0.65, 0),
  });

  // Inductor coil L (copper helix)
  const coilGroup = new THREE.Group();
  const coilPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const angle = t * Math.PI * 2 * 5;
    coilPts.push(new THREE.Vector3((t - 0.5) * 1.0, Math.cos(angle) * 0.24, Math.sin(angle) * 0.24));
  }
  const coilMesh = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 80, 0.045, 8, false),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.85 })
  );
  coilGroup.add(coilMesh);
  coilGroup.position.set(0, -0.1, 0.8);
  root.add(coilGroup);
  explodables.push({
    object: coilGroup,
    basePos: coilGroup.position.clone(),
    explodeOffset: new THREE.Vector3(0, 0.65, 0.3),
  });

  // Animated current charge pulses traveling around the loop
  const pulses: THREE.Mesh[] = [];
  const pulseGeo = new THREE.SphereGeometry(0.08, 10, 10);
  const pulseMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.7,
  });
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(pulseGeo, pulseMat);
    root.add(p);
    pulses.push(p);
  }

  root.rotation.x = 0.35;
  root.rotation.y = -0.45;

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      root.rotation.y = -0.45 + Math.sin(elapsed * 0.35) * 0.3;
      pulses.forEach((pulse, idx) => {
        const t = (elapsed * 0.22 + idx / pulses.length) % 1;
        pulse.position.copy(loopCurve.getPointAt(t));
      });
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function buildEcosystemModel(): AnimatedModelRig {
  const root = new THREE.Group();
  const explodables: ExplodablePart[] = [];

  // Soil horizons (Bedrock -> Mineral soil -> Humus)
  const horizons = [
    { color: 0x475569, y: -0.95, h: 0.42 },
    { color: 0x92400e, y: -0.54, h: 0.38 },
    { color: 0x3f6212, y: -0.22, h: 0.25 },
  ];
  horizons.forEach((hz, idx) => {
    const block = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 1.65, hz.h, 24),
      new THREE.MeshStandardMaterial({ color: hz.color, roughness: 0.82 })
    );
    block.position.y = hz.y;
    root.add(block);
    explodables.push({
      object: block,
      basePos: block.position.clone(),
      explodeOffset: new THREE.Vector3(0, (idx - 2) * 0.35, 0),
    });
  });

  // Atlas Cedar trees (composite trunk + 3 foliage tiers)
  const treeCoords = [
    { x: -0.55, z: -0.25, s: 1.05 },
    { x: 0.65, z: -0.4, s: 0.85 },
    { x: 0.15, z: 0.62, s: 0.72 },
  ];
  const canopyGroup = new THREE.Group();
  treeCoords.forEach((tc) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08 * tc.s, 0.12 * tc.s, 0.7 * tc.s, 10),
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 })
    );
    trunk.position.y = 0.25 * tc.s;
    tree.add(trunk);

    for (let tier = 0; tier < 3; tier++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry((0.52 - tier * 0.12) * tc.s, 0.48 * tc.s, 8),
        new THREE.MeshStandardMaterial({
          color: tier === 2 ? 0x10b981 : 0x047857,
          roughness: 0.75,
        })
      );
      cone.position.y = (0.58 + tier * 0.3) * tc.s;
      tree.add(cone);
    }
    tree.position.set(tc.x, -0.05, tc.z);
    canopyGroup.add(tree);
  });
  root.add(canopyGroup);
  explodables.push({
    object: canopyGroup,
    basePos: new THREE.Vector3(0, 0, 0),
    explodeOffset: new THREE.Vector3(0, 0.55, 0),
  });

  // Solar energy ray + rising oxygen/energy orbs
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 18, 18),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.65,
      roughness: 0.2,
    })
  );
  sun.position.set(-1.3, 1.45, -0.6);
  root.add(sun);

  const particles: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 10, 10),
      new THREE.MeshStandardMaterial({
        color: i % 2 === 0 ? 0x38bdf8 : 0x34d399,
        emissive: 0x0f766e,
        emissiveIntensity: 0.4,
      })
    );
    p.position.set(Math.cos(i * 1.1) * 0.9, 0.3 + i * 0.15, Math.sin(i * 1.1) * 0.9);
    root.add(p);
    particles.push(p);
  }

  return {
    root,
    explodables,
    update(elapsed, explodeFactor) {
      root.rotation.y = elapsed * 0.32;
      particles.forEach((p, idx) => {
        p.position.y = 0.2 + ((elapsed * 0.35 + idx * 0.18) % 1.3);
      });
      for (const item of explodables) {
        item.object.position.copy(item.basePos).addScaledVector(item.explodeOffset, explodeFactor);
      }
    },
  };
}

function createRigByType(type: Model3DType): AnimatedModelRig {
  switch (type) {
    case 'dna':
      return buildDnaModel();
    case 'geology':
      return buildGeologyModel();
    case 'cell':
      return buildCellModel();
    case 'atom':
      return buildAtomModel();
    case 'wave':
      return buildWaveModel();
    case 'circuit':
      return buildCircuitModel();
    case 'ecosystem':
    default:
      return buildEcosystemModel();
  }
}

export default function Science3DViewer({
  modelType,
  captionAr,
  captionFr,
}: Science3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExploded, setIsExploded] = useState(false);
  const [webglError, setWebglError] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);

  const isPlayingRef = useRef(isPlaying);
  const isExplodedRef = useRef(isExploded);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    isExplodedRef.current = isExploded;
  }, [isExploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      const timer = window.setTimeout(() => setWebglError(true), 0);
      return () => window.clearTimeout(timer);
    }

    const gl = renderer.getContext();
    const isSoftwareGl = detectSoftwareWebGL(gl);
    const width = Math.max(280, container.clientWidth);
    const height = Math.max(240, container.clientHeight);

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1 : 2));
    renderer.setSize(width, height, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');

    // Studio IBL environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.3, 5.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.6;
    controls.maxDistance = 9.5;
    controls.enablePan = false;

    // Three-point warm key + cool fill + rim lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, 3, -4);
    scene.add(rimLight);

    // Subtle scientific grid floor
    const grid = new THREE.GridHelper(8, 16, 0x1e293b, 0x1e293b);
    grid.position.y = -1.7;
    scene.add(grid);

    const rig = createRigByType(modelType);
    scene.add(rig.root);

    const handleResize = () => {
      if (!mountRef.current) return;
      const w = Math.max(280, mountRef.current.clientWidth);
      const h = Math.max(240, mountRef.current.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let rafId = 0;
    let disposed = false;
    let elapsed = 0;
    let lastTime = performance.now();
    let explodeFactor = 0;

    // WebGL2 fence pacing for software renderers (per Three.js guidelines)
    const afterDraw = (next: () => void) => {
      if (!isSoftwareGl) {
        rafId = requestAnimationFrame(next);
        return;
      }
      if (gl instanceof WebGL2RenderingContext) {
        const fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (fence) {
          gl.flush();
          const poll = () => {
            if (disposed) {
              gl.deleteSync(fence);
              return;
            }
            const status = gl.clientWaitSync(fence, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED) {
              gl.deleteSync(fence);
              rafId = requestAnimationFrame(next);
            } else {
              rafId = requestAnimationFrame(poll);
            }
          };
          rafId = requestAnimationFrame(poll);
          return;
        }
      }
      rafId = requestAnimationFrame(next);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (isPlayingRef.current) {
        elapsed += dt;
      }
      const targetExplode = isExplodedRef.current ? 1 : 0;
      explodeFactor += (targetExplode - explodeFactor) * Math.min(1, dt * 6);

      rig.update(elapsed, explodeFactor);
      controls.update();
      renderer.render(scene, camera);
      afterDraw(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      envTarget.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [modelType, resetNonce]);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5 text-white">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-emerald-400" />
          <span className="text-xs font-bold tracking-wide text-emerald-300">
            مجسم علمي ثلاثي الأبعاد تفاعلي (3D)
          </span>
        </div>
        <span className="text-[11px] text-slate-400" dir="ltr">
          Drag to orbit · Scroll to zoom
        </span>
      </div>

      <div className="relative h-64 w-full sm:h-72 lg:h-80">
        {webglError ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-slate-300">
            <Box className="h-10 w-10 text-emerald-400" />
            <p className="text-sm font-bold text-white">{captionAr}</p>
            <p className="text-xs text-slate-400" dir="ltr">
              {captionFr}
            </p>
          </div>
        ) : (
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        )}

        {/* Unified compact bottom control dock (solid dark pill, no backdrop-blur over WebGL) */}
        {!webglError && (
          <div className="pointer-events-auto absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 shadow-lg">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-slate-100 transition hover:bg-emerald-600"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
              <span>{isPlaying ? 'إيقاف' : 'تشغيل'}</span>
            </button>
            <button
              type="button"
              onClick={() => setIsExploded((e) => !e)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                isExploded
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-800 text-slate-100 hover:bg-slate-700'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isExploded ? 'تجميع' : 'تفكيك'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setIsExploded(false);
                setIsPlaying(true);
                setResetNonce((n) => n + 1);
              }}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-xs font-bold text-slate-200 transition hover:bg-slate-700"
              aria-label="إعادة ضبط الزاوية"
              title="إعادة ضبط الزاوية"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-0.5 border-t border-slate-800 bg-slate-900 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs font-bold text-slate-100">{captionAr}</p>
        <p className="text-[11px] font-medium text-slate-400" dir="ltr">
          {captionFr}
        </p>
      </div>
    </div>
  );
}
