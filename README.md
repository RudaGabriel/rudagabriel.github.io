<p align="center">
  <img src="docs/branding/banner.png" alt="Controle de Vencimento: controle a validade dos seus produtos e receba alertas antes do vencimento" width="100%">
</p>

<h1 align="center">
  <img src="icones/icone.svg" alt="" width="40" height="40" align="top">
  Controle de Vencimento
</h1>

<p align="center">
  Controle a validade dos seus produtos, receba alertas antes do vencimento e use a mesma lista em todos os seus aparelhos.
</p>

<p align="center">
  <a href="https://rudagabriel.github.io/"><strong>▶ Abrir o app</strong></a> ·
  <a href="https://rudagabriel.github.io/privacidade.html">Privacidade</a> ·
  <a href="https://github.com/RudaGabriel/rudagabriel.github.io/issues">Reportar problema</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/pre%C3%A7o-gratuito-22c55e" alt="Gratuito">
  <img src="https://img.shields.io/badge/PWA-instal%C3%A1vel-5A0FC8?logo=pwa&logoColor=white" alt="PWA instalável">
  <img src="https://img.shields.io/badge/funciona-offline-0ea5e9" alt="Funciona offline">
  <img src="https://img.shields.io/badge/build-nenhum-2ea44f" alt="Sem etapa de compilação">
  <img src="https://img.shields.io/badge/idioma-pt--BR-009c3b" alt="Idioma: português do Brasil">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT"></a>
</p>

<p align="center">
  Desenvolvido por <a href="https://github.com/RudaGabriel"><strong>Ruda Gabriel</strong></a>
</p>

Produtos vencidos geram prejuízo, e a data impressa na embalagem é fácil de esquecer. O **Controle de Vencimento** reúne a validade de todo o estoque em uma única lista, avisa o que está perto de vencer e funciona em mercados, farmácias, padarias, depósitos ou na despensa de casa. Não exige instalação nem cadastro: por padrão, a lista fica salva **no seu próprio aparelho** e somente vai para a nuvem se você a ativar. Para encontrar nomes e fotos, o app consulta bases públicas com o código de barras ou com o nome do produto.

![Tela do Controle de Vencimento no computador, com resumo, formulário e lista de produtos](docs/tela-desktop.png)

## Sumário

[Capturas de tela](#capturas-de-tela) · [Recursos](#recursos) · [Primeiros passos](#primeiros-passos) · [Uso](#uso) · [Cadastrar produtos](#cadastrar-produtos) · [Foto do produto](#foto-do-produto) · [Ler a validade](#ler-a-data-de-validade-por-foto) · [Ler código de barras](#ler-código-de-barras) · [Acompanhar os vencimentos](#acompanhar-os-vencimentos) · [Nuvem](#salvar-na-nuvem-e-usar-em-vários-aparelhos) · [Equipe](#compartilhar-com-a-equipe) · [Backup](#backup-e-planilha) · [Personalizar](#personalizar) · [Instalação](#instalar-como-aplicativo) · [Permissões](#permissões) · [Privacidade](#privacidade) · [Como funciona](#como-funciona) · [Limitações](#limitações-conhecidas) · [Editar](#editar-e-remover) · [Loja](#nome-da-sua-loja) · [Onde funciona](#onde-funciona) · [Tecnologias](#tecnologias-e-bibliotecas) · [Problemas comuns](#perguntas-e-problemas-comuns) · [Créditos](#créditos) · [Licença](#licença)

## Capturas de tela

| Celular (tema claro) | Salvar e compartilhar |
|:---:|:---:|
| <img src="docs/tela-celular.png" alt="Lista de produtos no celular, com os cartões de resumo e o formulário" width="300"> | <img src="docs/tela-nuvem.png" alt="Painel Salvar e compartilhar, com as opções de login e de lista com código" width="300"> |

## Recursos

- **Leitor de código de barras.** Com flash, zoom, ajuste de foco e opção de foto. O cadastro leva segundos, inclusive no iPhone.
- **Nome e foto do produto.** O app consulta bases públicas pelo código de barras e sugere o nome e a foto, sempre para você conferir.
- **Validade por foto** *(experimental)*. A data impressa na embalagem é lida no próprio aparelho, mesmo em impressão de pontinhos.
- **Alertas de vencimento.** O prazo de antecedência é ajustável, e o app avisa ao abrir o que está perto de vencer.
- **Resumo com filtros.** Todos, vencendo, vencidos, vencem este mês e em dia, a um toque.
- **Busca tolerante a erros.** Ignora acentos e maiúsculas e aceita as palavras em qualquer ordem.
- **Nuvem com Google, e-mail ou Dropbox.** A mesma lista no celular, no computador e com a equipe.
- **Compartilhamento por link ou QR Code.** A equipe entra sem criar conta, com permissão de edição ou somente de leitura, garantida pelo servidor.
- **Funciona sem internet.** Depois da primeira visita, o app abre mesmo offline e sincroniza quando a conexão volta.
- **Nome da sua loja** no topo do app, sincronizado entre os aparelhos.
- **Backup e planilha** em `.json` e `.csv`, compatíveis com o Excel e Google Planilhas.
- **Tema claro e escuro**, layout responsivo (de 320 px a monitores largos) e **modo leve** para aparelhos mais fracos.
- **Instalável como aplicativo**, com ícone na tela inicial e abertura em tela cheia.

## Primeiros passos

1. Abra **[rudagabriel.github.io](https://rudagabriel.github.io/)** no navegador do celular ou do computador.
2. Em **Novo produto**, preencha o produto, a quantidade e o vencimento e toque em **Adicionar**.
3. O produto aparece na lista com a situação ("Vence em 12 dias", "Venceu ontem"…).

Não é preciso criar conta. Se quiser guardar na nuvem, veja [Salvar na nuvem](#salvar-na-nuvem-e-usar-em-vários-aparelhos).

## Uso

| Para… | Faça isto |
|---|---|
| Adicionar um produto | Preencha **Novo produto** e toque em **Adicionar** |
| Ler o código de barras | Toque no ícone ao lado do campo **Código de barras** |
| Ler a validade por foto | Toque no ícone ao lado do campo **Vencimento** |
| Sugerir o nome pelo código | Toque no botão **✨** do campo *Produto* |
| Colocar ou trocar a foto | Toque no botão de foto do formulário ou na miniatura da lista |
| Filtrar a lista | Toque em um cartão de resumo |
| Silenciar o alerta de um produto | Toque no **sino** da linha (disponível nos produtos vencendo) |
| Editar ou remover | Toque no **lápis** ou na **lixeira** da linha |
| Usar em outro aparelho | Botão do topo → entre com a mesma conta |
| Convidar a equipe | Menu **⋮** → **Salvar e compartilhar** → **Novo convidado** |
| Fazer backup ou exportar | Menu **⋮** → **Fazer backup (.json)** ou **Exportar planilha (.csv)** |

### Atalhos no campo de busca

| Digite | Efeito |
|---|---|
| `/ase` | No aparelho do dono, permite **editar** a lista da nuvem |
| `/dse` | Deixa este aparelho como **somente leitura** |

## Cadastrar produtos

| Campo | Obrigatório | Dica |
|---|:---:|---|
| **Código de barras** | Não | Toque no ícone ao lado do campo para ler com a câmera, ou digite. |
| **Produto** | Sim | O app sugere nomes que você já usou. |
| **Quantidade** | Sim | Aceita números grandes (ex.: 1240). |
| **Vencimento** | Sim | Data de validade do lote. Toque no ícone ao lado para **ler a data por foto**. |

- **Nome automático:** se você ler um código de barras que já está na lista, o nome do produto é preenchido automaticamente.
- **Nova leitura atualiza a identificação:** ao ler um **código diferente** com o formulário já preenchido, o app refaz automaticamente a busca do **nome** e da **foto** para o código novo — cada uma somente se a respectiva opção automática estiver ativada no menu **⋮**. O resultado somente é aplicado se corresponder ao código lido. Sem resultado válido, o nome e a foto preenchidos automaticamente para o código anterior são apagados, pois não pertencem ao código novo; o que foi digitado ou escolhido pela pessoa é mantido. Ler **o mesmo código** novamente não faz nenhuma busca nem altera nada. (Ao editar um produto já cadastrado, os dados salvos não são substituídos.)
- **Nome sugerido:** depois de ler ou digitar o código, toque no botão **✨** do campo *Produto*. O app procura o produto em bases públicas (**Open Food Facts** — versão Brasil, em português — e outras) e mostra o nome encontrado, com marca e tamanho (ex.: *Leite UHT Integral Piracanjuba 1 L*) e a fonte. **Se houver mais de um nome** (bases diferentes, lojas e pesquisa na web), o app mostra **todas as opções**, cada uma com a sua fonte, para você escolher a que corresponde à embalagem. **Nomes completos têm prioridade:** se uma base devolve um nome abreviado de cadastro (ex.: *CR TRAT NOVEX BABOSAO 1KG*), o app continua procurando nas outras bases e prefere o nome por extenso (*Creme de Tratamento Novex Babosão 1 kg*); o abreviado somente é usado se não houver outro. Você escolhe **Usar este nome** ou **Nenhum destes** (**Cancelar**, quando há somente uma opção). Na **pesquisa na web**, somente valem páginas que **citam o código de barras** — resultados aleatórios do buscador nunca se tornam nome de produto.
- **Ver nomes parecidos:** no diálogo do ✨, este botão pesquisa pelo **nome** encontrado (lojas, web e imagens) e mostra mais opções, cada uma com miniatura e fonte. Como a pesquisa é pelo nome, e não pelo código, as opções **podem ser de outra versão do produto** (outra dosagem, outro tamanho ou outra quantidade); por isso, elas aparecem somente quando a pessoa pede e nunca são aplicadas automaticamente. Confira sempre com a embalagem.
- **Código não encontrado?** O app procura os **nomes mais plausíveis**: produtos do **mesmo fabricante** com código vizinho (os fabricantes numeram os itens em sequência, então costumam ser o mesmo produto em outra versão) e produtos parecidos da sua própria lista. Mostra até 8 opções — **nomes completos primeiro**, da mais provável para a menos provável, e os abreviados no fim — para você **escolher** e ajustar. Se não houver nada parecido, aparecem os atalhos **Pesquisar no Google** e **Ver no Cosmos (Bluesoft)**.
- **Códigos internos da loja:** códigos que começam com **2** (como os das etiquetas de balança) valem somente dentro de cada loja e, por isso, não são pesquisados nas bases nem na web. O nome é preenchido quando o código já está na sua lista; caso contrário, digite-o.
- **Sugestão automática (opcional):** no menu **⋮**, ative **Sugerir nome automaticamente** para que o nome seja preenchido ao ler um código novo. Vem **desligada**. Funciona com códigos de produtos (EAN/UPC) e precisa de internet.
- **Produto repetido:** ao cadastrar o mesmo produto com o mesmo vencimento, o app pergunta se você deseja **somar** as quantidades ou **substituir** pela nova.
- Leitores de código de barras **USB ou Bluetooth** também funcionam: basta clicar no campo do código e ler.

## Funções experimentais

> **Atenção:** a **sugestão de nome** e a **leitura da data de validade** são **experimentais** e **não são totalmente precisas**. O app sempre mostra o resultado: confira com a embalagem antes de salvar.

## Foto do produto

Cada produto da lista mostra uma **miniatura** ao lado do nome.

- **Automático:** quando o **código de barras é válido** (digitado ou lido pelo leitor), o app procura a foto automaticamente, **somente pelo código** — ela já aparece no botão de foto do formulário e entra com o produto. Produto cadastrado **apenas com o nome** não tem busca automática: toque no botão de foto (ou na miniatura) para buscar. A foto encontrada é baixada **uma vez** e guardada no aparelho. É possível desativar em **⋮ → Buscar fotos automaticamente**.
- **Toque na miniatura** para ver a foto grande e:
  - **Tirar ou escolher foto** — use a câmera ou escolha uma imagem do celular/computador. A sua foto **sempre tem prioridade**;
  - **Buscar na internet** — mostra as fotos encontradas pelo nome e pelo código, em vários buscadores de imagem ao mesmo tempo (Bing, DuckDuckGo, Yandex e, se configurado, Brave), para você escolher. Pelo código, são válidas somente imagens de páginas que **citam o código**; imagem de outro código de barras, avatar ou logotipo é descartada;
  - **Remover foto** — o app não busca novamente para esse produto.
- No formulário, o botão de **foto** (ao lado do ✨) permite escolher a foto antes de adicionar o produto.
- A foto vale para o **produto** (mesmo código de barras ou, sem código, mesmo nome): todos os lotes mostram a mesma foto.
- As fotos ficam **guardadas neste aparelho**. Em outro aparelho, a busca automática encontra novamente as fotos pelo código; fotos tiradas por você não vão para a nuvem.

## Ler a data de validade por foto

1. Toque no ícone ao lado do campo **Vencimento**. A câmera abre com uma **moldura**.
2. Deixe **somente as linhas da data** dentro da moldura, bem de perto e com luz, e toque em **Ler data**. Se a câmera não abrir, toque em **Usar uma foto**, escolha a foto e **arraste o dedo sobre a data** para marcar a área (pode ser somente a linha da validade; o app amplia um pouco a área para não cortar as letras).
3. O app mostra a área lida e as datas encontradas, com a **validade mais provável já selecionada**. Confira com a embalagem, toque em outra data se for preciso e confirme. Se nenhuma estiver certa, toque em **Ler novamente**.

- Entende os formatos usados no Brasil:
  - **dia/mês/ano:** *15/03/2027*, *15.03.27*, *15-03-27*, *15 03 27*; também o formato ano-mês-dia (*2027-03-15*);
  - **mês/ano** (usa o último dia do mês): *03/2027*, *03/27*, *VENC: MAR/27*, *FEV/28*, *MARÇO/2027*, *FEVEREIRO DE 2028*, e **mês colado no ano**: *FAB: DEZ25 VAL: DEZ27* (validade 31/12/2027) — inclusive com as trocas comuns da impressão de pontinhos (*DE227*, *DFEZ27*, *UAL*/*WAL* no lugar de *VAL*);
  - **mês por extenso:** *15 MAR 2027*, *15/MAR/27*, *15MAR27*, *15 DE MARÇO DE 2027* (também em inglês: *FEB*, *APR*, *MAY*, *AUG*, *SEP*, *OCT*, *DEC*);
  - **números colados** logo após o rótulo: *VAL 150327*, *VENC:15032027*;
  - **prazo:** *FAB: 12/05/2026 – VALIDADE: 12 MESES* (calcula a data);
  - **rótulos:** *VAL*, *VALIDADE*, *VÁLIDO ATÉ*, *VENC*, *VENCIMENTO*, *VCTO*, *DV*, *CONSUMIR (PREFERENCIALMENTE) ATÉ*, *EXP*, *BB/BEST BEFORE*, *USE BY* — e separa a fabricação (*FAB*, *FABR*, *DF*, *MFG*, *LOTE*, *PART*).
- **Foco:** toque na imagem para focar naquele ponto, ou use o botão de **foco** (veja em *Ler código de barras*).
- Funciona com a **impressão de pontinhos** (matricial/jato de tinta) das caixas de leite, latas e embalagens longa vida: o app lê a área várias vezes, de formas diferentes, e escolhe a data em que as leituras mais concordam. Dígitos parecidos (como **6 e 8**) são conferidos pelo desenho.
- Quando a embalagem tem **fabricação e validade** (mesmo juntas, como em *FABRICAÇÃO/VALIDADE*), o app escolhe a validade e indica a provável fabricação.
- Lê também **letra clara em fundo escuro** (ex.: data branca em tarja preta).
- Datas **em relevo** (gravadas no papelão, sem tinta) têm uma leitura própria, que realça a sombra das letras. Funciona melhor com a moldura abrangendo as linhas de fabricação e validade, e com luz de lado. Ainda é a leitura mais difícil: confira a data sugerida.
- Se a leitura ficar incerta, o app avisa para você conferir com mais atenção.
- A leitura acontece **no próprio aparelho**: a imagem não é enviada a nenhum servidor. Na primeira vez, o navegador baixa o leitor de texto (cerca de 3 MB); depois funciona até sem internet.

## Ler código de barras

1. Toque no ícone de **código de barras** ao lado do campo *Código de barras*.
2. Permita o uso da câmera quando o navegador pedir.
3. Aponte para o código, deixando-o **reto dentro da faixa** no meio da tela.
4. Ao ler, o app **emite um bipe, vibra** (quando o aparelho permite) e preenche o código automaticamente.

Na tela do leitor você encontra:

| Botão | Para que serve |
|---|---|
| **Flash** | Liga a lanterna em lugares escuros (quando o aparelho permite). |
| **Foco** | **Automático**, **De perto** ou **De longe**, com ajuste fino quando o aparelho permite. No iPhone, *De perto* usa a câmera múltipla, que troca automaticamente para a lente macro. Também é possível **tocar na imagem** para focar em um ponto. |
| **Zoom** | Aproxima códigos pequenos sem precisar encostar o celular. Arraste a barra ou toque nas **lupas** (− e +) para ajustar passo a passo. |
| **Trocar câmera** | Alterna entre as câmeras do aparelho. |
| **Tirar foto ou selecionar imagem** | Permite tirar uma foto do código com a câmera do aparelho ou selecionar uma imagem da galeria ou dos arquivos. Use quando a câmera ao vivo não abrir ou quando a leitura não funcionar. |

> **Dicas para ler mais rápido:** afaste o celular cerca de 15 a 20 cm, evite reflexo de luz sobre o código e use o zoom em códigos pequenos.

## Acompanhar os vencimentos

### Cartões de resumo
Os cartões no topo mostram quantos produtos estão em cada situação. **Toque em um cartão para filtrar a lista:**

| Cartão | Mostra |
|---|---|
| **Todos** | Todos os produtos. |
| **Vencendo** | Produtos dentro do prazo de alerta. |
| **Vencidos** | Produtos com a validade já passada. |
| **Vencem este mês** | Produtos que vencem até o fim do mês atual. |
| **Em dia** | Produtos ainda longe do vencimento. |

No computador, quando há espaço, os cartões ficam compactos na **barra do topo**, liberando a tela para a lista. Em janelas mais estreitas, ou com um nome de loja longo, eles voltam para cima do formulário.

No celular, deslize os cartões para o lado para ver todos. Uma **seta** na borda indica quando ainda há cartões escondidos daquele lado; toque nela para avançar.

### Prazo de alerta
Em **"Alertar com N dias/meses de antecedência"**, escolha com quanto tempo de antecedência um produto passa a contar como **Vencendo**. Exemplo: com *30 dias*, um produto que vence daqui a 20 dias já aparece em amarelo.

### Alerta ao abrir
Sempre que você abrir o app, ele avisa quais produtos estão perto do vencimento. Para **não ser avisado** de um produto específico, toque no **sino** da linha dele. Toque novamente para voltar a receber o aviso.

### Busca e ordenação
- **Buscar:** digite parte do nome ou do código. A busca ignora acentos e maiúsculas ("pao" encontra "Pão"), aceita as palavras em qualquer ordem ("moça leite") e tolera erros de digitação ("alcol" encontra "Álcool").
- **Ordenar por:** Prioridade (vencendo primeiro, depois em dia e, por último, vencidos), Vencimento ↑ ou ↓, Nome (A–Z), Quantidade ou Mais recentes.

As cores ajudam a ler a lista de relance: **vermelho** = vencido, **amarelo** = vencendo, **verde** = em dia.

### Navegar por listas grandes
- A lista ocupa o espaço da tela até o rodapé e **rola por dentro**, então resumo, busca e filtros ficam sempre à mão. Ela sempre mostra **pelo menos 3 produtos** inteiros; se a janela for baixa demais, a página rola somente o necessário.
- Depois de rolar bastante, aparece um **botão com seta para cima**: toque nele para voltar ao início da lista.
- **No celular**, toque em **Novo produto** para mostrar ou esconder o formulário. Com ele recolhido, sobra mais espaço para os produtos. O app lembra sua escolha e abre o formulário automaticamente quando você edita um produto. Com o formulário **vazio**, ele **é recolhido automaticamente** para liberar a tela quando você **rola para baixo** (indo para a lista) ou depois de **6 segundos sem uso** — nunca enquanto você estiver preenchendo, editando ou com a câmera/janela aberta.
- **No celular**, a lista sempre tem espaço para mostrar **pelo menos 3 produtos** inteiros. Os links de **Política de privacidade** e **Código-fonte** ficam no menu **⋮**.

## Editar e remover

- **Editar:** toque no **lápis** da linha. Os dados vão para o formulário; altere e toque em **Salvar alterações** (ou em **Cancelar** para desistir).
- **Remover:** toque na **lixeira**. Removeu por engano? Toque em **Desfazer** no aviso que aparece embaixo.

## Salvar na nuvem e usar em vários aparelhos

Toque no indicador de situação no topo (**Apenas neste aparelho**; no celular, um ponto) e escolha uma forma de entrar:

| Opção | Como funciona |
|---|---|
| **Entrar com Google** | Um toque na sua conta Google. |
| **Entrar com e-mail** | Digite seu e-mail e toque no **link de acesso** que chega na sua caixa de entrada. Não precisa de senha. |
| **Entrar com Dropbox** | Sua lista fica guardada em um arquivo **dentro do seu próprio Dropbox**. |
| **Criar lista com código** | Sem login: o app cria um código para a sua lista (veja [Compartilhar](#compartilhar-com-a-equipe)). |

**Para ver a mesma lista em outro aparelho**, basta entrar com a **mesma conta** nele.

Informações úteis:
- **Sem internet?** Continue usando normalmente. As alterações são enviadas quando a conexão voltar.
- **Os produtos que você já tinha** no aparelho podem ser enviados para a nuvem ao entrar. Em uma lista nova, o envio é automático; em uma lista que já existe, o app pergunta antes.
- O botão do topo mostra a situação: **Salvo na nuvem**, **Salvando…**, **Offline**, **Erro na nuvem**, **Somente leitura** ou **Apenas neste aparelho**.
- **Para sair**, toque no mesmo indicador e em **Sair da conta** (ou **Desconectar**, em uma lista com código). Você pode guardar uma cópia da lista no aparelho.

> **O e-mail de acesso não chegou?** Confira a pasta de spam/lixo eletrônico. Se ainda assim não chegar, toque em **"Não recebeu o e-mail? Enviar por outro servidor"** e digite o código de 6 dígitos que vier no novo e-mail. O outro servidor mantém uma lista separada, sem convidados: use a mesma opção de entrada em todos os aparelhos.

## Compartilhar com a equipe

Depois de conectar uma lista (com Google, e-mail ou código), toque no indicador do topo → **Salvar e compartilhar** e use a área **Convidados**:

1. Toque em **Novo convidado**, dê um nome para reconhecer a pessoa (ex.: *Caixa 1*) e escolha a permissão:
   - **Pode editar:** a pessoa pode adicionar, editar e remover produtos;
   - **Somente visualizar:** a pessoa apenas vê a lista.
2. Envie o **link próprio** desse convidado (botão **Copiar link**), mostre o **QR Code** dele ou copie o **código de convite**, que a pessoa digita em **"Já tem um código?"**.
3. Quem digitar apenas o **código da lista** entra **somente para visualizar** e pode tocar em **Pedir acesso para editar** — o pedido aparece para você em **Solicitações pendentes**.

Todos veem as alterações **em tempo real**. A permissão de cada convidado pode ser alterada ou removida a qualquer momento.

> **Atenção:** quem tiver um link ou código de convite acessa a lista com a permissão daquele convite. Compartilhe apenas com pessoas de confiança.

**Dono e convidados — permissões garantidas pelo servidor:**

- **Dono** é a **conta que criou a lista** (Google ou e-mail) — e o aparelho onde ela foi criada. Em outro aparelho, entre com essa conta: o acesso completo é liberado automaticamente.
- **Código da lista:** fica **escondido** em **Salvar e compartilhar** (toque no ícone de olho para revelar). Quem digitar o código **somente visualiza**, sem poder editar. Para outras pessoas editarem, use **convidados**.
- **Pedido de acesso:** quem entrou somente com o código vê **Pedir acesso para editar**: informa o nome (e o telefone, se quiser) e o app também envia informações do aparelho (tipo, navegador, idioma, tamanho da tela e fuso horário). Os dois veem o mesmo **código de confirmação** de 4 números para conferir entre si. O pedido aparece para o dono em **Solicitações pendentes** (com um aviso e um indicador no botão do topo): **Aprovar** transforma a pessoa em convidado com "pode editar"; **Recusar** a mantém somente visualizando. Tudo chega **imediatamente**, dos dois lados, sem recarregar a página — se a internet cair ou o app ficar em segundo plano, ele se reconecta automaticamente ao voltar.
- **Código de convite:** em cada convidado, o botão de copiar gera um código (lista + convidado) que a pessoa pode digitar em **Já tem um código?** no lugar de abrir o link.
- Em **Novo convidado**, o dono cria um convite para cada pessoa/aparelho: cada um tem um **código único** e um **link/QR Code próprio**.
- O dono vê a **lista de convidados**: nome, nome do aparelho, código, permissão e quando cada um foi visto pela última vez; muda a qualquer momento se cada um **pode editar** ou **somente visualizar**, e pode **remover** um convidado.
- Quem garante isso é o **servidor da nuvem** (regras do Firebase), não apenas o app: o convidado com "somente visualizar" não consegue gravar nada, mesmo que altere o navegador; quem tem somente o código da lista, sem convite, visualiza, mas não grava; o convidado removido perde a edição imediatamente, mas quem guardou o código da lista ainda consegue visualizá-la.
- O aparelho do convidado recebe a mudança **imediatamente** (ou ao abrir o app, se estava offline) e exibe *"agora você pode editar"* ou *"agora você pode somente visualizar"*.
- Ao entrar, o convidado **precisa informar o nome** (obrigatório) — é o nome que o dono vê na lista de convidados. É possível alterá-lo depois em **Salvar e compartilhar → Seu nome nesta lista**.
- **Nome da loja:** somente o **dono** altera. Convidado, mesmo com "pode editar", não altera (o servidor também recusa).
- **Dono:** toque no nome de um convidado (ou no **›** ao lado dele) para ver os **detalhes** (nome que ele informou, aparelho, quando foi visto, telefone/navegador se entrou por pedido) e para **alterar** o nome que você deu a ele.
- Listas criadas antes desta versão passam a ser protegidas assim que o dono abre o app; links antigos (sem convite) passam a permitir somente a leitura — envie um convite novo para cada pessoa.

## Backup e planilha

No menu **⋮** (canto superior direito):

| Opção | O que faz |
|---|---|
| **Fazer backup (.json)** | Baixa um arquivo com os seus produtos, o prazo de alerta, os avisos silenciados e o nome da loja. As fotos e as preferências de aparência não são incluídas. Guarde em local seguro. |
| **Exportar planilha (.csv)** | Baixa a lista para abrir no **Excel** ou no **Google Planilhas**. |
| **Restaurar / importar backup** | Carrega um backup feito antes (também aceita backups de versões antigas do app). |
| **Salvar e compartilhar** | Abre as opções de nuvem. |
| **Nome da loja** | Mostra o nome da sua loja antes de "Controle de Vencimento" (veja abaixo). |

> Se você usa o app **sem nuvem**, faça backup periodicamente: limpar os dados do navegador apaga a lista do aparelho.

## Personalizar

- **Tema claro ou escuro:** toque no ícone de sol/lua no topo. Na primeira visita, o app segue o tema do seu aparelho.
- **Prazo de alerta** e **ordenação** ficam salvos para a próxima vez.
- **Avisos silenciados** (sino) ficam salvos por produto.
- **Modo leve (aparelhos mais fracos):** em celulares, notebooks e computadores mais lentos, o app ativa automaticamente uma versão mais leve — **sem animações, transições, desfoques e brilhos**, para não travar. Tudo continua funcionando da mesma forma; somente os efeitos visuais são retirados (os indicadores de "carregando" continuam girando, para indicar quando aguardar).
  - **Como o app reconhece:** pouca memória (até 2 GB, ou até 3 GB com até 4 núcleos), poucos núcleos de processador, "economia de dados" ligada, ou um teste rápido de velocidade (alguns milissegundos, feito quando o app está parado e repetido a cada 7 dias).
  - **Você decide:** no menu **⋮ → Modo leve** é possível ativar ou desativar quando desejar; a sua escolha prevalece sobre a detecção automática.

## Nome da sua loja

Deixe o app com o nome do seu negócio:

1. Toque no menu **⋮** → **Nome da loja**.
2. Digite o nome (até 60 caracteres), por exemplo *Mercado São José*, e toque em **Salvar**.

O nome passa a aparecer:
- no **topo do app**, antes do nome do app: **Mercado São José** - Controle de Vencimento;
- no **título da aba** do navegador (ex.: *Mercado São José - Controle de Vencimento*);
- no **nome dos arquivos** de backup e planilha (ex.: `vencimentos-mercado-sao-jose-2026-10-11.csv`);
- dentro do **backup**: ao restaurá-lo em um aparelho sem nome definido, o nome vem junto.

Para tirar o nome da loja, abra **Nome da loja** novamente e toque em **Usar nome padrão**.

**Com a nuvem ativa**, o nome da loja vai junto com a lista: ao definir, trocar ou remover o nome em um aparelho, **todos os aparelhos conectados à mesma lista** mudam também. Com Google ou lista com código, a mudança aparece imediatamente; com o Dropbox ou o servidor alternativo de e-mail, em poucos segundos. Somente o **dono da lista** pode alterá-lo: convidados (mesmo com "pode editar") e aparelhos no modo **Somente leitura** mostram o nome, mas não o mudam. Sem nuvem, o nome fica salvo somente no aparelho.

## Instalar como aplicativo

Você pode deixar o app na tela inicial, com ícone próprio e abrindo em tela cheia:

- **iPhone (Safari):** toque em **Compartilhar** → **Adicionar à Tela de Início**.
- **Android (Chrome):** toque em **⋮** → **Adicionar à tela inicial** (ou **Instalar app**).
- **Computador (Chrome/Edge):** clique no ícone de **instalar** na barra de endereço.

## Permissões

| Permissão | Por que é necessária |
|---|---|
| **Câmera** | Ler o código de barras e a data de validade. As imagens são processadas no próprio aparelho. |

O navegador solicita a permissão somente quando você abre o leitor. Sem ela, é possível usar **Tirar foto ou selecionar imagem** no leitor de código de barras e **Usar uma foto** na leitura da validade.

## Privacidade

- **Sem login, a sua lista fica somente no aparelho.** As buscas de nome e foto enviam o código de barras ou o nome a bases públicas; a busca automática de fotos pode ser desativada no menu **⋮**.
- A **câmera** é usada para ler códigos de barras e datas de validade; essas imagens são processadas no próprio aparelho e não são enviadas nem guardadas.
- Com login, cada conta acessa somente os **próprios dados**.
- Os códigos de lista são longos e aleatórios, impossíveis de adivinhar.
- O site exibe anúncios do Google AdSense, que podem usar cookies. O script do AdSense está no `<head>` das páginas (`index.html` e `privacidade.html`) e o arquivo [`ads.txt`](ads.txt) autoriza o editor `pub-2042570332495044`.

Detalhes completos na [Política de Privacidade](https://rudagabriel.github.io/privacidade.html).

## Onde funciona

| Recurso | iPhone (Safari) | Android (Chrome) | Computador |
|---|:---:|:---:|:---:|
| App, alertas e nuvem | ✅ | ✅ | ✅ |
| Leitor ao vivo | ✅ | ✅ | ✅ (webcam) |
| Tirar foto ou selecionar imagem | ✅ | ✅ | ✅ |
| Flash pela página | ➖ use *Tirar foto ou selecionar imagem* | ✅ | ➖ |
| Zoom e troca de câmera | depende do aparelho | ✅ | depende da webcam |

> Navegadores **dentro de outros apps** (Instagram, WhatsApp, Facebook etc.) podem bloquear a câmera. Abra o link no **Safari** ou no **Chrome**, ou use **Tirar foto ou selecionar imagem**.

## Tecnologias e bibliotecas

O app é um site estático, rápido e sem instalação. O leitor de códigos, a leitura da validade e a nuvem são carregados **sob demanda** (somente quando você usa o recurso), para o app abrir rápido até em conexões lentas.

| Biblioteca | O que faz por você |
|---|---|
| [Firebase](https://firebase.google.com/) (Google) | Login com Google ou link no e-mail e a nuvem principal, com sincronização em tempo real e funcionamento offline. Convidados, pedidos de acesso e permissões também chegam imediatamente — e, se a conexão cair ou o app ficar em segundo plano, ele se reconecta automaticamente, sem precisar recarregar. As [regras de segurança](docs/CONFIGURACAO.md) garantem no servidor quem pode editar (e que somente o dono altera o nome da loja). |
| [Supabase](https://supabase.com/) | Servidor alternativo de login por e-mail e de listas com código. |
| [Dropbox API](https://www.dropbox.com/developers) | Guarda sua lista em um arquivo dentro do **seu** Dropbox. |
| [barcode-detector](https://github.com/Sec-ant/barcode-detector) · [ZXing-C++](https://github.com/zxing-cpp/zxing-cpp) | Leitura rápida de códigos de barras (WebAssembly), inclusive no iPhone. |
| [ZXing JS](https://github.com/zxing-js/library) | Leitor reserva para aparelhos e navegadores mais antigos. |
| [Tesseract.js](https://tesseract.projectnaptha.com/) | Lê a data de validade de uma foto, no próprio aparelho (OCR). |
| [Open Food Facts](https://world.openfoodfacts.org/) (e as bases irmãs de produtos, beleza e pet) · [UPCitemdb](https://www.upcitemdb.com/) · [Wikidata](https://www.wikidata.org/) · catálogos públicos de lojas (plataforma VTEX: Cobasi, Carrefour, drogarias…) · pesquisa na web e de imagens (Bing, DuckDuckGo, Yandex e, opcionalmente com chave — US$ 5 em créditos gratuitos por mês —, Brave Search) | Bases públicas usadas para encontrar o **nome** e a **foto** do produto pelo código de barras ou pelo nome. |
| [SI5 Global](https://si5.com.br/) · [Kodebar](https://kodebar.korvensistemas.com.br/) · [Cosmos (Bluesoft)](https://cosmos.bluesoft.com.br/) · OSCBR (API GTIN) | Bases brasileiras com chave, consultadas **somente pelo intermediário** (cada uma entra somente se a chave estiver configurada). |
| [Cloudflare Workers](https://workers.cloudflare.com/) (intermediário) | Consulta as bases de produtos **guardando as chaves em segredo** (nunca aparecem no site), junta os resultados em um formato único, guarda em cache por 7 dias e libera as fotos para o app guardar uma cópia no aparelho. Código em [`docs/intermediario.js`](docs/intermediario.js). |
| [SweetAlert2](https://sweetalert2.github.io/) | Janelas de confirmação claras e acessíveis. |
| [Notyf](https://carlosroso.com/notyf/) | Avisos rápidos, como o de produto adicionado e o de "Desfazer". |
| [Lucide](https://lucide.dev/) | Ícones SVG nítidos e padronizados em qualquer tela — inclusive dentro dos avisos e mensagens, no lugar de emojis (que mudam de desenho em cada aparelho). |
| [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) | QR Code para compartilhar a lista com a equipe. |
| [AutoAnimate](https://auto-animate.formkit.com/) | Animações suaves ao adicionar, remover e reordenar produtos. |
| [Fuse.js](https://www.fusejs.io/) | Busca da lista tolerante a erros de digitação. |
| [Dexie.js](https://dexie.org/) | Guarda as fotos dos produtos no aparelho (IndexedDB) com segurança. |
| Service worker | Faz o app abrir sem internet e sempre carregar a versão mais recente quando há conexão. |
| [Inter](https://rsms.me/inter/) · [JetBrains Mono](https://www.jetbrains.com/lp/mono/) | Tipografia legível para nomes e códigos de barras. |

Em aparelhos mais fracos, o **modo leve** desliga as animações, as transições de tema e os desfoques para manter tudo fluido (veja *Personalizar*).

Os textos do app (avisos, diálogos, dicas e botões) seguem o **português do Brasil em linguagem formal**, claros e objetivos sobre o que cada função faz.

Recursos modernos do navegador também entram em ação: **BarcodeDetector** (leitor nativo do aparelho), **View Transitions** (troca de tema suave), **container queries** (layout que se ajusta a cada cartão) e **PWA** (instalação na tela inicial).

## Como funciona

O app é um site estático em módulos ES, publicado no GitHub Pages, **sem etapa de compilação**.

```
index.html          Página do app
style.css           Design: tema claro/escuro e layout responsivo
app.js              Lógica principal: lista, filtros, alertas, backup e nuvem
leitor.js           Leitor de código de barras (3 motores, flash, zoom e foto)
foco.js             Foco da câmera (perto, longe, toque e lente macro no iPhone)
validade.js         Leitura da data de validade (OCR no aparelho)
produtos.js         Sugestão de nome pelo código de barras
fotos.js            Fotos dos produtos
sw.js               Service worker: abre sem internet e busca a versão nova
nuvem/              Provedores Firebase, Supabase e Dropbox
config-*.js         Configurações públicas do dono do site
docs/intermediario.js  Intermediário opcional (Cloudflare Workers)
```

Os produtos ficam no armazenamento do navegador, e as fotos, no IndexedDB. Ao ativar a nuvem, a lista é sincronizada pelo provedor escolhido; sem conexão, as alterações são enviadas depois. A configuração completa está em [`docs/CONFIGURACAO.md`](docs/CONFIGURACAO.md).

Para executar localmente:

```sh
git clone https://github.com/RudaGabriel/rudagabriel.github.io.git
cd rudagabriel.github.io
python3 -m http.server 8080
```

Em seguida, abra `http://localhost:8080`.

## Limitações conhecidas

- **Funções experimentais.** A sugestão de nome e a leitura da validade não são totalmente precisas. Confira sempre com a embalagem.
- **Cobertura das bases.** Produtos de nicho ou recém-lançados podem não ter nome nem foto disponíveis.
- **Fotos tiradas por você** ficam somente no aparelho e não são enviadas à nuvem.
- **Flash no iPhone.** O Safari não permite acender o flash pela página; use **Tirar foto ou selecionar imagem**.
- **Navegadores dentro de outros apps** (Instagram, WhatsApp, Facebook etc.) podem bloquear a câmera. Abra o link no **Safari** ou no **Chrome**.

## Perguntas e problemas comuns

| Situação | O que fazer |
|---|---|
| **"Não foi possível iniciar a câmera"** | Permita a câmera para o site. No iPhone: *Ajustes → Safari → Câmera → Permitir*. No Android: toque no cadeado da barra de endereço → *Permissões → Câmera*. Enquanto isso, use **Tirar foto ou selecionar imagem**. |
| **O leitor não lê o código** | Afaste um pouco o celular, mantenha o código reto na faixa, use o **zoom** e, se estiver escuro, o **flash**. |
| **O e-mail de acesso não chegou** | Veja o spam e toque em **"Não recebeu o e-mail? Enviar por outro servidor"**. |
| **Abri o link do e-mail em outro aparelho** | O app pede para confirmar seu e-mail; digite o mesmo e-mail usado no pedido. |
| **O navegador bloqueou a janela de login** | Permita pop-ups para o site e tente novamente. |
| **A lista não aparece no outro aparelho** | Confirme se entrou com a **mesma conta** (ou o mesmo código) nos dois aparelhos e se há internet. |
| **Não consigo editar uma lista compartilhada** | Você pode estar como **Somente leitura**. Peça ao dono da lista para liberar a edição do seu convidado — o aparelho é avisado imediatamente (o convidado não consegue alterar a própria permissão). Se você for o dono, ative **"Permitir edição neste aparelho"**. |
| **"Nuvem indisponível no momento"** | Seus produtos continuam salvos no aparelho. Faça um backup e tente novamente mais tarde. |
| **"Erro na nuvem"** ou **"Offline"** em **Salvar e compartilhar** | O app já se recupera automaticamente: quando o servidor não responde, reinicia a conexão com a nuvem uma vez antes de mostrar o erro, e tenta novamente ao voltar para a aba. Se o erro continuar, toque em **Tentar novamente**, no próprio aviso (refaz a conexão sem desconectar e sem perder os produtos do aparelho). Se ainda assim falhar, o botão passa a **Recarregar a página**. No iPhone, isso costuma ocorrer após o app ficar em segundo plano. |
| **Perdi meus produtos ao limpar o navegador** | Restaure um **backup** (menu ⋮ → **Restaurar / importar backup**) ou entre na nuvem com a conta usada antes. |

## Como contribuir

Sugestões e relatos de erro são bem-vindos nas [solicitações do repositório](https://github.com/RudaGabriel/rudagabriel.github.io/issues). Informe o aparelho, o navegador e o que aconteceu. Não há etapa de compilação: basta editar os arquivos e executar o app localmente (veja [Como funciona](#como-funciona)).

## Créditos

O **Controle de Vencimento** foi criado, é desenvolvido e é mantido por **[Ruda Gabriel](https://github.com/RudaGabriel)**: idealização, código, design e documentação.

- GitHub: [@RudaGabriel](https://github.com/RudaGabriel)
- Código-fonte: [github.com/RudaGabriel/rudagabriel.github.io](https://github.com/RudaGabriel/rudagabriel.github.io)

Os dados de produtos vêm, entre outras fontes, do [Open Food Facts](https://world.openfoodfacts.org/) e das suas bases irmãs, disponibilizados sob a [Open Database License (ODbL)](https://opendatacommons.org/licenses/odbl/1-0/).

## Licença

[MIT](LICENSE) © 2025–2026 [Ruda Gabriel](https://github.com/RudaGabriel)

---

<p align="center">
  Encontrou um problema ou tem uma sugestão? <a href="https://github.com/RudaGabriel/rudagabriel.github.io/issues">Abra uma solicitação</a>.<br>
  <strong>Controle de Vencimento</strong> · Desenvolvido por <a href="https://github.com/RudaGabriel"><strong>Ruda Gabriel</strong></a> · © 2025–2026
</p>
