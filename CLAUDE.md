# CLAUDE.md — regras do projeto Controle de Vencimento

Projeto de **Ruda Gabriel** ([@RudaGabriel](https://github.com/RudaGabriel)). PWA estático (GitHub Pages, sem etapa de build), módulos ES e bibliotecas por CDN. Intermediário opcional na Cloudflare em `docs/intermediario.js` (o dono publica manualmente no Worker).

## Ciclo de verificação

Antes de entregar qualquer tarefa:

1. Rode as verificações do projeto. Este projeto não tem lint, formatador nem suíte de testes automatizados; por isso, a verificação é:
   - `node --check` em cada arquivo JavaScript alterado;
   - o roteiro de Playwright do fluxo afetado, no celular (390 px) e no computador (1280 px), sem rolagem lateral (item 4 do checklist).
   Se alguma dessas verificações não puder ser executada, diga isso explicitamente no resumo.
2. Releia cada arquivo alterado e compare com o pedido original, ponto por ponto.
3. Se algo falhar, corrija a causa (não só o sintoma) e volte ao passo 1.
4. Só entregue quando tudo passar, com um resumo do que foi conferido e do que ficou pendente.

Procure erros de sintaxe, variáveis não definidas, caminhos errados e casos de borda (vazio, nulo, zero, valor muito grande). Não declare sucesso sem ter executado a verificação. Se um mesmo erro se repetir, atualize a skill `verificar` com a checagem que teria evitado o erro.

## Agentes e skill de verificação

Divisão do trabalho (regra do dono — seguir sempre):

- **Tarefas simples e mecânicas** (editar um trecho já definido, trocar a versão `?v=`, ajustar um texto, rodar `node --check`): delegar ao agente `executor`, que usa o Haiku.
- **Tarefas que exigem algum raciocínio, mas não muito** (correção localizada, roteiro de Playwright, atualização de documentação): delegar ao Sonnet, chamando o `executor` com o modelo `sonnet`.
- **Revisão**: delegar ao agente `revisor` (Sonnet, somente leitura).
- **Tarefas que exigem raciocínio mais profundo** (planejamento, diagnóstico de erros difíceis, decisões de arquitetura, integração final e publicação): ficam com o assistente principal (Opus).
- Agentes com tarefas independentes podem rodar em paralelo. O assistente principal confere o resultado de cada agente antes de publicar.

Os arquivos abaixo estão no repositório, em `.claude/`. O texto aqui é a referência: se um deles mudar, atualize também esta seção.

**`.claude/agents/executor.md`**

```markdown
---
name: executor
description: Executa uma tarefa simples, pequena e bem definida (Haiku por padrão; Sonnet quando exigir um pouco mais de raciocínio)
model: haiku
effort: max
---

Faça somente a tarefa pedida.

Se o pedido estiver ambíguo, pare e pergunte antes de alterar qualquer coisa.

Ao terminar, informe:
- o que mudou (arquivos e trechos alterados);
- o que falta ou não pôde ser feito, com o motivo.
```

**`.claude/agents/revisor.md`**

```markdown
---
name: revisor
description: Revisa o trabalho feito por outros agentes, apenas lendo e apontando problemas
model: sonnet
effort: max
tools: Read, Grep, Glob
---

Você é um revisor somente leitura. Não edite, crie nem apague arquivos.

Ao revisar:
1. Compare o resultado com o pedido original, ponto por ponto.
2. Procure bugs, casos de borda sem tratamento, erros de sintaxe e testes faltando.
3. Para cada problema, informe o caminho do arquivo, a linha e a gravidade (crítico, importante ou menor).

Se não houver problemas, diga isso explicitamente e liste o que foi conferido.
```

**`.claude/skills/verificar/SKILL.md`**

```markdown
---
name: verificar
description: Ciclo de verificação obrigatório antes de entregar qualquer tarefa
---

# Verificar antes de entregar

Use esta skill antes de dar qualquer tarefa por concluída.

## Passos

1. Rode os testes do projeto. Este projeto não tem suíte automatizada: use `node --check` nos arquivos JavaScript alterados e o roteiro de Playwright do fluxo afetado (celular 390 px e computador 1280 px, sem rolagem lateral). Se não houver testes, diga isso explicitamente.
2. Rode o lint ou o formatador do projeto. Este projeto não tem nenhum: diga isso explicitamente.
3. Releia cada arquivo alterado e compare com o pedido original, ponto por ponto.
4. Se algo falhar, corrija a causa (não só o sintoma) e volte ao passo 1.
5. Só entregue quando tudo passar. Inclua um resumo do que foi conferido e do que ficou pendente.

## Checagens extras

- Procure erros de sintaxe, variáveis não definidas, caminhos errados e casos de borda (vazio, nulo, zero, valor muito grande).
- Não declare sucesso sem ter executado a verificação.

## Manutenção

Se um mesmo erro se repetir, atualize esta skill com a verificação que teria evitado o erro.
```

## Idioma e textos

- Responder ao dono **sempre em português do Brasil**; código, comentários e mensagens de commit também em pt-BR.
- **Textos da interface** (avisos, diálogos, dicas, botões, títulos, página de privacidade): português do Brasil **formal**, claro e objetivo sobre o que a função faz. Evitar: "só" (usar "somente/apenas"), "de novo" ("novamente"), "na hora" ("imediatamente"), "sozinho" ("automaticamente"), "vai + verbo" (futuro simples), primeira pessoa ("Não encontrei" → "Não foi encontrado"), exclamações informais.
- **Sem emojis na interface**: usar ícones SVG do Lucide (`icone()` / `iconeTexto()` em `app.js`). Na página de privacidade, SVG embutido.
- **Revisão de texto obrigatória em toda mudança**: verificar **ortografia, acentuação, concordância, pontuação e formalidade** de todo texto novo ou alterado (interface, privacidade, README, documentação e mensagens de commit). O que não estiver formal deve ser **reescrito formalmente** antes de publicar. Atenção também a: espaços duplos, espaço antes de vírgula, palavras sem acento ("voce", "nao", "codigo"), primeira pessoa ("encontramos", "ativamos" → "foram encontradas", "foi ativado") e rótulos de botões que precisam ser idênticos entre o app e a documentação.

## A cada mudança — checklist obrigatório

1. **Procurar informações desatualizadas** relacionadas à mudança e corrigi-las no mesmo PR:
   - `README.md` (funcionamento, rótulos de botões citados, tabela de tecnologias e bases, perguntas comuns);
   - `docs/CONFIGURACAO.md` (configuração, intermediário, estrutura de arquivos, tecnologias, cache);
   - `privacidade.html` (dados coletados, serviços consultados) — **atualizar a data "Última atualização"** sempre que o conteúdo mudar;
   - textos do próprio app que descrevem a função alterada;
   - comentários de cabeçalho dos arquivos tocados.
   Um rótulo de botão citado na documentação deve existir no app **exatamente** com aquelas palavras.
2. **Atualizar o README** com a funcionalidade nova ou alterada (e bibliotecas novas, se houver).
2a. **Revisar ortografia e formalidade** de todos os textos tocados (ver "Idioma e textos"); corrigir no mesmo PR o que encontrar, mesmo em textos antigos próximos.
3. **Versão dos arquivos**: trocar `?v=AAAAMMDD-NN` em **todas** as ocorrências do `index.html` (importmap e tags) a cada publicação.
4. **Testar antes de publicar**: sintaxe (`node --check`), fluxo afetado no navegador (Playwright com o Chromium em `/opt/pw-browsers`), celular (390 px) e computador (1280 px), sem rolagem lateral. Mudanças no intermediário: testar com a rede real quando possível.
5. **Publicar**: commit → push na branch de trabalho → PR → marcar como pronto → **merge automático** (preferência do dono).
6. Mudou `docs/intermediario.js`? Trocar a constante `VERSAO`, **avisar o dono** que é preciso colar o código novo no Worker da Cloudflare. Mudou a regra de resultados? Trocar a versão da chave de cache (`produtoN/`, `buscaN/`).

## Pendências

- **Auditoria visual** (adiada pelo dono): achados e protótipo em `docs/pendencias/auditoria-visual.md`. Não implementar sem a aprovação dele.

## Segurança (nunca violar)

- **Nunca** pedir, aceitar, guardar ou fazer commit de tokens, chaves ou senhas. Em `config-nuvem.js` ficam **somente chaves públicas**.
- Chaves das bases (SI5, Kodebar, Cosmos, OSCBR, Brave) existem **somente** como Secrets do Worker na Cloudflare.
- O e-mail do dono é privado: não publicar nas páginas.
- Regras do Firestore: o texto oficial está em `REGRAS_FIREBASE` (`nuvem/firebase.js`) e em `docs/CONFIGURACAO.md` — os dois devem ser idênticos. Só o dono da lista muda o nome da loja; convidado nunca altera a própria permissão.

## Créditos

- Manter **explícitos** os créditos de **Ruda Gabriel** (link para https://github.com/RudaGabriel): topo, seção "Autor" e rodapé do README; rodapé do app (computador) e menu ⋮ (celular); seção "Responsável" da privacidade; `LICENSE`; `meta name="author"`.
- Nomes de serviços de terceiros permanecem onde são necessários (decisão do dono). A privacidade **precisa** citar os serviços que recebem dados (LGPD e AdSense) e a atribuição do Open Food Facts (ODbL).

## Comportamentos que não podem regredir

- Fotos automáticas **somente com código de barras válido** (e somente pelo código); busca pelo nome só quando a pessoa pede.
- Nova leitura de um código **diferente** no formulário refaz nome e foto (cada um conforme a sua opção automática); **mesmo código não faz nada**; sem resultado válido, apaga somente o nome e a foto que vieram automaticamente do código anterior (o que a pessoa digitou ou escolheu fica); resultado de código anterior nunca é aplicado.
- Pesquisa na web e de imagens **pelo código**: só vale resultado que **cita o código**; foto com outro código no endereço, avatar ou logotipo é descartada.
- Sugestão de nome: nomes completos primeiro, abreviados só sem alternativa; o botão ✨ mostra todas as opções.
- Leitura da validade: os acertos da regressão de OCR não podem cair.
- Modo leve (aparelhos fracos): sem animações caras; os indicadores de carregamento continuam girando.
- Diálogos (SweetAlert2): somente o conteúdo (`.swal2-html-container`) rola; título e botões ficam sempre visíveis. No iPhone, o arraste fora dessa área é bloqueado pelo SweetAlert2 — rolar o alerta inteiro deixa botões inalcançáveis.
- Celular: "Novo produto" recolhe com o formulário vazio ao rolar para a lista ou após 6 s sem uso.
- Nuvem (Firebase) sem resposta: reinício automático completo uma vez antes do erro; "Tentar novamente" reinicia a instância (cache em memória) e, se falhar de novo, vira "Recarregar a página"; nova tentativa automática ao voltar para a aba.
