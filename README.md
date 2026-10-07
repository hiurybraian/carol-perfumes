# Carolaine Viana · Consultora Mary Kay

Vitrine pública de perfumes e outros produtos de beleza com CTAs para o WhatsApp e Instagram da Carolaine e painel administrativo protegido. Cada produto abre uma conversa no WhatsApp com seu nome na mensagem. Projeto [Lovable](https://lovable.dev/projects/0bf35e94-7a57-409d-b2dc-30e6cc017f16), sincronizado com `hiurybraian/carol-perfumes` na branch `main`.

## Configuração do catálogo e do login

1. O projeto Supabase `carol-perfumes` (`ulprsihawrphopjffbyz`) está vinculado à Lovable. As tabelas e políticas de [`20261005000000_store.sql`](supabase/migrations/20261005000000_store.sql) e [`20261006000000_mary_kay_products.sql`](supabase/migrations/20261006000000_mary_kay_products.sql) já foram aplicadas. A tabela antiga `perfumes` fica apenas por compatibilidade; a loja usa `products`.
2. O arquivo [`.env`](.env) contém apenas a URL e a chave *publicável* necessárias ao build da Lovable. Não adicione senhas, service role keys ou outros segredos a ele. O servidor também aceita as variáveis de integração `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY`. As sessões usam cookies HTTP-only com tokens que o Supabase valida a cada acesso; não há segredo de sessão local. O WhatsApp do criativo já é o padrão; `WHATSAPP_NUMBER` permite substituí-lo no servidor.
3. A conta da Carolaine já foi criada e confirmada no Supabase, com papel `admin` em `user_roles`. O acesso é feito em `/entrar`; não há cadastro público no site. Não coloque funções de acesso em `profiles` nem senhas no código.
4. A Carolaine pode cadastrar, editar, publicar ou excluir qualquer produto do catálogo. Só quando está logada aparece o botão **Painel da Carol** no cabeçalho da vitrine.
5. O bucket público `product-images` e as políticas de [`20261006010000_product_images.sql`](supabase/migrations/20261006010000_product_images.sql) foram aplicados. Só administradores autenticados enviam fotos JPG, PNG ou WebP de até 5 MB. As fotos cadastradas são públicas para aparecer na vitrine; faça backup do Storage separadamente.
6. A descrição pode ser escrita manualmente ou gerada sob demanda pelo conector de IA da Lovable. A chamada é feita no servidor e só para administradores. Na Lovable, a chave `LOVABLE_API_KEY` é gerida pelo conector; em outro ambiente, configure-a somente no servidor. Cada clique em **Gerar com IA** consome uso de IA da Lovable, conforme o plano.

Enquanto não houver produtos publicados, a vitrine mostra o catálogo em preparação. Não há produtos ou preços fictícios. O botão de cada item cadastrado abre o WhatsApp com a mensagem `Olá, Carol, estou interessada no <nome do produto>`; os CTAs gerais funcionam sem produtos cadastrados.

## Desenvolvimento

Instale as dependências e execute `npm run dev`. Verifique com `npm run build`, `npm run test` e `npx tsc --noEmit`.

As operações internas de banco e autenticação usam server functions do TanStack Start. A vitrine é pública; o painel fica sob `_authenticated`. Cada função administrativa verifica o papel no servidor e o banco aplica RLS. O código e as imagens fornecidas estão no GitHub; registros do banco e arquivos enviados ao Cloud exigem backup separado.
