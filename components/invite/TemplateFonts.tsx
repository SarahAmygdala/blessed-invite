import { templateFontsUrl } from '@/lib/fonts';

/** Charge les polices du modèle affiché (voir lib/fonts.ts) */
export default function TemplateFonts({ template }: { template: string }) {
  const url = templateFontsUrl(template);
  // eslint-disable-next-line @next/next/no-page-custom-font
  return url ? <link rel="stylesheet" href={url} /> : null;
}
