import fs from 'node:fs';
import path from 'node:path';

/**
 * Envoi d'e-mails via Resend (https://resend.com), sans dépendance : un simple appel HTTP.
 * Variables : RESEND_API_KEY et EMAIL_FROM (ex. « Blessed Invite <alertes@votre-domaine.mg> »).
 * Sans clé (développement, démo), rien n'est envoyé : l'e-mail est enregistré dans data/emails/
 * pour pouvoir le relire.
 */
export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailConfigured() {
  return !!process.env.RESEND_API_KEY && !!process.env.EMAIL_FROM;
}

export async function sendEmail(mail: Email): Promise<{ ok: boolean; sent: boolean; error?: string }> {
  if (!EMAIL_RE.test(mail.to)) return { ok: false, sent: false, error: 'Adresse e-mail invalide' };

  if (!emailConfigured()) {
    // Mode démo : on garde une copie locale au lieu d'envoyer
    try {
      const dir = path.join(process.cwd(), 'data', 'emails');
      fs.mkdirSync(dir, { recursive: true });
      const file = path.join(dir, `${new Date().toISOString().replace(/[:.]/g, '-')}.html`);
      fs.writeFileSync(file, `<!-- À : ${mail.to} | Objet : ${mail.subject} -->\n${mail.html}`);
      console.info(`[e-mail non envoyé : RESEND_API_KEY absent] À ${mail.to} · ${mail.subject} · copie : ${path.relative(process.cwd(), file)}`);
    } catch {
      /* stockage impossible (ex. hébergement sans disque) : on ignore */
    }
    return { ok: true, sent: false };
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return { ok: false, sent: false, error: `Resend ${res.status}: ${(await res.text()).slice(0, 200)}` };
    return { ok: true, sent: true };
  } catch (e) {
    return { ok: false, sent: false, error: e instanceof Error ? e.message : 'Erreur réseau' };
  }
}

/** Échappe le texte inséré dans le HTML d'un e-mail */
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
