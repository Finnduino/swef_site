/* eslint-disable react/no-unknown-property */
import React, { useRef, useMemo, useEffect } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'

// Physics constants
const ATTRACTION_THRESHOLD = 0.25 // Screen space distance (NDC)
const MOUSE_FORCE = 400 // User customized
const ORBIT_STIFFNESS = 30 // User customized (Power law exponent)
const DAMPING = 0.92 // Air resistance
const COLLISION_FORCE = 100 // User customized

function PhysicsScene() {
    const { viewport, camera } = useThree()

    // Generate static shape data
    const shapeData = useMemo(() => {
        const items = []
        const count = 20
        const geometries = [
            { type: 'icosahedronGeometry', args: [0.6, 0], radius: 0.6 },
            { type: 'octahedronGeometry', args: [0.7, 0], radius: 0.7 },
            { type: 'torusGeometry', args: [0.5, 0.2, 16, 50], radius: 0.7 },
            { type: 'boxGeometry', args: [0.7, 0.7, 0.7], radius: 0.8 }, // Approx bounding sphere
            { type: 'dodecahedronGeometry', args: [0.6, 0], radius: 0.6 }
        ]
        const colors = ['#333', '#444', '#222', '#555', '#1a1a1a']

        for (let i = 0; i < count; i++) {
            const geo = geometries[Math.floor(Math.random() * geometries.length)]
            const orbitRadius = 4 + Math.random() * 5
            const speed = (0.1 + Math.random() * 0.3) * (Math.random() > 0.5 ? 1 : -1)
            const phaseOffset = Math.random() * Math.PI * 2

            // Calculate exact start position based on t=0
            const x = Math.cos(phaseOffset) * orbitRadius * 1.4
            const y = Math.sin(phaseOffset) * orbitRadius
            const z = Math.sin(phaseOffset) * 3 - 5

            items.push({
                id: i,
                initialPos: new THREE.Vector3(x, y, z), // Spawn exactly on track
                color: colors[Math.floor(Math.random() * colors.length)],
                geometryType: geo.type,
                geometryArgs: geo.args,
                radius: geo.radius, // Collision radius

                // Orbit parameters
                speed,
                orbitRadius,
                phaseOffset
            })
        }
        return items
    }, [])

    // Refs for accessing actual meshes and storing physics state
    // We use a Map or Array of objects to hold mutable physics state to avoid React re-renders loops
    const physicsState = useMemo(() => {
        return shapeData.map(data => ({
            ...data,
            mesh: React.createRef(),
            position: new THREE.Vector3().copy(data.initialPos), // Current Physics Pos
            velocity: new THREE.Vector3(0, 0, 0),
            hovered: false
        }))
    }, [shapeData])

    // Temp vectors for calculation to avoid GC
    const tempVec3 = useMemo(() => new THREE.Vector3(), [])
    const tempScreenPos = useMemo(() => new THREE.Vector3(), [])
    const tempForce = useMemo(() => new THREE.Vector3(), [])

    useFrame((state, delta) => {
        const time = state.clock.getElapsedTime()
        const dt = Math.min(delta, 0.1) // Cap dt for stability (Fix stutter)

        // PHYSICS LOOP
        physicsState.forEach((obj, i) => {
            if (!obj.mesh.current) return

            // 1. Calculate "Ideal" Orbit Position (The Target)
            const angle = (time * obj.speed) + obj.phaseOffset
            const idealX = Math.cos(angle) * obj.orbitRadius * 1.4
            const idealY = Math.sin(angle) * obj.orbitRadius
            const idealZ = Math.sin(time * 0.3 + obj.phaseOffset) * 3 - 5

            // 2. Spring Force towards Ideal Position (Original Trajectory)
            // Power-law stiffness: F = dist ^ n
            const diffX = idealX - obj.position.x
            const diffY = idealY - obj.position.y
            const diffZ = idealZ - obj.position.z
            const distSq = diffX * diffX + diffY * diffY + diffZ * diffZ
            const springDist = Math.sqrt(distSq)

            // Reset Force accumulator
            tempForce.set(0, 0, 0)

            if (springDist > 0.0001) {
                // F = dist ^ stiffness
                const magnitude = Math.pow(springDist, ORBIT_STIFFNESS - 1)

                // Limit magnitude to prevent physics explosion
                // User clamped at 100, we'll respect that
                const safeMagnitude = Math.min(magnitude, 100)

                tempForce.x += diffX * safeMagnitude
                tempForce.y += diffY * safeMagnitude
                tempForce.z += diffZ * safeMagnitude
            }

            // 3. Mouse Attraction (Force field)
            // Project current object position to screen
            tempScreenPos.copy(obj.position).project(camera)

            // Calc Screen Distance (NDC)
            const dx = state.pointer.x - tempScreenPos.x
            const dy = state.pointer.y - tempScreenPos.y
            const dist = Math.sqrt(dx * dx + dy * dy)

            // Only attract if mouse is active (not exactly 0,0 which is default sometimes)
            const isMouseActive = state.pointer.x !== 0 || state.pointer.y !== 0

            if (isMouseActive && dist < ATTRACTION_THRESHOLD) {
                const mouseWorldX = (state.pointer.x * viewport.width) / 2
                const mouseWorldY = (state.pointer.y * viewport.height) / 2
                const mouseWorldZ = idealZ + 2

                const pullStrength = Math.pow(1 - dist / ATTRACTION_THRESHOLD, 2) * MOUSE_FORCE

                tempForce.x += (mouseWorldX - obj.position.x) * pullStrength
                tempForce.y += (mouseWorldY - obj.position.y) * pullStrength
                tempForce.z += (mouseWorldZ - obj.position.z) * pullStrength
            }

            // 4. Collision Repulsion
            for (let j = 0; j < physicsState.length; j++) {
                if (i === j) continue
                const other = physicsState[j]

                // Use a FRESH vector for difference to avoid tempVec3 being overwritten during normalize/multiply
                const diff = new THREE.Vector3().copy(obj.position).sub(other.position)
                const distance = diff.length()
                const minDistance = obj.radius + other.radius + 0.2

                if (distance < minDistance && distance > 0.0001) {
                    const overlap = minDistance - distance
                    const pushDir = diff.normalize()

                    // Force proportional to overlap
                    const pushForce = pushDir.multiplyScalar(overlap * COLLISION_FORCE)
                    tempForce.add(pushForce)
                }
            }

            // 5. Integrate (Euler)
            obj.velocity.addScaledVector(tempForce, dt)
            obj.velocity.multiplyScalar(DAMPING) // Apply drag
            obj.position.addScaledVector(obj.velocity, dt)

            // 6. Apply to Mesh
            obj.mesh.current.position.copy(obj.position)

            // Visual Rotation (Self Spin)
            obj.mesh.current.rotation.x += dt * 0.4
            obj.mesh.current.rotation.y += dt * 0.5
        })
    })

    return (
        <group>
            {physicsState.map((data) => {
                const Geometry = data.geometryType // Intrinsic element string
                return (
                    <mesh
                        key={data.id}
                        ref={data.mesh}
                        position={data.initialPos}
                    >
                        <Geometry args={data.geometryArgs} />
                        <meshStandardMaterial
                            color={data.color}
                            metalness={0.8}
                            roughness={0.2}
                        />
                    </mesh>
                )
            })}
        </group>
    )
}

function Rig() {
    const { camera, pointer } = useThree()
    useFrame(() => {
        camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.5, 0.05)
        camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.5, 0.05)
        camera.lookAt(0, 0, -5)
    })
    return null
}

export default function ThreeBackground() {
    return (
        <div className="fixed inset-0 z-0 bg-brand-black">
            <Canvas
                gl={{ antialias: true, alpha: false }}
                eventSource={document.getElementById('root')}
                eventPrefix="client"
            >
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
                <Rig />

                {/* Lighting */}
                <ambientLight intensity={0.1} />
                <spotLight position={[20, 20, 20]} angle={0.2} penumbra={1} intensity={50} />
                <pointLight position={[-10, -5, -5]} color="#ff2a2a" intensity={30} distance={40} />
                <pointLight position={[10, 5, -5]} color="#2a2aff" intensity={30} distance={40} />
                <pointLight position={[0, 0, 5]} color="#ffffff" intensity={5} distance={10} />

                {/* Physics World */}
                <PhysicsScene />

                <fog attach="fog" args={['#0a0a0a', 15, 40]} />
                <Environment preset="city" />
            </Canvas>
        </div>
    )
}
