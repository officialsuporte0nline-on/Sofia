# Ação Solidária — Sofia Di Santi

Aplicação web (React + TypeScript + Vite + Tailwind + Supabase) para a ação
solidária de 100 números, com reserva atômica de 15 minutos, WhatsApp
dinâmico, tempo real e painel administrativo protegido.

> **Este ambiente não teve acesso à internet para instalar dependências ou
> criar um projeto Supabase real.** Todo o código foi escrito e revisado
> manualmente, mas `npm install`, `lint`, `typecheck`, `test` e `build`
> precisam ser rodados no seu computador ou CI antes de publicar — veja
> "Verificação" abaixo.

## 1. Criar o projeto Supabase

1. Crie um projeto em https://supabase.com.
2. Em **SQL Editor**, rode, nesta ordem, os arquivos de `supabase/migrations/`:
   - `0001_schema.sql`
   - `0002_functions.sql`
   - `0003_realtime_and_cron.sql`
3. Em **Database → Extensions**, habilite `pg_cron` se disponível no seu
   plano (o `0003` já agenda a limpeza automática a cada minuto). Se
   `pg_cron` não estiver disponível, faça o deploy da Edge Function em
   `supabase/functions/cleanup-expired-reservations` e agende-a a cada
   minuto (Supabase Dashboard → Edge Functions → Schedules), ou aponte um
   serviço externo de cron para ela.
4. Em **Database → Replication**, confirme que `raffle_numbers` está na
   publicação `supabase_realtime` (o `0003` já tenta habilitar isso
   automaticamente).

## 2. Criar a conta da administradora (Sofia)

1. Em **Authentication → Users**, crie um usuário com e-mail e senha para a
   Sofia (ou peça para ela se cadastrar pelo fluxo que preferir).
2. Copie o `user_id` desse usuário.
3. No SQL Editor, rode:
   ```sql
   insert into public.raffle_admins (user_id) values ('COLE_O_UUID_AQUI');
   ```
4. Só usuários presentes em `raffle_admins` conseguem confirmar pagamentos
   em `/admin` — o painel não usa senha fixa no frontend.

## 3. Configurar variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

```
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
VITE_WHATSAPP_NUMBER=5541996569894
```

A `anon key` é pública por natureza (é a mesma usada no navegador); a
segurança real está nas políticas RLS e nas funções `SECURITY DEFINER`, não
em esconder essa chave.

## 4. Instalar e rodar localmente

```bash
npm install
npm run dev
```

A página inicial fica em `/` e o painel administrativo em `/admin` (não há
link público para essa rota).

## 5. Verificação (rode antes de publicar)

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

Corrija qualquer erro apontado antes de publicar. Este ambiente sem acesso à
internet não pôde executar esses comandos — eles precisam rodar no seu
computador ou pipeline de CI/CD.

## 6. Publicar

`npm run build` gera a pasta `dist/`, que pode ser publicada em qualquer
hospedagem de sites estáticos (Vercel, Netlify, Cloudflare Pages, etc.).
Configure as mesmas variáveis de ambiente (`VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`, `VITE_WHATSAPP_NUMBER`) no painel da hospedagem.

## Como a segurança funciona

- **Ninguém além da Sofia confirma pagamentos.** A RPC
  `confirm_raffle_payment` verifica `auth.uid()` contra a tabela
  `raffle_admins` antes de qualquer alteração.
- **Reserva atômica.** `reserve_raffle_number` usa um `UPDATE ... WHERE
  status = 'available'` — se duas pessoas clicarem no mesmo instante, só uma
  linha é afetada; a outra recebe `already_reserved`.
- **Token privado.** O navegador guarda um UUID aleatório; o banco só
  armazena o hash SHA-256 dele. Só quem tem o UUID original consegue liberar
  a própria reserva.
- **RLS habilitado em todas as tabelas.** `raffle_numbers` só permite
  leitura pública; toda escrita passa pelas funções RPC. `raffle_reservations`
  e `raffle_admins` não são legíveis/graváveis diretamente pela API pública.
- **Sem senha fixa no frontend.** O painel usa Supabase Auth de verdade.

## Fluxo completo (para retestar após qualquer mudança futura)

1. Clique em número disponível → `reserve_raffle_number`.
2. Número fica amarelo (reservado) instantaneamente via Realtime.
3. WhatsApp abre com mensagem contendo número e código.
4. Cronômetro conta 15:00 → 00:00 usando o horário do servidor.
5. Se expirar sem pagamento, o número volta a verde automaticamente
   (cron/edge function + verificação ao reservar).
6. Sofia confirma o Pix em `/admin` → `confirm_raffle_payment` → número fica
   vermelho para todos, em tempo real.
7. Painel administrativo exige login; ações de confirmação exigem
   confirmação explícita antes de executar.
