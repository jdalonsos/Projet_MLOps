import { ErreurMetier } from './ErreurMetier'

export type ResultatUseCase<T> =
  | { succes: true; valeur: T }
  | { succes: false; erreur: ErreurMetier }
