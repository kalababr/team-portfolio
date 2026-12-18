'use client'

import * as THREE from 'three'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, useTexture } from '@react-three/drei'
import {
  BallCollider,
  CuboidCollider,
  Physics,
  RigidBody,
  useRopeJoint,
  useSphericalJoint,
} from '@react-three/rapier'

// ---------- tweak these ----------
const S = 1.5 // badge size (was 1.5)
const CARD_W = 1.4 * S
const CARD_H = 2.36 * S
const CLIP = 1.3 * S // card center -> strap attach point
const SEG = 1.55 // rope segment length (3 segments)
const CENTER_Y = 0.4// where the card hangs (was 0.4)
const ANCHOR_Y = CENTER_Y + 3 * SEG + CLIP
const STRAP_W = 0.5 // strap width
const STRAP_REPEAT = 2.3 // how many times the strap texture repeats
const N = 32 // strap smoothness
// ---------------------------------

function makeStrapTexture() {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = '#D9FF3A'
  g.fillRect(0, 0, 128, 512)

  // stitched edges
  g.strokeStyle = 'rgba(0,0,0,0.28)'
  g.lineWidth = 3
  g.setLineDash([10, 8])
  g.beginPath()
  g.moveTo(10, 0)
  g.lineTo(10, 512)
  g.moveTo(118, 0)
  g.lineTo(118, 512)
  g.stroke()

  // placeholder text along the strap
  g.setLineDash([])
  g.fillStyle = '#111'
  g.font = 'bold 40px sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.translate(64, 256)
  g.rotate(-Math.PI / 2)
  g.fillText('TEAM NAME', 0, 0)

  const t = new THREE.CanvasTexture(c)
  t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function Clasp() {
  const metal = { color: '#cfd3d9', metalness: 1, roughness: 0.25 }
  return (
    // origin = strap attach point, built at base size then scaled by S
    <group position={[0, CLIP, 0]} scale={S}>
      {/* crimp that holds the strap end */}
      <RoundedBox args={[0.38, 0.1, 0.06]} radius={0.02} smoothness={4}>
        <meshStandardMaterial {...metal} />
      </RoundedBox>
      {/* swivel */}
      <mesh position={[0, -0.09, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.12, 16]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* clasp body */}
      <RoundedBox args={[0.11, 0.2, 0.05]} radius={0.03} smoothness={4} position={[0, -0.21, 0]}>
        <meshStandardMaterial {...metal} />
      </RoundedBox>
      {/* ring through the card slot */}
      <mesh position={[0, -0.3, 0]} rotation={[0, Math.PI / 2.4, 0]}>
        <torusGeometry args={[0.09, 0.022, 16, 32]} />
        <meshStandardMaterial {...metal} />
      </mesh>
    </group>
  )
}

function Band({ maxSpeed = 50, minSpeed = 10 }) {
  const { viewport } = useThree()
  const fixed = useRef<any>(null)
  const j1 = useRef<any>(null)
  const j2 = useRef<any>(null)
  const j3 = useRef<any>(null)
  const card = useRef<any>(null)

  const vec = new THREE.Vector3()
  const ang = new THREE.Vector3()
  const rot = new THREE.Vector3()
  const dir = new THREE.Vector3()
  const tangent = new THREE.Vector3()
  const side = new THREE.Vector3()
  const zAxis = new THREE.Vector3(0, 0, 1)

  const segmentProps: any = {
    type: 'dynamic',
    canSleep: true,
    colliders: false,
    angularDamping: 2,
    linearDamping: 2,
  }

  const texture = useTexture('/badge-front.png')
  const strapTexture = useMemo(() => makeStrapTexture(), [])

  // the strap: a flat ribbon we rebuild every frame from the rope curve
  const ribbon = useMemo(() => {
    const count = (N + 1) * 2
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))

    const normals = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) normals[i * 3 + 2] = 1
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3))

    const uv = new Float32Array(count * 2)
    for (let i = 0; i <= N; i++) {
      const v = (i / N) * STRAP_REPEAT
      uv.set([0, v, 1, v], i * 4)
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))

    const idx: number[] = []
    for (let i = 0; i < N; i++) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    geo.setIndex(idx)
    return geo
  }, [])

  const [curve] = useState(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
      new THREE.Vector3(),
    ])
    c.curveType = 'chordal'
    return c
  })
  const [dragged, drag] = useState<THREE.Vector3 | false>(false)
  const [hovered, hover] = useState(false)

  useRopeJoint(fixed, j1, [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEG])
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], SEG])
  useSphericalJoint(j3, card, [[0, 0, 0], [0, CLIP, 0]])

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = dragged ? 'grabbing' : 'grab'
      return () => {
        document.body.style.cursor = 'auto'
      }
    }
  }, [hovered, dragged])

  useFrame((state, delta) => {
    if (dragged) {
      vec.set(state.pointer.x, state.pointer.y, 0.5).unproject(state.camera)
      dir.copy(vec).sub(state.camera.position).normalize()
      vec.add(dir.multiplyScalar(state.camera.position.length()))
      ;[card, j1, j2, j3, fixed].forEach((ref) => ref.current?.wakeUp())
      const maxX = Math.max(0, viewport.width / 2 - CARD_W / 2)
      const maxY = Math.max(0, viewport.height / 2 - CARD_H / 2)
      card.current?.setNextKinematicTranslation({
        x: THREE.MathUtils.clamp(vec.x - dragged.x, -maxX, maxX),
        y: THREE.MathUtils.clamp(vec.y - dragged.y, -maxY, maxY),
        z: vec.z - dragged.z,
      })
    }

    if (fixed.current && card.current) {
      ;[j1, j2].forEach((ref) => {
        if (!ref.current.lerped) {
          ref.current.lerped = new THREE.Vector3().copy(ref.current.translation())
        }
        const dist = Math.max(0.1, Math.min(1, ref.current.lerped.distanceTo(ref.current.translation())))
        ref.current.lerped.lerp(
          ref.current.translation(),
          delta * (minSpeed + dist * (maxSpeed - minSpeed))
        )
      })

      curve.points[0].copy(j3.current.translation())
      curve.points[1].copy(j2.current.lerped)
      curve.points[2].copy(j1.current.lerped)
      curve.points[3].copy(fixed.current.translation())

      // rebuild the ribbon along the curve
      const pts = curve.getPoints(N)
      const pos = ribbon.attributes.position as THREE.BufferAttribute
      const half = STRAP_W / 2
      for (let i = 0; i <= N; i++) {
        const prev = pts[Math.max(i - 1, 0)]
        const next = pts[Math.min(i + 1, N)]
        tangent.subVectors(next, prev)
        if (tangent.lengthSq() < 1e-8) tangent.set(0, -1, 0)
        tangent.normalize()
        side.crossVectors(tangent, zAxis)
        if (side.lengthSq() < 1e-8) side.set(1, 0, 0)
        side.normalize().multiplyScalar(half)
        const p = pts[i]
        pos.setXYZ(i * 2, p.x - side.x, p.y - side.y, p.z - side.z)
        pos.setXYZ(i * 2 + 1, p.x + side.x, p.y + side.y, p.z + side.z)
      }
      pos.needsUpdate = true

      // stop the card from spinning forever
      ang.copy(card.current.angvel())
      rot.copy(card.current.rotation())
      card.current.setAngvel({ x: ang.x, y: ang.y - rot.y * 0.25, z: ang.z })
    }
  })

  return (
    <>
      {/* anchor sits above the screen. everything spawns bunched up here, then falls */}
      <group position={[0, ANCHOR_Y, 0]}>
        <RigidBody ref={fixed} {...segmentProps} type="fixed" />

        <RigidBody position={[0, -0.05, 0]} ref={j1} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0, -0.1, 0]} ref={j2} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>
        <RigidBody position={[0, -0.15, 0]} ref={j3} {...segmentProps}>
          <BallCollider args={[0.1]} />
        </RigidBody>

        <RigidBody
          position={[0, -0.15 - CLIP, 0]}
          ref={card}
          {...segmentProps}
          type={dragged ? 'kinematicPosition' : 'dynamic'}
        >
          <CuboidCollider args={[CARD_W / 2, CARD_H / 2, 0.02]} mass={0.15} restitution={0.5} />
          <group
            onPointerOver={() => hover(true)}
            onPointerOut={() => hover(false)}
            onPointerUp={(e: any) => {
              e.target.releasePointerCapture(e.pointerId)
              drag(false)
            }}
            onPointerDown={(e: any) => {
              e.target.setPointerCapture(e.pointerId)
              drag(new THREE.Vector3().copy(e.point).sub(vec.copy(card.current.translation())))
            }}
          >
            {/* card body (thickness) */}
            <RoundedBox args={[CARD_W, CARD_H, 0.03]} radius={0.08} smoothness={4}>
              <meshStandardMaterial color="#f4f1e6" roughness={0.6} />
            </RoundedBox>
            {/* front artwork */}
            <mesh position={[0, 0, 0.0165]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshBasicMaterial map={texture} transparent />
            </mesh>
            {/* back (plain for now) */}
            <mesh position={[0, 0, -0.0165]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[CARD_W, CARD_H]} />
              <meshBasicMaterial color="#1a1a1a" />
            </mesh>
            <Clasp />
          </group>
        </RigidBody>
      </group>

      {/* the strap */}
      <mesh geometry={ribbon} frustumCulled={false}>
        <meshStandardMaterial map={strapTexture} side={THREE.DoubleSide} roughness={0.7} />
      </mesh>
    </>
  )
}

function Walls() {
  const { viewport } = useThree()
  const w = viewport.width / 2
  const h = viewport.height / 2
  const t = 1

  return (
    <RigidBody type="fixed" colliders={false} key={`${w}-${h}`}>
      <CuboidCollider args={[t, h + 5, 3]} position={[-w - t, 0, 0]} restitution={0.6} />
      <CuboidCollider args={[t, h + 5, 3]} position={[w + t, 0, 0]} restitution={0.6} />
      <CuboidCollider args={[w + 5, t, 3]} position={[0, -h - t, 0]} restitution={0.6} />
    </RigidBody>
  )
}

export default function Lanyard() {
  return (
    <Canvas
      camera={{ position: [0, 0, 13], fov: 25 }}
      onCreated={({ gl }) => gl.setClearColor(new THREE.Color(0x000000), 0)}
    >
      <ambientLight intensity={Math.PI} />
      <Physics interpolate gravity={[0, -40, 0]} timeStep={1 / 60}>
        <Band />
        <Walls />
      </Physics>
      <Environment blur={0.75}>
        <Lightformer intensity={2} color="white" position={[0, -1, 5]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[-1, -1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={3} color="white" position={[1, 1, 1]} rotation={[0, 0, Math.PI / 3]} scale={[100, 0.1, 1]} />
        <Lightformer intensity={10} color="white" position={[-10, 0, 14]} rotation={[0, Math.PI / 2, Math.PI / 3]} scale={[100, 10, 1]} />
      </Environment>
    </Canvas>
  )
}