# Configuração dos avisos no mapa

Antes de usar os avisos geolocalizados, aplique
[`migrations/20261126170000_create_avisos_mapa.sql`](./migrations/20261126170000_create_avisos_mapa.sql)
no projeto Supabase pelo SQL Editor ou pelo Supabase CLI.

A migration cria `public.avisos_mapa`, permite a leitura pública dos avisos,
restringe inserção, edição e exclusão aos usuários cadastrados em
`public.administradores` e habilita as atualizações em tempo real usadas pelo
mapa.

## Dias da coleta comum

O script
[`migrations/20261209180000_migrar_dias_coleta_comum.sql`](./migrations/20261209180000_migrar_dias_coleta_comum.sql)
adapta `public.horarios` para armazenar apenas bairro e dia da semana. Antes de
substituir os registros ativos pelo cronograma confirmado, ele preserva os
dados atuais (inclusive possíveis registros de coleta seletiva) em
`public.horarios_backup_antes_dias_coleta`. A coluna `horario` é removida sem
`CASCADE`; dependências interrompem a transação em vez de serem removidas.

Revise e execute o script manualmente pelo SQL Editor do Supabase antes de
implantar/usar a versão atualizada da aplicação. Ele não é aplicado pela
aplicação. A cópia é criada apenas na primeira execução; guarde-a antes de
executar o script novamente ou de alterar o cronograma.
