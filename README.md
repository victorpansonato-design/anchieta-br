# Grupo Anchieta: hero do Bacharelado em Direito

Hero em HTML, CSS e JavaScript, sem build. A composição em zoom de 100% segue o print de referência de 1910×910 num monitor de 1920px.

Para ver, abra `index.html` no navegador ou sirva a pasta com qualquer servidor estático, por exemplo `npx serve .`.

## Segunda versão

A [landing page completa de Direito](direito/index.html) fica em `/direito/`. Sirva a raiz do repositório com um servidor estático para carregar também a matriz intensiva. A rota `/` abre o hero original.

A reformulação segue a abertura em quatro linhas, o filme no scroll, os painéis de imagem e o rodapé tipográfico de Jonathan Morin. A implementação é em HTML, CSS e JavaScript próprios para o repositório. [Jomor Design Clone](https://webflow.com/made-in-webflow/website/jomor-design-clone) · [Demonstração da referência](https://jomor-design-clone.webflow.io/)

O filme curto e os quadros da estudante, do júri e do campus à noite vêm da 55ª Semana Jurídica. A foto da seção de prática vem da cobertura da 56ª edição. A grade do Intensivo usa a matriz pública 2024-21. [Registro UniAnchieta](https://pt.linkedin.com/posts/unianchieta_semanajur%C3%ADdicaunianchieta-direitounianchieta-activity-7384694631411789824-B2_v) · [Cobertura OAB SP](https://www.oabsp.org.br/jornaldaadvocacia/26-10-09-1150-oab-sp-participa-da-quinquagesima-sexta-semana-de-estudos-juridicos-da-fadipa-em-jundiai) · [Matriz intensiva](https://anchieta.br/api/buscar_grade.php?curso=2012&curriculo=2024-21)

O [prompt de execução anterior](PROMPT-DIREITO-V2.md) registra a primeira proposta e as fontes institucionais.

## Terceira versão

A [página de captação de Direito](direito-v3/index.html) fica em `/direito-v3/`. A [segunda versão](direito/index.html) está arquivada na rota `/direito/`, e o [hero original](index.html) fica na raiz. A terceira versão tem HTML, CSS e JavaScript próprios e usa os arquivos de mídia institucionais do repositório.

A revisão da terceira versão combina a abertura fotográfica da UCLA, o arranjo dos cards da UniFAJ e referências de navegação, galerias e blur pesquisadas no 21st.dev. Os estilos e as interações foram implementados em HTML, CSS e JavaScript. [UCLA Undergraduate Admission](https://admission.ucla.edu/) · [UniFAJ](https://unifaj.com.br/) · [Catálogo de navegação do 21st.dev](https://21st.dev/community/components/explore/nav-menu)

O hero alterna duas fotografias do Campus Fornari, ambas com originais de 4.288 × 2.848. O vídeo oficial inicia sem som quando entra na área visível. O seletor de disciplinas reúne destaques por etapa e a matriz pública 2024-21 do Intensivo. O botão do Integral consulta a oferta com o atendimento. [Graduação em Direito](https://anchieta.br/graduacao/direito/) · [Vídeo oficial](https://www.youtube.com/watch?v=ZR927P5-NxA) · [Matriz intensiva](https://anchieta.br/api/buscar_grade.php?curso=2012&curriculo=2024-21)

O [relatório de revisão](direito-v3/REVISAO.md) registra as referências, os critérios por etapa e os testes da página.

## Quarta versão

A [quarta versão](direito-v4/index.html) fica em `/direito-v4/` e parte de uma cópia da terceira, que continua intacta. A cena "Sua formação jurídica" segue a seção de investimentos do Pierre: um ponto cresce até virar um card, e um painel com as abas Formação, Prática e Carreira sobe com o gráfico de carga horária. A seção "Reconhecido por quem avalia o Direito" segue os prêmios do BeConfident: os cards de MEC, OAB, OAB SP e Prefeitura de Jundiaí passam pelo título fixo, e a foto da Semana Jurídica abre em tela cheia. [Pierre](https://lp.pierre.finance/) · [BeConfident](https://beconfident.app/#awards)

Os efeitos usam JavaScript próprio em `v4.js`, sem GSAP, e a rolagem suave usa o [Lenis](https://github.com/darkroomengineering/lenis) 1.3.11 (MIT), copiado em `lenis.min.js`. Com "reduzir movimento" ativado, as seções aparecem em layout estático. As cores seguem a paleta do site do Grupo Anchieta: azul institucional `#0051a0`, botões no degradê de `#0051a0` a `#4786c5` e fundos claros em branco-gelo. A faixa de inscrição usa a foto da estátua dourada da Justiça da terceira versão, que se dissolve no azul da marca. Os botões "Matricule-se" do cabeçalho e "Ver formatos do curso" são amarelos. A foto do hero gira sozinha entre o Prédio 3, a alameda das bandeiras, uma mesa com carimbo e caneta-tinteiro (`carimbo-caneta-*.webp`, imagem enviada pela equipe), a área de convivência com pergolado (do site do Grupo Anchieta, em `convivencia-*.webp`) e um martelo de juiz com livro aberto (Unsplash, licença gratuita, em `martelo-livro-*.webp`).

A abertura repete a da versão original: logo pulsando dentro do anel de carregamento e o céu da foto surgindo de um clarão branco, com uma máscara do céu do Prédio 3 em `media/predio-3-ceu-*.webp`. O título "Direito" é digitado letra por letra, e o cursor fica piscando no fim. Fora do hero, o cabeçalho some ao rolar para baixo e volta ao rolar para cima. A curva do gráfico é ilustrativa e não representa dados reais por semestre.

## Estrutura

```
index.html                     marcação semântica do header e do hero
css/hero.css                   estilos (medidas do mockup × --u)
css/intro.css                  loader + animação de entrada (clone da Univet)
js/menu.js                     menu do header (cortina de vidro) e gaveta mobile
js/intro.js                    dispara a entrada no evento "load", como o tema da Univet
assets/img/hero-bg-*.webp      foto do campus com a cor corrigida, em 1280/1600/1920/2400/2560/2880/3840px
assets/img/hero-fg-*.webp      recorte do prédio e das palmeiras na frente do letreiro, nas mesmas larguras
assets/img/hero-flash.webp     véu creme no formato do céu, usado só no "clarão" da entrada
assets/img/logo-grupo-anchieta.png   logo oficial (anchieta.br)
assets/img/selo-oab.webp       selo OAB Recomenda com fundo transparente
```

## Como funciona

- **Escala e zoom.** O `<head>` calcula `--ui` dividindo a largura da tela por 2304. Em 1920px, cada unidade da interface mede 5/6 de um pixel CSS. A aba guarda a medida inicial da tela em uso para manter a escala durante o zoom e o recarregamento, inclusive no Firefox, onde a largura informada da tela muda com o zoom.
- **Enquadramento da foto.** A foto e o recorte do prédio usam a mesma escala e ocupam toda a abertura do hero. Ao ampliar, a área visível passa a recortar uma parte maior da composição.
- **Recorte vertical.** Uma parte do corte sai do céu para manter o prédio visível. Na composição de desktop, o deslocamento é limitado a 30 unidades da arte para deixar espaço para o header.
- **Nitidez.** O `srcset` oferece sete larguras da foto e do recorte do prédio para o navegador escolher de acordo com a janela e a densidade de pixels.
- **Margens.** Em uma área útil de 1910px, o logo e o título ficam a cerca de 143px da esquerda. Os botões e a avaliação seguem a margem direita de cerca de 135px, com espaço para o WhatsApp no canto.
- **Menu centralizado.** O menu fica centralizado entre o logo e o grupo Acessos/Matricule-se, com o mesmo espaço dos dois lados.
- **Janela estreita e zoom alto.** A largura disponível determina quando o menu reduz os espaçamentos, vira gaveta e quando o hero empilha o conteúdo. Os pontos de quebra acompanham a escala da interface. Abaixo de 960px CSS, a página usa a composição de tablet e celular.
- **Altura.** O conteúdo de baixo (título, selo, nota e WhatsApp) e a sombra ficam presos ao rodapé da tela pelo `--dock`. A sombra tem 340 unidades (y 740 → 1080 do mockup), ou 31,5% da altura em telas mais altas.
- **Selo OAB.** Ao passar o mouse, ele gira 10° para a esquerda em torno do centro do disco, com um leve efeito de mola, e as fitas ficam na diagonal.
- **Camadas.** Foto → letreiro "ANCHIETA" (SVG inline) → recorte do prédio → sombra inferior → interface.
- **Letreiro.** É vetorizado a partir do próprio mockup, porque nenhuma fonte real bate 100% com as letras dele. O preenchimento é `#E1EEFF`, com opacidade medida linha a linha (de 1.0 no topo até ~0 na linha de base).
- **Sombra inferior.** Cor `rgb(6 27 31)`, com a opacidade medida no mockup, de 0 a 0.86.

## Entrada (F5 e primeira visita)

Clone da sequência de carregamento de https://univet.rstheme.com/blue/. Os valores vêm do próprio site (`theme.min.css`, `theme.min.js` e o JSON do Slider Revolution 7, módulo `SR7_2_1`) e foram conferidos quadro a quadro: 62 quadros da Univet entre 0 e 2,89s, comparados com os nossos nos mesmos instantes.

| Elemento | Movimento | Início | Duração | Curva |
|---|---|---|---|---|
| Loader | fundo branco; anel de 100px com borda de 3px `#ebebec`; arco de 3px girando 360° | – | 1,8s, infinito | ease-in-out |
| Logo do loader | pulsa de escala 1 para 1,2 | – | 0,9s, alternado | ease |
| Saída do loader | fade 1 → 0, 10ms depois do `load` | 0 | 300ms | swing |
| Céu ("clarão") | o céu aparece sobre o creme `#f6f4ee` | 0 | 1000ms | power2.inOut (cúbica) |
| Letreiro ANCHIETA | desce de −100% para 0 dentro da máscara, opacidade 0 → 1 | 0 | 1850ms | power4.inOut (quíntica) |
| Chapéu + "Graduação • 5 anos" | entra da direita para a esquerda dentro da máscara, num movimento só | 1040ms | 1480ms | power3.inOut (quártica) |
| Título | entra da direita para a esquerda dentro da máscara, num movimento só | 1330ms | 1560ms | power3.inOut |
| Selo, estrelas, nota e botão | saem juntos do canto direito da tela e deslizam até o lugar, sem máscara | 990ms | 1000ms | power3.inOut |

- **Clarão.** Na Univet, o prédio é um PNG sem céu, e o céu é um degradê que aparece por cima da página creme. Aqui a foto fica intacta e um véu creme recortado no formato do céu some na mesma curva. Em cada pixel o resultado é o mesmo: creme × (1 − e) + céu × e.
- **Máscara do letreiro.** Enquadra as letras como a caixa de texto do "UNIVET": começa 22,5% da altura das letras acima delas e termina logo abaixo da linha de base.
- **Máscaras dos textos.** São feitas com `clip-path`, que se move contra o `transform`. Ao final da animação nada fica recortado.
- **Ajustes sobre a referência.** A pedido, os textos da esquerda entram da direita para a esquerda, num movimento só: na Univet eles andam para a direita e o começo das palavras aparece por último. O bloco da direita entra do canto da tela sem a máscara.
- **Curvas.** As do GSAP estão escritas como `linear()` exatas, com `cubic-bezier` de reserva para navegadores antigos.
- **Sem JavaScript ou com "reduzir movimento".** Sem JS o loader não aparece. Com "reduzir movimento" ativado, a página aparece pronta.

## Menu do header

- **Cortina de vidro.** Ao passar o mouse num item, um painel azul-marinho translúcido, com blur, desce do topo da página e cobre o header, nos moldes de Rivian e Sundays.
- **Transição contínua.** Trocar de item não fecha nem reabre o painel: a altura flui de um menu para o outro, o conteúdo entra pelo lado para onde o mouse foi e as opções sobem em cascata. Uma barra amarela desliza sob o item ativo, os outros itens esmaecem e a página atrás escurece.
- **Layout de cada painel.** À esquerda, título em Bitter (a fonte do hero) com texto curto e um link "ver todos". Ao lado, as colunas de opções. Graduação tem ainda um destaque "Entrada Simplificada": sem card, só uma coluna separada por uma linha fina, com o foguete; no hover a linha fica amarela, o foguete "decola" e o link ganha sublinhado. Acessos tem o 0800 (telefone vermelho) e o WhatsApp (logo oficial colorido, do set "logos" do Iconify, CC0).
- **Hover com intenção.** O menu abre após 80 ms e fecha 240 ms depois que o mouse sai do header ou do painel.
- **Teclado.** Enter abre o menu e foca o primeiro link; as setas ↑↓ navegam; Esc fecha e devolve o foco ao item; o Tab passa para o próximo menu.
- **Mobile.** O botão ☰ abre uma gaveta azul-marinho com as mesmas opções, em coluna única.
- **Ícones.** [Tabler Icons](https://tabler.io/icons), de Paweł Kuna, sob licença MIT. São de contorno, todos na mesma cor (a cor vem do CSS: o `stroke="currentColor"` do sprite é removido), com traço de 1.5. Ficam num sprite SVG inline; ao passar o mouse, o ícone fica amarelo.
- **Fonte das opções.** Plus Jakarta Sans.

## Botões (hover)

Clone da animação do botão "Apply Now" da Univet (https://univet.rstheme.com/blue/, classes `rs-button icon-anim-flip-right text-anim-flip-top`), com os valores lidos do CSS do site e conferidos quadro a quadro. Tudo leva 0,3s com `ease`.

- **Fundo.** Vai do amarelo para o branco.
- **Texto.** Fica numa máscara (`overflow: hidden`) e tem uma cópia em `::before`/`::after` (`data-text`). No "Matricule-se" o texto sobe e a cópia entra por baixo, igual à referência. No "Consulte Valores" o movimento é para o lado: o texto sai pela direita e a cópia entra pela esquerda.
- **Ícone.** Tem duas cópias numa máscara: uma sai pela direita e a outra entra pela esquerda.
- **Teclado.** O mesmo efeito vale para `:focus-visible`.

## Rotas

Todos os links vêm do site real (https://anchieta.br/graduacao/direito/) e foram validados com HTTP 200. A exceção é o Portal do Professor, que devolve 401 porque exige login.

- Matricule-se (header): https://app.anchieta.br/matricula/sup/, o mesmo CTA do header do site.
- Consulte Valores: https://anchieta.br/graduacao/direito/#formatos-disponiveis, o mesmo destino do hero do site.
- WhatsApp: (11) 94847-7000.
- Menus: Graduação, Pós, Técnico, Escolas, Estude no Anchieta, Serviços e Acessos, com 53 links no total.
