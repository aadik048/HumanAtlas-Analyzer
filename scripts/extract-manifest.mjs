// Development helper: reads a full-body GLB and computes per-mesh bounding
// boxes in world space. Run `npm run manifest` (male), or
// `node scripts/extract-manifest.mjs female --write` to refresh the data file.
import fs from 'node:fs'
import path from 'node:path'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'

const BODY_FILES = {
  male: 'public/models/body/anatomy-male.glb',
  female: 'public/models/body/anatomy-female.glb',
}
const args = process.argv.slice(2)
const sexArg = args.find((arg) => arg === 'male' || arg === 'female') ?? 'male'
const write = args.includes('--write')
const file = path.resolve(BODY_FILES[sexArg])
const buffer = fs.readFileSync(file)
const arrayBuffer = buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength)
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const gltf = await new Promise((resolve, reject) => loader.parse(arrayBuffer, '', resolve, reject))
gltf.scene.updateMatrixWorld(true)
const out = {}
let tris = 0
gltf.scene.traverse((object) => {
  if (!object.isMesh) return
  const box = new THREE.Box3().setFromObject(object)
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const index = object.geometry.getIndex()
  const pos = object.geometry.getAttribute('position')
  tris += (index ? index.count : pos.count) / 3
  out[object.name] = {
    center: sphere.center.toArray().map((v) => +v.toFixed(4)),
    radius: +sphere.radius.toFixed(4),
    min: box.min.toArray().map((v) => +v.toFixed(4)),
    max: box.max.toArray().map((v) => +v.toFixed(4)),
    triangles: Math.round((index ? index.count : pos.count) / 3),
  }
})
const result = { totalTriangles: Math.round(tris), sourceBytes: buffer.byteLength, meshes: out }
if (write) {
  const target = path.resolve(`src/data/body-mesh-bounds-${sexArg}.json`)
  fs.writeFileSync(target, `${JSON.stringify(result, null, 2)}\n`)
  console.log(`wrote ${target}: ${Object.keys(out).length} meshes, ${result.totalTriangles} triangles, ${result.sourceBytes} bytes`)
} else {
  console.log(JSON.stringify(result, null, 2))
}
