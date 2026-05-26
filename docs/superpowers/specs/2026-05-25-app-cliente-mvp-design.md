# Spec — MVP do app cliente (Hamburgueria)

**Data:** 2026-05-25
**Status:** Aprovado em brainstorming, aguardando plano de implementação.
**Sub-projeto:** App cliente (1º de uma série — depois virão Painel de Operação, Financeiro, Estoque, Pessoas).

---

## 1. Contexto

O produto completo é um sistema para uma hamburgueria com drive-through, dividido em pelo menos 7 subsistemas (cliente, fila/KPC, operação tablet, financeiro, estoque, BI/KPIs, gerenciamento de pessoas). A monetização é SaaS pago pelo dono da hamburgueria — não há mensalidade para o cliente final.

Este spec cobre **somente** o app cliente, primeiro entregável. As demais peças (operação, financeiro, etc.) serão specs separados, na ordem: Fila → Financeiro → Estoque → Financeiro+Estoque → Pessoas.

## 2. Objetivo do MVP

**Tipo:** protótipo navegável para validação de UX.

- Roda em celular (Android prioritário, iOS por bônus do Expo).
- Fluxo completo do começo ao fim, mas todos os back-ends mockados (catálogo, auth/OTP, pagamento, push, status do pedido).
- Serve para testar a experiência com poucos usuários reais antes de investir em backend, integrações de pagamento (Stone) e infraestrutura de push.

**Não é produção.** Não terá Stone real, FCM real, banco de dados real, ou auth de verdade.

## 3. Escopo

### Em escopo

- **Auth:** telefone + OTP (mock — código fixo aceito, ex: `0000`).
- **Catálogo:** lista de produtos fixos organizados em categorias, com adicionais e suporte a combos (combo = produto com `type='combo'` + lista de componentes).
- **Carrinho:** múltiplas linhas, mesmo produto com adicionais diferentes vira linha separada.
- **Checkout:** escolha de retirada (drive-through ou balcão) + forma de pagamento (Pix, cartão de crédito salvo, cartão de débito, Apple Pay/Google Pay — todos mockados).
- **Duas entradas para o pedido:**
  1. **QR scan no local** — cliente escaneia QR exposto na loja, deep link abre o app com a localização pré-preenchida (`drive-1`, `counter-2`, etc.). Checkout pula a pergunta drive/balcão.
  2. **Remoto** — cliente abre o app de casa, escolhe drive/balcão no checkout.
- **ETA automático** após confirmação do pagamento (10–20 min mockados).
- **Tela de confirmação** com número grande do pedido, QR de retirada (separado do QR de entrada), ETA e timeline de status.
- **Histórico de pedidos** com botão "pedir de novo" (recria carrinho idêntico).
- **Avaliação** após status `collected` (estrelas + comentário).
- **Push notifications mock** — banners in-app + inbox quando status do pedido muda.

### Fora de escopo

- Mensalidade do cliente (não existe; SaaS é cobrado do dono).
- Delivery / entrega em domicílio.
- Agendamento para horário futuro (só "pra agora" com ETA).
- Favoritos, cupons, programa de fidelidade.
- Backend real, pagamento real, push real (FCM), SMS real.
- Painel de operação, financeiro, estoque, KPIs, gerenciamento de pessoas.

## 4. Stack técnica

| Camada | Escolha | Versão |
|---|---|---|
| Plataforma | Expo (SDK 56) + React Native | já instalado |
| Linguagem | TypeScript (strict) | já instalado |
| Navegação | **Expo Router** | v6 (instalar) |
| UI / estilos | NativeWind + Lucide React Native | já instalado |
| Estado UI | **Zustand** + `persist` middleware | v5 (instalar) |
| Estado server | **TanStack Query** | v5 (instalar) |
| Forms | React Hook Form + Zod + `@hookform/resolvers` | instalar |
| Persistência | `@react-native-async-storage/async-storage` | instalar |
| Datas | `date-fns` | instalar |
| Animações | `react-native-reanimated` | já instalado |
| Gráficos (futuro) | `react-native-gifted-charts` | não no MVP cliente |

**Mudanças no projeto atual:**
- Trocar `"main": "index.ts"` por `"main": "expo-router/entry"` em `package.json`.
- Mover lógica de `App.tsx` para `app/_layout.tsx` (root layout com Providers de Query e hydration de stores Zustand).
- Adicionar `"scheme": "hamburguer"` em `app.json` para deep linking.
- Adicionar `expo-router` no `plugins` de `app.json`.
- Atualizar `babel.config.js` se Expo Router exigir plugin adicional (validar na documentação versionada).

## 5. Estrutura de pastas

```
hamburguer/
├── app/                            ← Expo Router (rotas)
│   ├── _layout.tsx                 ← root: Providers (Query, Zustand hydrate)
│   ├── index.tsx                   ← splash → redirect (auth/(tabs))
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── phone.tsx               ← digita telefone
│   │   └── otp.tsx                 ← digita código
│   ├── (tabs)/
│   │   ├── _layout.tsx             ← tab bar (Home, Pedidos, Conta)
│   │   ├── index.tsx               ← home (escolha entrada: QR / remoto)
│   │   ├── orders.tsx              ← histórico
│   │   └── account.tsx
│   ├── scan.tsx                    ← câmera (mock no protótipo)
│   ├── catalog.tsx                 ← lista de produtos
│   ├── product/[id].tsx            ← detalhe + adicionais
│   ├── cart.tsx
│   ├── checkout/
│   │   ├── pickup.tsx              ← (pulado se origin='qr_scan')
│   │   └── payment.tsx
│   ├── order/[id]/
│   │   ├── confirmation.tsx        ← #pedido + QR + ETA + status
│   │   └── rate.tsx
│   └── notifications.tsx
│
├── features/
│   ├── auth/{store.ts, api.ts, components/, types.ts}
│   ├── catalog/{api.ts, queries.ts, components/, types.ts}
│   ├── cart/{store.ts, selectors.ts, components/, types.ts}
│   ├── orders/{api.ts, queries.ts, state-machine.ts, components/, types.ts}
│   └── notifications/{store.ts, components/, types.ts}
│
├── components/ui/                  ← design system (Button, Input, Card, Badge, ScreenContainer, Skeleton, ErrorBanner, EmptyState, ...)
│
├── lib/
│   ├── format.ts                   ← BRL, telefone, tempo
│   ├── query-client.ts
│   ├── storage.ts                  ← wrapper AsyncStorage
│   └── delay.ts                    ← simular latência
│
├── mocks/
│   ├── products.ts
│   ├── combos.ts
│   ├── addons.ts
│   └── orders-seed.ts
│
├── theme/
│   └── colors.ts                   ← tokens (espelham tailwind.config.js)
│
├── global.css
├── tailwind.config.js
└── nativewind-env.d.ts
```

**Princípios:**
- `app/` = rotas finas, importam de `features/`.
- `features/<domain>/` = tudo de um domínio junto.
- `components/ui/` = primitivos sem regra de negócio.
- `mocks/` = dados estáticos; trocar por chamadas reais depois é trivial.

## 6. Modelo de dados

```ts
// features/auth/types.ts
type User = { id: string; name: string; phone: string; createdAt: string };
type AuthSession = { user: User; token: string };

// features/catalog/types.ts
type ProductType = 'burger' | 'side' | 'drink' | 'dessert' | 'combo';

type Product = {
  id: string;
  type: ProductType;
  name: string;
  description: string;
  price: number;          // centavos
  imageUrl: string;
  available: boolean;
  addonIds: string[];
  comboItems?: ComboItem[];
};

type ComboItem = { productId: string; quantity: number };

type Addon = { id: string; name: string; price: number };

type Category = { id: string; label: string; type: ProductType };

// features/cart/types.ts
type CartLine = {
  lineId: string;
  productId: string;
  quantity: number;
  selectedAddonIds: string[];
  unitPrice: number;      // snapshot
};

type Cart = { lines: CartLine[]; subtotal: number };

// features/orders/types.ts
type PickupMode = 'drive' | 'counter';
type PaymentMethod = 'pix' | 'credit' | 'debit' | 'wallet';
type OrderOrigin = 'qr_scan' | 'remote';

type OrderStatus =
  | 'pending' | 'accepted' | 'preparing' | 'ready' | 'collected' | 'cancelled';

type OrderLine = {
  productId: string;
  productName: string;
  quantity: number;
  selectedAddons: { id: string; name: string; price: number }[];
  unitPrice: number;
  lineTotal: number;
};

type Order = {
  id: string;
  userId: string;
  origin: OrderOrigin;
  scanLocation?: string;  // ex: 'drive-1', 'counter-2' (só se origin='qr_scan')
  lines: OrderLine[];
  subtotal: number;
  total: number;
  pickupMode: PickupMode;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  etaMinutes: number;
  qrPayload: string;      // ex: HMBG-2891-userId
  createdAt: string;
  rating?: { stars: number; comment?: string; ratedAt: string };
};

// features/notifications/types.ts
type AppNotification = {
  id: string;
  type: 'order_accepted' | 'order_ready' | 'order_collected' | 'rating_request';
  orderId?: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};
```

**Decisões:**
- Preços em **centavos (int)** — zero erro de ponto flutuante.
- **Snapshot** dos nomes e preços no `Order` — pedido antigo continua íntegro se o cardápio mudar.
- **Combo** é um `Product` com `type='combo'` — mesmo card, mesma tela de detalhe.
- **Addons** referenciados por ID; cardápio diz quais addons cada produto aceita.
- `Order.origin` distingue entrada via QR vs remota; `scanLocation` só preenchido se `origin='qr_scan'`.

## 7. Telas e navegação

### Entradas
- **A. Splash / `/`** — verifica auth, redireciona pra `(auth)/phone` ou `(tabs)`.
- **B. (auth)** — `phone` → `otp` → `(tabs)`.

### Tab bar (logado)
- **Home (`(tabs)/index`)** — botões grandes: "Escanear QR na loja" e "Pedir pra retirar".
- **Pedidos (`(tabs)/orders`)** — histórico + "pedir de novo".
- **Conta (`(tabs)/account`)** — perfil, sair.

### Fluxo de pedido
- `scan` (câmera mock) — só se cliente clica "Escanear QR". Após "scan", redireciona pra `catalog` com `scanLocation` setada na cart store.
- `catalog` — lista por categoria + busca.
- `product/[id]` — detalhe + adicionais + CTA "Adicionar".
- `cart` — linhas, subtotal, "Continuar".
- `checkout/pickup` — escolha drive/balcão. **Skip se origin='qr_scan'**.
- `checkout/payment` — formas de pagamento. CTA "Pagar".
- `order/[id]/confirmation` — número grande do pedido, QR de retirada, ETA, timeline de status. Status atualiza via mock timer (sem polling). CTA "Cancelar pedido" visível enquanto status for `pending` ou `accepted`. CTA "Já retirei" aparece quando status for `ready`.
- `order/[id]/rate` — depois de status `collected`, banner abre essa tela.

### Outros
- `notifications` — inbox in-app (badge no sino do header).

### Deep linking
- Scheme: `hamburguer://`
- Universal link em `app.json`.
- QR exposto na loja codifica `hamburguer://order?at=drive-1` (ou URL HTTPS).
- Handler em `app/_layout.tsx` lê o `at` e seta na cart store antes de navegar pra `catalog`.

## 8. Estado, mocks e operação

### Stores Zustand (com `persist`)
- `useAuthStore` — `user`, `token`, `login()`, `logout()`. Persiste em `auth-storage`.
- `useCartStore` — `lines`, `scanLocation`, `addLine()`, `removeLine()`, `clear()`. Persiste em `cart-storage`.
- `useNotificationStore` — `inbox`, `addNotification()`, `markRead()`. Persiste em `notifications-storage`.

### Selectors (puros, testáveis)
- `cart.subtotal(lines, products, addons)` — calcula total.
- `cart.lineTotal(line, products, addons)`.
- Manter em `features/cart/selectors.ts`.

### TanStack Query
- `query-client.ts` no `lib/` configura defaults (staleTime curto pra mock).
- `useProductsQuery`, `useProductQuery(id)`, `useOrdersQuery(userId)`, `useOrderQuery(id)`.
- `useCreateOrderMutation` (cria pedido + dispara timer mock que muda status).

### Máquina de status do pedido (mock timer)
```
pending  ──3s──→  accepted  ──5s──→  preparing  ──30s──→  ready
                                                            │
                                                "Já retirei" │
                                                            ↓
                                                       collected
```
Cancelamento pode entrar de `pending`/`accepted` por ação do usuário (tela de confirmação tem CTA "Cancelar" antes de `preparing`).

Cada transição:
1. Atualiza `Order.status` no cache do TanStack Query (via `queryClient.setQueryData`).
2. Em transições-chave (`→accepted`, `→ready`, `→collected`, e ao mostrar tela de avaliação), dispara `notifications.addNotification({ type, orderId, title, body })`. Transição `→preparing` não gera notificação (já visível na timeline).
3. UI reage via `useOrderQuery` re-render.

### Mocks de API
- `features/catalog/api.ts`: `listProducts()`, `getProduct(id)` — leem de `mocks/`.
- `features/auth/api.ts`: `requestOtp(phone)`, `verifyOtp(phone, code)` — aceita `0000`.
- `features/orders/api.ts`: `createOrder(payload)`, `listOrders(userId)`, `getOrder(id)`, `rateOrder(id, rating)`.
- Todas usam `delay(ms)` de `lib/delay.ts` para simular latência.

### Push notifications (mock)
- Sem FCM. Quando timer muda status, chama `notifications.addNotification()`.
- Header tem sino com badge (contagem de não lidas).
- Tela `notifications.tsx` lista inbox.

## 9. Design system e tokens

### Cores oficiais
**Gap intencional** — os tons exatos serão definidos pelo usuário antes do início da implementação (combinado em conversa). Os valores abaixo são exemplo apenas para travar o formato esperado em `tailwind.config.js`:
```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      brand: {
        DEFAULT: '#F97316',   // laranja primário (PLACEHOLDER)
        50: '#FFF5E6',
        // demais shades 100..900 a definir
      },
      ink: '#0F0F0F',         // preto (PLACEHOLDER)
      surface: '#FFFFFF',
    },
  },
}
```

### Primitivos do design system (componentes em `components/ui/`)
- `<Button variant="primary|ghost|destructive" size="sm|md|lg" />`
- `<Input />`, `<OtpInput />`
- `<Card />`, `<Badge />`
- `<ScreenContainer />` — wrapper com safe area
- `<Skeleton />`, `<ErrorBanner />`, `<EmptyState />`
- `<Stepper />` para quantidade no carrinho

### Tipografia
- Fonte do sistema (San Francisco / Roboto). Sem fonte custom no MVP.
- Hierarquia via Tailwind: `text-xs|sm|base|lg|xl|2xl|3xl`.

### Ícones
- Lucide React Native, tamanho padrão 24, cor `text-ink`.

## 10. Error handling e loading

- **Loading:** TanStack Query expõe `isPending` → tela renderiza `<Skeleton />`.
- **Erro:** `<ErrorBanner message onRetry />`. Botão chama `refetch()`.
- **Empty:** `<EmptyState icon title body cta />`.
- Reanimated para transições suaves entre estados (fade in skeleton → conteúdo).

## 11. Testes

**Não-objetivo:** TDD em todo o app. Escopo é validação de fluxo, não correção de produção.

**Cobertura mínima:**
- Selectors do carrinho (`subtotal`, `lineTotal`).
- Formatters (`formatBRL`, `formatPhone`, `formatRelativeTime`).
- Snapshots leves dos primitivos do design system (`<Button>`, `<Card>`).

**Ferramentas:** Jest + `@testing-library/react-native` (configurar com preset `jest-expo`).

## 12. Skills de implementação (mandatório)

Durante a fase de **execução** (após este spec virar plano e o plano virar código):

- **`frontend-design`** deve ser invocada ao construir qualquer tela ou componente de UI.
- **`code-simplifier`** deve ser invocada após cada bloco substancial de código ficar pronto, antes de seguir pro próximo.

Estas duas skills são **obrigatórias** no fluxo de implementação deste projeto (instrução explícita do usuário, registrada em memória persistente).

## 13. Dependências a instalar

```bash
npx expo install expo-router react-native-screens react-native-gesture-handler expo-linking expo-constants
npx expo install @react-native-async-storage/async-storage
npm install @tanstack/react-query zustand react-hook-form zod @hookform/resolvers date-fns
npm install -D jest jest-expo @testing-library/react-native @testing-library/jest-native
```

## 14. Critérios de aceite do MVP

Um usuário consegue:
1. Abrir o app pela primeira vez, cadastrar telefone, confirmar OTP, entrar.
2. Ver catálogo, abrir produto, marcar adicionais, adicionar ao carrinho.
3. Adicionar um combo, ver os componentes na tela de detalhe.
4. Abrir o carrinho, mudar quantidade, remover linha.
5. Continuar pro checkout, escolher drive/balcão, escolher pagamento, confirmar.
6. Receber confirmação com número do pedido, QR e ETA.
7. Ver status mudar automaticamente até `ready` (com banners de notificação mock).
8. Marcar "já retirei", avaliar o pedido.
9. Acessar histórico, repetir um pedido anterior.
10. Sair da conta e voltar a entrar.

Fluxo via QR scan (mock):
11. Apertar "Escanear QR na loja" → tela de câmera mock → após delay, app retorna ao catálogo com localização preenchida. Checkout pula a escolha de drive/balcão.

## 15. Anti-objetivos (não fazer agora)

- Não conectar com backend real.
- Não integrar Stone.
- Não implementar FCM.
- Não fazer SMS real.
- Não construir painel de operação (tablet) nem nenhum dos outros 6 subsistemas.
- Não otimizar para iOS específico (Android prioritário).
- Não fazer programa de fidelidade, cupons, favoritos, agendamento futuro, delivery.
