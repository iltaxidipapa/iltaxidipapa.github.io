-- Lavori automatici: copia dei dati ogni lunedì, giro delle fonti due volte al giorno (orari UTC)
create extension if not exists pg_cron;
create extension if not exists pg_net;
select cron.schedule('copia-settimanale','20 2 * * 1','select public.copia_settimanale()');
select cron.schedule('custode','25 5,10 * * *',$$select net.http_post(url:='https://jdswnrlwwhccaprgiutj.supabase.co/functions/v1/custode',body:='{}'::jsonb,timeout_milliseconds:=60000)$$);
select cron.schedule('custode-eventi','35 5,10 * * *',$$select net.http_post(url:='https://jdswnrlwwhccaprgiutj.supabase.co/functions/v1/custode?gruppo=eventi',body:='{}'::jsonb,timeout_milliseconds:=120000)$$);
select cron.schedule('custode-teatri','45 5,10 * * *',$$select net.http_post(url:='https://jdswnrlwwhccaprgiutj.supabase.co/functions/v1/custode?gruppo=teatri',body:='{}'::jsonb,timeout_milliseconds:=120000)$$);
