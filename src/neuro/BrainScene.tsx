import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { BufferGeometry, BufferAttribute, CatmullRomCurve3, FileLoader, Vector3 } from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import left from './mesh/left.bin?url'
import right from './mesh/right.bin?url'
import { regions, type BrainId } from './data'

type Point = [number, number, number]
interface Props {
  selected: BrainId
  isolated: boolean
  onSelect: (id: BrainId) => void
  zoom: number
  angle: number
  onLost: () => void
}
const position = ([x,y,z]: Point): Point => [-(y + 18)/40, (z - 10)/40, -x/40]

function Controls({ zoom, angle, onLost }: Pick<Props,'zoom'|'angle'|'onLost'>) {
  const { camera, gl, invalidate } = useThree()
  const controls = useRef<OrbitControls>()
  useEffect(() => {
    const orbit = new OrbitControls(camera, gl.domElement)
    controls.current = orbit
    orbit.enablePan = false
    orbit.minDistance = 3.6
    orbit.maxDistance = 13
    orbit.addEventListener('change', () => invalidate())
    gl.domElement.addEventListener('webglcontextlost', onLost)
    return () => {
      orbit.dispose()
      gl.domElement.removeEventListener('webglcontextlost', onLost)
    }
  }, [camera, gl, invalidate, onLost])
  useEffect(() => {
    camera.position.set(-2.2, 1.0, 7.6).applyAxisAngle(new Vector3(0,1,0), angle * Math.PI / 180)
    camera.lookAt(0,0,0)
    controls.current?.update()
    invalidate()
  }, [camera, angle, invalidate])
  useEffect(() => {
    camera.zoom = zoom
    camera.updateProjectionMatrix()
    invalidate()
  }, [zoom, camera, invalidate])
  return null
}

function corticalGeometry(bytes: ArrayBuffer) {
  const [vertices, faces, posteriorFaces] = new Uint32Array(bytes,0,3)
  const packed = new Int16Array(bytes,12,vertices * 3)
  const triangles = new Uint16Array(bytes,12 + packed.byteLength,faces * 3)
  const coordinates = new Float32Array(packed.length)
  for(let i=0; i<packed.length; i+=3) {
    coordinates.set(position([packed[i]/10, packed[i+1]/10, packed[i+2]/10]),i)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(coordinates,3))
  geometry.setIndex(new BufferAttribute(triangles,1))
  geometry.addGroup(0,posteriorFaces*3,0)
  geometry.addGroup(posteriorFaces*3,(faces-posteriorFaces)*3,1)
  geometry.computeVertexNormals()
  return geometry
}

function Cortex({ url, selected, isolated, onSelect }: Pick<Props,'selected'|'isolated'|'onSelect'> & {url:string}) {
  const bytes = useLoader(FileLoader,url, loader => loader.setResponseType('arraybuffer'))
  const geometry = useMemo(() => corticalGeometry(bytes as ArrayBuffer),[bytes])
  useEffect(()=>()=>geometry.dispose(),[geometry])
  const prefrontal = selected === 'prefrontal'
  if(isolated && !prefrontal) return null
  return <mesh geometry={geometry} renderOrder={2} onClick={e => {
    if(e.face?.materialIndex === 1) { e.stopPropagation(); onSelect('prefrontal') }
  }}>
    <meshStandardMaterial attach="material-0" color="#82a3c7" transparent opacity={prefrontal ? 0.30 : 0.20} visible={!isolated} depthWrite={false} roughness={0.85}/>
    <meshStandardMaterial attach="material-1" color={prefrontal ? '#80aaff' : '#92add4'} transparent opacity={prefrontal ? 0.96 : 0.21} depthWrite={prefrontal} roughness={0.8}/>
  </mesh>
}

type Shape = { at: Point; size: Point; rotation?: Point }
const shapes: Partial<Record<BrainId,Shape[]>> = {
  amigdala: [-1,1].map(sign => ({at:[sign*22,-4,-19],size:[0.22,0.20,0.15],rotation:[0.2,0,0.25]})),
  hipotalamo: [{at:[0,-4,-10],size:[0.22,0.16,0.20]}],
  hipofisis: [{at:[0,1,-27],size:[0.14,0.09,0.17]},{at:[0,0,-22],size:[0.042,0.12,0.042],rotation:[0,0,-0.18]}],
  insula: [-1,1].map(sign => ({at:[sign*37,1,2],size:[0.52,0.32,0.09],rotation:[0,0,-0.25]})),
  tronco: [{at:[0,-24,-15],size:[0.28,0.28,0.25]}, {at:[0,-24,-31],size:[0.33,0.29,0.33]}, {at:[0,-30,-48],size:[0.19,0.40,0.18],rotation:[0,0,0.13]}],
}
const focus: Partial<Record<BrainId,{center:Point;scale:number}>> = {
  hipocampo:{center:[-26,-25,-12],scale:3}, amigdala:{center:[-22,-4,-19],scale:5},
  insula:{center:[-37,1,2],scale:3}, hipofisis:{center:[0,0,-25],scale:5},
  hipotalamo:{center:[0,-4,-10],scale:5}, tronco:{center:[0,-27,-32],scale:2.4},
}

function Landmarks({ selected, isolated, onSelect }: Pick<Props,'selected'|'isolated'|'onSelect'>) {
  const curves = useMemo(() => [-1,1].map(sign => new CatmullRomCurve3(
    ([[24,-10,-22],[29,-18,-17],[30,-26,-11],[24,-35,-7],[21,-39,-3]] as Point[])
      .map(([x,y,z])=>new Vector3(...position([x*sign,y,z]))))),[])
  return <>{regions.filter(r=>r.id!=='prefrontal' && (!isolated || r.id===selected)).map(r=>{
    const active = selected===r.id
    const material = <meshStandardMaterial color={r.color} emissive={r.color} emissiveIntensity={active?0.45:0.10} roughness={0.47}/>
    const focusRegion = isolated ? focus[r.id] : undefined
    const offset: Point = focusRegion ? position(focusRegion.center).map(value => -value * focusRegion.scale) as Point : [0,0,0]
    return <group key={r.id} scale={focusRegion?.scale ?? 1} position={offset} onClick={e=>{e.stopPropagation();onSelect(r.id)}}>
      {(shapes[r.id] ?? []).filter(s => !isolated || s.at[0] <= 0).map((s,i)=><mesh key={i} position={position(s.at)} rotation={s.rotation} scale={s.size}>
        <sphereGeometry args={[1,24,16]}/>{material}</mesh>)}
      {r.id==='hipocampo' && curves.slice(0,isolated ? 1 : 2).map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,24,0.12,12,false]}/>{material}</mesh>)}
    </group>
  })}</>
}

export default function BrainScene(props: Props) {
  return <Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:[-2.2,1,7.6],fov:38}}
    gl={{antialias:true,alpha:true,powerPreference:'low-power'}} aria-hidden="true">
    <ambientLight intensity={0.7}/>
    <directionalLight position={[-3,5,4]} intensity={2.4} color="#edf6ff"/>
    <directionalLight position={[3,-1,-3]} intensity={1.6} color="#869ff6"/>
    <Cortex url={left} {...props}/><Cortex url={right} {...props}/>
    <Landmarks {...props}/><Controls {...props}/>
  </Canvas>
}
