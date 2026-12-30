-- Photos des couples dans les neuf démos de mariage, pour la base en ligne.
-- À coller dans Supabase > SQL Editor, puis Run, après demo-midnight.sql et demo-evergreen.sql.
-- Les photos sont dans le site (public/couples) : envoyer d'abord le code en ligne.
-- Ne touche que les démos (is_demo) ; peut être relancé sans risque.

update events set content = content || $json${"gallery":["/couples/rubis-2.webp","/couples/rubis-1.webp","/couples/rubis-3.webp","/couples/rubis-4.webp"],"photoFocus":{"/couples/rubis-2.webp":"50% 27%","/couples/rubis-1.webp":"60% 38%","/couples/rubis-3.webp":"62% 35%","/couples/rubis-4.webp":"48% 32%"}}$json$::jsonb
where id = 'evt-demo-mariage' and is_demo;

update events set content = content || $json${"gallery":["/couples/cacao-4.webp","/couples/cacao-1.webp","/couples/cacao-3.webp","/couples/cacao-2.webp"],"photoFocus":{"/couples/cacao-4.webp":"52% 23%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-2.webp":"52% 23%"}}$json$::jsonb
where id = 'evt-demo-jardin' and is_demo;

update events set content = content || $json${"gallery":["/couples/blush-4.webp","/couples/blush-3.webp","/couples/blush-2.webp","/couples/blush-1.webp"],"photoFocus":{"/couples/blush-4.webp":"54% 33%","/couples/blush-3.webp":"57% 32%","/couples/blush-2.webp":"69% 20%","/couples/blush-1.webp":"53% 21%"}}$json$::jsonb
where id = 'evt-demo-boheme' and is_demo;

update events set content = content || $json${"gallery":["/couples/rose-1.webp","/couples/rose-3.webp","/couples/rose-2.webp"],"photoFocus":{"/couples/rose-1.webp":"48% 28%","/couples/rose-3.webp":"57% 29%","/couples/rose-2.webp":"66% 29%"}}$json$::jsonb
where id = 'evt-demo-printemps' and is_demo;

update events set content = content || $json${"gallery":["/couples/rubis-3.webp","/couples/rubis-2.webp","/couples/rubis-4.webp","/couples/rubis-1.webp"],"photoFocus":{"/couples/rubis-3.webp":"62% 35%","/couples/rubis-2.webp":"50% 27%","/couples/rubis-4.webp":"48% 32%","/couples/rubis-1.webp":"60% 38%"}}$json$::jsonb
where id = 'evt-demo-royal' and is_demo;

update events set content = content || $json${"gallery":["/couples/cacao-2.webp","/couples/cacao-1.webp","/couples/cacao-3.webp","/couples/cacao-4.webp"],"photoFocus":{"/couples/cacao-2.webp":"52% 23%","/couples/cacao-1.webp":"50% 27%","/couples/cacao-3.webp":"48% 26%","/couples/cacao-4.webp":"52% 23%"}}$json$::jsonb
where id = 'evt-demo-chocolat' and is_demo;

update events set content = content || $json${"gallery":["/couples/ivoire-5.webp","/couples/ivoire-3.webp","/couples/ivoire-1.webp","/couples/ivoire-2.webp","/couples/ivoire-4.webp"],"photoFocus":{"/couples/ivoire-2.webp":"51% 33%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-5.webp":"52% 23%","/couples/ivoire-4.webp":"52% 17%"}}$json$::jsonb
where id = 'evt-demo-onyx' and is_demo;

update events set content = content || $json${"gallery":["/couples/ivoire-4.webp","/couples/ivoire-5.webp","/couples/ivoire-1.webp","/couples/ivoire-3.webp","/couples/ivoire-2.webp"],"photoFocus":{"/couples/ivoire-4.webp":"52% 17%","/couples/ivoire-5.webp":"52% 23%","/couples/ivoire-1.webp":"66% 22%","/couples/ivoire-3.webp":"59% 24%","/couples/ivoire-2.webp":"51% 33%"}}$json$::jsonb
where id = 'evt-demo-minuit' and is_demo;

update events set content = content || $json${"gallery":["/couples/blush-1.webp","/couples/blush-3.webp","/couples/blush-2.webp","/couples/blush-4.webp"],"photoFocus":{"/couples/blush-1.webp":"53% 21%","/couples/blush-3.webp":"57% 32%","/couples/blush-2.webp":"69% 20%","/couples/blush-4.webp":"54% 33%"}}$json$::jsonb
where id = 'evt-demo-sylve' and is_demo;
