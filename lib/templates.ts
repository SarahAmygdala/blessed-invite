import type { ComponentType } from 'react';
import ElegancePage from '@/components/templates/elegance/ElegancePage';
import HortensiaPage from '@/components/templates/hortensia/HortensiaPage';
import BohemePage from '@/components/templates/boheme/BohemePage';
import type { TemplateProps } from '@/components/templates/types';

/**
 * Code visuel des modèles. Pour ajouter un modèle :
 *   1. créer components/templates/<nom>/<Nom>Page.tsx + <nom>.css (partir d'Élégance)
 *   2. l'ajouter ici ET dans lib/template-meta.ts (nom + description)
 *   3. ajouter une démo dans lib/catalog.ts pour qu'il apparaisse sur le site
 */
const COMPONENTS: Record<string, ComponentType<TemplateProps>> = {
  elegance: ElegancePage,
  hortensia: HortensiaPage,
  boheme: BohemePage,
};

export function getTemplate(id: string) {
  return { component: COMPONENTS[id] ?? COMPONENTS.elegance };
}
