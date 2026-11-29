-- Bloqueio de limpeza (CLAUDE.md §3.22): mais quatro imóveis no escopo.
--
-- Pedido do gestor em 2026-11-29: KATIA, JULIANA2, LUANABÚZIOS e BRANCO entram
-- na lista. O GIOVANI (12673105) também foi pedido, mas já estava nela.
-- Ids conferidos na Hostex (GET /properties) no mesmo dia:
--   12825345 JULIANA2 · 12828975 LUANABÚZIOS · 12841745 KATIA · 12855336 BRANCO
--
-- A lista é a mesma de IMOVEIS_LIMPEZA em
-- supabase/functions/_shared/limpeza/calculo.ts. A constraint é a segunda
-- tranca: o registro é gravado antes da escrita na Hostex, então imóvel fora
-- daqui nunca é escrito, nem se o código errar.

alter table public.cleaning_blocks drop constraint if exists cleaning_blocks_escopo;
alter table public.cleaning_blocks add constraint cleaning_blocks_escopo check (property_id in (
  12673095, 12673096, 12673098, 12673103, 12673105, 12673106, 12673107, 12673108, 12673110,
  12673111, 12673116, 12673122, 12673126, 12673129, 12673132, 12673135, 12673140, 12673141,
  12825345, 12828975, 12841745, 12855336
));
