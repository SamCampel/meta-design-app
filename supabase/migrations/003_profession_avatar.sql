-- Profissão (o app é focado em design, mas aceita outras áreas) e foto de perfil.

alter table public.profiles
  add column if not exists profession text not null default 'design'
    check (profession in ('design', 'outro')),
  add column if not exists avatar_path text
    check (avatar_path is null or (char_length(avatar_path) <= 200 and avatar_path like id::text || '/%'));

-- Fotos de perfil: bucket PRIVADO (a foto só abre por link assinado),
-- até 2 MB e só imagens JPG, PNG ou WebP.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Cada usuário só mexe na própria pasta: avatars/<user_id>/arquivo
create policy "avatar: ler a própria" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatar: enviar na própria pasta" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatar: alterar a própria" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "avatar: apagar a própria" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
