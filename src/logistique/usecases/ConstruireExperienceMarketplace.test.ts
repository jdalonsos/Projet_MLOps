import { describe, expect, it } from 'vitest'
import { FakeLogistiqueRepository } from '@/src/logistique/infrastructure/FakeLogistiqueRepository'
import { ConstruireExperienceMarketplace } from '@/src/logistique/usecases/ConstruireExperienceMarketplace'

describe('ConstruireExperienceMarketplace', () => {
  it('classe les offres et marque une recommandation par defaut', async () => {
    const experience = await new ConstruireExperienceMarketplace(new FakeLogistiqueRepository()).executer()

    expect(experience.offres).toHaveLength(3)
    expect(experience.offres[0].recommandee).toBe(true)
    expect(experience.selectionParDefaut).toBe(experience.offres[0].id)
  })

  it('formate les champs d affichage utiles a l interface', async () => {
    const experience = await new ConstruireExperienceMarketplace(new FakeLogistiqueRepository()).executer()

    expect(experience.offres[0].prixAffiche).toMatch(/\d/)
    expect(experience.offres[0].capaciteAffichee).toContain('kg')
    expect(experience.stats.length).toBeGreaterThanOrEqual(4)
  })
})