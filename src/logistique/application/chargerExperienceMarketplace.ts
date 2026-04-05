import { FakeLogistiqueRepository } from '@/src/logistique/infrastructure/FakeLogistiqueRepository'
import { ConstruireExperienceMarketplace } from '@/src/logistique/usecases/ConstruireExperienceMarketplace'

export async function chargerExperienceMarketplace() {
  const repository = new FakeLogistiqueRepository()
  const usecase = new ConstruireExperienceMarketplace(repository)

  return usecase.executer()
}
