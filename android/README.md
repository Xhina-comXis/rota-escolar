# Nova Aliança Android 1.5.0 atualizações

Pacote br.com.novaalianca.transportes, versionCode 8, minSdk 26 e target/compile 36. A mesma assinatura permite atualizar o piloto sem desinstalar.

## Interface compartilhada
O pedido mais recente substitui a recriação com widgets da versão 1.2. O APK inclui os mesmos HTML, CSS, JavaScript e imagens do site, servidos localmente em WebView HTTPS com origem restrita. Todos os renderizadores, formulários e menus são compartilhados, respeitando o papel real do usuário. NativeActivity, NativeUi e NativePointPolicy são fontes legadas excluídas do build. mobile-offline.js adapta dados e persistência, sem substituir navegação ou telas. O navegador comum não usa o adaptador nativo.

## Acesso e dados
O primeiro acesso exige internet. Espere “Conta e dados preparados para uso offline”. Manter login vem marcado e mantém acesso até sair; sem marcar, o acesso interativo dura somente o processo atual. A senha não é guardada. A sessão pode ser revogada pelo servidor; um aparelho offline só recebe revogação ao reconectar.

SecureQueue usa AES/GCM, Android Keystore e AtomicFile; HybridStore conserva conta completa, papel, cache autorizado e filas por usuário. Migra os pilotos anteriores preservando pendências. Logout bloqueia reabertura e mantém operações não enviadas. Backup desativado. Cookies e estado temporário de formulários ficam na área privada da WebView. Não limpar dados/desinstalar com pendências.

## Offline e sincronização
Rotas, saída/chegada, chamada e abastecimento usam eventos com IDs estáveis. Alterações de frota usam fila separada, revisão/base e combinação de alterações independentes. O servidor mantém recibos atômicos por usuário para impedir duplicação após resposta perdida. Conflitos permanecem preservados e visíveis, com exportação e nova tentativa; não são descartados silenciosamente. Consultas precisam ter sido preparadas ou abertas online antes.

NativeSync e SyncJob enviam sem depender da tela aberta. Economia de bateria pode adiar o trabalho e force-stop suspende até reabrir. Abrir com internet também reconcilia pendências. Autorizações são revalidadas no servidor. Conta, permissões e ponto exigem confirmação online.

## Ponto e segurança
O servidor reconhece as conexões cadastradas NOVAALIANCA/NOVAALIANCA_5G e Starlink, mantendo exceções individuais. Não lê SSID nem coleta GPS. IP dinâmico ou compartilhado é uma limitação desse controle interno. Estar conectado sozinho não autoriza marcação: o POST revalida acesso e rede.

HTTPS obrigatório, navegação e bridge limitadas à origem da empresa, arquivos locais sem acesso arbitrário, mixed content e depuração de release desativados. Links externos abrem no navegador do sistema. Sem bypass de certificados. Exportação e seleção de arquivos usam seletores do Android.

## Build e verificação
JDK 17, Gradle 8.13, AGP 8.9.2, SDK 36 e Build Tools 35.0.0. Configure local.properties e signing.properties privados. Execute assembleRelease bundleRelease dentro de android. copyWeb sincroniza arquivos públicos de dist para assets/www; APK/AAB não são copiados aos assets. Não edite dist depois do build sem reconstruir.

Nesta estação javac gera classes e falha ao fechar android.jar com AccessDeniedException. A montagem reutiliza somente classes recém-compiladas e verificadas, excluindo JavaCompile na etapa Gradle. Não fazer isso sem recompilar alterações. apk-integrity.json registra certificado e hashes.

node tests/run.cjs cobre cliente, servidor, autorizações, offline, recibos e os assets finais byte a byte em APK/AAB. tests/native executa persistência e migração reais com Context/SecureQueue de teste; os doubles não entram no APK. Teste visual no navegador a 390×844 verificou menus administrativos, frota, equipe, reabertura offline, chamada e sincronização conferida no site comum. Não substitui teste em Android físico de Keystore, WebView, teclado, acessibilidade, atualização e segundo plano. Não foi produzido iOS. Consulte PREPARACAO-LOJAS.md.

## Rotas e equipe — 1.4.0
versionCode 6. Rota principal com vínculos independentes de veículo, motorista e monitora; horários de chamada referenciam a rota e preservam seus snapshots. Dados reais e credenciais ficam somente no banco privado, fora dos fontes e assets. O ponto pode ser desativado por configuração sem remover registros. As cinco contas da implantação piloto foram solicitadas sem troca obrigatória durante testes; o fluxo normal de redefinição exige troca posteriormente.

1.4.1 (versionCode 7): consulta histórica de uso movida para Frota e detalhes do veículo, disponível a administradores e gestores. API /api/fleet/usage exige a mesma autorização da Frota; funcionários mantêm somente seus registros operacionais.

1.5.0: atualização automática de interface por pacote completo assinado, cache privado, ativação segura na abertura/retomada e rollback. Uma mudança apenas de interface não exige reconstruir nem reinstalar APK. Consulte ATUALIZACOES.md.
