-- Foto degli scontrini: archivio privato, visibile solo a chi condivide i dati
alter table public.corse add column if not exists foto text;
alter table public.rifornimenti add column if not exists foto text;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values('scontrini','scontrini',false,2097152,array['image/jpeg']) on conflict(id) do nothing;
drop policy if exists scontrini_comuni on storage.objects;
create policy scontrini_comuni on storage.objects for all to authenticated
  using (bucket_id='scontrini' and (storage.foldername(name))[1]=(select public.mio_archivio())::text)
  with check (bucket_id='scontrini' and (storage.foldername(name))[1]=(select public.mio_archivio())::text);
notify pgrst, 'reload schema';
