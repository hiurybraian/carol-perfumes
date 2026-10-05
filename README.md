# Carol Perfumes

Loja de perfumes com vitrine pública, sacola de pedidos pelo WhatsApp e painel de produtos exclusivo para Carol. Projeto [Lovable](https://lovable.dev/projects/0bf35e94-7a57-409d-b2dc-30e6cc017f16), sincronizado com `hiurybraian/carol-perfumes` na branch `main`.

## Configuração

1. Ative um projeto Supabase ou Lovable Cloud e execute [`supabase/migrations/20261005000000_store.sql`](supabase/migrations/20261005000000_store.sql) no editor SQL.
2. Configure as variáveis de ambiente de [`.env.example`](.env.example) no ambiente do servidor. `SESSION_SECRET` precisa ter pelo menos 32 caracteres aleatórios. `WHATSAPP_NUMBER` deve conter apenas DDI, DDD e número, por exemplo `5511999999999`.
3. Crie a conta da Carol no Supabase Auth e conceda a ela o papel `admin` com o comando indicado ao fim da migração SQL. O papel fica em `user_roles`, nunca em `profiles`.
4. A Carol entra em `/entrar`, cadastra os perfumes no painel e marca os itens que devem aparecer na vitrine como publicados.

Sem as variáveis do banco, a página mostra três produtos ilustrativos com pedidos desativados. Sem um número válido de WhatsApp, o checkout também fica desativado. Nenhum produto ilustrativo é inserido no banco.

## Desenvolvimento

Use o gerenciador de pacotes escolhido para instalar as dependências e execute `npm run dev`. Verifique com `npm run build`, `npm run test` e `npx tsc --noEmit`.

As operações internas de banco e autenticação usam server functions do TanStack Start. A vitrine é pública; o painel fica sob a hierarquia `_authenticated` e toda server function administrativa checa o papel no servidor e as políticas RLS do banco.
