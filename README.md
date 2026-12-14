# Meta Design

Planner para designers freelancers (e qualquer profissional com uma meta financeira) que liga a rotina de conteúdo (Instagram e TikTok) a uma meta financeira com prazo. Um único código TypeScript gera a versão **web** (Firebase Hosting) e o app **Android** (EAS Build), com backend no **Supabase**.

- Web: https://meta-design-38b3d.web.app
- Política de privacidade: https://samcampel.github.io/meta-design-app/

## Stack

| Camada | Tecnologia |
| --- | --- |
| UI | React Native 0.88, React 19.3, React Native Web |
| Plataforma | Expo SDK 58 (Continuous Native Generation, sem `android/` versionado) |
| Navegação | Expo Router (rotas por arquivo, `Stack.Protected`, Tabs) |
| Linguagem | TypeScript 6 (`strict`) |
| Backend | Supabase: Postgres, PostgREST, Supabase Auth, Storage (fotos de perfil) |
| Autenticação | Google OAuth 2.0 via Supabase Auth, fluxo PKCE |
| Sessão | `localStorage` na web, `@react-native-async-storage/async-storage` no Android |
| Hospedagem web | Firebase Hosting (SPA, cabeçalhos de segurança) |
| Build mobile | EAS Build (`development`, `preview`, `production`) |
| Atualizações | EAS Update (`expo-updates`, runtime por `appVersion`) |

## Arquitetura

```
┌──────────────────────────────┐        HTTPS (JWT do usuário)        ┌─────────────────────────┐
│  App Expo (web e Android)    │ ───────────────────────────────────► │  Supabase               │
│  Expo Router + DataProvider  │                                      │  PostgREST → Postgres   │
│  supabase-js (chave pública) │ ◄─────────────────────────────────── │  RLS por auth.uid()     │
└──────────────┬───────────────┘                                      └───────────┬─────────────┘
               │ OAuth (PKCE)                                                     │
               ▼                                                                  │
        ┌──────────────┐        callback /auth/v1/callback                         │
        │ Google OAuth │ ───────────────────────────────────────────────────────────┘
        └──────────────┘
```

Não há servidor próprio: o cliente fala direto com o PostgREST do Supabase usando a chave *publishable* e o JWT do usuário logado. Toda a autorização acontece no banco, por Row Level Security.

### Estado no cliente

`src/lib/data.tsx` expõe um `DataProvider` (React Context) que:

1. escuta `supabase.auth.onAuthStateChange` e guarda a sessão;
2. ao mudar o `user.id`, carrega em paralelo (`Promise.all`) perfil, hábitos, registros de hábitos e tarefas dos últimos 400 dias, serviços, revisões e ideias;
3. aplica mutações com **atualização otimista**: o estado local muda na hora e, se a chamada ao Supabase falhar, o erro é exibido e os dados são recarregados do servidor.

Métricas como progresso do dia, da semana, sequência e constância por área são **derivadas** no cliente (`dayStats`), não armazenadas.

### Roteamento e guards

`src/app/_layout.tsx` mantém o `Stack` sempre montado e decide a tela com `Stack.Protected`:

| Condição | Rota liberada |
| --- | --- |
| sem sessão | `login` |
| sessão, sem perfil | `onboarding` |
| sessão e perfil | `(tabs)`: Hoje, Semana, Finanças, Ideias, Constância, Perfil |

Desmontar o navegador durante o redirecionamento causava um loop de atualização na web (React #185). Os guards declarativos resolvem isso.

## Modelo de dados

Migrações em `supabase/migrations/`.

| Tabela | Chave | Conteúdo |
| --- | --- | --- |
| `profiles` | `id` → `auth.users` | nome, cor do app, meta (`numeric(12,2)`), mês da meta, profissão (`design`/`outro`), caminho da foto |
| `habits` | `id` | título, área |
| `habit_logs` | (`habit_id`, `day`) | hábito cumprido no dia |
| `tasks` | `id` | título, área, dia, concluída |
| `jobs` | `id` | serviço, cliente, valor, dia |
| `weekly_reviews` | (`user_id`, `week_start`, `area`) | status (`sim`/`parcial`/`nao`) e nota |
| `saved_ideas` | `id` | ideia guardada, área |

- `user_id` tem `default auth.uid()`, então o cliente nunca precisa enviar o dono da linha.
- `area` é restrita por `check` a `ig`, `tt`, `cli` e `port`.
- Todas as FKs usam `on delete cascade` a partir de `auth.users`. Apagar o usuário apaga todos os dados dele.
- Índices em `(user_id, day)` nas tabelas consultadas por período.
- As áreas são as mesmas no banco para todas as profissões; só os nomes mudam no app (`areasFor` em `constants.ts`).
- Fotos de perfil ficam no bucket privado `avatars`, em `avatars/<user_id>/<arquivo>`, abertas por link assinado de 7 dias.

## Segurança

**Banco**
- RLS ativo em todas as tabelas. Cada policy é `for all to authenticated`, com `using` e `with check` em `user_id = (select auth.uid())`. O `select` em volta do `auth.uid()` evita reavaliar a função por linha.
- `habit_logs` também confere, no `with check`, que o hábito pertence ao usuário.
- O role `anon` não tem nenhum privilégio nas tabelas (`revoke all` e default privileges).
- O trigger `lock_user_id` impede trocar o dono de uma linha existente, como segunda camada além das policies.
- Storage: bucket `avatars` privado, até 2 MB, só JPG/PNG/WebP; policies em `storage.objects` limitam cada usuário à própria pasta. O app apaga a foto antes de apagar a conta (arquivos do Storage não somem em cascata).
- `delete_my_account()` é `security definer` com `search_path = ''`, executável só por `authenticated`, e apaga apenas `auth.uid()`.
- O Security Advisor do Supabase não aponta nenhum erro. Os avisos restantes são intencionais: a exclusão de conta e a proteção de senha vazada, que não se aplica porque o login por senha está desativado.

**Autenticação**
- Só Google OAuth. O provedor de e-mail e senha está desativado.
- Fluxo PKCE, com URLs de retorno restritas por allowlist no Supabase.

**Web** (`firebase.json`)
- `Content-Security-Policy`: `script-src 'self'`, `connect-src` e `img-src` restritos ao projeto Supabase (e às fotos do Google), `frame-ancestors 'none'`, `object-src 'none'`.
- `Strict-Transport-Security`, `Cross-Origin-Opener-Policy: same-origin`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy` e `Permissions-Policy` bloqueando câmera, microfone, localização e pagamento.

**Segredos**
- O repositório contém só a URL do projeto e a chave *publishable*, que são públicas por definição. O Client Secret do Google fica apenas no Supabase.

## Estrutura

```
src/
  app/                    rotas (Expo Router)
    _layout.tsx           providers + guards de sessão/perfil
    login.tsx             tela de entrada
    onboarding.tsx        cadastro do perfil e da meta
    auth/callback.tsx     retorno do OAuth no Android
    (tabs)/               index (Hoje), semana, financas, ideias, constancia, perfil
  components/
    ui.tsx                design system mínimo (Screen, Card, Button, CheckRow…) + tema claro/escuro
    ProfileForm.tsx
    UpdateBanner.tsx      aviso "nova versão pronta" do expo-updates (só no APK)
  lib/
    supabase.ts           cliente Supabase
    auth.ts               signIn('google') (web: redirect; Android: openAuthSessionAsync + exchangeCodeForSession)
    data.tsx              DataProvider, mutações otimistas, foto de perfil, restaurar padrões, dayStats
    prefs.tsx             tema claro/escuro/automático, salvo no aparelho
    dates.ts              datas locais (AAAA-MM-DD), semana começando na segunda
    constants.ts          profissões, áreas, cores, hábitos padrão, bancos de ideias
supabase/migrations/      001_init.sql, 002_hardening.sql, 003_profession_avatar.sql
docs/                     política de privacidade (GitHub Pages) e textos da Google Play
firebase.json             hosting + cabeçalhos
eas.json                  perfis de build
```

## Desenvolvimento

Requisitos: Node.js LTS e npm.

```bash
npm install            # .npmrc já define legacy-peer-deps
npx expo start         # w = web; Android precisa do build de desenvolvimento
npm run typecheck
```

As variáveis `EXPO_PUBLIC_SUPABASE_URL` e `EXPO_PUBLIC_SUPABASE_ANON_KEY` são opcionais. Sem elas, o app usa os valores públicos do projeto definidos em `src/lib/supabase.ts`. Use um `.env` para apontar para outro projeto Supabase.

### Android

O login Google usa o esquema `metadesign://`, que não existe no Expo Go.

**APK para instalar e usar no celular** (funciona sozinho, sem computador):

```bash
npx eas-cli@latest build --profile preview --platform android
```

**Build de desenvolvimento** (só para programar: o APK abre a tela do Expo e precisa do `npx expo start` rodando no computador):

```bash
npx eas-cli@latest build --profile development --platform android
```

## Deploy

```bash
npm run deploy                                   # expo export (web) + firebase deploy
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest submit --platform android
```

O banco é versionado como SQL: aplique as migrações em ordem no SQL Editor do Supabase, **antes** de publicar o código que depende delas.

### Atualização do APK sem reinstalar (EAS Update)

Mudanças só de JavaScript, telas e textos chegam sozinhas aos APKs já instalados:

```bash
npx eas-cli@latest update --channel preview --environment preview --message "o que mudou"
```

O app procura a atualização ao abrir, baixa em segundo plano e mostra "Nova versão pronta · toque para atualizar". Mudanças nativas (biblioteca nova com código nativo, permissões, ícone) exigem aumentar `version` no `app.json` e gerar um build novo, porque o `runtimeVersion` segue a versão do app.

## Configuração externa

| Serviço | Configuração |
| --- | --- |
| Google Cloud | Cliente OAuth do tipo Web, com redirect `https://<projeto>.supabase.co/auth/v1/callback` |
| Supabase Auth | Provedor Google ativo, provedor de e-mail desativado. Site URL `https://meta-design-38b3d.web.app`. Redirects: domínios do Firebase, `metadesign://auth/callback`, `exp://**`, `http://localhost:8081/**` |
| Firebase | Projeto `meta-design-38b3d`, só Hosting, sem Analytics |

## Próximos passos

- Testes: unitários para `dayStats` e datas, e2e com Playwright na web
- Modo offline com fila de sincronização
- Notificações locais de lembrete do planner
- Publicação na Google Play
