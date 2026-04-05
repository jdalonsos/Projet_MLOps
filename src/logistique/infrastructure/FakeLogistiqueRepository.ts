import type { ILogistiqueRepository } from '@/src/logistique/domain/ILogistiqueRepository'
import { scenarioLogistiqueFictif } from '@/src/logistique/infrastructure/fakeDatabase'

export class FakeLogistiqueRepository implements ILogistiqueRepository {
  async chargerScenario() {
    return scenarioLogistiqueFictif
  }
}
