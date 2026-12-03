# Atualização automática da interface — 1.5.0

A instalação inicial continua por APK. Após instalar a base Android 1.5.0, versionCode 8, telas e funções compatíveis são atualizadas pelo serviço existente na Vercel, sem loja ou servidor adicional. Modificações Java, permissões e serviços Android continuam exigindo um novo APK; a instalação pode exigir confirmação do sistema.

## Publicação

Depois de alterar arquivos públicos em dist, executar o publicador `mobile-release.cjs --sign-key <caminho privado> --min-native 8`. O pacote gzip contém um manifesto, assinatura RSA/SHA-256 e o conjunto completo de arquivos. O descritor inclui hash, tamanho, geração e versão mínima da base. A chave pública é fixada no APK; a privada fica no diretório local de assinatura, fora do Git. Preservar uma cópia privada dessa chave: perdê-la exige distribuir outro APK com outra chave pública.

O publicador inclui somente HTML/CSS/JS/SVG/PNG/webmanifest. Nenhuma base, pessoa, senha ou fila operacional entra no pacote. build.cjs verifica a versão pré-assinada e não precisa da chave privada na Vercel. Publicar os arquivos públicos e o pacote no mesmo commit. Não editar dist depois de gerar o pacote sem gerá-lo novamente. Para uma publicação apenas da interface, manter APK/AAB existentes. Usar --baseline no publicador somente ao preparar um novo APK, para incluir sua cópia inicial assinada. Os testes do APK conferem essa cópia inicial; a atualização web atual é validada separadamente.

## No aparelho

WebUpdates verifica os dois endereços fixos HTTPS da empresa ao abrir/retomar, com conferência ao entrar e retomada da interface a cada minuto quando aberta. Uma falha não bloqueia abertura offline. Não há download de APK, dex, JAR ou biblioteca nativa pelo atualizador automático.

ReleaseBundle verifica a assinatura antes de confiar no manifesto, limita tamanho/número/nome dos arquivos e confere cada hash. ReleaseStore prepara uma pasta completa e só depois grava o apontamento pendente. Uma versão antiga recebida pela rede não substitui uma versão mais nova. Instalações e dados permanecem separados.

A nova interface entra numa abertura segura ou ao confirmar Atualizar agora, sem formulário, edição, trecho, chamada, gravação ou fila pendente. A página em uso não troca arquivos durante sua operação. O primeiro carregamento da nova versão precisa confirmar que renderizou e estabilizou. Uma inicialização não confirmada volta à versão anterior na próxima abertura; uma página sem interface também pode se recuperar após 30 segundos, se não houver pendências. A versão que falhou fica bloqueada até uma publicação diferente. Corrupção de cache recorre aos arquivos incluídos no APK. Nenhum rollback altera conta, senha, banco ou fila.

Um APK com interface mais nova prevalece sobre cache antigo. Versões web que exigem base Android mais nova geram um aviso de atualização do aplicativo, sem aplicar código incompatível. O fluxo não garante atualização de todos os componentes Android sem intervenção do usuário.

## Testes

`node tests/web-updates.cjs` verifica assinatura, fontes, falha de download, confirmação e condições de retomada. `tests/updates/ReleaseStoreTest.java` executa as classes reais ReleaseBundle/ReleaseStore em JVM com chaves e pastas fictícias: preparação, pendências, ativação, reabertura, rollback, repetição bloqueada, downgrade, travessia de diretório, arquivo nativo, adulteração, interrupção, base incompatível, corrupção e preservação de operações. Aceita também o pacote real como argumento para verificar interoperabilidade do publicador Node e do verificador Java.

Não houve teste físico Android do ciclo de atualização nesta estação. Antes de distribuir à equipe, instalar sobre o piloto em um aparelho, publicar uma alteração inofensiva, conferir recepção e retomada automática, repetir offline e com trecho/fila em aberto. A aprovação em lojas é uma etapa independente; manter conformidade e declarações ao submeter.

## Versão 1.5.1

Base Android 9: tela imersiva com barras transitórias por gesto e área útil calculada no contêiner, cobrindo gestos, três botões, recortes e teclado. A interface continua compartilhada com o site. Atualizações usam /api/app/release e /api/app/bundle sem sessão/banco, com no-store. A interface tem uma segunda via de download; o Android continua verificando a assinatura antes de preparar qualquer conteúdo. Falhas ficam visíveis, o número da versão abre a conferência, e o aviso é por instalação. Depois adia o aviso da entrada atual; uma entrada posterior volta a consultar. Não é necessário mudar a conta nem perder dados para atualizar.

Mudanças desta base Android exigem instalar o APK 1.5.1 sobre o anterior uma vez. Pacotes web futuros compatíveis com a base 9 não exigem reinstalação. Não há teste físico em Samsung A54 ou Motorola nesta estação; os testes de margens e de atualização são automatizados e a interface foi conferida em largura de celular.

O APK publicado inclui a interface 1.5.1; o servidor oferece a revisão de teste 1.5.1B, mudando somente o número visível. Isso permite validar o aviso e a aplicação sem reinstalar APK, com hashes e assinatura próprios. O baseline do APK permanece 1.5.1 e os testes verificam cada pacote contra seu próprio manifesto.
