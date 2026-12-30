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
