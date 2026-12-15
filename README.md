# Wing

Primeira versão mobile do Wing, feita com Expo SDK 58, React Native e TypeScript. A tela inicial é o **Break the Ice**: uma grade de momentos do cotidiano que podem iniciar uma conversa direta, sem swipe ou match. A identidade e as fotos de exemplo vieram do protótipo fornecido pelo usuário.

## Rodar

Requer Node.js 24 e npm. No checkout existente:

```bash
cd /workspace/GlobalMatch
npm ci
npx expo start
```

Use as opções do Expo para abrir no Expo Go (Android/iOS) ou no navegador. Para rodar a versão web localmente, `npx expo start --web`. Para conferir o código, `npm run typecheck`. Para gerar os bundles de JavaScript das três plataformas, `npx expo export --platform all`.

No ambiente Codex, o diretório padrão de cache do usuário pode ser somente leitura. Nesse caso, use `npm_config_cache=/tmp/globi-npm-cache npm ci` e `XDG_CACHE_HOME=/tmp/globi-cache EXPO_OFFLINE=1 npx expo start --web --host localhost --port 19006`.

## O que funciona nesta versão

- Cartões de fotos com gesto lateral e botão para trocar de história, data de nascimento autodeclarada e aceite de regras. O perfil permite rever a apresentação e apagar dados locais.
- Explorar histórias por assunto, ver perfis e iniciar conversa pela foto.
- Ver grade de pessoas, filtrar por país, curtir, bloquear e registrar denúncia local.
- Enviar mensagens locais com a publicação original anexada quando a conversa nasce de uma história.
- Criar publicação com foto da biblioteca, editar nome e biografia.
- Salvar curtidas, mensagens, publicações e preferências no dispositivo com AsyncStorage.

Os 23 perfis e a presença online são **fictícios**. Mensagens, publicações e denúncias ficam no próprio dispositivo; ninguém mais as recebe. Ainda faltam autenticação, backend, contas reais, sincronização, moderação no servidor, pagamentos, notificações, tradução, mensagens de voz e internacionalização para operar como serviço público. A confirmação de idade nesta demonstração não substitui verificação de idade em produção.

## Estrutura

- `App.tsx`: navegação, telas e interações da primeira versão.
- `src/people.json`: dados fictícios adaptados do protótipo.
- `src/images.ts` e `assets/prototype/`: fotografias e materiais do protótipo original.
- `src/Pio.tsx`, `src/Intro.tsx` e `src/PlayPio.tsx` coordenam os cartões e as reações do personagem. `src/Motion.web.tsx` usa o renderizador SVG de lottie-web e `src/Motion.tsx` usa lottie-react-native em builds nativos.
- Edite as poses e os tempos em `scripts/pio.mjs` e execute `node scripts/pio.mjs` para gerar os cinco arquivos em `assets/motion`. Cada cena tem 181 quadros a 60 fps. A posição e a rotação do tronco são animadas sem alterar a escala. As asas interpolam contornos de sete vértices. O ícone do envelope e as variantes de plataforma são gerados por `node scripts/icon.cjs` com a biblioteca opcional `sharp`. Toque no Pip na apresentação ou na marca do cabeçalho para abrir as reações. Segure para provocar, toque para consolar e toque na carta para enviá-la. As poses de raiva e choro estão em `scripts/reactions.mjs`.
- `node --test tests/release.test.mjs` verifica datas e permissões geradas pelo Expo. Consulte [Publicação](PUBLICACAO.md) antes de distribuir.

O checkout já é isolado no ambiente Codex. Continue trabalhando nele; não crie outro Git worktree sem pedido explícito.

## Primeira conversa

Em `src/Topics.tsx`, o Pip apresenta seis assuntos com ilustrações vetoriais. A opção de ver todos inclui também esportes. O filtro usa as histórias disponíveis após os bloqueios. Em `src/Intro.tsx`, cada foto tem uma sugestão de resposta ligada ao ID da publicação. A confirmação de idade continua obrigatória antes de abrir uma conversa na primeira visita. A sugestão só entra no campo de edição. Somente o botão de envio cria uma mensagem local.

### Roteiro para conferir o onboarding

1. Em armazenamento vazio, escolha Pets e confirme a mudança na fala do Pip e no botão.
2. Abra as fotos e troque de Matteo para Priya. Confira que a pergunta e a sugestão acompanham a foto. Volte à foto e troque de assunto.
3. Escolha uma sugestão. Na confirmação de idade, volte e confira a seleção. Após o aceite válido, confirme que o texto aparece editável, sem mensagem enviada.
4. Repita com “Escrever do meu jeito”. O campo de mensagem deve abrir vazio.
5. Com redução de movimento, confira a passagem direta da foto para as respostas. Verifique que “Pular” ainda exige idade e aceite antes de explorar.

Referências consultadas no Inspicado para o encadeamento das perguntas, seleção visível e progresso

- [Duolingo](https://inspicado.com/journey/688f6e68-12be-4b63-80b7-8377c8482911/b0b4f93f-5637-46ec-9d77-49ecda6b991d)
- [Instagram](https://inspicado.com/journey/3aa6c4a6-7200-43f0-81c2-397c22fa1596/4a6da069-d7db-4720-94e6-db74d80428c0)
- [Snapchat](https://inspicado.com/journey/6ccda32e-5993-4c8a-b191-4ed0df0386a4/2b9e4803-bbdc-47c9-b67f-23e48db02229)

## Movimento e navegação

O componente Switch em `src/Transitions.tsx` mantém as duas telas durante a mudança de rota, preserva o cartão selecionado e retira a tela anterior da árvore de acessibilidade. As abas usam uma passagem curta de 235 ms. Os passos da apresentação deslizam em 355 ms. No voo de 1030 ms, `src/Flight.tsx` e a tela de resposta compartilham o relógio. A posição final do Pip acompanha a posição medida na tela de resposta. A preferência de redução de movimento desativa essas animações.

O controle da saída usa como referência o [AnimatePresence do Motion](https://github.com/motiondivision/motion/tree/main/packages/framer-motion/src/components/AnimatePresence). A implementação usa Animated do React Native. As sequências do Pip continuam com [Lottie Web](https://github.com/airbnb/lottie-web) e Lottie React Native. Nenhuma dependência de animação foi adicionada.

Com Python 3.10+, Playwright e Chromium instalados, execute `npx expo export --platform web` e depois `python tests/navigation.py dist`. O teste usa o build local em contextos temporários. Cobre a troca de cartão, a volta durante o onboarding, o rascunho, a primeira mensagem, as abas, o filtro vazio e a edição do perfil. Os dois cenários usam 390 × 844 com movimento e 320 × 640 com redução de movimento.
