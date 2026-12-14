# Textos da Google Play: Meta Design

## Nome do app (até 30 caracteres)

Meta Design: planner e metas

## Descrição curta (até 80 caracteres)

Planner e metas financeiras para designers e freelancers. Cada job te aproxima.

## Descrição completa (até 4.000 caracteres)

Você é designer e quer viver do seu trabalho? O Meta Design junta numa só tela o que você precisa fazer hoje, o que vai postar nas redes e quanto falta para bater sua meta em reais.

Não é designer? Escolha "outra área" no cadastro: as áreas, os hábitos sugeridos e as ideias se adaptam, e a meta financeira funciona do mesmo jeito.

**Defina sua meta**
Escolha um valor, como R$ 5.000, e o mês em que quer chegar lá. O app conta os dias até o prazo e mostra quanto você precisa juntar por semana.

**Planner do dia**
Veja tudo o que tem para hoje: hábitos que se repetem todo dia e tarefas avulsas, com checklist. A barra de progresso enche a cada item concluído.

**Planner da semana**
Organize de segunda a domingo e acompanhe a porcentagem da semana. No domingo, faça a revisão: em cada área, diga se conseguiu, se fez em parte ou se não deu, e anote o que mudar. O app mostra sozinho o que ficou pra trás.

**Finanças**
Registre cada serviço feito, com o cliente e o valor cobrado. O total vai somando até a meta, e você vê quanto falta.

**Ideias de conteúdo**
Sem ideia do que postar? Gere ideias para o Instagram (identidade visual, posters, merch e design musical) e para o TikTok (design de posts), cada uma com um formato sugerido. Mande a ideia direto para um dia do planner ou guarde para depois.

**Constância**
Acompanhe sua sequência de dias, um mapa do último mês e a porcentagem de cada área: Instagram, TikTok, Clientes e Portfólio/estudo.

**Do seu jeito**
Escolha a cor do app, o modo claro ou escuro e uma foto de perfil. Entre com sua conta Google. Seus dados sincronizam entre aparelhos, e você pode restaurar os padrões ou apagar a conta a qualquer momento.

Sem anúncios.

## Categoria e tags

- Categoria: Produtividade
- Tags sugeridas: planner, metas, organização, hábitos, finanças pessoais

## Imagens que você precisa produzir

- Ícone: 512 × 512 px, PNG
- Imagem de destaque: 1024 × 500 px
- Pelo menos 2 capturas de tela do celular (o ideal são 4 a 8): Hoje, Semana, Finanças, Ideias, Constância

Sugestão de legendas para as capturas:
1. Sua meta e seu dia numa tela só
2. Planeje a semana e revise no domingo
3. Cada job registrado te aproxima da meta
4. Ideias para o Instagram e o TikTok
5. Veja sua constância em cada área

## Formulário "Segurança dos dados" (respostas sugeridas)

- **O app coleta ou compartilha dados do usuário?** Sim, coleta. Não compartilha com terceiros. Supabase, Google e Expo atuam como prestadores de serviço, o que a Google Play não conta como compartilhamento.
- **Os dados são criptografados em trânsito?** Sim.
- **O usuário pode pedir a exclusão dos dados?** Sim, no próprio app (Perfil → Apagar conta).
- **Tipos de dados coletados:**
  - Informações pessoais → Nome: coletado, obrigatório, para funcionalidade do app e gerenciamento da conta.
  - Informações pessoais → Endereço de e-mail: coletado, obrigatório, para gerenciamento da conta.
  - Informações pessoais → IDs do usuário (identificador da conta Google): coletado, obrigatório, para gerenciamento da conta.
  - Fotos e vídeos → Fotos (foto de perfil): coletado, **opcional**, para funcionalidade do app e personalização. Não é processado de forma efêmera: fica guardado até o usuário trocar, remover ou apagar a conta.
  - Informações financeiras → Outras informações financeiras (valores de serviços e meta): coletado, opcional, para funcionalidade do app.
  - Atividade no app → Outro conteúdo gerado pelo usuário (tarefas, hábitos, revisões, ideias): coletado, opcional, para funcionalidade do app.
- **Coleta para publicidade ou análise?** Não.
- **Informações do app e desempenho / Dispositivo:** não marque. A verificação de atualização do EAS Update envia só dados técnicos da versão do app, sem ligação com a conta, para a própria entrega da atualização.

### Permissões do APK (para conferir no Play Console)

- O seletor de fotos do Android entrega ao app só a imagem escolhida. Câmera e microfone estão bloqueados no `app.json` (`cameraPermission: false`, `microphonePermission: false`).
- Se o Play Console perguntar sobre `READ_MEDIA_IMAGES` / acesso a fotos, responda que é usado só para escolher a foto de perfil, uma vez, por ação do usuário.

## Outros itens do Play Console

- **Política de privacidade:** https://samcampel.github.io/meta-design-app/
- **Link para exclusão de conta:** o mesmo link, seção "Como apagar sua conta e seus dados".
- **Anúncios:** não contém.
- **Classificação de conteúdo:** responda ao questionário (sem violência, sem conteúdo sexual, sem apostas). O resultado esperado é "Livre".
- **Público-alvo:** 18 anos ou mais (ou 13 ou mais).
- **Acesso ao app:** a Google pede um jeito de testar telas que exigem login. Informe que o login é com qualquer conta Google.
