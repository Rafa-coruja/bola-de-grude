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

### Onde editar produtos, sabores e avaliações
- **`src/data/catalog.ts`**:
  - `CLASSIC_PRODUCTS`: os 6 clássicos da vitrine ("Os Clássicos da Casa").
  - `ORDER_CATEGORIES`, `PRODUCTS_BY_CATEGORY` e `SIZE_SUGGESTIONS_BY_CATEGORY`: categorias, sabores e tamanhos do formulário de encomendas.
  - `CUSTOMER_REVIEWS`: depoimentos exibidos na seção de prova social.

---

## Payloads Enviados para a Intranet

### Pré-Encomenda (`POST VITE_INTRANET_ORDERS_WEBHOOK_URL`)
```json
{
  "status": "PENDENTE_CONFIRMACAO",
  "origem": "SITE_BOLA_DE_GRUDE",
  "timestamp": "2026-12-10T18:00:00.000Z",
  "categoria": "Torta / Bolo Inteiro",
  "produto": "Torta Cremosa de Morango com Ninho e Nutella",
  "tamanhoQuantidade": "Média (15 a 20 fatias — aprox. 1,8 kg)",
  "dataDesejada": "2026-12-15",
  "horarioDesejado": "15:00",
  "modalidade": "Retirar na loja",
  "enderecoEntrega": null,
  "observacoes": "Escrever Parabéns no topo",
  "clienteNome": "Maria Clara",
  "clienteWhatsapp": "(35) 99999-9999",
  "antecedenciaCurta": false
}
```

### Clube Doce (`POST VITE_INTRANET_LEADS_WEBHOOK_URL`)
```json
{
  "origem": "SITE_BOLA_DE_GRUDE",
  "timestamp": "2026-12-10T18:00:00.000Z",
  "nome": "Ana Paula",
  "whatsapp": "(35) 99999-9999",
  "aniversario": "14/08",
  "diaNascimento": 14,
  "mesNascimento": 8
}
```

> **Fallback seguro:** caso o endpoint da intranet esteja temporariamente indisponível, o pedido/cadastro é guardado em fila local (`localStorage`) e o redirecionamento para o WhatsApp acontece normalmente sem travar o cliente.

---

## Como Rodar Localmente

```bash
npm install
npm run dev
```

Para validar tipagem e gerar o build de produção (`dist/`):

```bash
npm run typecheck
npm run build
```

## Publicação na Hostinger
- O build estático é gerado em `dist/` (já incluindo `.htaccess` configurado para HTTPS, cache de imagens e preservação da subpasta `/caixa` de `caixa.boladegrude.com.br`).
- Pode ser publicado diretamente via **GitHub + Node.js/Static deploy** na Hostinger apontando para o repositório `Rafa-coruja/bola-de-grude` (build command: `npm run build`, output directory: `dist`).
