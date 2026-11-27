'use client';
import RoyalPage from '../royal/RoyalPage';
import type { TemplateProps } from '../types';
import './chocolat.css';

/**
 * Modèle « Chocolat » : la mise en page et les animations du modèle « Royal »
 * (dorure, diamants, programme sur un fil d'or, enveloppe scellée d'un diamant), en brun chocolat profond.
 */
export default function ChocolatPage(props: TemplateProps) {
  return <RoyalPage {...props} variant="chocolat" />;
}
