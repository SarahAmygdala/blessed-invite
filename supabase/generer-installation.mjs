// Fabrique supabase/installation.sql : tables, dossier des photos et toutes les démos du catalogue.
// À relancer après un changement dans schema.sql ou lib/store/seed.ts :  node supabase/generer-installation.mjs   (Node 22.18 ou plus)
import { readFileSync, writeFileSync } from 'node:fs';
import { demoSeed } from '../lib/store/seed.ts';

const q = (v) => (v === undefined || v === null ? 'null' : typeof v === 'number' || typeof v === 'boolean' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const json = (v) => (v === undefined || v === null ? 'null' : `${q(JSON.stringify(v))}::jsonb`);
const schema = readFileSync(new URL('./schema.sql', import.meta.url), 'utf8').replace(/\r\n/g, '\n').trim();
const { events, guests } = demoSeed();

const demos = events.map((e) => {
  if (!e.isDemo) throw new Error(`${e.id} n'est pas une démo`);
  return `insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values (${[e.id, e.slug, e.type, e.template, e.plan, e.extraGuests, e.status, e.clientName, e.clientToken].map(q).join(', ')}, ${json(e.tables)}, true,
  ${json(e.content)})
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;`;
});

const invites = guests.map(
  (g) => `insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values (${[g.id, g.eventId, g.token, g.name, g.maxSeats, g.status, g.seatsConfirmed, g.message, g.table, g.respondedAt, g.checkedInAt].map(q).join(', ')})
on conflict (id) do nothing;`,
);

writeFileSync(
  new URL('./installation.sql', import.meta.url),
  `-- Blessed Invite : installation complète de la base en ligne, en une seule fois.
-- Supabase > SQL Editor > New query : coller TOUT ce fichier, puis Run.
-- Crée les tables, le dossier public des photos et les ${events.length} démos du catalogue.
-- Peut être relancé sans risque : il remet les démos à jour et ne touche ni aux clients ni aux commandes.
-- Fichier fabriqué par supabase/generer-installation.mjs : ne pas le modifier à la main.

begin;

${schema}

-- ─── Dossier public des photos et musiques envoyées par les clients ───
-- 15 Mo au plus par fichier, images et musiques seulement
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ─── Démos du catalogue ───
${demos.join('\n\n')}

-- ─── Invités de démonstration ───
${invites.join('\n\n')}

commit;

-- Contrôle : doit afficher ${events.length} démos et ${guests.length} invités
select (select count(*) from events where is_demo) as demos, (select count(*) from guests where event_id like 'evt-demo-%') as invites;
`,
);
console.log(`installation.sql : ${events.length} démos, ${guests.length} invités`);
