'use client';
import RoyalPage from '../royal/RoyalPage';
import type { TemplateProps } from '../types';
import './onyx.css';

/**
 * Modèle « Onyx » : la mise en page et les animations du modèle « Royal »
 * (dorure, diamants, programme sur un fil d'or, enveloppe scellée d'un diamant), en noir profond mêlé de gris anthracite.
 */
export default function OnyxPage(props: TemplateProps) {
  return <RoyalPage {...props} variant="onyx" />;
}
