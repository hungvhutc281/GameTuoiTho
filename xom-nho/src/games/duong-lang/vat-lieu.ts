// Chất liệu của đường làng: tô bậc như truyện tranh, viền mực, và uốn cong cả thế giới để con đường lượn quanh.
import { BackSide, Color, Mesh, ShaderMaterial, Vector3, type Material, type MeshToonMaterial, type MeshToonMaterialParameters } from 'three';
import { Clay, dungChung, toon } from '../../stories/clay.ts';

/** x là độ lượn ngang, y là độ võng xuống phía chân trời. */
export const cong = { value: new Vector3(0, 0.0011, 0) };
const UON = 'float uz = max(0., -mvPosition.z - 7.); mvPosition.xyz += (viewMatrix * vec4(cong.x, -cong.y, 0., 0.)).xyz * uz * uz;';
export function uon<T extends Material>(m: T): T {
  m.onBeforeCompile = (s) => { s.uniforms.cong = cong; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 cong;').replace('#include <project_vertex>', `#include <project_vertex>\n${UON}\ngl_Position = projectionMatrix * mvPosition;`); };
  m.customProgramCacheKey = () => 'uon'; return m;
}
export const datNan = uon(toon({ vertexColors: true }));
export const sotSang = { value: 1 };
export const muc = new ShaderMaterial({
  side: BackSide, uniforms: { fog: { value: new Color('#fff') }, near: { value: 40 }, far: { value: 90 }, cong, k: sotSang },
  vertexShader: `uniform vec3 cong; uniform float k; varying float d; void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.); d = -mvPosition.z; vec3 n = normalize(normalMatrix * normal); mvPosition.xyz += n * min(.0019 * d, .02) * k; ${UON} gl_Position = projectionMatrix * mvPosition; }`,
  fragmentShader: 'uniform vec3 fog; uniform float near, far; varying float d; void main(){ gl_FragColor = vec4(mix(vec3(.03, .014, .008), fog, smoothstep(near, far, d)), 1.); \n#include <colorspace_fragment>\n }',
});
dungChung.add(datNan); dungChung.add(muc);
export const toonUon = (o: MeshToonMaterialParameters) => uon(toon(o) as MeshToonMaterial);

/** Khối đất nặn thành lưới vẽ được trên con đường cong. `nhan` là có hứng bóng của vật khác. */
export function luoi(c: Clay, nhan = true, do_ = true) {
  const m = c.mesh(datNan), e = m.children[0] as Mesh | undefined; if (e) { e.material = muc; e.frustumCulled = false; e.castShadow = false; }
  m.castShadow = do_; m.receiveShadow = nhan; m.frustumCulled = false; return m;
}
