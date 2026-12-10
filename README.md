# Bola de Grude Doceria e Café — Site Oficial & Hub de Encomendas

Aplicação web One-Page de alta conversão da **Bola de Grude Doceria e Café** (Muzambinho/MG), desenvolvida em **React + TypeScript + Tailwind CSS + Lucide React**.

## Objetivos da Aplicação
1. **Despertar desejo imediato (*Appetite Appeal*)** com abertura em tela cheia e direcionar pedidos avulsos para o **Cardápio do Dia** (`https://cardapio.boladegrude.com.br`).
2. **Estruturar pré-encomendas** (com retirada exclusiva na loja para bolos e tortas inteiras) enviando o pedido em JSON para a **Intranet** (`public.encomendas` no Supabase, com RLS restrito a `INSERT`) com fallback local resiliente e redirecionamento imediato para o **WhatsApp** da loja com o resumo formatado.
3. **Capturar leads para o Clube Doce (Aniversariantes)** enviando Nome, WhatsApp e Dia/Mês de aniversário para o banco da Intranet (`public.clube_doce_leads` no Supabase, com RLS restrito a `INSERT`).

---

## Onde Configurar URLs, WhatsApp e Webhooks

Todas as configurações de negócio estão centralizadas em:
- **`src/config/storeConfig.ts`**

Você pode alterar diretamente nesse arquivo ou sobrescrever usando variáveis de ambiente (copie `.env.example` para `.env.local`):

| Variável | Descrição | Valor padrão configurado |
| --- | --- | --- |
| `VITE_MENU_DO_DIA_URL` | Link externo do Cardápio do Dia | `https://cardapio.boladegrude.com.br` |
| `VITE_WHATSAPP_NUMBER` | Número oficial do WhatsApp (apenas dígitos, com `55`) | `5535991787870` |
| `VITE_INTRANET_ORDERS_WEBHOOK_URL` | Endpoint `POST` para registrar pré-encomendas na Intranet | `https://ufkoewlbrmchisnsvovd.supabase.co/rest/v1/encomendas` |
| `VITE_INTRANET_LEADS_WEBHOOK_URL` | Endpoint `POST` para cadastrar aniversariantes no Clube Doce | `https://ufkoewlbrmchisnsvovd.supabase.co/rest/v1/clube_doce_leads` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública (`apikey`) do projeto Supabase | Chave publishable da Bola de Grude |

---

## Painel Administrativo (`/admin`)
- Acesse **`https://boladegrude.com.br/admin`** usando o mesmo e-mail e senha da equipe cadastrados no Supabase (Intranet / Cardápio).
- Permite **substituir imagens** (com upload direto para o bucket público `site-imagens`), **editar textos**, alterar horários, WhatsApp, Instagram (`@boladegrudedoce`), gerenciar **Os Clássicos da Casa**, o **Menu Festa** (tamanhos P/M/G, preços por fruta, massas, recheios com regra `*` não combinável, coberturas, docinhos de festa em 25/50/100 un., mini pipoca gourmet), além de **criar, editar ou excluir categorias customizadas** (Tortas Inteiras, Caixas de Presente, Catálogo Sazonal, etc.) e controlar regras de antecedência/dias bloqueados.

## Publicação na Hostinger
- O build estático é gerado em `dist/` (já incluindo `.htaccess` configurado para HTTPS, SPA routing de `/admin`, cache de imagens e preservação da subpasta `/caixa` de `caixa.boladegrude.com.br`).
- Pode ser publicado diretamente via **GitHub + Node.js/Static deploy** na Hostinger apontando para o repositório `Rafa-coruja/bola-de-grude` (build command: `npm run build`, output directory: `dist`).
