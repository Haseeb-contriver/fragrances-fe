import { Environment, Lightformer } from '@react-three/drei'

/**
 * One product-photography set for the whole site: two tall strip boxes that draw the long
 * vertical highlights on glass, a warm kicker, a low fill. Rendered once into a cube map.
 */
export const StudioLight = () => (
  <>
    <Environment resolution={256} frames={1} background={false}>
      <color attach="background" args={['#0d0807']} />
      <Lightformer form="rect" intensity={9} color="#fff3e2" position={[-5, 1.5, 3]} scale={[1.1, 9, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={5} color="#ffe2bd" position={[5.5, 1, 1.5]} scale={[0.7, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={2.2} color="#ffd9b0" position={[2.2, 0, 7]} scale={[0.5, 5, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={3} color="#ffe9cf" position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[7, 2.4, 1]} />
      <Lightformer form="rect" intensity={1.6} color="#c98f6a" position={[0, 0.5, -7]} scale={[9, 1.6, 1]} />
      <Lightformer form="circle" intensity={1.2} color="#a85a5a" position={[-4, -5, -2]} scale={5} target={[0, 0, 0]} />
    </Environment>
    <directionalLight position={[-4, 6, 6]} intensity={1.5} color="#ffeeda" />
    <directionalLight position={[5, 2, -4]} intensity={1.4} color="#e8b98a" />
  </>
)
