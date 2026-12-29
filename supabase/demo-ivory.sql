-- Démo du modèle Ivory (Hasina) pour la base en ligne.
-- À coller dans Supabase > SQL Editor, puis Run. Le script peut être relancé sans créer de doublon.
-- Les photos reprennent celles de la démo Royal en ligne (comme en local) ; à défaut, les images de démo (le médaillon affiche alors l'initiale).

insert into events (id, slug, type, template, plan, extra_guests, status, client_name, content, is_demo, created_at)
values (
  'evt-demo-ivoire', 'hasina-anniversaire', 'anniversaire', 'ivoire', 'premium', 0, 'live', 'Hasina',
  jsonb_set(
    $json${"hosts":["Hasina"],"headline":"fête son anniversaire","date":"2027-09-18T16:00:00+03:00","city":"Antananarivo","intro":"Une nouvelle année commence, et je voudrais la fêter entourée de celles et ceux qui comptent. Ce serait un bonheur de vous compter parmi nous.","quote":{"text":"Les années ne se comptent pas, elles se célèbrent.","author":"Proverbe"},"family":[{"role":"Ses parents","names":"M. et Mme Randrianarisoa"},{"role":"Sa marraine","names":"Mme Rasoanirina"}],"program":[{"time":"16:00","title":"Messe d’action de grâce","place":"Église Saint-Joseph, Mahamasina","icon":"church"},{"time":"18:00","title":"Cocktail et photos","place":"Les Jardins d’Ivandry","icon":"champagne"},{"time":"19:30","title":"Dîner","place":"Les Jardins d’Ivandry","icon":"dinner"},{"time":"21:30","title":"Gâteau et première danse","icon":"cake"}],"venue":{"name":"Les Jardins d’Ivandry","address":"Ivandry, Antananarivo","mapQuery":"Ivandry, Antananarivo, Madagascar"},"dressCode":{"text":"Tenue de soirée : ivoire, beige doré, vert olive ou une touche d’or","colors":["#FBF7EE","#E6D29E","#B8913F","#8E834B"]},"gifts":{"text":"Votre présence est mon plus beau cadeau. Pour ceux qui le souhaitent, une urne vous attendra à l’entrée."},"gallery":["/demo/photo-1.svg","/demo/photo-2.svg","/demo/photo-3.svg"],"rsvpDeadline":"2027-09-01T23:59:00+03:00","contacts":[{"name":"Hasina","phone":"261340000016"}],"closing":"Merci de faire partie de ma plus belle soirée"}$json$::jsonb,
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
values ('gst-19', 'evt-demo-ivoire', 'IVOIRE27', 'Famille Rakoto', 2, 'pending', 0)
on conflict (id) do nothing;
