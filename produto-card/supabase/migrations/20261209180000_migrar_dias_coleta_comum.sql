-- Execute manualmente no SQL Editor do Supabase, depois de revisar o backup.
-- A primeira execução preserva todos os registros antigos, inclusive os de
-- coleta seletiva, na tabela horarios_backup_antes_dias_coleta.
begin;

do $$
begin
  if to_regclass('public.horarios') is null then
    raise exception 'A tabela public.horarios não existe; nenhuma alteração foi aplicada.';
  end if;

  if to_regclass('public.horarios_backup_antes_dias_coleta') is null then
    execute
      'create table public.horarios_backup_antes_dias_coleta as table public.horarios';
  end if;
end
$$;

-- A cópia acima mantém o formato e os dados anteriores. A remoção de horário
-- não usa CASCADE, para interromper a transação caso haja dependências.
alter table public.horarios
  drop column if exists horario;

-- Substitui o conteúdo ativo por dados confirmados de coleta comum.
delete from public.horarios;

create unique index if not exists horarios_bairro_dia_uidx
  on public.horarios (bairro, dia);

insert into public.horarios (bairro, dia)
values
  ('Primavera', 'Segunda-feira'),
  ('Primavera', 'Quarta-feira'),
  ('Primavera', 'Sexta-feira'),
  ('Três Marias', 'Segunda-feira'),
  ('Três Marias', 'Quarta-feira'),
  ('Três Marias', 'Sexta-feira'),
  ('Olímpica', 'Segunda-feira'),
  ('Olímpica', 'Quarta-feira'),
  ('Olímpica', 'Sexta-feira'),
  ('Parque Amador', 'Segunda-feira'),
  ('Parque Amador', 'Quarta-feira'),
  ('Parque Amador', 'Sexta-feira'),
  ('São José', 'Segunda-feira'),
  ('São José', 'Quarta-feira'),
  ('São José', 'Sexta-feira'),
  ('Tamandaré', 'Segunda-feira'),
  ('Tamandaré', 'Quarta-feira'),
  ('Tamandaré', 'Sexta-feira'),
  ('Novo Esteio', 'Terça-feira'),
  ('Novo Esteio', 'Quinta-feira'),
  ('Novo Esteio', 'Sábado'),
  ('Industrial', 'Terça-feira'),
  ('Industrial', 'Quinta-feira'),
  ('Industrial', 'Sábado'),
  ('São Sebastião', 'Terça-feira'),
  ('São Sebastião', 'Quinta-feira'),
  ('São Sebastião', 'Sábado'),
  ('Jardim Planalto', 'Terça-feira'),
  ('Jardim Planalto', 'Quinta-feira'),
  ('Jardim Planalto', 'Sábado'),
  ('Santo Inácio', 'Terça-feira'),
  ('Santo Inácio', 'Quinta-feira'),
  ('Santo Inácio', 'Sábado'),
  ('Centro', 'Segunda-feira'),
  ('Centro', 'Terça-feira'),
  ('Centro', 'Quarta-feira'),
  ('Centro', 'Quinta-feira'),
  ('Centro', 'Sexta-feira'),
  ('Centro', 'Sábado');

commit;
