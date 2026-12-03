# Nova Aliança: publicação do site e atualizações Android

- A interface é compartilhada: HTML/CSS/JS de `dist` são usados pelo site e pelo Android. Não criar telas Android alternativas.
- Alterações nesses arquivos precisam de um pacote completo de atualização assinado. Antes de testar/publicar, execute `node mobile-release.cjs --sign-key ../../work/android-signing/mobile-updates-private.pem --min-native 9 --version 1.5.1` nesta estação. A chave privada é local: nunca publicar, imprimir, incluir em assets ou enviar ao GitHub/Vercel. A chave pública em `mobile-release-key.json` e `ReleaseTrust.java` deve coincidir.
- `node mobile-release.cjs` e `node build.cjs` verificam assinatura, hashes e igualdade com o site. Não desabilitar essas verificações para contornar arquivo desatualizado.
- Publicar `dist/mobile-release.json` e `dist/mobile-update.gz` junto dos arquivos da interface. Eles contêm somente arquivos públicos do app; dados reais e credenciais nunca entram nesse pacote.
- `android/app/src/main/assets/mobile-baseline.json` é gerado pelo publicador. Regerar após alterar a interface e antes de construir o APK/AAB usando a opção --baseline. Atualizações somente da interface não precisam reconstruir o APK/AAB: publicar o pacote assinado e o site basta. Os assets `www` vêm de `copyWeb`, sem APK/AAB, chaves ou dados pessoais.
- Manter compatibilidade da interface com a base Android e com filas/cache existentes. Se uma função exigir uma bridge/API Android nova, aumentar `min-native` para a versão de APK que a implementa. Não fazer uma interface incompatível chegar a bases antigas.
- O atualizador aceita somente arquivos web assinados em armazenamento privado. Não adicionar download de dex/JAR/so nem atualização silenciosa de APK.
- Testar atualização parcial/adulterada, ativação adiada por pendências, reabertura offline e rollback. Não recriar ou apagar contas/frota para testar. Os testes JVM usam dados fictícios.
- Preservar assinatura e pacote `br.com.novaalianca.transportes` nas atualizações APK. Guardar chaves/senhas fora do repositório. `android/apk-integrity.json` deve corresponder aos binários finais.
- Ver `android/ATUALIZACOES.md` para limites e validação em aparelho físico ainda necessária.
