# Wing · Checklist de publicação

A prévia ainda é local. O primeiro marco é testar uma conversa entre duas contas reais e conseguir denunciar, bloquear e excluir dados de ponta a ponta. Os itens são uma lista de trabalho para este produto, incluindo recomendações e condições específicas. Confirme as regras atuais nos consoles antes da submissão.

## 1 · Decisões e contas
- [ ] Confirmar Wing e Pip. Pesquisar nomes similares em ambas as lojas, INPI e registros dos mercados-alvo. Validar domínio, marca e licenças de fotos, fontes, ilustrações e animações.
- [ ] Definir países, idiomas, público adulto, proposta de amizade ou namoro e modelo de receita. Documentar como a conversa por foto diferencia o produto para a revisão da Apple.
- [ ] Abrir e verificar Apple Developer e Google Play Console. Definir titular, contatos públicos, acessos da equipe, autenticação em dois fatores e D-U-N-S quando aplicável.
- [ ] Concluir contratos e, se houver cobrança, dados fiscais e bancários. Verificar declarações de comerciante nos países aplicáveis.

## 2 · Produto e infraestrutura
- [ ] Substituir o armazenamento exclusivamente local por API, banco e armazenamento privado de fotos. Separar produção e testes. Remover perfis e presenças simuladas do produto público.
- [ ] Implementar cadastro, recuperação, encerramento de sessão e revogação de acesso. Se usar login social, conferir regra 4.8 da Apple.
- [ ] Validar idade no servidor, impedir uso por menores conforme o público definido e aplicar requisitos de verificação de cada região. A data autodeclarada atual é insuficiente como prova.
- [ ] Validar permissões por usuário no servidor. Testar que uma terceira conta não consegue acessar conversas ou imagens privadas.
- [ ] Sincronizar fotos, respostas, curtidas e mensagens entre dois aparelhos. Testar reenvio, duplicidade, queda de rede, ordenação e conteúdo removido.
- [ ] Proteger tráfego, dados privados e credenciais. Remover metadados de localização das fotos, limitar uploads e evitar mensagens e dados sensíveis nos logs.
- [ ] Preparar monitoramento, alertas, restauração de backup, limites contra spam e procedimento de incidentes.

## 3 · Segurança da comunidade
- [ ] Publicar termos, regras de convivência e canal de suporte. Registrar aceite antes da publicação de conteúdo. Proibir assédio, golpes, exploração infantil e conteúdo sexual indevido.
- [ ] Moderar fotos, textos e perfis com filtros e revisão humana. Definir prazo de atendimento, sanções, recursos e processo para reincidência.
- [ ] Permitir denúncia de perfil, publicação e mensagem específica. Entregar o contexto à equipe de moderação com acesso restrito e retenção definida. Hoje o registro fica no aparelho.
- [ ] Aplicar bloqueio no servidor em ambos os sentidos, inclusive mensagens e notificações. Testar após reinstalar e em outra sessão.
- [ ] Publicar padrões contra abuso e exploração sexual infantil, designar ponto de contato, estruturar remoção e comunicação às autoridades competentes. Completar as declarações de segurança infantil do Google Play.
- [ ] Verificar restrições de menores para recursos de encontros e matchmaking. Evitar chat aleatório ou anônimo e votação de aparência. Revisar regras 1.2 e 4.3 da Apple.

## 4 · Privacidade e direitos
- [ ] Mapear cada dado e SDK, finalidade, base legal, compartilhamento, país de tratamento, retenção e descarte. Revisar LGPD e demais leis aplicáveis.
- [ ] Disponibilizar política de privacidade em URL pública e no app, com contato de suporte, direitos, tratamento de mensagens, fotos e exclusão.
- [ ] Implementar exclusão de conta dentro do app e uma página externa para solicitar exclusão. Testar remoção de dados associados e documentar exceções legais, backups e prazos.
- [ ] Preencher App Privacy e Segurança dos dados com o comportamento real do binário e dos SDKs. Verificar manifestos iOS, APIs de uso justificado, criptografia e exportação.
- [ ] Pedir acesso a fotos ou notificações apenas no contexto de uso. Testar recusa e acesso limitado. Se houver rastreamento entre apps, avaliar ATT e consentimentos.
- [ ] Se vender recursos digitais, verificar regras de compra de cada loja e região, exibir preços e renovação e testar restauração, cancelamento e reembolso.

## 5 · Builds e testes
- [ ] Reservar ios.bundleIdentifier e android.package definitivos. Revisar nome, slug, esquema de links, domínios, versão, buildNumber e versionCode no Expo.
- [ ] Configurar builds de produção, certificados, perfis e assinatura iOS, chave de upload e Play App Signing. Guardar acessos e recuperação fora do repositório.
- [ ] Confirmar SDK iOS, Xcode, API alvo Android e compatibilidade das bibliotecas nativas exigidos na data de envio. Inspecionar permissões no binário assinado.
- [ ] Rodar npm ci, npm run typecheck, node --test tests/release.test.mjs, npx expo-doctor e testes de integração. Gerar e instalar builds assinados de produção.
- [ ] Testar em iPhone e Android físicos, incluindo aparelho de entrada. Conferir animação, redução de movimento, leitores de tela, texto grande, contraste, teclado e navegação de volta.
- [ ] Testar primeira instalação, atualização, retomada, funcionamento sem rede, fuso horário, aniversário de 18 anos, exclusão de conta, denúncia e bloqueio.
- [ ] Distribuir no TestFlight e na faixa interna ou fechada do Play. Conferir se a conta exige teste fechado antes do acesso à produção e cumprir os critérios mostrados no console.

## 6 · Fichas, revisão e lançamento
- [ ] Criar registros nas lojas, definir categoria, países, preço, classificação etária, público-alvo e declarações de anúncios, conteúdo de usuários e acesso restrito.
- [ ] Preparar ícone iOS de 1024 px sem transparência, ícone da ficha Play de 512 px, gráfico de recursos de 1024 × 500 e capturas reais nos formatos solicitados por cada loja.
- [ ] Revisar nome, subtítulo, descrição, palavras-chave, textos de permissão, traduções, URLs de suporte, privacidade e exclusão. Remover placeholders e promessas de recursos ausentes.
- [ ] Entregar conta de revisão funcional e instruções para testar conversa, bloqueio, denúncia e exclusão. Manter o servidor disponível e garantir acesso do revisor sem depender de SMS pessoal.
- [ ] Enviar build iOS pelo App Store Connect e AAB pelo Play Console. Ler relatórios de pré-lançamento, corrigir falhas e acompanhar mensagens das revisões.
- [ ] Planejar liberação controlada, responsável de plantão, interrupção de lançamento e correção emergencial. Acompanhar travamentos, ANRs, falhas de entrega, denúncias e suporte.

## Fontes oficiais para conferir
- [Apple · Diretrizes de revisão](https://developer.apple.com/app-store/review/guidelines/)
- [Apple · Requisitos de envio](https://developer.apple.com/news/upcoming-requirements/)
- [Apple · Exclusão de conta](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [Google · Conteúdo de usuários](https://support.google.com/googleplay/android-developer/answer/9876937)
- [Google · Segurança infantil](https://support.google.com/googleplay/android-developer/answer/14747720)
- [Google · Exclusão de conta](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Google · Testes de contas pessoais](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Google · API alvo](https://developer.android.com/google/play/requirements/target-sdk)
- [Expo · Builds de produção](https://docs.expo.dev/deploy/build-project/)
