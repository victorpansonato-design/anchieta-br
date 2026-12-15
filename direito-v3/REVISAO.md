# Direito V3 · revisão da landing page

Abra [Direito V3](http://127.0.0.1:4173/direito-v3/) com a raiz do repositório servida em HTTP. O hero original está em `/` e a versão arquivada em `/direito/`.

## Sequência de revisão

1. Verificar rótulos e destinos institucionais, foco do cabeçalho e acesso aos portais no mobile.
2. Avaliar a abertura, legibilidade imediata, visita ao campus e entrada em matrícula. Testar o carrossel pela borda real dos controles.
3. Conferir a introdução da FADIPA, reprodução do filme, prática jurídica e infraestrutura. Testar os dois eixos de gesto na galeria.
4. Revisar grade, estágio, TCC, carreiras, coordenação e a informação de cada formato. Confirmar destinos de conversão sem enviar formulários.
5. Percorrer FAQ, CTA final e rodapé. Repetir a verificação com teclado, janela baixa e movimento reduzido. Reabrir qualquer bloco com nota de 9 ou menos.

## Decisões de design e conteúdo

- O cabeçalho usa as categorias do Grupo Anchieta, um painel compartilhado e transição direcional entre imagens. No telefone, a navegação cabe em um painel com rolagem própria. [Grupo Anchieta](https://anchieta.br/) · [Referências de navegação do 21st.dev](https://21st.dev/community/components/explore/nav-menu) · [Motion Navigation Menu](https://ui.unlumen.com/components/motion-navigation-menu)
- Azul institucional, amarelo e branco dão prioridade à fotografia que abre a página, à informação acadêmica e à matrícula. A galeria usa rolagem horizontal nativa e o blur ocupa apenas a borda inferior da janela. [UCLA Undergraduate Admission](https://admission.ucla.edu/) · [Pesquisa visual no Pinterest](https://www.pinterest.com/search/pins/?q=university%20campus%20navy%20website%20photography%20editorial) · [Catálogo de galerias do 21st.dev](https://21st.dev/community/components/explore/shadcn-gallery-component) · [Progressive Blur](https://motion-primitives.com/docs/progressive-blur)
- Os cards de modalidade usam WebP responsivos de até 2.560 px, exportados das três fotos originais do Pexels. Presencial usa a foto de RDNE Stock project (5.040 × 3.360), Integral usa a de Charlotte May (6.000 × 4.000), e Intensivo usa a de Kaboompics (6.720 × 4.480). O quarto card reúne as cinco formas de ingresso no mesmo azul. [Original de RDNE](https://images.pexels.com/photos/7683910/pexels-photo-7683910.jpeg) · [Original de Charlotte May](https://images.pexels.com/photos/5965647/pexels-photo-5965647.jpeg) · [Original de Kaboompics](https://images.pexels.com/photos/7283635/pexels-photo-7283635.jpeg) · [Licença Pexels](https://www.pexels.com/license/)
- A chamada de inscrição entre a apresentação do curso e a galeria do campus usa uma fotografia da estátua dourada da Justiça em Bruges, de Emmanuel Huybrechts, selecionada após a pesquisa do Claude. O original de 3.872 × 2.592 foi exportado em WebP de 640, 1.280 e 1.920 px. O crédito aparece no rodapé. [Fotografia original](https://commons.wikimedia.org/wiki/File:Golden_Lady_Justice,_Bruges,_Belgium_(6204837462).jpg) · [Licença CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)
- A apresentação da formação jurídica foi comparada com as páginas de Direito da PUC-SP, do Mackenzie e da FGV. [PUC-SP](https://www.pucsp.edu.br/graduacao/direito) · [Mackenzie](https://www.mackenzie.br/graduacao/sao-paulo-higienopolis/direito) · [FGV Direito SP](https://direitosp.fgv.br/cursos/graduacao/graduacao-direito)
- A primeira foto do hero foi enviada pelo usuário em 1.600 × 800 e é servida em WebP de 640 a 1.600 pixels de largura. A foto anterior do Prédio 3 ocupa o primeiro card da galeria. Ela e as fotos das alamedas vêm de originais institucionais de 4.288 × 2.848. A galeria também inclui duas fotos de espaços internos e uma da Semana de Estudos Jurídicos. [Acervo do campus](https://anchieta.br/lp/programa-de-influenciadores/) · [Hub UniAnchieta](https://anchieta.br/hub-unianchieta/) · [Aula magna no auditório](https://jundiai.sp.gov.br/noticias/2024/03/07/inovacoes-tecnologicas-de-jundiai-sao-tema-de-aula-magna-na-unianchieta/) · [Semana Jurídica na OAB SP](https://www.oabsp.org.br/jornaldaadvocacia/26-10-09-1150-oab-sp-participa-da-quinquagesima-sexta-semana-de-estudos-juridicos-da-fadipa-em-jundiai)
- A foto redonda do professor Elvis usa o retrato oficial do Anchieta. A pesquisa no LinkedIn confirmou a coordenação por publicações do Grupo. [Retrato institucional](https://anchieta.br/wp-content/uploads/2024/07/Coordenar-Elvis-e1722284147751.jpeg) · [Publicação do Grupo Anchieta](https://pt.linkedin.com/posts/unianchieta_semanajur%C3%ADdicaunianchieta-direitounianchieta-activity-7384694631411789824-B2_v) · [FADIPA](https://www.instagram.com/fadipa_unianchieta/)
- A seção de corpo docente apresenta uma seleção com fontes para os vínculos e os retratos. Simone Zanotello de Oliveira leciona Direito Administrativo e Língua Portuguesa aplicada ao Direito. O endereço do LinkedIn aparece no programa do curso da Negócios Públicos, e o retrato vem da RHS. [Instituto do Legislativo Paulista](https://www.al.sp.gov.br/ilp/cursos-eventos/colaborador.jsp?id=2402) · [Programa com o LinkedIn](https://negociospublicos.com.br/masterclass-de-elaboracao-de-editais-de-licitacao/pdf/programacao.pdf#page=5) · [Retrato da RHS](https://licitacao.com.br/wp-content/uploads/2026/07/docente_rhs__0008_Simone-Zanotello-de-Oliveira.jpg)
- O UniAnchieta publica o vínculo e os retratos de Glauco Gumerato Ramos e Márcio Candido da Silva. O perfil individual de Glauco está no LinkedIn, e o card de Márcio leva à biografia institucional. [Biografias e retratos do UniAnchieta](https://anchieta.br/pos-graduacao-live/especializacao-em-direito-processual-civil-aplicado/) · [LinkedIn de Glauco](https://br.linkedin.com/in/glauco-gumerato-ramos-30a2471b2)
- Alessandro Sanchez consta como professor da FADIPA na biografia da Editora JusPodivm, que também fornece o retrato. Sua atuação em Direito Empresarial aparece no perfil profissional e na página do UniAnchieta. [Biografia e retrato da editora](https://www.editorajuspodivm.com.br/authors/page/view/id/5821/) · [LinkedIn de Alessandro](https://br.linkedin.com/in/professor-alessandro-sanchez)
- A grade distingue a seleção de disciplinas por etapa da matriz pública 2024-21 do Intensivo, que contém 20 módulos e um grupo de componentes adicionais. A consulta do Integral leva ao atendimento porque a oferta aparece de forma diferente entre páginas oficiais. [Curso de Direito](https://anchieta.br/graduacao/direito/) · [LP de Direito](https://anchieta.br/lp/graduacao-direito/) · [Matriz intensiva 2024-21](https://anchieta.br/api/buscar_grade.php?curso=2012&curriculo=2024-21)
- O rodapé reúne os acessos dos quatro grupos institucionais, dois campi, QR do e-MEC, redes sociais, privacidade e acessibilidade. O atalho para a antiga biblioteca foi retirado após a atualização sobre o espaço. O atalho de recrutamento abre o e-mail publicado pelo Grupo. [Rodapé institucional](https://anchieta.br/) · [Canal de recrutamento](https://anchieta.br/vaga/meio-oficial-de-manutencao/)

## Validação funcional

- Navegação por toque e teclado a 320, 375, 390, 430 e 768 px. Menu em 320 × 225 com rolagem interna, foco visível em Shift+Tab e retorno ao botão Menu com Escape.
- O hero avança uma vez após 2,8 segundos visível. Arraste horizontal, toque, clique e setas do teclado continuam disponíveis. A troca automática respeita a preferência por movimento reduzido e é cancelada quando há interação com a foto.
- Filme oficial embutido, início sem som e pausa fora da área visível. Ativar o som e trocar a preferência de movimento preservam a pausa. O player embutido mantém as legendas gravadas no filme e limpa a faixa automática que se sobrepunha a elas. O link do YouTube dá acesso às opções de legenda da plataforma.
- Galeria com cinco fotos, setas, swipe horizontal e rolagem vertical nativa. Conferidos quatro painéis de formação, 21 opções no diálogo do Intensivo, FAQ e diretório do rodapé.
- Os destinos de matrícula, valores e ingresso retornaram HTTP 200. Nos formulários carregados no navegador, o Presencial preencheu o curso 12 e o Intensivo o curso 2012. O formulário oficial de valores do Intensivo grava o identificador `semipresencial`, enquanto a matrícula grava `presencial-intensivo`. Os links seguem a página oficial. A checagem terminou antes do envio de dados.
- Os testes móveis usaram emulação de iPhone e Pixel no Chromium. Safari e leitores de tela em aparelhos físicos ficam fora da cobertura. O acesso direto do e-MEC apresentou um desafio do servidor em verificação automatizada. O QR original está preservado.

## Notas da revisão independente antes dos ajustes de interação

| Bloco | Nota de 0 a 10 | Evidência do reteste |
| --- | ---: | --- |
| Cabeçalho institucional | 9,3 | Sete capas, hover no desktop, navegação pelo teclado e foco visível em janela baixa. |
| Hero e credenciais | 9,3 | Os dois controles cabem em 320 px, com avanço automático, pausa e troca manual. |
| Vídeo e prática jurídica | 9,3 | Autoplay mudo e uma única camada de legendas durante a reprodução e após avançar o vídeo. |
| Galeria do campus | 9,3 | Cinco imagens identificadas, navegação por botões e teclado, swipe em testes móveis. |
| Formação e coordenação | 9,2 | Quatro abas visíveis em 320 px, grade navegável e retrato circular ampliado. |
| Formatos e matrícula | 9,3 | Horários e ações comparáveis. A consulta do Integral explicita turma e valores. |
| FAQ | 9,3 | Dúvidas separadas por assunto com links para bolsas, formatos e cadastro institucional. |
| Fechamento | 9,3 | O CTA leva à seção de formatos do curso e o rótulo descreve o destino. |
| Rodapé | 9,1 | Acessos rápidos e diretório completo, com grupos expansíveis em telas estreitas. |
| Movimento | 9,2 | Rolagem nativa, transições por seção e blur discreto com suporte a movimento reduzido. |
