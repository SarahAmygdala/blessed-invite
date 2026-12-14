-- Démo du modèle Midnight (Fanja & Tojo) pour la base en ligne.
-- À coller dans Supabase > SQL Editor, puis Run. Le script peut être relancé sans créer de doublon.
-- Les photos reprennent celles de la démo Royal en ligne (comme en local) ; à défaut, les images de démo.

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, content, is_demo, created_at)
values (
  'evt-demo-minuit', 'fanja-et-tojo', 'mariage', 'minuit', 'premium', 0, 'live', 'Fanja & Tojo',
  jsonb_set(
    $json${"hosts":["Fanja","Tojo"],"headline":"Se disent oui","date":"2027-10-16T16:00:00+03:00","city":"Antananarivo","intro":"Notre histoire a commencé comme un conte. Nous serions heureux que vous soyez à nos côtés pour en écrire le plus beau chapitre.","quote":{"text":"L’amour est patient, il est plein de bonté.","author":"1 Corinthiens 13:4"},"family":[{"role":"Parents de la mariée","names":"M. et Mme Rakotomalala"},{"role":"Parents du marié","names":"M. et Mme Andriamanana"}],"story":[{"title":"La rencontre","text":"Un bal de fin d’année, une chaussure perdue dans l’escalier, et Tojo qui a passé la soirée à chercher à qui elle appartenait."},{"title":"La demande","text":"Sous un ciel étoilé, à minuit pile, il a posé un genou à terre. Elle a dit oui avant la fin de sa phrase."}],"program":[{"time":"14:00","title":"Mairie","place":"Hôtel de ville d’Analakely","icon":"townhall"},{"time":"16:00","title":"Bénédiction nuptiale","place":"Cathédrale d’Andohalo","icon":"church"},{"time":"18:30","title":"Vin d’honneur","icon":"champagne"},{"time":"20:00","title":"Dîner de gala","icon":"dinner"},{"time":"22:00","title":"Ouverture du bal","icon":"dance"},{"time":"00:00","title":"Le gâteau des douze coups","icon":"cake"}],"venue":{"name":"Domaine d’Ambohidratrimo","address":"Route d’Ambohidratrimo, Antananarivo","mapQuery":"Ambohidratrimo, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de bal : bleu nuit, bleu glacier, argent ou blanc","colors":["#0B1C44","#9DB8E8","#C9CED8","#F4F6FB"]},"gifts":{"text":"Votre présence est le plus merveilleux des cadeaux. Une urne sera à disposition pour ceux qui le souhaitent."},"rsvpDeadline":"2027-09-15T23:59:00+03:00","contacts":[{"name":"Fanja","phone":"261340000012"}],"closing":"Et ils vécurent heureux, entourés de ceux qu’ils aiment","gallery":["/demo/photo-1.svg","/demo/photo-2.svg","/demo/photo-3.svg"]}$json$::jsonb,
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
values ('gst-16', 'evt-demo-minuit', 'MINUIT2027', 'Famille Rakotomalala', 2, 'pending', 0)
on conflict (id) do nothing;
