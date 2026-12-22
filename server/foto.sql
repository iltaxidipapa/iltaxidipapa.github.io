-- Foto degli scontrini: archivio privato, ognuno vede solo le proprie
alter table public.corse add column if not exists foto text;
alter table public.rifornimenti add column if not exists foto text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('scontrini','scontrini',false,2097152,array['image/jpeg']) on conflict(id) do nothing;
drop policy if exists scontrini_miei on storage.objects;
create policy scontrini_miei on storage.objects for all to authenticated
  using (bucket_id='scontrini' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='scontrini' and (storage.foldername(name))[1]=(select auth.uid())::text);
notify pgrst, 'reload schema';
