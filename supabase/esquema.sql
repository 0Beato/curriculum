-- Banco do currículo: registro de visitas (privado) e curtidas.
-- Rode este arquivo inteiro no SQL Editor do Supabase.
--
-- Regras de acesso:
--   * qualquer visitante pode INSERIR uma visita ou uma curtida;
--   * ninguém lê as tabelas pelo site: os nomes só aparecem para o dono, no painel do Supabase;
--   * o site só enxerga os totais, pela função contadores().

create table if not exists public.visitas (
  id         bigint generated always as identity primary key,
  visitante  uuid not null,
  nome       text not null check (char_length(btrim(nome)) between 1 and 20 and nome !~ '[[:cntrl:]]'),
  origem     text not null default '' check (origem in ('', 'recrutamento', 'trabalho', 'faculdade', 'linkedin', 'amigo', 'curioso')),
  idioma     text not null default 'pt' check (idioma in ('pt', 'en')),
  criado_em  timestamptz not null default now()
);

create table if not exists public.curtidas (
  visitante  uuid primary key,
  criado_em  timestamptz not null default now()
);

alter table public.visitas  enable row level security;
alter table public.curtidas enable row level security;

drop policy if exists "visitante registra visita" on public.visitas;
create policy "visitante registra visita" on public.visitas
  for insert to anon with check (true);

drop policy if exists "visitante deixa curtida" on public.curtidas;
create policy "visitante deixa curtida" on public.curtidas
  for insert to anon with check (true);

-- O Supabase dá permissões amplas por padrão em tabelas novas; aqui fica só o necessário.
revoke all on public.visitas, public.curtidas from anon, authenticated;
grant insert (visitante, nome, origem, idioma) on public.visitas to anon;
grant insert (visitante) on public.curtidas to anon;

-- Freio contra enxurrada: limita quantas linhas novas entram por minuto e por visitante.
create or replace function public.limitar_insercoes()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  no_minuto int;
  do_visitante int;
begin
  if tg_table_name = 'visitas' then
    select count(*) into no_minuto from public.visitas where criado_em > now() - interval '1 minute';
    select count(*) into do_visitante from public.visitas where visitante = new.visitante and criado_em > now() - interval '1 hour';
    if do_visitante >= 5 then
      return null; -- mesma pessoa entrando várias vezes: ignora em silêncio
    end if;
  else
    select count(*) into no_minuto from public.curtidas where criado_em > now() - interval '1 minute';
  end if;
  if no_minuto >= 30 then
    raise exception 'muitas requisicoes' using errcode = '54000';
  end if;
  new.criado_em := now(); -- a data é sempre a do servidor
  return new;
end;
$$;

drop trigger if exists limitar_visitas on public.visitas;
create trigger limitar_visitas before insert on public.visitas
  for each row execute function public.limitar_insercoes();

drop trigger if exists limitar_curtidas on public.curtidas;
create trigger limitar_curtidas before insert on public.curtidas
  for each row execute function public.limitar_insercoes();

create index if not exists visitas_criado_em on public.visitas (criado_em);
create index if not exists visitas_visitante on public.visitas (visitante, criado_em);
create index if not exists curtidas_criado_em on public.curtidas (criado_em);

-- Totais públicos: pessoas diferentes que visitaram e quantas amaram.
create or replace function public.contadores()
returns json
language sql
security definer
set search_path = public
stable
as $$
  select json_build_object(
    'visitas',  (select count(distinct visitante) from public.visitas),
    'curtidas', (select count(*) from public.curtidas)
  );
$$;

revoke all on function public.contadores() from public;
revoke all on function public.limitar_insercoes() from public, anon, authenticated;
grant execute on function public.contadores() to anon;
