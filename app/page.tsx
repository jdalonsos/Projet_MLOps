import { MarketplaceExperience } from '@/components/landing/MarketplaceExperience'
import { chargerExperienceMarketplace } from '@/src/logistique/application/chargerExperienceMarketplace'

export default async function HomePage() {
  const experience = await chargerExperienceMarketplace()

  return <MarketplaceExperience experience={experience} />
}
