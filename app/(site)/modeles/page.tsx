import type { Metadata } from 'next';
import Link from 'next/link';
import PhonePreview from '@/components/site/PhonePreview';
import Reveal from '@/components/invite/Reveal';
import { CATALOG, type CatalogItem } from '@/lib/catalog';
import { EVENT_TYPE_LABELS } from '@/lib/format';

export const metadata: Metadata = {
  title: 'Modèles d’invitations — Blessed Invite',
  description: 'Découvrez nos modèles d’invitations digitales pour mariage, anniversaire, baptême et réussite. Testez-les en direct.',
};

const FILTERS = ['mariage', 'bapteme', 'anniversaire', 'reussite'] as const;

/**
 * Catalogue en grille : chaque modèle affiché dans un téléphone.
 * Tous les modèles sont disponibles avec toutes les offres : aucune offre n'est affichée ici.
 */
export default async function ModelsPage({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const { type } = await searchParams;
  const count = (t?: string) => CATALOG.filter((c) => !t || c.type === t).length;

  const available = CATALOG.filter((c) => c.demoPath && (!type || c.type === type));
  const soon = CATALOG.filter((c) => !c.demoPath && (!type || c.type === type));

  const groups: { title: string; items: CatalogItem[] }[] = [];
  if (available.length) groups.push({ title: type ? EVENT_TYPE_LABELS[type] ?? 'Modèles' : 'Disponibles maintenant', items: available });
  if (soon.length) groups.push({ title: 'Bientôt disponibles', items: soon });

  return (
    <main>
      <section className="s-page-hero s-dark">
        <div className="s-wrap" style={{ position: 'relative' }}>
          <p className="s-kicker s-fade-up">Catalogue</p>
          <h1 className="s-fade-up" style={{ animationDelay: '0.1s' }}>
            Nos modèles <span className="s-gold-text">d’exception</span>
          </h1>
          <p className="s-lead s-fade-up" style={{ animationDelay: '0.2s' }}>
            Chaque modèle est une vraie invitation : ouvrez la démo, touchez l’enveloppe, testez la confirmation comme vos invités. Tous les modèles sont
            disponibles avec toutes nos offres.
          </p>
        </div>
      </section>

      <section className="s-section s-shop-section">
        <div className="s-wrap">
          <nav className="s-tabs" aria-label="Filtrer par événement">
            <Link href="/modeles" className={!type ? 'is-active' : ''}>
              Tous <sup>{count()}</sup>
            </Link>
            {FILTERS.map((f) => (
              <Link key={f} href={`/modeles?type=${f}`} className={type === f ? 'is-active' : ''}>
                {EVENT_TYPE_LABELS[f]} <sup>{count(f)}</sup>
              </Link>
            ))}
          </nav>

          {groups.length === 0 && <p className="s-lead" style={{ margin: '0 auto', textAlign: 'center' }}>Aucun modèle pour l’instant dans cette catégorie.</p>}

          {groups.map((g) => (
            <div key={g.title} className="s-shop-group">
              <h2 className="s-shop-title">{g.title}</h2>
              <div className="s-shop-grid">
                {g.items.map((m, i) => {
                  const label = `${m.name} — ${EVENT_TYPE_LABELS[m.type]}`;
                  const orderHref = m.demoPath ? `/commander?modele=${m.template}&type=${m.type}` : `/commander?type=${m.type}`;
                  return (
                    <Reveal key={m.id} delay={(i % 3) * 100}>
                      <article className={`s-item ${m.demoPath ? '' : 'is-soon'}`}>
                        <div className="s-item-device">
                          {m.demoPath ? (
                            <a href={m.demoPath} target="_blank" rel="noreferrer" className="s-item-phone" aria-label={`Voir la démo ${label}`}>
                              <PhonePreview src={m.demoPath} title={`Aperçu ${label}`} width={230} />
                            </a>
                          ) : (
                            <div className="s-phone s-item-phone" style={{ ['--w' as string]: 230 }}>
                              <span className="s-phone-btn s-phone-btn-action" aria-hidden="true" />
                              <span className="s-phone-btn s-phone-btn-vol1" aria-hidden="true" />
                              <span className="s-phone-btn s-phone-btn-vol2" aria-hidden="true" />
                              <span className="s-phone-btn s-phone-btn-power" aria-hidden="true" />
                              <span className="s-phone-btn s-phone-btn-camera" aria-hidden="true" />
                              <div
                                className="s-phone-screen s-phone-soon"
                                style={{ background: `linear-gradient(165deg, ${m.palette[2] ?? m.palette[0]} 0%, ${m.palette[0]} 100%)` }}
                              >
                                <span className="s-phone-island" aria-hidden="true" />
                                <span className="s-phone-soon-badge">Bientôt</span>
                                <span className="s-phone-soon-name">{m.name}</span>
                                <span className="s-phone-soon-dots">
                                  {m.palette.map((c) => (
                                    <i key={c} style={{ background: c }} />
                                  ))}
                                </span>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="s-item-body">
                          <p className="s-item-type">{EVENT_TYPE_LABELS[m.type]}</p>
                          <h3>
                            {m.demoPath ? (
                              <a href={m.demoPath} target="_blank" rel="noreferrer">
                                {m.name}
                              </a>
                            ) : (
                              m.name
                            )}
                          </h3>
                          <span className="s-item-dots" aria-label="Palette">
                            {m.palette.map((c) => (
                              <i key={c} style={{ background: c }} title={c} />
                            ))}
                          </span>
                          <p className="s-item-meta">{m.description}</p>
                          <div className="s-item-actions">
                            {m.demoPath ? (
                              <>
                                <a href={m.demoPath} target="_blank" rel="noreferrer" className="s-pill s-pill-outline">
                                  Voir la démo <span aria-hidden="true">↗</span>
                                </a>
                                <Link href={orderHref} className="s-pill s-pill-dark">
                                  Choisir
                                </Link>
                              </>
                            ) : (
                              <Link href={orderHref} className="s-pill s-pill-outline">
                                Me prévenir
                              </Link>
                            )}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
