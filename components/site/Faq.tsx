import { EXTRA_PACKS, formatAr } from '@/lib/plans';
import { SITE } from '@/lib/site';

const ITEMS = [
  {
    q: 'Comment mes invités reçoivent-ils l’invitation ?',
    a: 'Par un lien que vous envoyez sur WhatsApp, Messenger, SMS ou e-mail. L’invitation s’ouvre directement dans le navigateur du téléphone, sans application à installer.',
  },
  {
    q: 'Quelle est la différence entre les offres ?',
    a: 'Essentiel : un seul lien à partager, sans confirmation. RSVP : chaque invité reçoit son lien personnel à son nom et confirme sa présence ; vous suivez les réponses. Premium : en plus, chaque invité confirmé reçoit un billet QR code scanné à l’entrée le jour J, et la gestion des tables est offerte.',
  },
  {
    q: 'Et si j’ai plus de 200 invités ?',
    a: `Les offres RSVP et Premium incluent 200 invitations. Vous pouvez ajouter ${EXTRA_PACKS[0].guests} invitations pour ${formatAr(EXTRA_PACKS[0].price)} ou ${EXTRA_PACKS[1].guests} pour ${formatAr(EXTRA_PACKS[1].price)}. Une invitation peut couvrir plusieurs personnes (un couple, une famille).`,
  },
  {
    q: 'Comment fonctionne le billet QR code ?',
    a: 'Après avoir confirmé, l’invité obtient un billet avec un QR code unique. Le jour J, votre équipe le scanne avec un simple téléphone : l’entrée est validée, et un billet déjà utilisé est immédiatement signalé.',
  },
  {
    q: 'En combien de temps mon invitation est-elle prête ?',
    a: SITE.deliveryDays
      ? `Environ ${SITE.deliveryDays} jours ouvrés après réception de toutes vos informations. Vous validez l’aperçu avant l’envoi aux invités.`
      : 'Nous convenons du délai avec vous sur WhatsApp, selon la date de votre événement et les informations reçues. Vous validez l’aperçu avant l’envoi aux invités.',
  },
  {
    q: 'Puis-je modifier mon invitation après l’envoi ?',
    a: 'Oui : le lien reste le même, les modifications (horaire, lieu, programme) apparaissent automatiquement chez tous vos invités.',
  },
  {
    q: 'Comment payer ?',
    a: `Par ${SITE.paymentMethods.map((p) => p.name).join(', ')}. Les instructions s’affichent après votre commande et nous vous confirmons tout sur WhatsApp.`,
  },
];

export default function Faq() {
  return (
    <div className="s-faq">
      {ITEMS.map((it) => (
        <details key={it.q}>
          <summary>{it.q}</summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}
