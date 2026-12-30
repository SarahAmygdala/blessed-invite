-- Tenues d'inspiration et satins dans la section dress code des quinze démos, pour la base en ligne.
-- À coller dans Supabase > SQL Editor, puis Run, après demo-ivory.sql, demo-midnight.sql et demo-evergreen.sql.
-- Les images sont dans le site (public/tenues) : envoyer d'abord le code en ligne.
-- Ne touche que les démos (is_demo) ; peut être relancé sans risque.

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de soirée. Mesdames en robe longue, messieurs en costume noir. Nos couleurs : rouge, bordeaux et ivoire.","colors":["#A30F2C","#6E1838","#EFE4CF","#17181C"],"photos":["/tenues/cortege-bordeaux.webp"],"fabrics":{"#A30F2C":"/tenues/satin-rouge.webp","#6E1838":"/tenues/satin-bordeaux.webp","#EFE4CF":"/tenues/satin-ivoire.webp"}}$json$::jsonb)
where id = 'evt-demo-mariage' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tons clairs et vert sauge. Évitez le blanc, réservé à la mariée.","colors":["#F7F4EC","#C9CDB4","#8B9470","#66704A"],"photos":["/tenues/couple-sauge.webp"]}$json$::jsonb)
where id = 'evt-demo-jardin' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Très élégant & très chic","colors":[],"photos":["/tenues/couple-taupe.webp","/tenues/nuancier-feuilles.webp"]}$json$::jsonb)
where id = 'evt-demo-boheme' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de cocktail, couleurs pastel bienvenues","colors":["#F4D9DF","#D8D2EC","#CFDDF0","#E7EEDB"],"photos":["/tenues/cortege-rose.webp"]}$json$::jsonb)
where id = 'evt-demo-printemps' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de soirée : bleu saphir, noir ou champagne","colors":["#0D2C80","#0A1B3F","#D2A98A","#E3C27A"],"photos":["/tenues/couple-marine.webp"],"fabrics":{"#0A1B3F":"/tenues/satin-saphir.webp","#D2A98A":"/tenues/satin-beige.webp"}}$json$::jsonb)
where id = 'evt-demo-royal' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de soirée : chocolat, caramel ou crème","colors":[],"photos":["/tenues/robe-chocolat.webp","/tenues/nuancier-roses.webp"]}$json$::jsonb)
where id = 'evt-demo-chocolat' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Black tie : noir, gris ou argent","colors":["#0B0B0C","#3B3C40","#9A9CA3","#E3C27A"],"photos":["/tenues/couple-argent.webp"]}$json$::jsonb)
where id = 'evt-demo-onyx' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Chic : bleu nuit, noir ou doré","colors":["#0A1E5E","#111111","#E3C27A","#F4ECDA"],"photos":["/tenues/couple-marine.webp"],"fabrics":{"#0A1E5E":"/tenues/satin-saphir.webp","#E3C27A":"/tenues/satin-champagne.webp"}}$json$::jsonb)
where id = 'evt-demo-prestige' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue d’été, haute en couleurs : jaune citron, orange, bleu ou vert","colors":["#F2D35A","#F08A24","#2F57B5","#2E8B63","#D8433A"],"photos":["/tenues/robes-couleurs.webp"]}$json$::jsonb)
where id = 'evt-demo-amalfi' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Argent, blanc ou noir, une touche de paillettes bienvenue","colors":["#C4C8D0","#FFFFFF","#17181C","#DCCDFF"],"photos":["/tenues/couple-paillettes.webp"]}$json$::jsonb)
where id = 'evt-demo-eclat' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de bal : bleu nuit, bleu glacier, argent ou blanc","colors":["#0B1C44","#9DB8E8","#C9CED8","#F4F6FB"],"photos":["/tenues/robes-bleu-glacier.webp"],"fabrics":{"#0B1C44":"/tenues/satin-saphir.webp"}}$json$::jsonb)
where id = 'evt-demo-minuit' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de soirée : bordeaux, crème ou une touche d’or","colors":["#6E1838","#EAD9BE","#C9A15B","#1C0A0E"],"photos":["/tenues/cortege-bordeaux.webp"],"fabrics":{"#6E1838":"/tenues/satin-bordeaux.webp","#EAD9BE":"/tenues/satin-creme.webp"}}$json$::jsonb)
where id = 'evt-demo-velours' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Lilas, violet, crème ou une touche d’or","colors":["#3A2160","#B9A0D8","#F4EEFA","#D9A94E"],"photos":["/tenues/robes-lilas.webp"]}$json$::jsonb)
where id = 'evt-demo-lanterne' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Tenue de soirée : ivoire, beige doré, vert olive ou une touche d’or","colors":["#FBF7EE","#E6D29E","#B8913F","#8E834B"],"photos":["/tenues/couple-olive.webp"],"fabrics":{"#FBF7EE":"/tenues/satin-ivoire.webp","#E6D29E":"/tenues/satin-champagne.webp"}}$json$::jsonb)
where id = 'evt-demo-ivoire' and is_demo;

update events set content = jsonb_set(content, '{dressCode}', $json${"text":"Nous aimerions vous voir dans les couleurs de notre journée : vert sauge, vert émeraude, champagne ou crème.","colors":["#8A9A7F","#0F4A36","#E4CDA6","#EFE9DC","#2B2B2B"],"photos":["/tenues/cortege-olive.webp"],"fabrics":{"#0F4A36":"/tenues/satin-emeraude.webp","#E4CDA6":"/tenues/satin-champagne.webp"}}$json$::jsonb)
where id = 'evt-demo-sylve' and is_demo;
