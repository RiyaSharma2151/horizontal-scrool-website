"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls"

type OrbProps = {
  totalImages?: number
  totalItems?: number
  baseWidth?: number
  baseHeight?: number
  sphereRadius?: number
  backgroundColor?: string
}

const Orb = ({
  totalImages = 25,
  totalItems = 100,
  baseWidth = 1,
  baseHeight = 0.6,
  sphereRadius = 5,
  backgroundColor = "#3b3b3b",
}: OrbProps) => {
  const orbRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!orbRef.current) return

    // --- SCENE ---
    const scene = new THREE.Scene()

    // --- CAMERA ---
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    )
    camera.position.z = 10

    // --- RENDERER ---
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    })

    renderer.setSize(window.innerWidth, window.innerHeight)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(backgroundColor)
    renderer.outputColorSpace = THREE.SRGBColorSpace

    orbRef.current.appendChild(renderer.domElement)

    // --- CONTROLS ---
    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.05
    controls.enableZoom = true
    controls.rotateSpeed = 1.2
    controls.minDistance = 6
    controls.maxDistance = 10
    controls.enablePan = false

    // --- TEXTURE LOADER ---
    const textureLoader = new THREE.TextureLoader()
    let loadedCount = 0

    const getRandomImagePath = () => {
      return `/assets/img${Math.floor(Math.random() * totalImages + 1)}.jpg`
    }

    const createImagePlane = (texture: THREE.Texture) => {
      const imageAspect = texture.image.width / texture.image.height

      let width = baseWidth
      let height = baseHeight

      if (imageAspect > 1) {
        height = baseWidth / imageAspect
      } else {
        width = baseHeight * imageAspect
      }

      return new THREE.PlaneGeometry(width, height)
    }

    const loadImageMesh = (phi: number, theta: number) => {
      textureLoader.load(
        getRandomImagePath(),
        (texture) => {
          texture.colorSpace = THREE.SRGBColorSpace
          texture.minFilter = THREE.LinearFilter
          texture.magFilter = THREE.LinearFilter
          texture.generateMipmaps = false

          const geometry = createImagePlane(texture)
          const material = new THREE.MeshBasicMaterial({
            map: texture,
            side: THREE.DoubleSide,
            depthWrite: true,
            depthTest: true,
          })

          const mesh = new THREE.Mesh(geometry, material)

          mesh.position.x =
            sphereRadius * Math.cos(theta) * Math.sin(phi)
          mesh.position.y =
            sphereRadius * Math.sin(theta) * Math.sin(phi)
          mesh.position.z = sphereRadius * Math.cos(phi)

          mesh.lookAt(0, 0, 0)
          mesh.rotateY(Math.PI)

          scene.add(mesh)

          loadedCount++
          if (loadedCount === totalItems) {
            animate()
          }
        },
        undefined,
        (error) => {
          console.error("Texture load error:", error)
        }
      )
    }

    const createSphere = () => {
      for (let i = 0; i < totalItems; i++) {
        const phi = Math.acos(-1 + (2 * i) / totalItems)
        const theta = Math.sqrt(totalItems * Math.PI) * phi
        loadImageMesh(phi, theta)
      }
    }

    // --- ANIMATION LOOP ---
    const animate = () => {
      requestAnimationFrame(animate)
      controls.update()
      renderer.render(scene, camera)
    }

    // --- RESIZE ---
    const handleResize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      renderer.setSize(width, height)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
    }

    window.addEventListener("resize", handleResize)

    createSphere()

    // --- CLEANUP ---
    return () => {
      window.removeEventListener("resize", handleResize)
      controls.dispose()
      renderer.dispose()
      orbRef.current?.removeChild(renderer.domElement)
    }
  }, [
    totalImages,
    totalItems,
    baseWidth,
    baseHeight,
    sphereRadius,
    backgroundColor,
  ])

  return (
    <div
      ref={orbRef}
      className="fixed inset-0 -z-10 overflow-hidden"
    />
  )
}

export default Orb
