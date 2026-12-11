# Meta Design

App Android (Expo + React Native) para designers organizarem conteúdo do Instagram e do TikTok, cumprirem um planner diário e semanal e acompanharem uma meta financeira em reais até um mês escolhido.

## Funcionalidades

- **Login com Google** (Supabase Auth). Os dados sincronizam entre aparelhos.
- **Cadastro**: nome, cor do app, valor da meta e mês do prazo.
- **Hoje**: hábitos diários e tarefas do dia com checklist e progresso.
- **Semana**: planner de segunda a domingo, progresso da semana e revisão de domingo por área.
- **Finanças**: serviços feitos, total juntado, quanto falta e quanto juntar por semana.
- **Ideias**: gerador de ideias por categoria, que manda a ideia para o planner ou guarda para depois.
- **Constância**: sequência de dias, mapa dos últimos 35 dias, porcentagem por área e histórico das revisões.
- **Perfil**: editar a meta, sair e apagar a conta (exigência da Google Play).

## Estrutura

```
src/
  app/                  rotas (Expo Router)
    _layout.tsx         sessão + redirecionamento login/cadastro/app
    login.tsx
    onboarding.tsx
    auth/callback.tsx   retorno do login Google
    (tabs)/             Hoje, Semana, Finanças, Ideias, Constância, Perfil
  components/           UI compartilhada e formulário de perfil
  lib/
    supabase.ts         cliente Supabase (sessão no AsyncStorage, PKCE)
    auth.ts             login Google
    data.tsx            contexto com todos os dados e as alterações
    dates.ts, constants.ts
supabase/migrations/    esquema do banco com Row Level Security
```

## Banco (Supabase)

Tabelas `profiles`, `habits`, `habit_logs`, `tasks`, `jobs`, `weekly_reviews` e `saved_ideas`. Todas têm Row Level Security: cada usuário só lê e altera as próprias linhas. A função `delete_my_account()` apaga o usuário e, em cascata, todos os dados dele.

## Rodando

```bash
npm install --legacy-peer-deps
cp .env.example .env    # URL e chave pública do Supabase
npx expo start
```

O login Google usa o esquema `metadesign://`, que não funciona no Expo Go.

**APK para instalar e usar no celular** (funciona sozinho, sem computador):

```bash
npx eas-cli@latest build --profile preview --platform android
```

**Build de desenvolvimento** (só para programar: o APK abre a tela do Expo e precisa do `npx expo start` rodando no computador):

```bash
npx eas-cli@latest build --profile development --platform android
```

## Configurar o login Google (uma vez)

1. No [Google Cloud Console](https://console.cloud.google.com/apis/credentials), crie um **ID do cliente OAuth** do tipo *Aplicativo da Web*.
   - URI de redirecionamento autorizado: `https://svprpcakljgmhtfghwbm.supabase.co/auth/v1/callback`
2. No Supabase, em **Authentication → Sign In / Providers → Google**, ative e cole o Client ID e o Client Secret.
3. Em **Authentication → URL Configuration**, as URLs `metadesign://auth/callback` e `exp://**` já estão liberadas.

## Publicar na Play Store

```bash
npx eas-cli@latest login
npx eas-cli@latest build --platform android --profile production   # gera o .aab
npx eas-cli@latest submit --platform android
```

Antes de enviar: conta de desenvolvedor Google Play (taxa única de US$ 25), ícone e imagens da loja, política de privacidade publicada em um link e o formulário de segurança dos dados preenchido (o app guarda nome, e-mail e dados financeiros informados pelo usuário).
