-- Executar no SQL Editor do Supabase. Troque o email no fim.
create table public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create function public.is_admin() returns boolean language sql security definer set search_path = '' stable
as $$ select exists(select 1 from public.admins where user_id = auth.uid()) $$;
create table public.viaturas (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  marca text not null, modelo text not null, versao text, cor text,
  ano int not null check (ano between 1900 and 2100),
  km int not null check (km >= 0), cilindrada int not null check (cilindrada >= 0),
  potencia int not null check (potencia >= 0), portas int not null check (portas between 0 and 9),
  preco int not null check (preco >= 0),
  combustivel text not null, caixa text not null, descricao text, extras text,
  fotos text[] not null default '{}',
  estado text not null default 'Disponível' check (estado in ('Disponível','Reservado','Vendido')),
  publicado boolean not null default false
);
alter table public.viaturas enable row level security;
create policy ler on public.viaturas for select using (publicado or public.is_admin());
create policy gerir on public.viaturas for all to authenticated using (public.is_admin()) with check (public.is_admin());
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('fotos','fotos',true,5242880,array['image/jpeg']);
create policy fotos_admin on storage.objects for all to authenticated
using (bucket_id='fotos' and public.is_admin()) with check (bucket_id='fotos' and public.is_admin());
-- Depois de criar o seu utilizador em Authentication > Users:
insert into public.admins select id from auth.users where email = 'O-SEU-EMAIL';
