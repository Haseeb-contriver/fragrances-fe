import { Bottle } from './Bottle'
import { BOTTLES } from './bottleSpecs'
import { DiscoveryBox } from './DiscoveryBox'
import { Aftershave, BodyLotion, BodySpray, Deodorant, HairMist, ShowerGel } from './Grooming'

const GROOMING: Record<string, () => React.ReactNode> = {
  'body-spray': BodySpray, deodorant: Deodorant, 'hair-mist': HairMist,
  aftershave: Aftershave, 'shower-gel': ShowerGel, 'body-lotion': BodyLotion,
}

export const Model = ({ id }: { id: string }) => {
  if (BOTTLES[id]) return <Bottle id={id} />
  if (id === 'discovery-set') return <DiscoveryBox ref={(hinge) => { if (hinge) hinge.rotation.x = -1.8 }} />
  const Item = GROOMING[id]
  return Item ? <Item /> : null
}
