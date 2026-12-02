# Referência única: site móvel → Android nativo

Pedido do usuário em 02/12/2026: site e app no telefone precisam ter a mesma interface, mudando a implementação. Substitui a direção de design independente registrada para o Android 1.1.1.

Referência: site local isolado com conta e alunos fictícios, com os mesmos arquivos publicados. Observados login, Hoje e Meu ponto em navegador a 390×844. CSS completo lido: style.css → alinho.css → operations.css → nova-alianca.css → nova-school.css → account-access.css → experience.css → ui-conventions.css. A ordem da cascata importa.

Medidas verificadas no navegador: fundo #f5f7f8, texto #173547, secundário #536b79, borda #d9e2e7, painel #fffefa com raio 12/padding 20, cabeçalho 66 com faixa dourada 3, conteúdo 23/18/24, navegação 69 (incluindo borda) com quatro destinos administrativos, botões raio 8/altura mínima 46, relógio 38 e botões de ponto 64 em duas colunas. App adota dp para dimensões e sp para texto, preservando escala de fonte Android.

Implementado: cabeçalho claro com nome/perfil/identidade; navegação Hoje/Frota/Chamadas/Mais no administrativo e Hoje/Meu ponto/Chamadas (Trechos para motorista) no funcionário; login com logo e olho/Manter login; Hoje com resumo/viagens/ponto; ponto com relógio/jornada/horário previsto/duas colunas/originais/histórico; busca e filtros/cartões de frota; painel de alunos com ações lado a lado. O funcionamento offline e a autorização de ponto permanecem.

A API /api/mobile/presentation usa o mesmo módulo de regras do site e retorna contagens e alertas para apresentação nativa. Os testes verificam equivalência de dados/status e ausência de acesso por funcionário.

Limites: não há renderizador Android/emulador nesta estação; não houve captura real do APK. Não afirmar igualdade visual integral ou pixel a pixel com base em compilação ou testes de API. Native UI ainda não implementa todos os formulários, módulos administrativos, ações de histórico/exportação e menus existentes no site; a migração funcional completa e a comparação por tela seguem pendentes. A versão 1.2.0 aproxima os fluxos nativos existentes à referência e não encerra essas pendências.

Diferenças intencionais: Android pode manter conta até sair (pedido anterior), enquanto o navegador oferece 30 dias; o texto explica isso. Primeiro preparo exige internet; app abre conta e dados locais offline. Barras do sistema e seletores/permissões são nativos. Não usar WebView para simular paridade.

Fontes internas: dist/index.html, dist/experience.js, dist/nova-time.js, dist/driver-legs.js, CSS acima. Data de acesso 02/12/2026. Evidência visual obtida no navegador; equivalência Android ainda precisa de teste real.
