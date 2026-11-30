# Trechos de motoristas

Cada saída é um registro independente associado à rota e à conta autenticada. O motorista seleciona veículo por placa, km do painel, origem e destino previsto. Ao confirmar, o servidor registra a saída. Ao chegar, confirma o local real, inicialmente preenchido pelo destino previsto; o servidor registra a chegada e preserva o destino original. O retorno exige outra saída. Permite vários trechos para a mesma rota no mesmo dia, inclusive sem alunos cadastrados.

Contas cujo cargo contém “Motorista” recebem Minhas rotas e o fluxo de trechos em lugar da chamada. A administração deve manter o cargo e o vínculo com as rotas atualizados no cadastro de funcionários. Outras contas acessam Trechos de rota na área de chamadas; presenças e histórico anterior continuam disponíveis para essas contas.

Administração consulta os trechos da empresa; funcionários consultam somente os próprios. A seleção de veículo expõe somente placa e km. Uma conta ou veículo não pode ter dois percursos abertos. Km inferior ao último km de saída ou ao hodômetro cadastrado é recusado. O registro não altera automaticamente o hodômetro da frota: trata-se da leitura informada na saída, não de um abastecimento.

Dados guardados em people.sqlite, incluídos na persistência online e no backup completo existente. Saída tem chave idempotente, chegada repetida não altera o registro confirmado. Horários são do servidor, sem geolocalização automática; locais são informados em texto pelo motorista. Até 500 registros recentes são exibidos, sem apagar os anteriores.

Validação: suíte existente, inicialização dos módulos pelo HTML e teste de autorização, veículo, km, reenvio, percurso simultâneo, chegada em local diferente, retorno separado e persistência após reabrir o banco. Sem navegador disponível nesta sessão para conferência visual.
