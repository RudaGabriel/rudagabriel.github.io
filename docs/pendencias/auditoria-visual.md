# Auditoria visual: correções pendentes

**Situação:** adiada a pedido do dono em 24/12/2026. **Não implementar sem a aprovação dele.**

Auditoria feita no Chrome do computador, com telas estreitas simuladas (sem celular real). Os nove itens foram reproduzidos, e as correções foram prototipadas e apresentadas em prévias (antes e depois, temas claro e escuro).

| Item | Achado | Correção prototipada | Medida (antes → depois) |
|---|---|---|---|
| 1 | Edição em 1280 px: campo Produto e data cortados | Produto mais largo; botões Cancelar e Salvar em outra linha | cortados → inteiros |
| 2 | 320 a 390 px: campo Vencimento cortado | Mais largura que Quantidade; abaixo de 360 px, um campo por linha | 390 px: 117 → 166 px; 360 px: 102 → 146 px |
| 3 | Título cortado no celular | Nome da loja em cima e nome do aplicativo embaixo | cortado → inteiro (loja muito longa mantém reticências) |
| 4 | Rodapé da lista cortado em "Sincroni..." | Até duas linhas | cortado → inteiro |
| 5 | Cartões muito altos em 360 px; sino sozinho na linha | Nome na largura toda; botões junto à data; sino preso à última palavra | 109–112 → 106 px de altura |
| 6 | Contraste abaixo de 4,5:1 | Cores mais fortes nos dois temas | 2,86–3,9 → mínimo de 4,99 nos textos medidos |
| 7 | Alvos de toque pequenos | Área de toque de pelo menos 44 px, sem mudar o desenho | miniatura, seta do resumo e voltar ao topo |
| 8 | Fontes pequenas | Cabeçalho da tabela e código de barras maiores | 11,5 e 11,8 → 12,8 px |
| 9 | Vencidos riscados e em cinza, difíceis de ler | Sem riscado; prazo em anos e meses | "há 29 meses" → "há 2 anos e 5 meses" |

## Escolhas que dependem do dono

- O âmbar mais escuro do tema claro também muda sinos, barras laterais e a borda da edição.
- Abaixo de 360 px, o ícone do aplicativo sai do topo.
- Até 520 px, o botão da nuvem mostra somente o ponto, sem o texto.
- O título em duas linhas vale até 700 px, e a tabela fica mais justa entre 861 e 1023 px.
- No celular, um nome longo continua rolando dentro do campo Produto durante a edição.
- O prazo em anos e meses vale somente para vencidos e também aparece na planilha CSV.

## Não verificado

iPhone real, câmera e leitor, modo paisagem.

## Como retomar

1. Aplicar o protótipo: `git apply docs/pendencias/auditoria-visual.patch` (gerado sobre `style.css` e `app.js` de 24/12/2026; se o código tiver mudado, aplicar à mão).
2. O CSS do protótipo foi acrescentado em blocos no fim de `style.css`: unificar com as regras existentes antes de publicar.
3. Cumprir o checklist do `CLAUDE.md`: versão `?v=`, README, testes a 320, 360, 390, 430, 600, 768, 861, 1024 e 1280 px.
4. Refazer as capturas de `docs/` e o banner.
5. Apagar esta pasta.
