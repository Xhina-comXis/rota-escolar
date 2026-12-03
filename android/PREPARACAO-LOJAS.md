# Preparação para lojas — situação em 03/12/2026

Não é declaração de aprovação. A distribuição atual é um piloto Android assinado; publicação futura depende dos testes, formulários e análise de cada loja.

| Item | Situação |
|---|---|
| Funções próprias do aplicativo | Interface completa compartilhada com o site em WebView com assets locais, armazenamento criptografado e sincronização nativa. Menus respeitam o papel do usuário. |
| Android API alvo | 36, versionCode 8; APK e AAB assinados. AGP 8.9.2. |
| Páginas de memória de 16 KB | Sem bibliotecas .so; código Java não depende de tamanho fixo de página. Validar em dispositivo/emulador 16 KB antes da submissão. |
| Transporte seguro | HTTPS obrigatório, sem cleartext, redirects de API desativados, sem bypass de certificado. |
| Credenciais locais | Token criptografado com Keystore, senha não armazenada, backup local desativado, sessão revogável. |
| Autorizações | Verificadas no servidor; acesso por conta e rota. Offline não recebe revogação até reconectar. |
| Permissões | Somente internet, estado da conexão e agendamento após boot. Localização, dispositivos próximos e leitura de Wi-Fi removidos em 1.1.1. Sem coleta de GPS. |
| Privacidade e suporte | Página pública /privacidade.html, acesso pela interface compartilhada; contato novaaliancamogi@gmail.com. |
| Retenção e direitos | Canal de revisão/exclusão incluído. Empresa ainda deve formalizar prazos por categoria e procedimento de atendimento antes de submissão. |
| Exclusão de conta | Não há criação pública de conta no app. Contas são provisionadas pela empresa. Se criação de conta for adicionada ao app, implementar os fluxos de exclusão exigidos antes de publicar essa alteração. |
| Formulário Segurança dos Dados | Pendente no Play Console. Declarar dados efetivamente tratados, incluindo equipe, alunos, jornada, trajetos digitados, veículos e identificadores/IP usados pelo serviço. Sem anúncios. Conferir hospedagem/terceiros e política final. |
| Segurança operacional | Recibos idempotentes; conflitos preservados. Falta concluir teste físico de sincronização em segundo plano e procedimento de conferência de conflitos antes de uso geral. |
| Qualidade/acessibilidade | Mesmos controles, rótulos e áreas de toque do site móvel. Revisão física com TalkBack, fonte ampliada, tablet e teclado ainda pendente; não certificada. |
| Conta de demonstração para revisão | Pendente, com dados fictícios, sem alunos/funcionários reais, e acesso utilizável pelo avaliador fora da garagem. Não publicar credenciais reais. |
| Conta de desenvolvedor e assinatura Play | Pendente ativação/verificação, Play App Signing e definição das chaves de upload/distribuição. Guardar a chave existente para atualizar os APKs do piloto. |
| Cadastro da loja | Pendente nome, descrição, ícones finais, capturas reais, classificação etária, público-alvo e declarações de acesso/privacidade. Não direcionar a crianças só por transportar estudantes. |
| Testes do Google Play | Pendente trilha interna/fechada e testes exigidos para a modalidade/data da conta do desenvolvedor. |
| iOS | Não implementado. Exigirá projeto iOS, Mac/Xcode, assinatura, comportamento offline equivalente, declarações App Privacy e avaliação própria da Apple. APK/AAB não servem para App Store. |

## Hospedagem

Servidor atual continua na Vercel e código no GitHub. VPS não é pré-requisito técnico do aplicativo. Antes de eventual migração, preservar contas, hashes, sessões quando apropriado, permissões, IDs de veículos/rotas, recibos e registros; manter HTTPS/domínio e plano de transição. A origem da API Android está centralizada em NativeApi.BASE. Hospedagem dedicada, isoladamente, não determina aprovação em loja.

## Fontes oficiais consultadas

- API alvo Android: https://support.google.com/googleplay/android-developer/answer/11926878?hl=en-GB_ALL
- Compatibilidade AGP/API: https://developer.android.com/build/releases/about-agp
- Memória 16 KB: https://developer.android.com/guide/practices/page-sizes
- Assinatura e AAB: https://developer.android.com/studio/publish/app-signing
- Qualidade Android: https://developer.android.com/docs/quality-guidelines/core-app-quality
- Dados e privacidade Google Play: https://support.google.com/googleplay/android-developer/answer/10144311
- Exclusão Google Play: https://support.google.com/googleplay/android-developer/answer/13327111
- Regras App Store (incluindo funcionalidade e privacidade): https://developer.apple.com/app-store/review/guidelines/
- Exclusão Apple: https://developer.apple.com/news/?id=12m75xbj

As exigências mudam. Rever as regras vigentes e os formulários da conta antes da submissão.

Interface: a partir de 1.3.0, o site móvel é a referência única. A comparação foi feita no navegador com dados fictícios; a equivalência completa do APK depende de verificação visual em Android. Consulte ../design/mobile-parity.md para o que foi implementado e o que permanece pendente.

Atualizações 1.5.0: somente recursos web assinados, originados do serviço da empresa e verificados no armazenamento privado. Nenhum dex/JAR/so é baixado. A conformidade dos recursos e funcionalidades remotas com as políticas continua obrigatória; esta implementação não garante aprovação.
