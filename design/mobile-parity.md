# Interface única no site e no Android

Em 02/12/2026 o usuário esclareceu que deseja os mesmos arquivos HTML/CSS/JS do site no APK, com operação offline. Isso substitui a tentativa 1.2 de recriar widgets Android.

MainActivity serve os arquivos públicos incluídos em assets/www sob origem HTTPS restrita. copyWeb sincroniza dist; tests/native-package.cjs compara cada arquivo e o conjunto completo byte a byte no APK e AAB. Não há renderizador administrativo alternativo: todos os menus, formulários e estilos vêm do site. mobile-offline.js altera somente a camada de dados, inicialização/persistência da sessão e indicação de pendências.

O primeiro acesso prepara dados online. Conta, cache e operações offline ficam protegidos pelo armazenamento nativo. Rotas, chamadas e abastecimentos sobrevivem à reabertura e são reconciliados com recibos idempotentes. Ponto, contas/permissões e consultas não preparadas precisam do servidor. A conta marcada para lembrar permanece até sair, em vez do prazo do navegador.

Verificação com dados fictícios no navegador a 390×844: Hoje, Mais com todos os menus administrativos, equipe, frota e detalhes; fechamento e reabertura sem conexão; chamada completa offline; reconexão automática e conferência do resultado no site sem adaptador. Os testes de integração cobrem também motorista, abastecimento, concorrência e logout. Não houve execução em Android físico nesta estação. Barras do sistema, teclado e seletores de arquivo são próprios do Android e precisam dessa validação.

03/12/2026: cadastro principal de rotas e vínculos, seleção automática da placa, alunos vinculados por horário e ponto desativado nesta fase são compartilhados entre site e Android 1.4.0. Conferidos na interface com dados fictícios e testes de autorização/troca de vínculos.
