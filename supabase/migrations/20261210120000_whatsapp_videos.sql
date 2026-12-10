-- Vídeos institucionais por WhatsApp aos proprietários (pedido do gestor, 2026-12-10).
--
-- Cada envio é um vídeo (arquivo no bucket público `videos`) + um texto, mandado
-- pelo modelo de marketing da Meta com o vídeo no cabeçalho, a uma lista de
-- proprietários escolhida na hora pelo admin. Quem grava é só a function
-- `enviar-video-whatsapp` (service role); a tela só lê.

create table if not exists public.whatsapp_videos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 2 and 120),
  video_path text not null check (char_length(video_path) between 3 and 300),
  texto text not null check (char_length(texto) between 1 and 700),
  teste boolean not null default false,
  total integer not null default 0,
  criado_por uuid references auth.users(id) on delete set null,
  criado_por_nome text,
  created_at timestamptz not null default now(),
  concluido_em timestamptz
);

create table if not exists public.whatsapp_videos_envios (
  id uuid primary key default gen_random_uuid(),
  video_id uuid not null references public.whatsapp_videos(id) on delete cascade,
  owner_id uuid references public.profiles(id) on delete set null,
  nome text,
  telefone text,
  status text not null default 'pendente'
    check (status in ('pendente', 'enviado', 'falhou', 'sem_telefone')),
  message_id text,
  erro text,
  enviado_em timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_whatsapp_videos_envios_video on public.whatsapp_videos_envios(video_id);
create index if not exists idx_whatsapp_videos_envios_owner on public.whatsapp_videos_envios(owner_id);

alter table public.whatsapp_videos enable row level security;
alter table public.whatsapp_videos_envios enable row level security;

-- Só admin lê. Sem policy de escrita: só a service role grava.
drop policy if exists "whatsapp_videos: admin le" on public.whatsapp_videos;
create policy "whatsapp_videos: admin le" on public.whatsapp_videos
  for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::app_role));

drop policy if exists "whatsapp_videos_envios: admin le" on public.whatsapp_videos_envios;
create policy "whatsapp_videos_envios: admin le" on public.whatsapp_videos_envios
  for select to authenticated
  using (public.has_role(auth.uid(), 'admin'::app_role));

revoke all on public.whatsapp_videos from anon;
revoke all on public.whatsapp_videos_envios from anon;
