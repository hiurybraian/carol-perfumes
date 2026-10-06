# Carolaine Viana · Consultora Mary Kay

Vitrine pública de perfumes e outros produtos de beleza com CTAs para o WhatsApp e Instagram da Carolaine e painel administrativo protegido. Cada produto abre uma conversa no WhatsApp com seu nome na mensagem. Projeto [Lovable](https://lovable.dev/projects/0bf35e94-7a57-409d-b2dc-30e6cc017f16), sincronizado com `hiurybraian/carol-perfumes` na branch `main`.

## Configuração do catálogo e do login

1. Ative um projeto Supabase ou Lovable Cloud e execute, nesta ordem, [`20261005000000_store.sql`](supabase/migrations/20261005000000_store.sql) e [`20261006000000_mary_kay_products.sql`](supabase/migrations/20261006000000_mary_kay_products.sql). A tabela antiga `perfumes` fica apenas por compatibilidade; a loja usa `products`.
2. Configure `SUPABASE_URL`, `SUPABASE_ANON_KEY` e `SESSION_SECRET` no servidor conforme [`.env.example`](.env.example). O segredo da sessão precisa de pelo menos 32 caracteres aleatórios. O WhatsApp do criativo já é o padrão; `WHATSAPP_NUMBER` permite substituí-lo.
3. Crie ou convide a conta da Carolaine no Supabase Auth, confirme a posse do e-mail informado por ela e, só então, conceda o papel `admin` na tabela `user_roles` usando o comando ao fim da nova migração. Não coloque funções de acesso em `profiles` e não crie senhas no código.
4. A Carolaine entra em `/entrar` e pode cadastrar, editar, publicar ou excluir qualquer produto do catálogo. A vitrine mostra apenas produtos publicados.

Sem banco configurado, o site apresenta a identidade e os contatos reais da Carolaine, com o catálogo vazio e identificado como em preparação. Não há produtos ou preços fictícios. O botão de cada item cadastrado abre o WhatsApp com a mensagem `Olá, Carol, estou interessada no <nome do produto>`; os CTAs gerais já funcionam sem o banco.

## Desenvolvimento

Instale as dependências e execute `npm run dev`. Verifique com `npm run build`, `npm run test` e `npx tsc --noEmit`.

As operações internas de banco e autenticação usam server functions do TanStack Start. A vitrine é pública; o painel fica sob `_authenticated`. Cada função administrativa verifica o papel no servidor e o banco aplica RLS. O código e as imagens fornecidas estão no GitHub; registros do banco e arquivos enviados ao Cloud exigem backup separado.
