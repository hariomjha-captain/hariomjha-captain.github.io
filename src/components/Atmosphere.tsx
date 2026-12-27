import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import type { Points } from 'three'

const points = Float32Array.from({ length: 160 * 3 }, (_, n) => (Math.random() - .5) * (n % 3 === 2 ? 4 : 11))

function Dust() {
  const ref = useRef<Points>(null)
  const invalidate = useThree(s => s.invalidate)
  const viewport = useThree(s => s.viewport)
  useEffect(() => {
    const timer = window.setInterval(() => { if (!document.hidden) invalidate() }, 50)
    return () => clearInterval(timer)
  }, [invalidate])
  useFrame(({ clock }) => {
    if (!ref.current) return
    ref.current.rotation.z = clock.elapsedTime * .012
    ref.current.rotation.y = Math.sin(clock.elapsedTime * .14) * .12
  })
  return <points ref={ref} scale={[viewport.width / 9, viewport.height / 9, 1]}>
    <bufferGeometry><bufferAttribute attach="attributes-position" args={[points, 3]} /></bufferGeometry>
    <pointsMaterial size={.026} color="#a5c8ff" opacity={.68} transparent depthWrite={false} />
  </points>
}
export default function Atmosphere() {
  return <Canvas frameloop="demand" gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }} camera={{ position: [0, 0, 7], fov: 55 }} dpr={1} style={{ pointerEvents: 'none' }}><Dust /></Canvas>
}
