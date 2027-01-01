import {
  BackSide,
  BoxGeometry,
  Color,
  DirectionalLight,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  type Texture,
  type WebGLRenderer,
} from 'three'

/** The light every bloom on the site stands in. Returns the reflections, which the caller disposes of. */
export function lightStudio(renderer: WebGLRenderer, scene: Scene): Texture {
  const studio = new Scene()
  const box = new BoxGeometry()
  const panel = (value: number, position: [number, number, number], scale: [number, number, number]) => {
    const mesh = new Mesh(box, new MeshBasicMaterial({ color: new Color(value, value, value) }))
    mesh.position.set(...position)
    mesh.scale.set(...scale)
    studio.add(mesh)
    return mesh
  }
  panel(0.75, [0, 0, 0], [20, 20, 20]).material.side = BackSide
  panel(7, [-3, 8, 4], [7, 0.2, 6])
  panel(5, [8, 1, -2], [0.2, 9, 4])
  const pmrem = new PMREMGenerator(renderer)
  const environment = pmrem.fromScene(studio, 0.04).texture
  pmrem.dispose()
  box.dispose()
  scene.environment = environment
  scene.environmentIntensity = 0.75

  const key = new DirectionalLight('#fff8ee', 2)
  key.position.set(-3, 5, 5)
  const rim = new DirectionalLight('#ffffff', 2.2)
  rim.position.set(4, 1, -4)
  scene.add(key, rim)
  return environment
}
