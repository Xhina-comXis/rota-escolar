# Android 1.1.1 — revisão de ponto e identidade

Contexto: equipe de transporte, tarefas curtas na garagem/rota, uso no celular e sem sinal. Usuário rejeitou aparência dos widgets padrão da versão 1.1.0 e relatou bloqueio por permissão/nome do Wi-Fi.

A marca aprovada continua azul #15384b e dourado #f2c14f, com logo existente. NativeUi aplica identidade localmente, sem CSS ou recursos baixados: cabeçalho com logo, cartões com borda discreta, hierarquia tipográfica, botões principais contrastantes, secundários contornados, campos identificados, senha com olho interno e cinco destinos no rodapé com ícone e texto. A navegação ajusta-se por permissões; fontes seguem escala do sistema. Botões usam 52dp, olho 52dp e destinos 58dp, com ripple e foco nativos.

A reprodução do CSS web dentro de WebView foi rejeitada porque o usuário pediu aplicativo nativo. O visual implementado ainda precisa ser verificado em Android físico, com fontes ampliadas e TalkBack; não foi validado por captura nativa nesta estação. Testes de pacote confirmam telas Android sem WebView/HTML, mas não são evidência visual.

O erro de ponto era compatível com uma dupla barreira: canPunch positivo no servidor, depois bloqueio local por ACCESS_FINE_LOCATION/SSID. A tela agora confia no preflight e o POST continua repetindo autorização/CSRF/rede no servidor. Não se confia em nome de Wi-Fi fornecido pelo cliente. Permissões de localização e dispositivos próximos foram removidas. O controle de conexão por IP possui limitações de IP dinâmico/compartilhado já documentadas; não foi transformado em prova infalível de localização.

Referências oficiais consultadas em 01/12/2026:
- https://developer.android.com/develop/ui/views/components/button — texto/ícone, estado e semântica de controles; usados nos botões e navegação. Documentação lida, sem alegação de inspeção de produto concorrente.
- https://developer.android.com/develop/connectivity/wifi/wifi-permissions — dependência de permissões conforme API; justifica remover leitura desnecessária de SSID quando a autorização já está no servidor.

Evidência: relato do usuário, inspeção do caminho NativeActivity.punch e testes JVM/HTTP. Marca aprovada anteriormente; execução visual nova ainda depende de validação no aparelho.
