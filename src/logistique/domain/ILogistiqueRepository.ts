import type { ScenarioLogistique } from '@/src/logistique/domain/modeles'

export interface ILogistiqueRepository {
  chargerScenario(): Promise<ScenarioLogistique>
}
