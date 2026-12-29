-- Démo du modèle Evergreen (Mirana & Fy) pour la base en ligne.
-- À coller dans Supabase > SQL Editor, puis Run. Le script peut être relancé sans créer de doublon.
-- Les photos reprennent celles de la démo Royal en ligne (comme en local) ; à défaut, les images de démo.

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, content, is_demo, created_at)
values (
  'evt-demo-sylve', 'mirana-et-fy', 'mariage', 'sylve', 'premium', 0, 'live', 'Mirana & Fy',
  jsonb_set(
    $json${"hosts":["Mirana","Fy"],"headline":"Save the date","date":"2027-08-14T16:00:00+03:00","city":"Antananarivo","intro":"Nous allons nous marier ! Venez célébrer avec nous le premier jour de notre vie à deux.","family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotondrabe"},{"role":"Parents du marié","names":"M. et Mme Andrianaivo"}],"program":[{"time":"16:00","title":"Cérémonie","place":"Dans le jardin","icon":"church"},{"time":"17:30","title":"Cocktail","icon":"champagne"},{"time":"19:30","title":"Dîner","icon":"dinner"},{"time":"22:00","title":"Première danse","icon":"dance"}],"venue":{"name":"Villa des Jacarandas","address":"Route d’Ivato, Antananarivo","mapQuery":"Ivato, Antananarivo, Madagascar"},"dressCode":{"text":"Nous aimerions vous voir dans les couleurs de notre journée : vert sauge, vert forêt, crème ou gris perle.","colors":["#8A9A7F","#213524","#EFE9DC","#B9B8B2","#2B2B2B"]},"gifts":{"text":"Votre présence est notre plus beau cadeau. Une urne sera à disposition pour ceux qui le souhaitent."},"gallery":["/demo/photo-1.svg","/demo/photo-2.svg","/demo/photo-3.svg"],"rsvpDeadline":"2027-07-14T23:59:00+03:00","contacts":[{"name":"Mirana","phone":"261340000017"},{"name":"Fy","phone":"261340000018"}],"closing":"Nous avons hâte de célébrer avec vous !"}$json$::jsonb,
    '{gallery}',
    coalesce(
      (select content->'gallery' from events where id = 'evt-demo-royal' and jsonb_array_length(content->'gallery') > 0),
      '["/demo/photo-1.svg","/demo/photo-2.svg","/demo/photo-3.svg"]'::jsonb
    )
  ),
  true, now()
)
on conflict (id) do nothing;

insert into guests (id, event_id, token, name, max_seats, status, seats_confirmed)
values ('gst-20', 'evt-demo-sylve', 'SYLVE2027', 'Famille Rasolofo', 2, 'pending', 0)
on conflict (id) do nothing;
