import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import type { Analysis } from './lib/decisions'

export type UniverseSelection =
  | { type: 'central' }
  | { type: 'path'; path: number }
  | { type: 'future'; path: number; future: number }

type Props = { analysis: Analysis; onSelect: (selection: UniverseSelection) => void; selected: UniverseSelection | null }
type XRNavigator = Navigator & { xr?: { isSessionSupported: (mode: string) => Promise<boolean>; requestSession: (mode: string, options?: object) => Promise<XRSession> } }
export default function FutureUniverse({ analysis, onSelect, selected }: Props) {
  const host = useRef<HTMLDivElement>(null), [support, setSupport] = useState({ ar: false, vr: false }), sessionRef = useRef<THREE.WebGLRenderer | null>(null)
  useEffect(() => { const xr = (navigator as XRNavigator).xr; if (xr) void Promise.all([xr.isSessionSupported('immersive-ar').catch(() => false), xr.isSessionSupported('immersive-vr').catch(() => false)]).then(([ar, vr]) => setSupport({ ar, vr })) }, [])
  useEffect(() => {
    const el = host.current; if (!el) return
    const scene = new THREE.Scene(); scene.background = null
    const camera = new THREE.PerspectiveCamera(50, el.clientWidth / 300, .1, 100); camera.position.set(0, 2.7, 8)
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); renderer.setClearColor('#080d18', 1); sessionRef.current = renderer; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7)); renderer.setSize(el.clientWidth, 300); renderer.xr.enabled = true; el.replaceChildren(renderer.domElement)
    scene.add(new THREE.AmbientLight(0x8aa6ff, 1.5)); const light = new THREE.PointLight(0x738cff, 35); light.position.set(0, 4, 4); scene.add(light)
    const controls = new OrbitControls(camera, renderer.domElement); controls.enableDamping = true; controls.minDistance = 4; controls.maxDistance = 13
    const material = (color: number) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: .3, roughness: .3 })
    const nodes: Array<{ mesh: THREE.Mesh; pick: UniverseSelection }> = []
    const central = new THREE.Mesh(new THREE.IcosahedronGeometry(.36, 1), material(0x6b8dff)); central.position.set(0, 0, 0); central.userData.pick = { type: 'central' }; scene.add(central); nodes.push({ mesh: central, pick: { type: 'central' } })
    const pathColors = [0x5baeff, 0xa68aff, 0x55d5b1]
    analysis.paths.forEach((path, p) => { const angle = (p / 3) * Math.PI * 2 - Math.PI / 2, px = Math.cos(angle) * 2.0, pz = Math.sin(angle) * 2.0
      const branch = new THREE.Mesh(new THREE.SphereGeometry(.28, 16, 12), material(pathColors[p])); branch.position.set(px, 0, pz); branch.userData.pick = { type: 'path', path: p }; scene.add(branch); nodes.push({ mesh: branch, pick: { type: 'path', path: p } }); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), branch.position]), new THREE.LineBasicMaterial({ color: pathColors[p], transparent: true, opacity: .65 })))
      path.futures.forEach((future, f) => { const radius = 3.4, a = angle + (f - 1) * .37, mesh = new THREE.Mesh(new THREE.SphereGeometry(selected?.type === 'future' && selected.path === p && selected.future === f ? .42 : .38, 14, 10), material([0x55d5b1, 0x6b8dff, 0xff6f8c][f])); mesh.name = future.title; mesh.position.set(Math.cos(a) * radius, (f - 1) * .55, Math.sin(a) * radius); mesh.userData.pick = { type: 'future', path: p, future: f }; scene.add(mesh); nodes.push({ mesh, pick: { type: 'future', path: p, future: f } }); scene.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([branch.position, mesh.position]), new THREE.LineBasicMaterial({ color: pathColors[p], transparent: true, opacity: .32 }))) })
    })
    const ray = new THREE.Raycaster()
const point = new THREE.Vector2()
let pointerDown: { x: number; y: number } | null = null

const handlePointerDown = (event: PointerEvent) => {
  console.log('3D POINTER DOWN')
  pointerDown = { x: event.clientX, y: event.clientY }
}
const handlePointerUp = (event: PointerEvent) => {
  if (!pointerDown) return
  const distance = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y)
  pointerDown = null
  if (distance > 5) return

  const rect = renderer.domElement.getBoundingClientRect()
  point.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1
  )
  camera.updateMatrixWorld()
scene.updateMatrixWorld(true)
ray.setFromCamera(point, camera)
const hit = ray.intersectObjects(nodes.map(n => n.mesh), false)[0]
  if (hit) {
    const selectedNode = nodes.find(n => n.mesh === hit.object)
    if (selectedNode) onSelect(selectedNode.pick)
  }
}

renderer.domElement.addEventListener('pointerdown', handlePointerDown)
renderer.domElement.addEventListener('pointerup', handlePointerUp)
    let frame = 0; renderer.setAnimationLoop(() => { controls.update(); frame++; if (frame % 2 === 0) renderer.render(scene, camera) })
    const resize = () => { camera.aspect = el.clientWidth / 300; camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth, 300) }; window.addEventListener('resize', resize)
    return () => { window.removeEventListener('resize', resize); renderer.domElement.removeEventListener('pointerdown', handlePointerDown); renderer.domElement.removeEventListener('pointerup',handlePointerUp); renderer.setAnimationLoop(null); controls.dispose(); renderer.dispose(); scene.traverse(o => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()) } }); el.replaceChildren() }
  }, [analysis, onSelect])
  async function enter(mode: 'immersive-ar' | 'immersive-vr') { const xr = (navigator as XRNavigator).xr; const renderer = sessionRef.current; if (!xr || !renderer) return; try { const session = await xr.requestSession(mode, mode === 'immersive-ar' ? { requiredFeatures: ['local-floor'], optionalFeatures: ['dom-overlay'], domOverlay: { root: host.current } } : { optionalFeatures: ['local-floor'] }); renderer.setClearAlpha(mode === 'immersive-ar' ? 0 : 1); session.addEventListener('end', () => renderer.setClearAlpha(1), { once: true }); await renderer.xr.setSession(session) } catch { renderer.setClearAlpha(1); setSupport(mode === 'immersive-ar' ? { ...support, ar: false } : { ...support, vr: false }) } }
  return <div className="universe-wrap"><div ref={host} className="universe-canvas" aria-label="Interactive 3D decision universe. Drag to rotate, scroll to zoom, select a future node."/><div className="universe-tools"><span>Drag to rotate Â· scroll to zoom Â· select a node</span>{support.ar && <button onClick={() => void enter('immersive-ar')}>Enter AR</button>}{support.vr && <button onClick={() => void enter('immersive-vr')}>Enter VR</button>}</div>{!support.ar && !support.vr && <small className="xr-note">Immersive AR/VR is unavailable in this browser. Desktop 3D navigation is active.</small>}</div>
}








