# Nova Aliança — Android piloto

Aplicativo nativo Java/WebView, Android 8+ (minSdk 26), compile/target 35. A interface é empacotada no APK e servida exclusivamente sob a origem HTTPS oficial; API e cookies continuam nessa origem. Não há liberação de HTTP, acesso a arquivos locais pelo WebView, depuração WebView ou bypass de certificados. Recursos externos não são carregados por este WebView operacional.

Entrar online prepara rotas e alunos autorizados por sete dias. IndexedDB mantém dados e operações por conta. Saída, chegada, marcações, conclusão e abastecimento usam identificadores estáveis e são enviados ao endpoint idempotente. Servidor valida usuário, versão da credencial, autorização da rota, janela temporal, alunos, conflitos e km. Hora do aparelho e recebimento no servidor são identificados separadamente. Ponto nunca entra na fila offline.

A fila espelhada para Android é criptografada com AES/GCM e chave Android Keystore. Cookies de sessão são obtidos pelo CookieManager nativo, não por JavaScript; ficam criptografados para o JobScheduler enviar pendências com conexão, inclusive sem a Activity aberta. Acknowledgements são reconciliados por ID. Logout e falhas de autenticação removem a credencial de envio, preservando pendências. Não há senha de usuário salva no código ou no APK. allowBackup=false evita restaurar esses dados locais em outro aparelho sem a chave.

SSID é verificado no Android e limitado a NOVAALIANCA, NOVAALIANCA_5G e starlink. O servidor continua validando a origem da conexão. Nomes iguais de Wi-Fi não são prova suficiente para liberar marcações no servidor. Exceções individuais remotas continuam válidas. O cadastro administrativo usa o IP observado pelo servidor; a dupla NOVA compartilha a mesma saída e Starlink tem cadastro separado. IPs dinâmicos/compartilhados do provedor continuam sendo uma limitação deste controle interno; não se trata de atestação de hardware de um roteador.

Permissão de localização é solicitada somente para o Android fornecer SSID; não são coletadas coordenadas GPS. A localização do sistema precisa estar habilitada conforme regras da versão do Android. JobScheduler respeita economia de bateria e pode adiar execuções. Sessão expirada exige novo login e não descarta eventos. Force-stop impede jobs até o app ser aberto novamente.

## Build e assinatura

JDK 17, Gradle 8.13, Android SDK Platform 35 e Build Tools 35.0.0. Crie local.properties com sdk.dir. Configure signing.properties com storeFile, storePassword, keyAlias e keyPassword. Esses arquivos e chaves não entram no Git. Execute `gradle assembleRelease` dentro de android/. A tarefa copyWeb copia dist/ e exclui APKs/AABs para evitar empacotamento recursivo. Não assine atualizações com outra chave: o Android não aceitará atualização sobre o app instalado.

Nesta estação a chave privada e sua senha estão em work/android-signing/, fora do repositório. Faça backup privado desses dois arquivos para futuras atualizações. Não publique esses arquivos.

O javac deste ambiente Windows gerou os arquivos .class mas reportou AccessDeniedException ao fechar o sistema ZIP do android.jar. A montagem local reaproveitou as classes geradas e foi concluída com a tarefa Java excluída da segunda etapa, seguida da validação APK Signature Scheme v2. Os fontes e classes tiveram datas conferidas. Isso é um contorno local, não uma recomendação para uma instalação normal de Android Studio. Se fontes Java mudarem, eles devem ser recompilados antes de montar outro APK.

## Validação e pendências

Testes de serviço cobrem envio no dia seguinte, horário original/recebimento, duplicação inclusive com ordenação de JSON diferente, credenciais revogadas, dados de outra conta, km conflitante e matrícula das conexões preservando exceções. Teste de interface com bridge simulada cobre saída, chegada, chamada e abastecimento offline, fechamento/reabertura com IndexedDB persistente e confirmação na visão administrativa após reconectar. No teste Chromium Windows, cookies foram reinjetados para representar o CookieManager.flush explícito do Android; a persistência real do CookieManager é pendência de teste físico.

APK compila e assinatura é verificada; o teste de interface não certifica o WebView nem o JobScheduler de um aparelho físico. Antes de distribuir à equipe, testar uma conta fictícia no Android real: SSID de cada rede, permissão, ponto/saída/almoço, modo avião, encerrar/reabrir app, retorno da conexão com app fechado e conferência no administrador. Não limpar dados/desinstalar com pendências.
