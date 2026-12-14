# MoraAsa — Fametrahana ny rafitra vidéo

Ity SQL ity dia tsy maintsy alefa indray mandeha ao amin'ny Supabase alohan'ny hampiasana ny vidéo ao MoraAsa.

## Dingana

1. Sokafy ny Supabase SQL Editor: https://supabase.com/dashboard/project/uftsoodrguqcssjnvwuz/sql/new
2. Sokafy ao GitHub ny rakitra `video-campaigns.sql`: https://github.com/mahasoa14/moraasa/blob/main/supabase/video-campaigns.sql
3. Adikao manontolo ny votoatin'ilay rakitra SQL.
4. Apetaho ao amin'ny SQL Editor.
5. Tsindrio **Run**.
6. Raha miseho ny `Success. No rows returned` na `Success` tsy misy error, dia vita ny fametrahana database.

## Inona no ampidirin'io SQL io?

- Manampy ny làlan'ny vidéo sy ny faharetany ao amin'ny campaigns.
- Mamorona Storage Bucket **private** antsoina hoe `campaign-videos`.
- Mametra ny upload ho an'ny Annonceur tompon'ny campagne miandry.
- Mamela ny Super Admin hijery vidéo, ary ny mpikambana mavitrika hijery vidéo an'ny campagne efa active ihany.
- Mamorona tabilao manokana ho an'ny réactions sy ny watch sessions.
- Mametra ho vidéo 5 isan'andro isaky ny mpikambana, araka ny ora eto Madagasikara.
- Miantoka valisoa iray monja isaky ny vidéo sy mpikambana, ary mampihena ny tetibolan'ny campagne rehefa omena valisoa.
- Manakana ny activation raha tsy misy vidéo 15 segondra na tsy voamarina ny fandoavana feno.

## Fiarovana

Tsy ovaina ny tabilao `profiles`, ny kaonty Super Admin efa misy, na ny RLS policies efa napetraka. Tsy ampidirina ao amin'ny kaody frontend ny service-role key.

**Aza mamafa na manova ny kaonty Super Admin.**
