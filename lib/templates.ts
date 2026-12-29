import type { ComponentType } from 'react';
import ElegancePage from '@/components/templates/elegance/ElegancePage';
import HortensiaPage from '@/components/templates/hortensia/HortensiaPage';
import BohemePage from '@/components/templates/boheme/BohemePage';
import PrintempsPage from '@/components/templates/printemps/PrintempsPage';
import RoyalPage from '@/components/templates/royal/RoyalPage';
import ChocolatPage from '@/components/templates/chocolat/ChocolatPage';
import OnyxPage from '@/components/templates/onyx/OnyxPage';
import PrestigePage from '@/components/templates/prestige/PrestigePage';
import AmalfiPage from '@/components/templates/amalfi/AmalfiPage';
import EclatPage from '@/components/templates/eclat/EclatPage';
import MinuitPage from '@/components/templates/minuit/MinuitPage';
import VeloursPage from '@/components/templates/velours/VeloursPage';
import LanternePage from '@/components/templates/lanterne/LanternePage';
import IvoirePage from '@/components/templates/ivoire/IvoirePage';
import SylvePage from '@/components/templates/sylve/SylvePage';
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
  printemps: PrintempsPage,
  royal: RoyalPage,
  chocolat: ChocolatPage,
  onyx: OnyxPage,
  prestige: PrestigePage,
  amalfi: AmalfiPage,
  eclat: EclatPage,
  minuit: MinuitPage,
  velours: VeloursPage,
  lanterne: LanternePage,
  ivoire: IvoirePage,
  sylve: SylvePage,
};

export function getTemplate(id: string) {
  return { component: COMPONENTS[id] ?? COMPONENTS.elegance };
}
