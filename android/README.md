# Nova Aliança — Android nativo 1.2.0

Java, widgets Android e armazenamento local. Não utiliza WebView, HTML, bridge JavaScript, navegador embutido ou bibliotecas nativas .so. Pacote br.com.novaalianca.transportes, minSdk 26, compile/target 36, versionCode 4. O APK atualiza o piloto anterior com a mesma assinatura.

## Funções e acesso

Telas nativas de login e troca da senha temporária; rotas e saída/chegada para motorista; chamada para equipe autorizada; abastecimento vinculado ao veículo do percurso; ponto online; consulta administrativa de frota; conta, privacidade e suporte. A administração completa de equipe, cadastros e configurações continua no site. Esta versão não reproduz todos os formulários administrativos do site no Android.

O primeiro acesso exige internet e prepara o snapshot autorizado. Depois NativeStore.active lê a conta do disco antes de qualquer conexão. Não há vencimento de 30 dias no acesso nativo: sessão e autorização persistentes são revogáveis por logout, troca/redefinição de senha, desativação ou mudança da versão da credencial. A senha não é salva. Limpar dados/desinstalar remove a conta local. Uma revogação remota só pode ser recebida quando o aparelho se reconecta.

## Dados e sincronização

SecureQueue mantém conta, token, snapshot e operações em sync.enc, AES/GCM com Android Keystore e gravação AtomicFile. Backup do aplicativo está desativado. NativeStore relê e altera o estado sob o mesmo lock do trabalhador, evitando que confirmação concorrente apague novas operações. Filas são separadas por usuário. A migração conserva pendências do piloto anterior e exige sincronizá-las antes de registrar novas operações.

NativeSync envia até 100 operações por lote via HTTPS, com IDs estáveis e recibos idempotentes. Confirmações removem somente seus respectivos IDs. Conflitos ficam preservados e visíveis, sem descarte silencioso. Permissão atual de rota/usuário e versão da credencial são verificadas pelo servidor. NativeApi.BASE centraliza a origem atual na Vercel; mudar de hospedagem exigirá planejar migração dos dados e publicar atualização do endereço, sem reconstruir as telas.

SyncJob usa JobScheduler com conexão disponível e retry. Economia de bateria pode adiar o envio; abrir o app e sincronizar verifica pendências. Force-stop impede trabalhos até reabrir. Não desinstalar ou limpar dados com pendências. Não existe ainda editor nativo de conflitos: a administração precisa conferir a causa antes da distribuição ampla.

## Ponto e rede

Ponto nunca é colocado na fila offline. Requer internet e validação de rede pelo servidor; exceções individuais continuam válidas. A partir de 1.1.1, o Android usa a autorização de rede retornada pelo servidor e revalidada no POST; não solicita localização nem lê SSID. Isso evita o bloqueio redundante por permissões/nome oculto no Android mesmo quando a conexão já foi reconhecida. Rede externa continua bloqueada no servidor. O site cadastra o IP observado por conexão, com NOVA 2.4/5 GHz juntas e Starlink separada. IP dinâmico/compartilhado é limitação desse controle interno. Marcação sem resposta mantém requestId para reenvio sem duplicar.

## Build

JDK 17, Gradle 8.13, AGP 8.9.2, SDK Platform 36 e Build Tools 35.0.0. Configure local.properties (sdk.dir) e signing.properties (storeFile, storePassword, keyAlias, keyPassword), ambos privados e ignorados pelo Git. Execute gradle assembleRelease bundleRelease dentro de android/. Fontes web não entram nos assets. APK instala diretamente; AAB é destinado à futura submissão no Play Console. Não publique chave ou senha de assinatura. Preserve backup privado da chave para futuras atualizações.

Nesta estação, javac 17 gera as classes e depois falha ao fechar o ZIP de android.jar (AccessDeniedException do Windows). A montagem local reutilizou as classes recém-compiladas, excluindo JavaCompile na segunda etapa. APK foi verificado pelo apksigner. Não use essa exclusão sem recompilar os fontes alterados. Veja apk-integrity.json para hashes e certificado.

## Evidências e limites

node tests/run.cjs verifica backend, permissões, revogação, rede, reenvio, conflitos e cliente web. tests/native contém harness JVM executando NativeStore real com Context/SecureQueue de teste e org.json (20240303); os doubles usam disco sem criptografia somente no teste. As onze verificações cobrem reabertura local, persistência operacional, km, refresh com pendências, logout/login e migração. Compile essas três classes de teste e NativeStore.java com org.json no classpath e execute br.com.novaalianca.transportes.NativeStoreTest. Os doubles jamais entram no APK. NativePointPolicyTest cobre rede reconhecida sem SSID, offline, rede externa, exceção e recusa do servidor; native-point-http.cjs cobre as três redes, quatro marcações, reenvio, CSRF e rede forjada.

Esses testes não executam widgets, Keystore ou JobScheduler de um Android físico. Antes de distribuir, testar com conta fictícia em aparelhos reais: login e troca temporária; fechar/reabrir em modo avião; saída/chegada/chamada/abastecimento offline; retorno da conexão; conferência administrativa; ponto nas três redes; exceção remota; atualização sobre piloto; telas pequenas, tablet, rotação, teclado, fonte ampliada e TalkBack. Ainda não há versão iOS. Ver PREPARACAO-LOJAS.md.

## Interface 1.2.0

A referência visual é o site móvel, não um segundo sistema de design. Cabeçalho claro com perfil, navegação por papel, login, Hoje, ponto (relógio, marcações em duas colunas e histórico), chamada e consulta de frota foram reestruturados a partir dos estilos e screenshots reais em 390×844. A API somente leitura /api/mobile/presentation reutiliza dist/rules.js, com a mesma autorização administrativa da frota. Não altera o cadastro nem expõe frota ao funcionário. A conferência do APK em aparelho real continua pendente; compilação e testes não demonstram igualdade pixel a pixel. Módulos administrativos completos ainda permanecem no site e não devem ser anunciados como migrados.

Manter login é marcado por padrão no Android e mantém acesso até sair. Sem marcar, o acesso interativo vale somente no processo atual; operações pendentes continuam preservadas por usuário. A UI explica a duração própria do Android em vez de prometer os 30 dias usados no navegador.
