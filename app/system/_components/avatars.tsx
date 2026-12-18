import Image, { type StaticImageData } from 'next/image'
import { getAgent } from '@/lib/system/agents'
import s from '../system.module.css'
import chiefOfStaff from './portraits/chief-of-staff.webp'
import cmo from './portraits/cmo.webp'
import cro from './portraits/cro.webp'
import cto from './portraits/cto.webp'
import links from './portraits/links.webp'
import owner from './portraits/owner.webp'
import researcher from './portraits/researcher.webp'
import sea from './portraits/sea.webp'
import seo from './portraits/seo.webp'
import shorts from './portraits/shorts.webp'

// One portrait per agent: a cartoon character on its own background colour, so an
// agent is recognised at 24px by colour alone. The owner's is his photo. The files are
// 192px squares, shown as circles. To add an agent, add portraits/<slug>.webp and its
// line here; an author without a portrait (an unknown slug) keeps initials.
const PORTRAITS: Record<string, StaticImageData> = {
  owner,
  'chief-of-staff': chiefOfStaff,
  cmo,
  cto,
  seo,
  cro,
  sea,
  shorts,
  links,
  researcher,
}

function initials(name: string): string {
  const words = name.replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean)
  return (words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2)).toUpperCase()
}

/** The face of whoever wrote something: an agent's portrait, the owner's photo, or initials */
export function Avatar({ slug, size = 34 }: { slug: string; size?: number }) {
  const portrait = PORTRAITS[slug]
  const name = slug === 'owner' ? 'Julien' : (getAgent(slug)?.name ?? slug)
  if (!portrait) {
    return (
      <span className={s.avatar} style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }} title={name}>
        {slug === 'owner' ? 'JD' : initials(name)}
      </span>
    )
  }
  // Already small files at twice the largest display size: nothing for the optimizer to do
  return <Image className={s.portrait} src={portrait} width={size} height={size} alt={name} title={name} unoptimized />
}
