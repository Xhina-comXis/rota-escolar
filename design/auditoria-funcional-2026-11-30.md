# Auditoria funcional — 30/11/2026

## Ambiente e alcance

Auditoria em banco temporário isolado, com administrador, gerente, monitora e motorista fictícios. Nenhuma conta, veículo ou marcação de produção foi alterada pelos testes. Aplicação real e navegador real em modo headless, com sessões autenticadas; não se trata apenas de renderização com objetos simulados.

Chrome: viewports 1440 × 900 e 390 × 844. Edge: 320 × 740 e 768 × 1024. Os dois usam Chromium; isso não equivale a validar Safari, Firefox ou um aparelho físico. Capturas de desktop e celular também foram inspecionadas.

729 registros consolidados de ações/verificações, considerando somente etapas concluídas. São repetições por perfil e tamanho, não 729 funcionalidades distintas:

| Tipo | Registros |
| --- | ---: |
| Navegação por páginas permitidas | 66 |
| Botões nas páginas | 335 |
| Botões/abas em detalhes do veículo | 188 |
| Grupos de gravações da frota | 4 |
| Acessos diretos à API | 120 |
| Chamada: presente, ausente e conclusão | 4 |
| Motorista: saída, continuar, chegada em local diferente | 4 |
| Conta: menu, cancelamento de troca de senha, sair/entrar, olho, manter login | 4 |
| Cadastro de veículo e rejeição de placa duplicada | 4 |

Zero erros JavaScript não tratados, zero respostas HTTP 5xx e zero transbordamentos horizontais capturados nos registros consolidados. Mensagens esperadas de validação e HTTP 401/403 de autorização não representam falhas. Roteiros iniciais tiveram problemas de sincronização do próprio teste; foram ajustados para aguardar elementos/respostas e repetidos. Essas tentativas interrompidas não são declaradas como fluxos aprovados.

## Fluxos cobertos

Hoje, frota e filtros, trechos, chamadas, ponto, equipe, alertas, abastecimentos, resumo e ajustes, conforme acesso de cada perfil. Abas de identificação/rotina/documentos/manutenção/pneus/equipamentos/histórico. Abertura e cancelamento de formulários e validação de campos vazios.

Gravações pela interface e resposta real do servidor: capacidade, limpeza, pedágio, situação do veículo, problema mecânico, abastecimento, criação de veículo e placa duplicada. Chamadas com presença/ausência e conclusão. Saída do motorista, continuação sem nova saída, chegada em destino diferente, manutenção do destino previsto. Registros persistidos e isolamento de contas também têm testes automatizados de serviço/API.

57 novas verificações de autorização cobrem administrador/gerente/funcionário/motorista, leitura da frota, gestão de equipe, relatórios de outra pessoa, criação de rotas, rota sem vínculo, gravações restritas, CSRF, ponto fora da rede permitida e revogação após logout. A suíte anterior continua cobrindo reenvios, conflitos, recuperação, backup/restauração criptografados e alteração de sessão durante requisições.

## Correções resultantes

1. O atalho de uma rota em andamento na tela Hoje podia pedir outra saída ao motorista. Agora abre os percursos existentes, permitindo registrar a chegada.
2. O resumo Hoje do motorista usava o estado da chamada dos alunos. Agora acompanha seus próprios trechos; o atalho recebe o texto Ver trechos.
3. Respostas antigas da consulta de trechos podiam substituir uma consulta mais recente. Um contador de requisições descarta retornos anteriores, além da proteção existente de sessão.

Testes de regressão adicionados para esses comportamentos em driver-client.cjs e legs-http.cjs, além da matriz em authorization.cjs. Build e suíte completa aprovados após as alterações.

## Limites e pendências reais

- Não foi possível concluir consulta ao fornecedor externo FIPE neste ambiente por falha de conexão. A abertura do fluxo e o tratamento de falhas foram exercitados; cotação real e atualização agendada continuam dependentes do serviço e da rede. Testes de serviço cobrem preservação do valor e nova tentativa.
- GPS/USB/J16 e mapa com posição real dependem de hardware e configuração externos. O estado sem rastreador foi conferido; não há validação de deslocamento físico nesta rodada.
- Safari/iOS, Firefox, teclados móveis, gestos, câmera/fotos e downloads/importação pelo seletor nativo em aparelhos físicos não foram certificados. Exportação/restauração e recuperação têm testes de API, mas isso não certifica cada diálogo de arquivo de cada sistema.
- Não há afirmação de que cada botão em todo estado possível, todos os dados legados e qualquer combinação de ações foi testado. Botões repetidos usam amostragem por ação/formulário, perfil e viewport. Operações administrativas sensíveis foram verificadas no ambiente fictício e na API, sem executá-las em produção.
- Auditoria reduz falhas e cria regressões reproduzíveis; não garante ausência de bugs futuros.

## Reprodução nesta estação

Na raiz do workspace, work/audit-all-ui.cjs e seus módulos audit-ui-depth.cjs, audit-auth-ui.cjs e audit-create-ui.cjs contêm os roteiros. Dependem do Playwright empacotado nesta estação e dos executáveis locais de Chrome/Edge. AUDIT_EDGE seleciona Edge; AUDIT_ROLES filtra contas; AUDIT_PORT permite isolar servidores. Resultados JSON e capturas estão em work/. Esses artefatos locais não são incluídos no build público.

No projeto, pnpm test executa a suíte de regressão e autorização sem navegador; pnpm build prepara somente os arquivos públicos de interface.
