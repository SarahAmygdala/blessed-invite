-- Blessed Invite : installation complète de la base en ligne, en une seule fois.
-- Supabase > SQL Editor > New query : coller TOUT ce fichier, puis Run.
-- Crée les tables, le dossier public des photos et les 18 démos du catalogue.
-- Peut être relancé sans risque : il remet les démos à jour et ne touche ni aux clients ni aux commandes.
-- Fichier fabriqué par supabase/generer-installation.mjs : ne pas le modifier à la main.

begin;

-- Blessed Invite : schéma Supabase (tables seulement).
-- Pour installer la base, utiliser plutôt installation.sql : il contient ce schéma, le dossier des photos et les démos.

create table if not exists events (
  id            text primary key,
  slug          text not null unique,
  type          text not null,                 -- mariage, anniversaire, bapteme, reussite, fiancailles, autre
  template      text not null default 'elegance',
  plan          text not null check (plan in ('essentiel', 'rsvp', 'premium')),
  extra_guests  integer not null default 0,    -- invitations ajoutées par packs de 100 / 200
  status        text not null default 'draft' check (status in ('draft', 'live')),
  client_name   text not null,
  client_phone  text,
  client_email  text,                          -- alertes : invité qui change sa réponse
  email_alerts  boolean,
  content       jsonb not null,                -- textes, date, programme, lieu, photos... (voir lib/types.ts)
  is_demo       boolean not null default false, -- invitation du catalogue : RSVP non enregistré
  order_id      text,
  client_token  text unique,                   -- lien secret de l'espace client (/espace/<code>)
  tables        jsonb,                         -- [{"name":"Table 1","seats":8}]
  created_at    timestamptz not null default now()
);

-- Commandes passées depuis le site (/commander)
create table if not exists orders (
  id              text primary key,
  ref             text not null unique,        -- BI-XXXXXX, communiqué au client
  status          text not null default 'new'
                  check (status in ('new', 'confirmed', 'paid', 'in_progress', 'delivered', 'cancelled')),
  created_at      timestamptz not null default now(),
  plan            text not null,
  packs100        integer not null default 0,
  packs200        integer not null default 0,
  total           integer not null,            -- en Ariary
  template        text not null,
  event_type      text not null,
  client_name     text not null,
  client_phone    text not null,
  client_email    text,
  hosts           jsonb not null,
  hosts_full      jsonb,                       -- noms complets
  date            text not null,
  time            text not null,
  city            text not null,
  venue_name      text not null,
  venue_address   text,
  program_text    text,
  invite_message  text,                        -- message d'invitation écrit par le client
  quote_text      text,
  quote_author    text,
  family          jsonb,                       -- [{"role":"Parents de la mariée","names":"M. et Mme Rakoto"}]
  story_text      text,
  dress_code      text,
  dress_code_colors jsonb,                     -- ["#E8D5B5", ...]
  dress_code_photos jsonb,                     -- 2 photos d'inspiration max
  photos          jsonb,                       -- 5 photos max
  gifts_text      text,
  music_url       text,
  music_title     text,
  guest_estimate  integer,                     -- nombre d'invitations (foyers) prévues
  notes           text,
  event_id        text references events(id) on delete set null,
  payments        jsonb,                       -- versements : [{id, amount, at, method, note, createdAt}]
  paid_at         date,                        -- date du paiement complet
  delivered_at    timestamptz                  -- publication de l'invitation
);

create table if not exists guests (
  id               text primary key,
  event_id         text not null references events(id) on delete cascade,
  token            text not null unique,       -- code du lien personnel et du QR
  name             text not null,
  max_seats        integer not null default 1,
  status           text not null default 'pending' check (status in ('pending', 'yes', 'no')),
  seats_confirmed  integer not null default 0,
  message          text,
  table_name       text,
  opened_at        timestamptz,
  responded_at     timestamptz,
  checked_in_at    timestamptz,
  created_at       timestamptz not null default now(),
  rsvp_changes     jsonb,                      -- réponses modifiées : [{at, from, to, seatsFrom, seatsTo, freedTable}]
  change_seen      boolean                     -- le client a vu le dernier changement
);

create index if not exists guests_event_idx on guests(event_id);

-- Comptes clients : un e-mail + un mot de passe, qui regroupe tous les événements de cet e-mail
create table if not exists accounts (
  id                text primary key,
  email             text not null unique,      -- en minuscules
  name              text not null,
  password_hash     text not null,             -- scrypt sel:empreinte
  created_at        timestamptz not null default now(),
  last_login_at     timestamptz,
  reset_token_hash  text,                      -- « mot de passe oublié »
  reset_expires_at  timestamptz,
  session_version   integer,                   -- +1 à chaque changement de mot de passe
  password_changed_at timestamptz
);
create index if not exists events_client_email_idx on events(lower(client_email));
alter table accounts enable row level security;

-- Le site accède aux tables uniquement côté serveur avec la clé service_role.
-- On active RLS sans politique : la clé publique (anon) ne peut rien lire ni écrire.
alter table events enable row level security;
alter table guests enable row level security;
alter table orders enable row level security;

-- Les projets Supabase récents ne donnent plus l'accès aux tables tout seuls : on l'accorde au serveur du site, et à lui seul.
grant usage on schema public to service_role;
grant select, insert, update, delete on events, guests, orders, accounts to service_role;
revoke all on events, guests, orders, accounts from anon, authenticated;

-- Mise a jour d'une base existante
alter table orders add column if not exists hosts_full jsonb;
alter table orders add column if not exists music_url text;
alter table orders add column if not exists music_title text;
alter table orders add column if not exists payments jsonb;
alter table orders add column if not exists paid_at date;
alter table orders add column if not exists delivered_at timestamptz;
alter table events add column if not exists client_email text;
alter table events add column if not exists email_alerts boolean;
alter table guests add column if not exists rsvp_changes jsonb;
alter table guests add column if not exists change_seen boolean;

-- ─── Dossier public des photos et musiques envoyées par les clients ───
-- 15 Mo au plus par fichier, images et musiques seulement
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('uploads', 'uploads', true, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'audio/mpeg', 'audio/mp4'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ─── Démos du catalogue ───
insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-mariage', 'rina-et-tojo', 'mariage', 'elegance', 'premium', 0, 'live', 'Rina & Tojo', 'ESPACEDEMO27', '[{"name":"Table 1 — Famille","seats":8},{"name":"Table 2 — Collègues","seats":8},{"name":"Table 3 — Amis","seats":8}]'::jsonb, true,
  '{"musicUrl":"/musiques/petales.m4a","musicTitle":"Pétales de rose","hosts":["Rina","Tojo"],"headline":"Notre Mariage","date":"2027-06-12T14:00:00+03:00","city":"Antananarivo","intro":"Avec la bénédiction de nos familles, nous avons la joie de vous convier à notre mariage. Votre présence rendra ce jour encore plus beau.","quote":{"text":"L’amour est patient, l’amour est plein de bonté. Il excuse tout, il croit tout, il espère tout.","author":"1 Corinthiens 13"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotomalala"},{"role":"Parents du marié","names":"M. et Mme Andriamanana"},{"role":"Témoins","names":"Hanta & Mamy"},{"role":"Demoiselles d’honneur","names":"Fara, Lalao & Voary"}],"story":[{"title":"La rencontre","text":"Un dimanche après le culte, une conversation qui ne devait durer que cinq minutes…"},{"title":"La demande","text":"Au coucher du soleil, face au lac, une question et une réponse : oui."},{"title":"Le grand jour","text":"Et maintenant, nous voulons partager ce moment avec vous."}],"program":[{"time":"14:00","title":"Cérémonie religieuse","place":"Église FJKM Ambohitantely"},{"time":"16:30","title":"Séance photo & cocktail","place":"Jardin de la réception"},{"time":"18:30","title":"Dîner & soirée","place":"Salle de réception","description":"Entrée sur présentation du billet QR"}],"venue":{"name":"Domaine des Jacarandas","address":"Route d’Ambohidratrimo, Antananarivo","mapQuery":"Ambohidratrimo, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de soirée. Mesdames en robe longue, messieurs en costume noir. Nos couleurs : rouge, bordeaux et ivoire.","colors":["#A30F2C","#6E1838","#EFE4CF","#17181C"],"photos":["/tenues/cortege-bordeaux.webp"],"fabrics":{"#A30F2C":"/tenues/satin-rouge.webp","#6E1838":"/tenues/satin-bordeaux.webp","#EFE4CF":"/tenues/satin-ivoire.webp"}},"gallery":["/couples/rubis-2.webp","/couples/rubis-1.webp","/couples/rubis-3.webp","/couples/rubis-4.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"gifts":{"text":"Votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent, une urne sera à disposition.","details":"Mvola : 034 00 000 00 (Rina)"},"rsvpDeadline":"2027-05-15T23:59:00+03:00","contacts":[{"name":"Rina","phone":"261340000000"},{"name":"Tojo","phone":"261330000000"}],"closing":"Nous avons hâte de célébrer avec vous."}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-anniv', 'mialy-30-ans', 'anniversaire', 'elegance', 'essentiel', 0, 'live', 'Mialy', null, null, true,
  '{"musicUrl":"/musiques/ivoire.m4a","musicTitle":"Valse d’ivoire","hosts":["Mialy"],"headline":"fête ses 30 ans","date":"2027-03-20T19:00:00+03:00","city":"Antananarivo","intro":"Venez célébrer avec moi une nouvelle décennie, entre amis, musique et bonne humeur !","program":[{"time":"19:00","title":"Accueil & apéritif"},{"time":"20:30","title":"Dîner"},{"time":"22:00","title":"Soirée dansante"}],"venue":{"name":"Rooftop Ivandry","address":"Ivandry, Antananarivo","mapQuery":"Ivandry, Antananarivo"},"dressCode":{"text":"Chic, touche dorée bienvenue.","colors":["#111111","#C9A45C"]},"contacts":[{"name":"Mialy","phone":"261340000001"}],"closing":"Merci de me confirmer votre venue par WhatsApp."}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-bapteme', 'bapteme-kanto', 'bapteme', 'elegance', 'rsvp', 0, 'live', 'Famille Rabe', null, null, true,
  '{"musicUrl":"/musiques/berceuse.m4a","musicTitle":"Berceuse (Brahms)","hosts":["Kanto"],"headline":"Baptême de","date":"2027-04-04T10:00:00+03:00","city":"Antsirabe","intro":"Nous avons la joie de vous inviter au baptême de notre fille Kanto, suivi d’un déjeuner en famille.","quote":{"text":"Laissez venir à moi les petits enfants.","author":"Marc 10:14"},"family":[{"role":"Parents","names":"Hasina & Lova Rabe"},{"role":"Parrain","names":"Tsiry Rabe"},{"role":"Marraine","names":"Nirina Rasoa"}],"program":[{"time":"10:00","title":"Célébration du baptême","place":"Église Saint-Joseph"},{"time":"12:30","title":"Déjeuner","place":"Maison familiale"}],"venue":{"name":"Église Saint-Joseph","address":"Antsirabe","mapQuery":"Antsirabe, Madagascar"},"dressCode":{"text":"Tenue claire, tons pastel.","colors":["#FFFFFF","#E8D9C5","#C9D6C3"]},"rsvpDeadline":"2027-03-20T23:59:00+03:00","closing":"Avec l’amour de ses parents, Hasina & Lova"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-reussite', 'fanilo-diplome', 'reussite', 'elegance', 'essentiel', 0, 'live', 'Fanilo', null, null, true,
  '{"musicUrl":"/musiques/joie.m4a","musicTitle":"Hymne à la joie (Beethoven)","hosts":["Fanilo"],"headline":"célèbre son diplôme de médecine","date":"2027-08-28T17:00:00+03:00","city":"Mahajanga","intro":"Sept années d’études, beaucoup de nuits blanches et votre soutien sans faille. Venez fêter cette réussite avec moi !","program":[{"time":"17:00","title":"Accueil"},{"time":"18:00","title":"Discours & remerciements"},{"time":"19:00","title":"Cocktail dînatoire"}],"venue":{"name":"Hôtel du Front de mer","address":"Bord de mer, Mahajanga","mapQuery":"Mahajanga, Madagascar"},"contacts":[{"name":"Fanilo","phone":"261340000002"}],"closing":"Merci d’avoir cru en moi."}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-jardin', 'hasina-et-mamy', 'mariage', 'hortensia', 'premium', 0, 'live', 'Hasina & Mamy', 'ESPACEJARDIN', null, true,
  '{"musicUrl":"/musiques/hortensia.m4a","musicTitle":"Jardin d’hortensias","hosts":["Hasina","Mamy"],"headline":"Mariage","date":"2027-09-09T14:00:00+03:00","city":"Antsirabe","intro":"Nous sommes impatients de partager ce moment rempli d’amour avec vous, entourés de nos familles et de nos amis.","quote":{"text":"Là où tu iras, j’irai ; ton peuple sera mon peuple.","author":"Ruth 1:16"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Razafindrakoto"},{"role":"Parents du marié","names":"M. et Mme Rabearivelo"}],"story":[{"title":"La rencontre","text":"Un mariage d’amis, une table partagée, et une discussion qui a duré toute la nuit."},{"title":"Les fiançailles","text":"Sous les jacarandas en fleurs, une bague et un oui sans hésitation."}],"program":[{"time":"14:00","title":"Cérémonie civile","place":"Mairie d’Antsirabe","icon":"townhall"},{"time":"15:30","title":"Bénédiction","place":"Église luthérienne","icon":"church"},{"time":"18:00","title":"Vin d’honneur","place":"Jardin de l’hôtel","icon":"champagne"},{"time":"20:00","title":"Dîner & soirée","place":"Salle des Thermes","icon":"dinner"}],"venue":{"name":"Hôtel des Thermes","address":"Avenue de l’Indépendance, Antsirabe","mapQuery":"Hôtel des Thermes, Antsirabe, Madagascar"},"dressCode":{"text":"Tons clairs et vert sauge. Évitez le blanc, réservé à la mariée.","colors":["#F7F4EC","#C9CDB4","#8B9470","#66704A"],"photos":["/tenues/couple-sauge.webp"]},"gallery":["/couples/cacao-4.webp","/couples/cacao-1.webp","/couples/cacao-3.webp","/couples/cacao-2.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition le jour J."},"rsvpDeadline":"2027-08-15T23:59:00+03:00","contacts":[{"name":"Hasina","phone":"261340000003"}],"closing":"Avec toute notre affection"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-boheme', 'lova-et-tsiry', 'mariage', 'boheme', 'premium', 0, 'live', 'Lova & Tsiry', 'ESPACEBOHEME', null, true,
  '{"musicUrl":"/musiques/boheme.m4a","musicTitle":"Sous les pampas","hosts":["Lova","Tsiry"],"headline":"Notre Mariage","date":"2027-05-22T15:00:00+03:00","city":"Toamasina","intro":"Nous serons honorés de vous compter parmi nos convives à la réception que nous organisons à l’occasion de notre mariage.","quote":{"text":"L’amour est patient, il est plein de bonté. Il excuse tout, il croit tout, il espère tout, il supporte tout.","author":"1 Corinthiens 13"},"story":[{"title":"Nos regards","text":"Nous ne nous étions pas cherchés. Mais un jour, nos regards se sont croisés au bord de l’océan…"},{"title":"Notre chemin","text":"Un chemin parcouru ensemble, fait de sourires, de soutien et d’aventures, toujours guidé par un amour profond."}],"program":[{"time":"14:30","title":"Accueil des invités","icon":"welcome"},{"time":"15:00","title":"Cérémonie religieuse","place":"Cathédrale de Toamasina","icon":"church"},{"time":"17:00","title":"Vin d’honneur","place":"Jardin de la villa","icon":"champagne"},{"time":"19:00","title":"Dîner & soirée dansante","place":"Villa Océane","icon":"dance"}],"venue":{"name":"Villa Océane","address":"Boulevard Joffre, Toamasina","mapQuery":"Boulevard Joffre, Toamasina, Madagascar"},"dressCode":{"text":"Très élégant & très chic","colors":[],"photos":["/tenues/couple-taupe.webp","/tenues/nuancier-feuilles.webp"]},"gallery":["/couples/blush-4.webp","/couples/blush-3.webp","/couples/blush-2.webp","/couples/blush-1.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"gifts":{"text":"Votre présence est le plus beau des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent."},"rsvpDeadline":"2027-04-20T23:59:00+03:00","contacts":[{"name":"Lova","phone":"261340000004"}],"closing":"Avec tout notre amour"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-printemps', 'tiana-et-rado', 'mariage', 'printemps', 'premium', 0, 'live', 'Tiana & Rado', 'ESPACEPRINTEMPS', null, true,
  '{"musicUrl":"/musiques/printemps.m4a","musicTitle":"Matin de printemps","hosts":["Tiana","Rado"],"headline":"Notre Mariage","date":"2027-10-16T14:00:00+03:00","city":"Fianarantsoa","intro":"C’est avec une immense joie que nous vous invitons à célébrer notre union, entourés de ceux que nous aimons.","quote":{"text":"Je t’ai aimée d’un amour éternel ; c’est pourquoi je te conserve ma bonté.","author":"Jérémie 31:3"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Ravelomanana"},{"role":"Parents du marié","names":"M. et Mme Andriamihaja"}],"story":[{"title":"La rencontre","text":"Un dimanche de printemps, à la sortie de la chorale, un sourire a suffi pour que tout commence."},{"title":"La demande","text":"Sous les jacarandas en fleurs, Rado a posé un genou à terre. La réponse tenait en un mot : oui."}],"program":[{"time":"13:30","title":"Accueil des invités","icon":"welcome"},{"time":"14:00","title":"Cérémonie religieuse","place":"Cathédrale d’Ambozontany","icon":"church"},{"time":"16:30","title":"Vin d’honneur","place":"Jardin de l’hôtel","icon":"champagne"},{"time":"19:00","title":"Dîner & soirée dansante","place":"Hôtel Zomatel","icon":"dance"}],"venue":{"name":"Hôtel Zomatel","address":"Tsianolondroa, Fianarantsoa","mapQuery":"Zomatel, Fianarantsoa, Madagascar"},"dressCode":{"text":"Tenue de cocktail, couleurs pastel bienvenues","colors":["#F4D9DF","#D8D2EC","#CFDDF0","#E7EEDB"],"photos":["/tenues/cortege-rose.webp"]},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/rose-1.webp","/couples/rose-3.webp","/couples/rose-2.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-09-15T23:59:00+03:00","contacts":[{"name":"Tiana","phone":"261340000005"}],"closing":"Avec tout notre amour"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-royal', 'miora-et-andry', 'mariage', 'royal', 'premium', 0, 'live', 'Miora & Andry', 'ESPACEROYAL', null, true,
  '{"musicUrl":"/musiques/royal.m4a","musicTitle":"Canon en ré (Pachelbel)","hosts":["Miora","Andry"],"headline":"Se disent oui","date":"2027-12-11T15:00:00+03:00","city":"Antananarivo","intro":"Nous avons l’immense joie de vous convier à notre mariage, une soirée placée sous le signe de l’élégance et de l’amour.","quote":{"text":"Deux valent mieux qu’un… et la corde à trois brins ne se rompt pas facilement.","author":"Ecclésiaste 4:9-12"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotoarisoa"},{"role":"Parents du marié","names":"M. et Mme Randrianasolo"}],"story":[{"title":"La rencontre","text":"Un gala de charité, une valse, et deux regards qui ne se sont plus quittés."},{"title":"La promesse","text":"Sous les lumières de la ville, Andry a demandé la main de Miora. La suite, nous voulons l’écrire avec vous."}],"program":[{"time":"14:00","title":"Mairie","place":"Hôtel de ville d’Analakely","icon":"townhall"},{"time":"15:30","title":"Bénédiction nuptiale","place":"Cathédrale d’Andohalo","icon":"church"},{"time":"18:00","title":"Vin d’honneur","icon":"champagne"},{"time":"19:00","title":"Séance photo","icon":"camera"},{"time":"20:00","title":"Réception","place":"Carlton Anosy","icon":"dinner"},{"time":"22:00","title":"Gâteau & piste de danse","icon":"cake"}],"venue":{"name":"Carlton Anosy","address":"Rue Pierre Stibbe, Anosy, Antananarivo","mapQuery":"Carlton Anosy, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de soirée : bleu saphir, noir ou champagne","colors":["#0D2C80","#0A1B3F","#D2A98A","#E3C27A"],"photos":["/tenues/couple-marine.webp"],"fabrics":{"#0A1B3F":"/tenues/satin-saphir.webp","#D2A98A":"/tenues/satin-beige.webp"}},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/rubis-3.webp","/couples/rubis-2.webp","/couples/rubis-4.webp","/couples/rubis-1.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-11-10T23:59:00+03:00","contacts":[{"name":"Miora","phone":"261340000006"}],"closing":"Avec tout notre amour"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-chocolat', 'nomena-et-fitia', 'mariage', 'chocolat', 'premium', 0, 'live', 'Nomena & Fitia', 'ESPACECHOCO', null, true,
  '{"musicUrl":"/musiques/chocolat.m4a","musicTitle":"Bossa cacao","hosts":["Nomena","Fitia"],"headline":"Se disent oui","date":"2027-08-21T15:00:00+03:00","city":"Mahajanga","intro":"Avec une immense joie, nous vous invitons à partager le plus beau jour de notre vie, dans une ambiance chaleureuse et élégante.","quote":{"text":"L’amour ne périt jamais.","author":"1 Corinthiens 13:8"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Andrianjafy"},{"role":"Parents du marié","names":"M. et Mme Rabemanantsoa"}],"story":[{"title":"Le début","text":"Une rencontre au bord de la mer, un café partagé, et des heures à parler sans voir le temps passer."},{"title":"Pour toujours","text":"Dix ans plus tard, nous voulons dire oui devant ceux que nous aimons le plus."}],"program":[{"time":"14:00","title":"Mairie","icon":"townhall"},{"time":"15:00","title":"Vin d’honneur","icon":"champagne"},{"time":"16:30","title":"Photos","icon":"camera"},{"time":"20:30","title":"Réception","place":"Hôtel Le Paradisa","icon":"dinner"},{"time":"21:30","title":"Piste de danse","icon":"dance"},{"time":"23:30","title":"Pièce montée","icon":"cake"}],"venue":{"name":"Hôtel Le Paradisa","address":"Boulevard Marcoz, Mahajanga","mapQuery":"Mahajanga, Madagascar"},"dressCode":{"text":"Tenue de soirée : chocolat, caramel ou crème","colors":[],"photos":["/tenues/robe-chocolat.webp","/tenues/nuancier-roses.webp"]},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/cacao-2.webp","/couples/cacao-1.webp","/couples/cacao-3.webp","/couples/cacao-4.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-07-20T23:59:00+03:00","contacts":[{"name":"Nomena","phone":"261340000007"}],"closing":"Avec tout notre amour"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-onyx', 'haja-et-lalaina', 'mariage', 'onyx', 'premium', 0, 'live', 'Haja & Lalaina', 'ESPACEONYX', null, true,
  '{"musicUrl":"/musiques/onyx.m4a","musicTitle":"Nocturne d’onyx","hosts":["Haja","Lalaina"],"headline":"Se disent oui","date":"2027-11-06T16:00:00+03:00","city":"Antsirabe","intro":"Nous serions honorés de votre présence pour célébrer notre union, lors d’une soirée chic et intime.","quote":{"text":"Mets-moi comme un sceau sur ton cœur.","author":"Cantique des cantiques 8:6"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Razanamparany"},{"role":"Parents du marié","names":"M. et Mme Rakotondrabe"}],"story":[{"title":"Le premier regard","text":"Un concert de jazz, une table partagée, et une conversation qui ne s’est jamais vraiment arrêtée."},{"title":"Le grand jour","text":"Après des années de complicité, nous voulons écrire la suite avec vous à nos côtés."}],"program":[{"time":"15:00","title":"Mairie","icon":"townhall"},{"time":"16:00","title":"Bénédiction","place":"Église luthérienne","icon":"church"},{"time":"18:00","title":"Cocktail","icon":"cocktail"},{"time":"19:30","title":"Dîner","place":"Hôtel des Thermes","icon":"dinner"},{"time":"22:00","title":"Soirée dansante","icon":"dance"}],"venue":{"name":"Hôtel des Thermes","address":"Avenue de l’Indépendance, Antsirabe","mapQuery":"Hôtel des Thermes, Antsirabe, Madagascar"},"dressCode":{"text":"Black tie : noir, gris ou argent","colors":["#0B0B0C","#3B3C40","#9A9CA3","#E3C27A"],"photos":["/tenues/couple-argent.webp"]},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/ivoire-5.webp","/couples/ivoire-3.webp","/couples/ivoire-1.webp","/couples/ivoire-2.webp","/couples/ivoire-4.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-10-06T23:59:00+03:00","contacts":[{"name":"Haja","phone":"261340000008"}],"closing":"Avec tout notre amour"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-prestige', 'tahina-30-ans', 'anniversaire', 'prestige', 'premium', 0, 'live', 'Tahina', 'ESPACEPRESTIGE', null, true,
  '{"musicUrl":"/musiques/prestige.m4a","musicTitle":"Salon privé","hosts":["Tahina"],"headline":"fête ses 30 ans","date":"2027-06-12T19:00:00+03:00","city":"Antananarivo","intro":"Trente ans, ça se fête ! Je serais heureux de vous compter parmi mes invités pour une soirée élégante et festive.","quote":{"text":"Ce ne sont pas les années de votre vie qui comptent, mais la vie dans vos années.","author":"Abraham Lincoln"},"story":[{"title":"Trente ans","text":"Trente années de rires, d’amitiés et de belles rencontres. Il est temps de les célébrer ensemble."}],"program":[{"time":"19:00","title":"Accueil des invités","icon":"welcome"},{"time":"19:30","title":"Cocktail","icon":"cocktail"},{"time":"20:30","title":"Dîner","icon":"dinner"},{"time":"22:00","title":"Gâteau & bougies","icon":"cake"},{"time":"22:30","title":"Soirée dansante","icon":"dance"}],"venue":{"name":"Le Louvre Hotel & Spa","address":"Antaninarenina, Antananarivo","mapQuery":"Le Louvre Hotel Antananarivo"},"dressCode":{"text":"Chic : bleu nuit, noir ou doré","colors":["#0A1E5E","#111111","#E3C27A","#F4ECDA"],"photos":["/tenues/couple-marine.webp"],"fabrics":{"#0A1E5E":"/tenues/satin-saphir.webp","#E3C27A":"/tenues/satin-champagne.webp"}},"gifts":{"text":"Votre présence est mon plus beau cadeau."},"gallery":["/anniversaires/homme-1.webp","/anniversaires/homme-2.webp","/anniversaires/homme-3.webp","/anniversaires/homme-4.webp"],"photoFocus":{"/anniversaires/homme-1.webp":"55% 20%","/anniversaires/homme-2.webp":"58% 28%","/anniversaires/homme-3.webp":"52% 22%","/anniversaires/homme-4.webp":"32% 12%"},"rsvpDeadline":"2027-05-30T23:59:00+03:00","contacts":[{"name":"Tahina","phone":"261340000009"}],"closing":"Merci de faire partie de ma vie"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-amalfi', 'fanilo-anniversaire', 'anniversaire', 'amalfi', 'premium', 0, 'live', 'Fanilo', 'ESPACEAMALFI', null, true,
  '{"musicUrl":"/musiques/amalfi.m4a","musicTitle":"Terrasse aux citrons","hosts":["Fanilo"],"headline":"fête son anniversaire","date":"2027-10-11T16:00:00+03:00","city":"Antananarivo","intro":"Je serais ravie de partager avec vous un après-midi ensoleillé, entre amis et en famille, autour d’un verre et de beaucoup de rires.","quote":{"text":"La vie est faite de petits bonheurs.","author":"Anonyme"},"program":[{"time":"16:00","title":"Accueil des invités","icon":"welcome","description":"Un verre de citronnade fraîche pour commencer"},{"time":"17:00","title":"Cocktail & jeux","icon":"cocktail"},{"time":"19:00","title":"Dîner","icon":"dinner"},{"time":"21:00","title":"Gâteau & bougies","icon":"cake"}],"venue":{"name":"Le Jardin des Citronniers","address":"Ivandry, Antananarivo","mapQuery":"Ivandry Antananarivo"},"dressCode":{"text":"Tenue d’été, haute en couleurs : jaune citron, orange, bleu ou vert","colors":["#F2D35A","#F08A24","#2F57B5","#2E8B63","#D8433A"],"photos":["/tenues/robes-couleurs.webp"]},"gifts":{"text":"Votre présence est le plus beau des cadeaux. Si vous souhaitez me faire plaisir, une participation à mon voyage en Italie me comblerait."},"gallery":["/anniversaires/amalfi-1.webp","/anniversaires/amalfi-2.webp","/anniversaires/amalfi-3.webp","/anniversaires/amalfi-4.webp"],"photoFocus":{"/anniversaires/amalfi-1.webp":"53% 19%","/anniversaires/amalfi-2.webp":"58% 25%","/anniversaires/amalfi-3.webp":"56% 18%","/anniversaires/amalfi-4.webp":"68% 32%"},"rsvpDeadline":"2027-09-30T23:59:00+03:00","contacts":[{"name":"Fanilo","phone":"261340000010"}],"closing":"Merci de faire partie de ma vie"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-eclat', 'nathan-anniversaire', 'anniversaire', 'eclat', 'premium', 0, 'live', 'Nathan', 'ESPACEECLAT', null, true,
  '{"musicUrl":"/musiques/eclat.m4a","musicTitle":"Joyeux anniversaire","hosts":["Nathan"],"headline":"fête son anniversaire","date":"2027-11-20T19:30:00+03:00","city":"Antananarivo","intro":"Une soirée qui brille, de la musique, et toutes les personnes que j’aime réunies. Je serais heureux de vous y voir.","quote":{"text":"Brillez, et laissez les autres briller.","author":"Anonyme"},"program":[{"time":"19:30","title":"Accueil & cocktail","icon":"cocktail"},{"time":"20:30","title":"Dîner","icon":"dinner"},{"time":"22:00","title":"Gâteau & bougies","icon":"cake"},{"time":"22:30","title":"Piste de danse","icon":"dance"}],"venue":{"name":"Le Rooftop","address":"Ankorondrano, Antananarivo","mapQuery":"Ankorondrano Antananarivo"},"dressCode":{"text":"Argent, blanc ou noir, une touche de paillettes bienvenue","colors":["#C4C8D0","#FFFFFF","#17181C","#DCCDFF"],"photos":["/tenues/couple-paillettes.webp"]},"gifts":{"text":"Votre présence est le plus beau des cadeaux."},"gallery":["/anniversaires/homme-3.webp","/anniversaires/homme-1.webp","/anniversaires/homme-2.webp","/anniversaires/homme-4.webp"],"photoFocus":{"/anniversaires/homme-1.webp":"55% 20%","/anniversaires/homme-2.webp":"58% 28%","/anniversaires/homme-3.webp":"52% 22%","/anniversaires/homme-4.webp":"32% 12%"},"rsvpDeadline":"2027-11-05T23:59:00+03:00","contacts":[{"name":"Nathan","phone":"261340000011"}],"closing":"Merci de faire partie de ma vie"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-minuit', 'fanja-et-tojo', 'mariage', 'minuit', 'premium', 0, 'live', 'Fanja & Tojo', 'ESPACEMINUIT', null, true,
  '{"musicUrl":"/musiques/minuit.m4a","musicTitle":"Valse de minuit","hosts":["Fanja","Tojo"],"headline":"Se disent oui","date":"2027-10-16T16:00:00+03:00","city":"Antananarivo","intro":"Notre histoire a commencé comme un conte. Nous serions heureux que vous soyez à nos côtés pour en écrire le plus beau chapitre.","quote":{"text":"L’amour est patient, il est plein de bonté.","author":"1 Corinthiens 13:4"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotomalala"},{"role":"Parents du marié","names":"M. et Mme Andriamanana"}],"story":[{"title":"La rencontre","text":"Un bal de fin d’année, une chaussure perdue dans l’escalier, et Tojo qui a passé la soirée à chercher à qui elle appartenait."},{"title":"La demande","text":"Sous un ciel étoilé, à minuit pile, il a posé un genou à terre. Elle a dit oui avant la fin de sa phrase."}],"program":[{"time":"14:00","title":"Mairie","place":"Hôtel de ville d’Analakely","icon":"townhall"},{"time":"16:00","title":"Bénédiction nuptiale","place":"Cathédrale d’Andohalo","icon":"church"},{"time":"18:30","title":"Vin d’honneur","icon":"champagne"},{"time":"20:00","title":"Dîner de gala","icon":"dinner"},{"time":"22:00","title":"Ouverture du bal","icon":"dance"},{"time":"00:00","title":"Le gâteau des douze coups","icon":"cake"}],"venue":{"name":"Domaine d’Ambohidratrimo","address":"Route d’Ambohidratrimo, Antananarivo","mapQuery":"Ambohidratrimo, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de bal : bleu nuit, bleu glacier, argent ou blanc","colors":["#0B1C44","#9DB8E8","#C9CED8","#F4F6FB"],"photos":["/tenues/robes-bleu-glacier.webp"],"fabrics":{"#0B1C44":"/tenues/satin-saphir.webp"}},"gifts":{"text":"Votre présence est le plus merveilleux des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/ivoire-4.webp","/couples/ivoire-5.webp","/couples/ivoire-1.webp","/couples/ivoire-3.webp","/couples/ivoire-2.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-09-15T23:59:00+03:00","contacts":[{"name":"Fanja","phone":"261340000012"}],"closing":"Et ils vécurent heureux, entourés de ceux qu’ils aiment"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-velours', 'tsiky-anniversaire', 'anniversaire', 'velours', 'premium', 0, 'live', 'Tsiky', 'ESPACEVELOURS', null, true,
  '{"musicUrl":"/musiques/velours.m4a","musicTitle":"Velours et champagne","hosts":["Tsiky"],"headline":"fête son anniversaire","date":"2027-06-12T19:30:00+03:00","city":"Antananarivo","intro":"Une soirée de velours, quelques bulles et les personnes que j’aime : il ne manque plus que vous pour que la fête soit parfaite.","quote":{"text":"Le bonheur est la seule chose qui se double si on le partage.","author":"Albert Schweitzer"},"program":[{"time":"19:30","title":"Accueil au champagne","icon":"champagne"},{"time":"20:30","title":"Dîner aux chandelles","icon":"dinner"},{"time":"22:00","title":"Gâteau et toast","icon":"cake"},{"time":"22:30","title":"Piste de danse","icon":"dance"}],"venue":{"name":"Villa Pétale","address":"Ivandry, Antananarivo","mapQuery":"Ivandry, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de soirée : bordeaux, crème ou une touche d’or","colors":["#6E1838","#EAD9BE","#C9A15B","#1C0A0E"],"photos":["/tenues/cortege-bordeaux.webp"],"fabrics":{"#6E1838":"/tenues/satin-bordeaux.webp","#EAD9BE":"/tenues/satin-creme.webp"}},"gifts":{"text":"Votre présence est mon plus beau cadeau. Pour ceux qui le souhaitent, une urne sera à disposition."},"gallery":["/anniversaires/velvet-1.webp","/anniversaires/velvet-2.webp","/anniversaires/velvet-3.webp"],"photoFocus":{"/anniversaires/velvet-1.webp":"49% 21%","/anniversaires/velvet-2.webp":"51% 12%","/anniversaires/velvet-3.webp":"51% 20%"},"rsvpDeadline":"2027-05-31T23:59:00+03:00","contacts":[{"name":"Tsiky","phone":"261340000014"}],"closing":"Merci d’être là pour lever votre verre avec moi"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-lanterne', 'mialy-anniversaire', 'anniversaire', 'lanterne', 'premium', 0, 'live', 'Mialy', 'ESPACELANTERNE', null, true,
  '{"musicUrl":"/musiques/lanterne.m4a","musicTitle":"Le vol des lanternes","hosts":["Mialy"],"headline":"fête son anniversaire","date":"2027-08-21T17:00:00+03:00","city":"Antananarivo","intro":"Au coucher du soleil, nous lâcherons des lanternes dans le ciel, chacune portant un vœu. J’aimerais que la vôtre s’envole avec les miennes.","quote":{"text":"Tout ce qui brille dans le ciel a commencé par un souhait.","author":"Proverbe"},"program":[{"time":"17:00","title":"Accueil au jardin","icon":"champagne"},{"time":"18:15","title":"Lâcher de lanternes","place":"Sur la pelouse, au coucher du soleil","icon":"star"},{"time":"19:30","title":"Dîner","icon":"dinner"},{"time":"21:00","title":"Gâteau et vœux","icon":"cake"},{"time":"21:30","title":"Soirée dansante","icon":"dance"}],"venue":{"name":"Jardin des Lys","address":"Ambohidahy, Antananarivo","mapQuery":"Ambohidahy, Antananarivo, Madagascar"},"dressCode":{"text":"Lilas, violet, crème ou une touche d’or","colors":["#3A2160","#B9A0D8","#F4EEFA","#D9A94E"],"photos":["/tenues/robes-lilas.webp"]},"gifts":{"text":"Votre présence est le plus beau des cadeaux. Une boîte à vœux vous attendra à l’entrée pour ceux qui le souhaitent."},"gallery":["/anniversaires/homme-1.webp","/anniversaires/homme-2.webp","/anniversaires/homme-3.webp","/anniversaires/homme-4.webp"],"photoFocus":{"/anniversaires/homme-1.webp":"55% 20%","/anniversaires/homme-2.webp":"58% 28%","/anniversaires/homme-3.webp":"52% 22%","/anniversaires/homme-4.webp":"32% 12%"},"rsvpDeadline":"2027-08-07T23:59:00+03:00","contacts":[{"name":"Mialy","phone":"261340000015"}],"closing":"Viens faire un vœu avec moi sous les lanternes !"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-ivoire', 'hasina-anniversaire', 'anniversaire', 'ivoire', 'premium', 0, 'live', 'Hasina', 'ESPACEIVOIRE', null, true,
  '{"musicUrl":"/musiques/ivoire.m4a","musicTitle":"Valse d’ivoire","hosts":["Hasina"],"headline":"fête son anniversaire","date":"2027-09-18T16:00:00+03:00","city":"Antananarivo","intro":"Une nouvelle année commence, et je voudrais la fêter entourée de celles et ceux qui comptent. Ce serait un bonheur de vous compter parmi nous.","quote":{"text":"Les années ne se comptent pas, elles se célèbrent.","author":"Proverbe"},"family":[{"role":"Ses parents","names":"M. et Mme Randrianarisoa"},{"role":"Sa marraine","names":"Mme Rasoanirina"}],"program":[{"time":"16:00","title":"Messe d’action de grâce","place":"Église Saint-Joseph, Mahamasina","icon":"church"},{"time":"18:00","title":"Cocktail et photos","place":"Les Jardins d’Ivandry","icon":"champagne"},{"time":"19:30","title":"Dîner","place":"Les Jardins d’Ivandry","icon":"dinner"},{"time":"21:30","title":"Gâteau et première danse","icon":"cake"}],"venue":{"name":"Les Jardins d’Ivandry","address":"Ivandry, Antananarivo","mapQuery":"Ivandry, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de soirée : ivoire, beige doré, vert olive ou une touche d’or","colors":["#FBF7EE","#E6D29E","#B8913F","#8E834B"],"photos":["/tenues/couple-olive.webp"],"fabrics":{"#FBF7EE":"/tenues/satin-ivoire.webp","#E6D29E":"/tenues/satin-champagne.webp"}},"gifts":{"text":"Votre présence est mon plus beau cadeau. Pour ceux qui le souhaitent, une urne vous attendra à l’entrée."},"gallery":["/anniversaires/ivory-1.webp","/anniversaires/ivory-2.webp","/anniversaires/ivory-3.webp"],"photoFocus":{"/anniversaires/ivory-1.webp":"46% 21%","/anniversaires/ivory-2.webp":"46% 21%","/anniversaires/ivory-3.webp":"51% 18%"},"rsvpDeadline":"2027-09-01T23:59:00+03:00","contacts":[{"name":"Hasina","phone":"261340000016"}],"closing":"Merci de faire partie de ma plus belle soirée"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, client_token, tables, is_demo, content)
values ('evt-demo-sylve', 'mirana-et-fy', 'mariage', 'sylve', 'premium', 0, 'live', 'Mirana & Fy', 'ESPACESYLVE', null, true,
  '{"musicUrl":"/musiques/sylve.m4a","musicTitle":"Prélude en do (Bach)","hosts":["Mirana","Fy"],"headline":"Save the date","date":"2027-08-14T16:00:00+03:00","city":"Antananarivo","intro":"Nous allons nous marier ! Venez célébrer avec nous le premier jour de notre vie à deux.","family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotondrabe"},{"role":"Parents du marié","names":"M. et Mme Andrianaivo"}],"program":[{"time":"16:00","title":"Cérémonie","place":"Dans le jardin","icon":"church"},{"time":"17:30","title":"Cocktail","icon":"champagne"},{"time":"19:30","title":"Dîner","icon":"dinner"},{"time":"22:00","title":"Première danse","icon":"dance"}],"venue":{"name":"Villa des Jacarandas","address":"Route d’Ivato, Antananarivo","mapQuery":"Ivato, Antananarivo, Madagascar"},"dressCode":{"text":"Nous aimerions vous voir dans les couleurs de notre journée : vert sauge, vert émeraude, champagne ou crème.","colors":["#8A9A7F","#0F4A36","#E4CDA6","#EFE9DC","#2B2B2B"],"photos":["/tenues/cortege-olive.webp"],"fabrics":{"#0F4A36":"/tenues/satin-emeraude.webp","#E4CDA6":"/tenues/satin-champagne.webp"}},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/couples/blush-1.webp","/couples/blush-3.webp","/couples/blush-2.webp","/couples/blush-4.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-2.webp":"66% 29%","/couples/rose-3.webp":"57% 29%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-2.webp":"52% 23%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/blush-1.webp":"53% 21%","/couples/blush-2.webp":"69% 20%","/couples/blush-3.webp":"57% 32%","/couples/blush-4.webp":"54% 33%"},"rsvpDeadline":"2027-07-14T23:59:00+03:00","contacts":[{"name":"Mirana","phone":"261340000017"},{"name":"Fy","phone":"261340000018"}],"closing":"Nous avons hâte de célébrer avec vous !"}'::jsonb)
on conflict (id) do update set
  slug = excluded.slug, type = excluded.type, template = excluded.template, plan = excluded.plan, status = excluded.status,
  client_name = excluded.client_name, client_token = excluded.client_token, tables = excluded.tables, content = excluded.content
where events.is_demo;

-- ─── Invités de démonstration ───
insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-1', 'evt-demo-mariage', 'RAKOTO2027', 'Famille Rakoto', 4, 'pending', 0, null, 'Table 1 — Famille', null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-2', 'evt-demo-mariage', 'ANDRY2027', 'Andry & Fara', 2, 'yes', 2, 'Félicitations, on sera là !', 'Table 3 — Amis', '2026-12-30T14:50:16.628Z', null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-3', 'evt-demo-mariage', 'HERY2027', 'Hery Randria', 1, 'no', 0, null, null, '2026-12-30T14:50:16.628Z', null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-4', 'evt-demo-mariage', 'NAMBININA27', 'Nambinina', 1, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-5', 'evt-demo-mariage', 'SOAFARA27', 'Soa & famille', 3, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-6', 'evt-demo-bapteme', 'DEMO2027', 'Famille Andrianina', 3, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-7', 'evt-demo-jardin', 'HASINA2027', 'Famille Razafy', 3, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-8', 'evt-demo-boheme', 'LOVA2027', 'Famille Rasoa', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-9', 'evt-demo-printemps', 'TIANA2027', 'Famille Rabe', 3, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-10', 'evt-demo-royal', 'ROYAL2027', 'Famille Rakotoarisoa', 4, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-11', 'evt-demo-chocolat', 'CHOCO2027', 'Famille Rasolofo', 3, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-12', 'evt-demo-onyx', 'ONYX2027', 'Famille Randria', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-13', 'evt-demo-prestige', 'PRESTIGE30', 'Famille Rakoto', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-14', 'evt-demo-amalfi', 'AMALFI2027', 'Famille Rabe', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-15', 'evt-demo-eclat', 'ECLAT2027', 'Famille Andria', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-16', 'evt-demo-minuit', 'MINUIT2027', 'Famille Rakotomalala', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-17', 'evt-demo-velours', 'VELOURS27', 'Famille Andrianjaka', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-18', 'evt-demo-lanterne', 'LANTERNE27', 'Famille Ravelo', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-19', 'evt-demo-ivoire', 'IVOIRE27', 'Famille Rakoto', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed, message, table_name, responded_at, checked_in_at)
values ('gst-20', 'evt-demo-sylve', 'SYLVE2027', 'Famille Rasolofo', 2, 'pending', 0, null, null, null, null)
on conflict (id) do nothing;

commit;

-- Contrôle : doit afficher 18 démos et 20 invités
select (select count(*) from events where is_demo) as demos, (select count(*) from guests where event_id like 'evt-demo-%') as invites;
