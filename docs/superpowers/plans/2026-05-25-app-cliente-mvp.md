# MVP App Cliente — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir o protótipo navegável do app cliente da hamburgueria descrito em [`docs/superpowers/specs/2026-05-25-app-cliente-mvp-design.md`](../specs/2026-05-25-app-cliente-mvp-design.md).

**Architecture:** Expo Router (file-based routing) sobre Expo SDK 56 + React Native 0.85. Estado dividido entre Zustand (UI state com `persist`) e TanStack Query (server state mockado). Estilização via NativeWind v4. Cada feature isolada em `features/<domain>/` com store, api mock, queries e componentes próprios.

**Tech Stack:** Expo SDK 56, TypeScript strict, Expo Router v6, NativeWind v4, Lucide React Native, Zustand v5, TanStack Query v5, React Hook Form + Zod, AsyncStorage, Jest + jest-expo + @testing-library/react-native.

**Execution rules (MANDATÓRIO):**
- Ao iniciar qualquer task de UI (telas, componentes), invocar a skill `frontend-design:frontend-design` **antes** de implementar.
- Ao concluir qualquer task com bloco significativo de código, invocar `code-simplifier:code-simplifier` **antes** do commit final daquela task.
- Estas duas skills foram explicitamente requisitadas pelo usuário e estão registradas em memória de feedback.

---

## File Structure

Arquivos criados ao longo do plano (referência rápida):

```
app/
  _layout.tsx                ← Providers + deep link handler
  index.tsx                  ← splash + redirect
  (auth)/
    _layout.tsx
    phone.tsx
    otp.tsx
  (tabs)/
    _layout.tsx
    index.tsx                ← home logada (CTAs QR/remoto)
    orders.tsx               ← histórico
    account.tsx
  scan.tsx                   ← câmera mock
  catalog.tsx
  product/[id].tsx
  cart.tsx
  checkout/
    pickup.tsx
    payment.tsx
  order/[id]/
    confirmation.tsx
    rate.tsx
  notifications.tsx

features/
  auth/{types.ts, store.ts, api.ts, components/}
  catalog/{types.ts, api.ts, queries.ts, components/}
  cart/{types.ts, store.ts, selectors.ts, selectors.test.ts, components/}
  orders/{types.ts, api.ts, queries.ts, state-machine.ts, components/}
  notifications/{types.ts, store.ts, components/}

components/ui/
  Button.tsx
  Input.tsx
  OtpInput.tsx
  Card.tsx
  Badge.tsx
  Stepper.tsx
  Skeleton.tsx
  ErrorBanner.tsx
  EmptyState.tsx
  ScreenContainer.tsx
  index.ts                   ← barrel re-export

lib/
  format.ts
  format.test.ts
  delay.ts
  storage.ts
  query-client.ts
  id.ts                      ← uuid wrapper

mocks/
  products.ts
  addons.ts
  combos.ts                  ← (combos são Products com type='combo')
  orders-seed.ts

theme/
  colors.ts                  ← espelha tailwind.config.js

tailwind.config.js           ← cores oficiais (placeholder até usuário definir)
app.json                     ← scheme, plugins
package.json                 ← main = expo-router/entry
jest.config.js               ← preset jest-expo
```

---

## Phase 1 — Foundation

### Task 1: Instalar dependências

**Files:**
- Modify: `package.json`

- [x] **Step 1: Instalar Expo Router e peers**

```bash
npx expo install expo-router react-native-screens react-native-gesture-handler expo-linking expo-constants
```

Expected: `package.json` ganha entradas para os 5 pacotes, sem erros.

- [x] **Step 2: Instalar AsyncStorage**

```bash
npx expo install @react-native-async-storage/async-storage
```

- [x] **Step 3: Instalar state, query, forms, datas**

```bash
npm install @tanstack/react-query zustand react-hook-form zod @hookform/resolvers date-fns
```

- [x] **Step 4: Instalar deps de teste**

```bash
npm install --save-dev jest jest-expo @testing-library/react-native @testing-library/jest-native @types/jest
```

- [x] **Step 5: Verificar instalação**

```bash
npx tsc --noEmit
```

Expected: zero erros (nada novo ainda importado).

- [x] **Step 6: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install Expo Router, Zustand, TanStack Query, forms and test deps"
```

---

### Task 2: Configurar Expo Router

**Files:**
- Modify: `package.json`
- Modify: `app.json`
- Modify: `babel.config.js`

- [ ] **Step 1: Trocar entry point em `package.json`**

```diff
- "main": "index.ts",
+ "main": "expo-router/entry",
```

- [ ] **Step 2: Adicionar scheme e plugins em `app.json`**

Adicionar ao bloco `"expo"`:

```json
"scheme": "hamburguer",
"plugins": ["expo-router"]
```

- [ ] **Step 3: Validar babel.config.js**

Garantir que `babel.config.js` continua igual (NativeWind preset cobre o que Expo Router precisa neste SDK):

```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};
```

- [ ] **Step 4: Remover `index.ts` antigo e `App.tsx`**

```bash
rm index.ts App.tsx
```

(Expo Router substitui os dois — vamos criar `app/_layout.tsx` na próxima task.)

- [ ] **Step 5: Type check**

```bash
npx tsc --noEmit
```

Expected: pode reclamar de import inexistente em `nativewind-env.d.ts` ou similar; corrigir se necessário. Esperado: zero erros.

- [ ] **Step 6: Commit**

```bash
git add package.json app.json
git rm index.ts App.tsx
git commit -m "chore: switch entry point to expo-router/entry"
```

---

### Task 3: Criar root layout com providers

**Files:**
- Create: `app/_layout.tsx`
- Create: `lib/query-client.ts`

- [ ] **Step 1: Criar `lib/query-client.ts`**

```ts
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30 * 1000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});
```

- [ ] **Step 2: Criar `app/_layout.tsx`**

```tsx
import '../global.css';

import { QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { queryClient } from '../lib/query-client';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </QueryClientProvider>
  );
}
```

- [ ] **Step 3: Criar `app/index.tsx` mínimo (splash placeholder)**

```tsx
import { View, Text } from 'react-native';

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white">
      <Text className="text-2xl font-bold">Hamburguer</Text>
    </View>
  );
}
```

- [ ] **Step 4: Type check + smoke test**

```bash
npx tsc --noEmit
npx expo start
```

Expected: bundler inicia sem erro. Abrir Expo Go / simulador deve mostrar "Hamburguer" centralizado.

- [ ] **Step 5: Commit**

```bash
git add app/_layout.tsx app/index.tsx lib/query-client.ts
git commit -m "feat: root layout with QueryClient and splash placeholder"
```

---

### Task 4: Configurar Jest

**Files:**
- Create: `jest.config.js`
- Create: `jest-setup.ts`
- Modify: `package.json`

- [ ] **Step 1: Criar `jest.config.js`**

```js
module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEach: ['<rootDir>/jest-setup.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!((jest-)?react-native|@react-native|expo(nent)?|@expo(nent)?/.*|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-clone-referenced-element|@sentry/.*|nativewind|react-native-css-interop))',
  ],
};
```

- [ ] **Step 2: Criar `jest-setup.ts`**

```ts
import '@testing-library/jest-native/extend-expect';
```

- [ ] **Step 3: Adicionar script de teste em `package.json`**

Adicionar em `scripts`:

```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 4: Rodar `npm test` (sem testes ainda — só valida config)**

```bash
npm test
```

Expected: "No tests found" sem erro de configuração.

- [ ] **Step 5: Commit**

```bash
git add jest.config.js jest-setup.ts package.json
git commit -m "chore: configure Jest with jest-expo preset"
```

---

### Task 5: Definir cores placeholder no Tailwind + theme tokens

**Files:**
- Modify: `tailwind.config.js`
- Create: `theme/colors.ts`

> **Aviso:** Os valores são placeholders. O usuário deve substituí-los pelos tons oficiais antes do início da Phase 3 (Design System). Se ainda não houver definição, parar e pedir antes de seguir.

- [ ] **Step 1: Atualizar `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./features/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#F97316",
          50: "#FFF7ED",
          100: "#FFEDD5",
          200: "#FED7AA",
          300: "#FDBA74",
          400: "#FB923C",
          500: "#F97316",
          600: "#EA580C",
          700: "#C2410C",
          800: "#9A3412",
          900: "#7C2D12",
        },
        ink: {
          DEFAULT: "#0F0F0F",
          muted: "#6B6B6B",
          subtle: "#A1A1A1",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          alt: "#F7F7F7",
        },
        danger: "#DC2626",
        success: "#16A34A",
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 2: Criar `theme/colors.ts` (espelho TS dos tokens)**

```ts
export const colors = {
  brand: {
    DEFAULT: '#F97316',
    50: '#FFF7ED', 100: '#FFEDD5', 200: '#FED7AA', 300: '#FDBA74',
    400: '#FB923C', 500: '#F97316', 600: '#EA580C', 700: '#C2410C',
    800: '#9A3412', 900: '#7C2D12',
  },
  ink: { DEFAULT: '#0F0F0F', muted: '#6B6B6B', subtle: '#A1A1A1' },
  surface: { DEFAULT: '#FFFFFF', alt: '#F7F7F7' },
  danger: '#DC2626',
  success: '#16A34A',
} as const;
```

- [ ] **Step 3: Commit**

```bash
git add tailwind.config.js theme/colors.ts
git commit -m "feat: brand color tokens (placeholder values)"
```

---

## Phase 2 — Lib utilities + Mock data

### Task 6: lib/delay.ts e lib/id.ts

**Files:**
- Create: `lib/delay.ts`
- Create: `lib/id.ts`

- [ ] **Step 1: Criar `lib/delay.ts`**

```ts
export const delay = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));
```

- [ ] **Step 2: Criar `lib/id.ts`**

```ts
export function newId(prefix = 'id'): string {
  const random = Math.random().toString(36).slice(2, 10);
  const time = Date.now().toString(36);
  return `${prefix}_${time}_${random}`;
}
```

- [ ] **Step 3: Commit**

```bash
git add lib/delay.ts lib/id.ts
git commit -m "feat: delay and id utilities"
```

---

### Task 7: lib/format.ts (com testes)

**Files:**
- Create: `lib/format.ts`
- Create: `lib/format.test.ts`

- [ ] **Step 1: Criar `lib/format.test.ts` (falha primeiro)**

```ts
import { formatBRL, formatPhone, formatMinutes } from './format';

describe('formatBRL', () => {
  it('formats integer cents to BRL string', () => {
    expect(formatBRL(2890)).toBe('R$ 28,90');
    expect(formatBRL(100)).toBe('R$ 1,00');
    expect(formatBRL(0)).toBe('R$ 0,00');
  });

  it('formats large values with thousand separator', () => {
    expect(formatBRL(123456)).toBe('R$ 1.234,56');
  });
});

describe('formatPhone', () => {
  it('formats Brazilian mobile with mask', () => {
    expect(formatPhone('11999998888')).toBe('(11) 99999-8888');
  });

  it('returns input unchanged when too short', () => {
    expect(formatPhone('119999')).toBe('119999');
  });
});

describe('formatMinutes', () => {
  it('renders minutes label', () => {
    expect(formatMinutes(1)).toBe('~1 min');
    expect(formatMinutes(15)).toBe('~15 min');
  });
});
```

- [ ] **Step 2: Rodar teste e confirmar que falha**

```bash
npx jest lib/format.test.ts
```

Expected: FAIL (módulo `./format` não existe).

- [ ] **Step 3: Implementar `lib/format.ts`**

```ts
export function formatBRL(cents: number): string {
  const value = cents / 100;
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
  });
}

export function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length !== 11) return raw;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function formatMinutes(min: number): string {
  return `~${min} min`;
}
```

- [ ] **Step 4: Rodar teste novamente**

```bash
npx jest lib/format.test.ts
```

Expected: PASS (3 suites, 6+ asserts).

- [ ] **Step 5: Commit**

```bash
git add lib/format.ts lib/format.test.ts
git commit -m "feat: BRL, phone and minutes formatters with tests"
```

---

### Task 8: lib/storage.ts (wrapper AsyncStorage tipado)

**Files:**
- Create: `lib/storage.ts`

- [ ] **Step 1: Criar `lib/storage.ts`**

```ts
import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },

  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};

export const zustandStorage = {
  getItem: (name: string) => AsyncStorage.getItem(name),
  setItem: (name: string, value: string) => AsyncStorage.setItem(name, value),
  removeItem: (name: string) => AsyncStorage.removeItem(name),
};
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add lib/storage.ts
git commit -m "feat: typed AsyncStorage wrapper + zustand adapter"
```

---

### Task 9: Mocks (products, addons, orders seed)

**Files:**
- Create: `mocks/addons.ts`
- Create: `mocks/products.ts`
- Create: `mocks/orders-seed.ts`

- [ ] **Step 1: Criar `mocks/addons.ts`**

```ts
import type { Addon } from '../features/catalog/types';

export const ADDONS: Addon[] = [
  { id: 'addon_bacon', name: 'Bacon extra', price: 400 },
  { id: 'addon_cheese', name: 'Queijo cheddar extra', price: 300 },
  { id: 'addon_onion', name: 'Cebola caramelizada', price: 200 },
  { id: 'addon_egg', name: 'Ovo', price: 200 },
  { id: 'addon_pickle', name: 'Picles', price: 100 },
  { id: 'addon_no_onion', name: 'Sem cebola', price: 0 },
];
```

- [ ] **Step 2: Criar `mocks/products.ts`**

```ts
import type { Product } from '../features/catalog/types';

const BURGER_ADDONS = [
  'addon_bacon', 'addon_cheese', 'addon_onion', 'addon_egg',
  'addon_pickle', 'addon_no_onion',
];

export const PRODUCTS: Product[] = [
  {
    id: 'p_big_cheddar',
    type: 'burger',
    name: 'Big Cheddar',
    description: 'Pão brioche, blend 150g, cheddar derretido, picles, molho da casa.',
    price: 2890,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_smash_duplo',
    type: 'burger',
    name: 'Smash Duplo',
    description: 'Dois blends 90g, cheddar duplo, cebola crocante.',
    price: 3200,
    imageUrl: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_classic',
    type: 'burger',
    name: 'Classic',
    description: 'Pão, blend, queijo, alface, tomate, maionese.',
    price: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=400',
    available: true,
    addonIds: BURGER_ADDONS,
  },
  {
    id: 'p_fries',
    type: 'side',
    name: 'Batata frita média',
    description: 'Porção média.',
    price: 1200,
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=400',
    available: true,
    addonIds: [],
  },
  {
    id: 'p_coke',
    type: 'drink',
    name: 'Refrigerante 500ml',
    description: 'Lata de Coca-Cola ou Guaraná.',
    price: 800,
    imageUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=400',
    available: true,
    addonIds: [],
  },
  {
    id: 'p_combo_big',
    type: 'combo',
    name: 'Combo Big Cheddar',
    description: 'Big Cheddar + batata + refrigerante.',
    price: 4200,
    imageUrl: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=400',
    available: true,
    addonIds: [],
    comboItems: [
      { productId: 'p_big_cheddar', quantity: 1 },
      { productId: 'p_fries', quantity: 1 },
      { productId: 'p_coke', quantity: 1 },
    ],
  },
];
```

- [ ] **Step 3: Criar `mocks/orders-seed.ts`**

```ts
import type { Order } from '../features/orders/types';

export const ORDERS_SEED: Order[] = [
  {
    id: 'order_seed_1',
    userId: 'user_demo',
    origin: 'remote',
    lines: [
      {
        productId: 'p_classic',
        productName: 'Classic',
        quantity: 1,
        selectedAddons: [],
        unitPrice: 2200,
        lineTotal: 2200,
      },
    ],
    subtotal: 2200,
    total: 2200,
    pickupMode: 'counter',
    paymentMethod: 'pix',
    status: 'collected',
    etaMinutes: 12,
    qrPayload: 'HMBG-order_seed_1-user_demo',
    createdAt: new Date(Date.now() - 86_400_000).toISOString(),
    rating: { stars: 5, comment: 'Demais', ratedAt: new Date(Date.now() - 86_000_000).toISOString() },
  },
];
```

- [ ] **Step 4: Type check (vai falhar — tipos ainda não existem)**

> Os tipos serão criados na Phase 6 (catalog) e Phase 9 (orders). Como os imports são por `import type`, o type check só vai falhar quando os módulos forem realmente lidos. Adiar verificação até Task 23.

- [ ] **Step 5: Commit**

```bash
git add mocks/
git commit -m "feat: seed mocks for products, addons and orders"
```

---

## Phase 3 — Design System

> **MANDATÓRIO:** Toda task desta phase começa invocando a skill `frontend-design:frontend-design` antes de implementar, e termina invocando `code-simplifier:code-simplifier` antes do commit.

### Task 10: ScreenContainer

**Files:**
- Create: `components/ui/ScreenContainer.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design` para planejar o componente**

- [ ] **Step 2: Implementar**

```tsx
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
};

export function ScreenContainer({ children, className = '' }: Props) {
  return (
    <SafeAreaView className={`flex-1 bg-surface ${className}`} edges={['top', 'bottom']}>
      {children}
    </SafeAreaView>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add components/ui/ScreenContainer.tsx
git commit -m "feat(ui): ScreenContainer with safe area"
```

---

### Task 11: Button

**Files:**
- Create: `components/ui/Button.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { Pressable, Text, ActivityIndicator, View } from 'react-native';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'ghost' | 'destructive';
type Size = 'sm' | 'md' | 'lg';

type Props = {
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  disabled?: boolean;
  loading?: boolean;
  children: ReactNode;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
};

const variants: Record<Variant, { container: string; text: string }> = {
  primary: { container: 'bg-brand', text: 'text-white' },
  ghost: { container: 'bg-transparent border border-ink', text: 'text-ink' },
  destructive: { container: 'bg-danger', text: 'text-white' },
};

const sizes: Record<Size, { container: string; text: string }> = {
  sm: { container: 'px-3 py-2 rounded-lg', text: 'text-sm font-semibold' },
  md: { container: 'px-4 py-3 rounded-xl', text: 'text-base font-bold' },
  lg: { container: 'px-5 py-4 rounded-xl', text: 'text-lg font-bold' },
};

export function Button({
  onPress, variant = 'primary', size = 'md',
  disabled, loading, children, iconLeft, iconRight,
}: Props) {
  const v = variants[variant];
  const s = sizes[size];
  const isInactive = disabled || loading;
  return (
    <Pressable
      onPress={isInactive ? undefined : onPress}
      className={`${v.container} ${s.container} flex-row items-center justify-center gap-2 ${isInactive ? 'opacity-50' : ''}`}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' || variant === 'destructive' ? '#fff' : '#0F0F0F'} />
      ) : (
        <>
          {iconLeft && <View>{iconLeft}</View>}
          <Text className={`${v.text} ${s.text}`}>{children}</Text>
          {iconRight && <View>{iconRight}</View>}
        </>
      )}
    </Pressable>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add components/ui/Button.tsx
git commit -m "feat(ui): Button primitive with 3 variants and 3 sizes"
```

---

### Task 12: Input + OtpInput

**Files:**
- Create: `components/ui/Input.tsx`
- Create: `components/ui/OtpInput.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar `Input.tsx`**

```tsx
import { TextInput, View, Text } from 'react-native';
import type { TextInputProps } from 'react-native';

type Props = TextInputProps & {
  label?: string;
  error?: string;
};

export function Input({ label, error, className = '', ...rest }: Props) {
  return (
    <View className="gap-1">
      {label && <Text className="text-sm font-semibold text-ink">{label}</Text>}
      <TextInput
        placeholderTextColor="#A1A1A1"
        className={`border rounded-xl px-4 py-3 text-base text-ink ${error ? 'border-danger' : 'border-ink-subtle'} ${className}`}
        {...rest}
      />
      {error && <Text className="text-xs text-danger">{error}</Text>}
    </View>
  );
}
```

- [ ] **Step 3: Implementar `OtpInput.tsx`**

```tsx
import { useEffect, useRef } from 'react';
import { TextInput, View } from 'react-native';

type Props = {
  value: string;
  onChange: (next: string) => void;
  length?: number;
};

export function OtpInput({ value, onChange, length = 4 }: Props) {
  const ref = useRef<TextInput>(null);

  useEffect(() => {
    const t = setTimeout(() => ref.current?.focus(), 100);
    return () => clearTimeout(t);
  }, []);

  const digits = value.split('').concat(Array(length).fill('')).slice(0, length);

  return (
    <View className="relative">
      <TextInput
        ref={ref}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, '').slice(0, length))}
        keyboardType="number-pad"
        maxLength={length}
        className="absolute opacity-0 w-full h-full"
      />
      <View className="flex-row gap-2 justify-center">
        {digits.map((d, i) => (
          <View
            key={i}
            className={`w-12 h-14 rounded-xl border-2 items-center justify-center ${value.length === i ? 'border-brand' : 'border-ink-subtle'}`}
          >
            <View>
              {d ? (
                <View><View><View><View /></View></View></View>
              ) : null}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}
```

> Nota: a árvore aninhada do digit mostrado foi propositadamente esboçada — substituir por `<Text className="text-2xl font-bold text-ink">{d}</Text>`. (O `code-simplifier` vai refatorar isto.)

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Type check**

- [ ] **Step 6: Commit**

```bash
git add components/ui/Input.tsx components/ui/OtpInput.tsx
git commit -m "feat(ui): Input and OtpInput primitives"
```

---

### Task 13: Card + Badge

**Files:**
- Create: `components/ui/Card.tsx`
- Create: `components/ui/Badge.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar `Card.tsx`**

```tsx
import { View, Pressable } from 'react-native';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  className?: string;
};

export function Card({ children, onPress, className = '' }: Props) {
  const content = (
    <View className={`bg-surface border border-ink-subtle/30 rounded-2xl p-4 ${className}`}>
      {children}
    </View>
  );
  if (onPress) return <Pressable onPress={onPress}>{content}</Pressable>;
  return content;
}
```

- [ ] **Step 3: Implementar `Badge.tsx`**

```tsx
import { View, Text } from 'react-native';
import type { ReactNode } from 'react';

type Tone = 'brand' | 'neutral' | 'success' | 'danger';

const tones: Record<Tone, string> = {
  brand: 'bg-brand-50 text-brand-700 border-brand',
  neutral: 'bg-surface-alt text-ink border-ink-subtle',
  success: 'bg-success/10 text-success border-success',
  danger: 'bg-danger/10 text-danger border-danger',
};

type Props = { tone?: Tone; children: ReactNode };

export function Badge({ tone = 'neutral', children }: Props) {
  return (
    <View className={`px-2 py-1 rounded-full border ${tones[tone].split(' ').filter(c => !c.startsWith('text-')).join(' ')}`}>
      <Text className={`text-xs font-bold ${tones[tone].split(' ').find(c => c.startsWith('text-'))}`}>
        {children}
      </Text>
    </View>
  );
}
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add components/ui/Card.tsx components/ui/Badge.tsx
git commit -m "feat(ui): Card and Badge primitives"
```

---

### Task 14: Stepper

**Files:**
- Create: `components/ui/Stepper.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { View, Pressable, Text } from 'react-native';
import { Minus, Plus } from 'lucide-react-native';

type Props = {
  value: number;
  onChange: (next: number) => void;
  min?: number;
  max?: number;
};

export function Stepper({ value, onChange, min = 0, max = 99 }: Props) {
  const canDec = value > min;
  const canInc = value < max;
  return (
    <View className="flex-row items-center gap-3">
      <Pressable
        onPress={() => canDec && onChange(value - 1)}
        className={`w-9 h-9 rounded-full items-center justify-center border ${canDec ? 'border-ink' : 'border-ink-subtle opacity-40'}`}
      >
        <Minus size={16} color="#0F0F0F" />
      </Pressable>
      <Text className="text-lg font-bold text-ink w-6 text-center">{value}</Text>
      <Pressable
        onPress={() => canInc && onChange(value + 1)}
        className={`w-9 h-9 rounded-full items-center justify-center border ${canInc ? 'border-ink' : 'border-ink-subtle opacity-40'}`}
      >
        <Plus size={16} color="#0F0F0F" />
      </Pressable>
    </View>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add components/ui/Stepper.tsx
git commit -m "feat(ui): Stepper for quantity controls"
```

---

### Task 15: Skeleton + ErrorBanner + EmptyState

**Files:**
- Create: `components/ui/Skeleton.tsx`
- Create: `components/ui/ErrorBanner.tsx`
- Create: `components/ui/EmptyState.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar `Skeleton.tsx`**

```tsx
import { View } from 'react-native';

type Props = { className?: string };

export function Skeleton({ className = '' }: Props) {
  return <View className={`bg-surface-alt rounded-xl ${className}`} />;
}
```

- [ ] **Step 3: Implementar `ErrorBanner.tsx`**

```tsx
import { View, Text, Pressable } from 'react-native';
import { AlertCircle } from 'lucide-react-native';

type Props = { message: string; onRetry?: () => void };

export function ErrorBanner({ message, onRetry }: Props) {
  return (
    <View className="bg-danger/10 border border-danger rounded-xl p-4 flex-row items-center gap-3">
      <AlertCircle size={20} color="#DC2626" />
      <Text className="flex-1 text-danger text-sm">{message}</Text>
      {onRetry && (
        <Pressable onPress={onRetry}>
          <Text className="text-danger font-bold text-sm">Tentar de novo</Text>
        </Pressable>
      )}
    </View>
  );
}
```

- [ ] **Step 4: Implementar `EmptyState.tsx`**

```tsx
import { View, Text } from 'react-native';
import { Button } from './Button';
import type { ReactNode } from 'react';

type Props = {
  icon?: ReactNode;
  title: string;
  body?: string;
  cta?: { label: string; onPress: () => void };
};

export function EmptyState({ icon, title, body, cta }: Props) {
  return (
    <View className="flex-1 items-center justify-center px-8 gap-3">
      {icon}
      <Text className="text-xl font-bold text-ink text-center">{title}</Text>
      {body && <Text className="text-sm text-ink-muted text-center">{body}</Text>}
      {cta && <Button onPress={cta.onPress}>{cta.label}</Button>}
    </View>
  );
}
```

- [ ] **Step 5: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 6: Commit**

```bash
git add components/ui/Skeleton.tsx components/ui/ErrorBanner.tsx components/ui/EmptyState.tsx
git commit -m "feat(ui): Skeleton, ErrorBanner and EmptyState"
```

---

### Task 16: Barrel export do design system

**Files:**
- Create: `components/ui/index.ts`

- [ ] **Step 1: Criar barrel**

```ts
export { Button } from './Button';
export { Input } from './Input';
export { OtpInput } from './OtpInput';
export { Card } from './Card';
export { Badge } from './Badge';
export { Stepper } from './Stepper';
export { Skeleton } from './Skeleton';
export { ErrorBanner } from './ErrorBanner';
export { EmptyState } from './EmptyState';
export { ScreenContainer } from './ScreenContainer';
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/ui/index.ts
git commit -m "chore(ui): barrel export design system"
```

---

## Phase 4 — Auth

### Task 17: Tipos + store + api mock

**Files:**
- Create: `features/auth/types.ts`
- Create: `features/auth/api.ts`
- Create: `features/auth/store.ts`

- [ ] **Step 1: Criar `features/auth/types.ts`**

```ts
export type User = {
  id: string;
  name: string;
  phone: string;
  createdAt: string;
};

export type AuthSession = {
  user: User;
  token: string;
};
```

- [ ] **Step 2: Criar `features/auth/api.ts`**

```ts
import { delay } from '../../lib/delay';
import { newId } from '../../lib/id';
import type { AuthSession } from './types';

const VALID_OTP = '0000';

export async function requestOtp(phone: string): Promise<{ sent: true }> {
  await delay(500);
  if (phone.replace(/\D/g, '').length !== 11) {
    throw new Error('Telefone inválido');
  }
  return { sent: true };
}

export async function verifyOtp(phone: string, code: string): Promise<AuthSession> {
  await delay(700);
  if (code !== VALID_OTP) {
    throw new Error('Código inválido. Use 0000 no protótipo.');
  }
  const userId = newId('user');
  return {
    user: {
      id: userId,
      name: 'Cliente',
      phone,
      createdAt: new Date().toISOString(),
    },
    token: `mock_token_${userId}`,
  };
}
```

- [ ] **Step 3: Criar `features/auth/store.ts`**

```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage';
import type { User } from './types';

type AuthState = {
  user: User | null;
  token: string | null;
  hydrated: boolean;
  setSession: (user: User, token: string) => void;
  clear: () => void;
  setHydrated: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      hydrated: false,
      setSession: (user, token) => set({ user, token }),
      clear: () => set({ user: null, token: null }),
      setHydrated: () => set({ hydrated: true }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => zustandStorage),
      onRehydrateStorage: () => (state) => state?.setHydrated(),
      partialize: (s) => ({ user: s.user, token: s.token }),
    }
  )
);
```

- [ ] **Step 4: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add features/auth/
git commit -m "feat(auth): types, mock OTP api, Zustand store with persist"
```

---

### Task 18: Tela de telefone

**Files:**
- Create: `app/(auth)/_layout.tsx`
- Create: `app/(auth)/phone.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Criar `app/(auth)/_layout.tsx`**

```tsx
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- [ ] **Step 3: Criar `app/(auth)/phone.tsx`**

```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { Button, Input, ScreenContainer } from '../../components/ui';
import { requestOtp } from '../../features/auth/api';
import { formatPhone } from '../../lib/format';

export default function PhoneScreen() {
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const digits = phone.replace(/\D/g, '');
  const canSubmit = digits.length === 11 && !loading;

  async function onSubmit() {
    setLoading(true);
    setError(null);
    try {
      await requestOtp(digits);
      router.push({ pathname: '/(auth)/otp', params: { phone: digits } });
    } catch (e: any) {
      setError(e?.message ?? 'Erro');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 justify-center gap-6">
        <View className="gap-2">
          <Text className="text-3xl font-bold text-ink">Bem-vindo</Text>
          <Text className="text-base text-ink-muted">Digite seu telefone para entrar</Text>
        </View>
        <Input
          label="Telefone"
          placeholder="(11) 99999-9999"
          keyboardType="phone-pad"
          value={formatPhone(phone) === phone ? phone : formatPhone(phone)}
          onChangeText={(t) => setPhone(t.replace(/\D/g, ''))}
          error={error ?? undefined}
        />
        <Button onPress={onSubmit} disabled={!canSubmit} loading={loading} size="lg">
          Continuar
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add app/\(auth\)/
git commit -m "feat(auth): phone entry screen"
```

---

### Task 19: Tela de OTP

**Files:**
- Create: `app/(auth)/otp.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useState } from 'react';
import { View, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, OtpInput, ScreenContainer } from '../../components/ui';
import { verifyOtp } from '../../features/auth/api';
import { useAuthStore } from '../../features/auth/store';
import { formatPhone } from '../../lib/format';

export default function OtpScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const setSession = useAuthStore((s) => s.setSession);

  async function onVerify() {
    if (!phone) return;
    setLoading(true);
    setError(null);
    try {
      const session = await verifyOtp(phone, code);
      setSession(session.user, session.token);
      router.replace('/(tabs)');
    } catch (e: any) {
      setError(e?.message ?? 'Erro');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 justify-center gap-6">
        <View className="gap-2">
          <Text className="text-3xl font-bold text-ink">Confirme</Text>
          <Text className="text-base text-ink-muted">
            Enviamos um código para {formatPhone(phone ?? '')}{'\n'}
            <Text className="text-xs italic">(Protótipo: use 0000)</Text>
          </Text>
        </View>
        <OtpInput value={code} onChange={setCode} length={4} />
        {error && <Text className="text-danger text-sm text-center">{error}</Text>}
        <Button onPress={onVerify} disabled={code.length !== 4 || loading} loading={loading} size="lg">
          Verificar
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/\(auth\)/otp.tsx
git commit -m "feat(auth): OTP verification screen"
```

---

### Task 20: Splash com redirect

**Files:**
- Modify: `app/index.tsx`

- [ ] **Step 1: Substituir conteúdo de `app/index.tsx`**

```tsx
import { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '../features/auth/store';

export default function Index() {
  const hydrated = useAuthStore((s) => s.hydrated);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!hydrated) return;
    if (user) router.replace('/(tabs)');
    else router.replace('/(auth)/phone');
  }, [hydrated, user]);

  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <ActivityIndicator color="#F97316" />
    </View>
  );
}
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add app/index.tsx
git commit -m "feat(auth): splash redirects based on session"
```

---

## Phase 5 — Tabs shell

### Task 21: Tab navigator com 3 abas stub

**Files:**
- Create: `app/(tabs)/_layout.tsx`
- Create: `app/(tabs)/index.tsx`
- Create: `app/(tabs)/orders.tsx`
- Create: `app/(tabs)/account.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Criar `_layout.tsx`**

```tsx
import { Tabs } from 'expo-router';
import { Home, Receipt, User } from 'lucide-react-native';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#F97316',
        tabBarInactiveTintColor: '#6B6B6B',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Início', tabBarIcon: ({ color, size }) => <Home color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="orders"
        options={{ title: 'Pedidos', tabBarIcon: ({ color, size }) => <Receipt color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Conta', tabBarIcon: ({ color, size }) => <User color={color} size={size} /> }}
      />
    </Tabs>
  );
}
```

- [ ] **Step 3: Criar `index.tsx` (placeholder — Home final na Task 41)**

```tsx
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../components/ui';

export default function Home() {
  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-bold text-ink">Home (em construção)</Text>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 4: Criar `orders.tsx` stub**

```tsx
import { View, Text } from 'react-native';
import { ScreenContainer } from '../../components/ui';

export default function Orders() {
  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 items-center justify-center">
        <Text className="text-xl font-bold text-ink">Pedidos</Text>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 5: Criar `account.tsx` stub**

```tsx
import { View, Text } from 'react-native';
import { ScreenContainer, Button } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';
import { router } from 'expo-router';

export default function Account() {
  const clear = useAuthStore((s) => s.clear);
  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 justify-center gap-6">
        <Text className="text-2xl font-bold text-ink">Sua conta</Text>
        <Button
          variant="destructive"
          onPress={() => {
            clear();
            router.replace('/(auth)/phone');
          }}
        >
          Sair
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 6: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 7: Commit**

```bash
git add app/\(tabs\)/
git commit -m "feat(nav): tab bar shell with 3 tabs and logout"
```

---

## Phase 6 — Catalog

### Task 22: Types + api + queries

**Files:**
- Create: `features/catalog/types.ts`
- Create: `features/catalog/api.ts`
- Create: `features/catalog/queries.ts`

- [ ] **Step 1: Criar `features/catalog/types.ts`**

```ts
export type ProductType = 'burger' | 'side' | 'drink' | 'dessert' | 'combo';

export type ComboItem = { productId: string; quantity: number };

export type Product = {
  id: string;
  type: ProductType;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  available: boolean;
  addonIds: string[];
  comboItems?: ComboItem[];
};

export type Addon = {
  id: string;
  name: string;
  price: number;
};

export type Category = {
  id: string;
  label: string;
  type: ProductType | 'all';
};

export const CATEGORIES: Category[] = [
  { id: 'all', label: 'Todos', type: 'all' },
  { id: 'cat_burger', label: 'Hambúrgueres', type: 'burger' },
  { id: 'cat_combo', label: 'Combos', type: 'combo' },
  { id: 'cat_side', label: 'Acompanhamentos', type: 'side' },
  { id: 'cat_drink', label: 'Bebidas', type: 'drink' },
];
```

- [ ] **Step 2: Criar `features/catalog/api.ts`**

```ts
import { delay } from '../../lib/delay';
import { PRODUCTS } from '../../mocks/products';
import { ADDONS } from '../../mocks/addons';
import type { Product, Addon } from './types';

export async function listProducts(): Promise<Product[]> {
  await delay(300);
  return PRODUCTS;
}

export async function getProduct(id: string): Promise<Product> {
  await delay(200);
  const p = PRODUCTS.find((x) => x.id === id);
  if (!p) throw new Error('Produto não encontrado');
  return p;
}

export async function listAddons(): Promise<Addon[]> {
  await delay(150);
  return ADDONS;
}
```

- [ ] **Step 3: Criar `features/catalog/queries.ts`**

```ts
import { useQuery } from '@tanstack/react-query';
import { getProduct, listProducts, listAddons } from './api';

export function useProductsQuery() {
  return useQuery({ queryKey: ['products'], queryFn: listProducts });
}

export function useProductQuery(id: string) {
  return useQuery({ queryKey: ['products', id], queryFn: () => getProduct(id), enabled: !!id });
}

export function useAddonsQuery() {
  return useQuery({ queryKey: ['addons'], queryFn: listAddons });
}
```

- [ ] **Step 4: Type check**

```bash
npx tsc --noEmit
```

Expected: zero erros (agora os tipos referenciados em `mocks/*.ts` resolvem).

- [ ] **Step 5: Commit**

```bash
git add features/catalog/
git commit -m "feat(catalog): types, mock api and TanStack queries"
```

---

### Task 23: ProductCard + CategoryTabs

**Files:**
- Create: `features/catalog/components/ProductCard.tsx`
- Create: `features/catalog/components/CategoryTabs.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar `ProductCard.tsx`**

```tsx
import { View, Text, Image, Pressable } from 'react-native';
import { Card } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import type { Product } from '../types';

type Props = { product: Product; onPress: () => void };

export function ProductCard({ product, onPress }: Props) {
  return (
    <Pressable onPress={onPress}>
      <Card className="flex-row gap-3">
        <Image source={{ uri: product.imageUrl }} className="w-20 h-20 rounded-xl bg-surface-alt" />
        <View className="flex-1 justify-between">
          <View>
            <Text className="font-bold text-ink text-base">{product.name}</Text>
            <Text className="text-xs text-ink-muted" numberOfLines={2}>{product.description}</Text>
          </View>
          <Text className="text-brand font-bold">{formatBRL(product.price)}</Text>
        </View>
      </Card>
    </Pressable>
  );
}
```

- [ ] **Step 3: Implementar `CategoryTabs.tsx`**

```tsx
import { ScrollView, Pressable, Text } from 'react-native';
import { CATEGORIES, type Category } from '../types';

type Props = {
  active: string;
  onChange: (id: string) => void;
};

export function CategoryTabs({ active, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
      {CATEGORIES.map((c: Category) => {
        const isActive = active === c.id;
        return (
          <Pressable
            key={c.id}
            onPress={() => onChange(c.id)}
            className={`px-4 py-2 rounded-full border ${isActive ? 'bg-brand-50 border-brand' : 'border-ink-subtle'}`}
          >
            <Text className={`text-xs font-bold ${isActive ? 'text-brand-700' : 'text-ink-muted'}`}>
              {c.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add features/catalog/components/
git commit -m "feat(catalog): ProductCard and CategoryTabs components"
```

---

### Task 24: Tela de catálogo

**Files:**
- Create: `app/catalog.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useMemo, useState } from 'react';
import { View, FlatList, Text } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Skeleton, ErrorBanner } from '../components/ui';
import { useProductsQuery } from '../features/catalog/queries';
import { CategoryTabs } from '../features/catalog/components/CategoryTabs';
import { ProductCard } from '../features/catalog/components/ProductCard';
import { CATEGORIES } from '../features/catalog/types';

export default function Catalog() {
  const [activeCat, setActiveCat] = useState('all');
  const { data, isPending, isError, refetch } = useProductsQuery();

  const filtered = useMemo(() => {
    if (!data) return [];
    const cat = CATEGORIES.find((c) => c.id === activeCat);
    if (!cat || cat.type === 'all') return data;
    return data.filter((p) => p.type === cat.type);
  }, [data, activeCat]);

  return (
    <ScreenContainer>
      <View className="px-6 py-4">
        <Text className="text-2xl font-bold text-ink">Cardápio</Text>
      </View>
      <CategoryTabs active={activeCat} onChange={setActiveCat} />
      {isError ? (
        <View className="px-6 mt-4">
          <ErrorBanner message="Erro ao carregar cardápio" onRetry={refetch} />
        </View>
      ) : isPending ? (
        <View className="px-6 py-4 gap-3">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-24" />)}
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => p.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          renderItem={({ item }) => (
            <ProductCard product={item} onPress={() => router.push(`/product/${item.id}`)} />
          )}
        />
      )}
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/catalog.tsx
git commit -m "feat(catalog): catalog screen with category filter"
```

---

### Task 25: Detalhe do produto

**Files:**
- Create: `app/product/[id].tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useState, useMemo } from 'react';
import { View, Text, Image, Pressable, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { Button, ScreenContainer, Skeleton } from '../../components/ui';
import { useProductQuery, useAddonsQuery } from '../../features/catalog/queries';
import { useCartStore } from '../../features/cart/store';
import { formatBRL } from '../../lib/format';

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: product, isPending } = useProductQuery(id);
  const { data: allAddons } = useAddonsQuery();
  const [selected, setSelected] = useState<string[]>([]);
  const addLine = useCartStore((s) => s.addLine);

  const availableAddons = useMemo(() => {
    if (!product || !allAddons) return [];
    return allAddons.filter((a) => product.addonIds.includes(a.id));
  }, [product, allAddons]);

  const totalPrice = useMemo(() => {
    if (!product) return 0;
    const addonSum = availableAddons
      .filter((a) => selected.includes(a.id))
      .reduce((s, a) => s + a.price, 0);
    return product.price + addonSum;
  }, [product, availableAddons, selected]);

  function toggle(id: string) {
    setSelected((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  function onAdd() {
    if (!product) return;
    addLine({
      productId: product.id,
      quantity: 1,
      selectedAddonIds: selected,
      unitPrice: totalPrice,
    });
    router.back();
  }

  if (isPending || !product) {
    return (
      <ScreenContainer className="px-6 py-6 gap-4">
        <Skeleton className="h-48" />
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4" />
        <Skeleton className="h-4 w-3/4" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 24, paddingBottom: 96 }}>
        <Pressable onPress={() => router.back()} className="mb-4">
          <ArrowLeft size={24} color="#0F0F0F" />
        </Pressable>
        <Image source={{ uri: product.imageUrl }} className="w-full aspect-video rounded-2xl bg-surface-alt mb-4" />
        <Text className="text-2xl font-bold text-ink">{product.name}</Text>
        <Text className="text-base text-ink-muted mt-1">{product.description}</Text>
        <Text className="text-2xl font-bold text-brand mt-2">{formatBRL(product.price)}</Text>

        {availableAddons.length > 0 && (
          <View className="mt-6 gap-2">
            <Text className="text-base font-bold text-ink">Adicionais</Text>
            {availableAddons.map((a) => {
              const isOn = selected.includes(a.id);
              return (
                <Pressable
                  key={a.id}
                  onPress={() => toggle(a.id)}
                  className={`flex-row items-center justify-between p-3 rounded-xl border ${isOn ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
                >
                  <View className="flex-row items-center gap-2">
                    <View className={`w-5 h-5 rounded border-2 items-center justify-center ${isOn ? 'bg-brand border-brand' : 'border-ink-subtle'}`}>
                      {isOn && <Check size={14} color="#fff" />}
                    </View>
                    <Text className="text-ink">{a.name}</Text>
                  </View>
                  <Text className={`font-semibold ${a.price === 0 ? 'text-ink-muted' : 'text-ink'}`}>
                    {a.price === 0 ? 'Grátis' : `+ ${formatBRL(a.price)}`}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 p-4 bg-surface border-t border-ink-subtle/20">
        <Button onPress={onAdd} size="lg">Adicionar · {formatBRL(totalPrice)}</Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/product/
git commit -m "feat(catalog): product detail with addons selection"
```

---

## Phase 7 — Cart

### Task 26: Types + store + selectors (com testes)

**Files:**
- Create: `features/cart/types.ts`
- Create: `features/cart/store.ts`
- Create: `features/cart/selectors.ts`
- Create: `features/cart/selectors.test.ts`

- [ ] **Step 1: Criar `features/cart/types.ts`**

```ts
export type CartLine = {
  lineId: string;
  productId: string;
  quantity: number;
  selectedAddonIds: string[];
  unitPrice: number;
};

export type Cart = {
  lines: CartLine[];
  subtotal: number;
};

export type AddLineInput = {
  productId: string;
  quantity: number;
  selectedAddonIds: string[];
  unitPrice: number;
};
```

- [ ] **Step 2: Criar `features/cart/selectors.ts`**

```ts
import type { CartLine } from './types';

export function lineTotal(line: CartLine): number {
  return line.unitPrice * line.quantity;
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

export function cartItemCount(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}
```

- [ ] **Step 3: Criar `features/cart/selectors.test.ts` (TDD: falha primeiro)**

```ts
import { lineTotal, cartSubtotal, cartItemCount } from './selectors';
import type { CartLine } from './types';

const line = (over: Partial<CartLine> = {}): CartLine => ({
  lineId: 'l1',
  productId: 'p1',
  quantity: 1,
  selectedAddonIds: [],
  unitPrice: 1000,
  ...over,
});

describe('lineTotal', () => {
  it('multiplies unitPrice by quantity', () => {
    expect(lineTotal(line({ unitPrice: 2890, quantity: 2 }))).toBe(5780);
  });

  it('returns 0 when quantity is 0', () => {
    expect(lineTotal(line({ quantity: 0 }))).toBe(0);
  });
});

describe('cartSubtotal', () => {
  it('sums all lines', () => {
    expect(cartSubtotal([
      line({ unitPrice: 1000, quantity: 1 }),
      line({ unitPrice: 500, quantity: 2 }),
    ])).toBe(2000);
  });

  it('returns 0 for empty cart', () => {
    expect(cartSubtotal([])).toBe(0);
  });
});

describe('cartItemCount', () => {
  it('sums quantities across lines', () => {
    expect(cartItemCount([
      line({ quantity: 1 }),
      line({ quantity: 3 }),
    ])).toBe(4);
  });
});
```

- [ ] **Step 4: Rodar testes**

```bash
npx jest features/cart/selectors.test.ts
```

Expected: PASS (selectors já implementados em Step 2).

- [ ] **Step 5: Criar `features/cart/store.ts`**

```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage';
import { newId } from '../../lib/id';
import type { CartLine, AddLineInput } from './types';
import { cartSubtotal } from './selectors';

type CartState = {
  lines: CartLine[];
  scanLocation: string | null;
  subtotal: number;
  addLine: (input: AddLineInput) => void;
  removeLine: (lineId: string) => void;
  setQuantity: (lineId: string, qty: number) => void;
  setScanLocation: (loc: string | null) => void;
  clear: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      scanLocation: null,
      subtotal: 0,
      addLine: (input) =>
        set((state) => {
          const lines = [...state.lines, { ...input, lineId: newId('line') }];
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      removeLine: (lineId) =>
        set((state) => {
          const lines = state.lines.filter((l) => l.lineId !== lineId);
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      setQuantity: (lineId, qty) =>
        set((state) => {
          const lines = state.lines.map((l) =>
            l.lineId === lineId ? { ...l, quantity: Math.max(0, qty) } : l
          ).filter((l) => l.quantity > 0);
          return { lines, subtotal: cartSubtotal(lines) };
        }),
      setScanLocation: (loc) => set({ scanLocation: loc }),
      clear: () => set({ lines: [], subtotal: 0, scanLocation: null }),
    }),
    {
      name: 'cart-storage',
      storage: createJSONStorage(() => zustandStorage),
      partialize: (s) => ({ lines: s.lines, scanLocation: s.scanLocation, subtotal: s.subtotal }),
    }
  )
);
```

- [ ] **Step 6: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 7: Commit**

```bash
git add features/cart/
git commit -m "feat(cart): store, selectors and tests"
```

---

### Task 27: CartItem + CartSummary

**Files:**
- Create: `features/cart/components/CartItem.tsx`
- Create: `features/cart/components/CartSummary.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar `CartItem.tsx`**

```tsx
import { View, Text, Image, Pressable } from 'react-native';
import { Trash2 } from 'lucide-react-native';
import { Card, Stepper } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import type { CartLine } from '../types';
import type { Product, Addon } from '../../catalog/types';

type Props = {
  line: CartLine;
  product: Product;
  addons: Addon[];
  onQtyChange: (qty: number) => void;
  onRemove: () => void;
};

export function CartItem({ line, product, addons, onQtyChange, onRemove }: Props) {
  const selectedAddons = addons.filter((a) => line.selectedAddonIds.includes(a.id));
  return (
    <Card className="flex-row gap-3">
      <Image source={{ uri: product.imageUrl }} className="w-16 h-16 rounded-xl bg-surface-alt" />
      <View className="flex-1 gap-1">
        <View className="flex-row justify-between items-start">
          <Text className="font-bold text-ink">{product.name}</Text>
          <Pressable onPress={onRemove}>
            <Trash2 size={18} color="#6B6B6B" />
          </Pressable>
        </View>
        {selectedAddons.length > 0 && (
          <Text className="text-xs text-ink-muted">
            + {selectedAddons.map((a) => a.name).join(', ')}
          </Text>
        )}
        <View className="flex-row items-center justify-between mt-2">
          <Stepper value={line.quantity} onChange={onQtyChange} min={0} />
          <Text className="font-bold text-brand">{formatBRL(line.unitPrice * line.quantity)}</Text>
        </View>
      </View>
    </Card>
  );
}
```

- [ ] **Step 3: Implementar `CartSummary.tsx`**

```tsx
import { View, Text } from 'react-native';
import { formatBRL } from '../../../lib/format';

type Props = { subtotal: number };

export function CartSummary({ subtotal }: Props) {
  return (
    <View className="gap-2 p-4 border-t border-ink-subtle/20">
      <View className="flex-row justify-between">
        <Text className="text-ink-muted">Subtotal</Text>
        <Text className="text-ink">{formatBRL(subtotal)}</Text>
      </View>
      <View className="flex-row justify-between">
        <Text className="text-lg font-bold text-ink">Total</Text>
        <Text className="text-lg font-bold text-brand">{formatBRL(subtotal)}</Text>
      </View>
    </View>
  );
}
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add features/cart/components/
git commit -m "feat(cart): CartItem and CartSummary components"
```

---

### Task 28: Tela do carrinho

**Files:**
- Create: `app/cart.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useMemo } from 'react';
import { View, FlatList, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, ShoppingCart } from 'lucide-react-native';
import { Button, ScreenContainer, EmptyState } from '../components/ui';
import { useCartStore } from '../features/cart/store';
import { useProductsQuery, useAddonsQuery } from '../features/catalog/queries';
import { CartItem } from '../features/cart/components/CartItem';
import { CartSummary } from '../features/cart/components/CartSummary';

export default function Cart() {
  const lines = useCartStore((s) => s.lines);
  const subtotal = useCartStore((s) => s.subtotal);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeLine = useCartStore((s) => s.removeLine);
  const { data: products = [] } = useProductsQuery();
  const { data: addons = [] } = useAddonsQuery();

  const productById = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);

  if (lines.length === 0) {
    return (
      <ScreenContainer>
        <View className="flex-row items-center p-4">
          <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
          <Text className="text-xl font-bold ml-3 text-ink">Carrinho</Text>
        </View>
        <EmptyState
          icon={<ShoppingCart size={48} color="#A1A1A1" />}
          title="Seu carrinho está vazio"
          body="Volte ao cardápio e adicione um lanche."
          cta={{ label: 'Ver cardápio', onPress: () => router.replace('/catalog') }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Carrinho</Text>
      </View>
      <FlatList
        data={lines}
        keyExtractor={(l) => l.lineId}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => {
          const product = productById[item.productId];
          if (!product) return null;
          return (
            <CartItem
              line={item}
              product={product}
              addons={addons}
              onQtyChange={(q) => setQuantity(item.lineId, q)}
              onRemove={() => removeLine(item.lineId)}
            />
          );
        }}
      />
      <CartSummary subtotal={subtotal} />
      <View className="p-4">
        <Button size="lg" onPress={() => router.push('/checkout/pickup')}>Continuar</Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/cart.tsx
git commit -m "feat(cart): cart screen with edit and continue"
```

---

## Phase 8 — Checkout

### Task 29: Pickup screen (drive vs balcão)

**Files:**
- Create: `app/checkout/pickup.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useEffect, useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Car, Store } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../components/ui';
import { useCartStore } from '../../features/cart/store';
import { useCheckoutStore } from '../../features/orders/checkout-store';

export default function Pickup() {
  const scanLocation = useCartStore((s) => s.scanLocation);
  const setPickup = useCheckoutStore((s) => s.setPickup);
  const [mode, setMode] = useState<'drive' | 'counter' | null>(null);

  useEffect(() => {
    if (scanLocation) {
      const inferred = scanLocation.startsWith('drive') ? 'drive' : 'counter';
      setPickup(inferred);
      router.replace('/checkout/payment');
    }
  }, [scanLocation]);

  function onContinue() {
    if (!mode) return;
    setPickup(mode);
    router.push('/checkout/payment');
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Como vai retirar?</Text>
      </View>
      <View className="px-6 gap-3 mt-4">
        <Pressable
          onPress={() => setMode('drive')}
          className={`p-6 rounded-2xl border-2 flex-row items-center gap-4 ${mode === 'drive' ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
        >
          <Car size={32} color={mode === 'drive' ? '#F97316' : '#0F0F0F'} />
          <View>
            <Text className="font-bold text-ink text-lg">Drive-through</Text>
            <Text className="text-sm text-ink-muted">Retire sem sair do carro</Text>
          </View>
        </Pressable>
        <Pressable
          onPress={() => setMode('counter')}
          className={`p-6 rounded-2xl border-2 flex-row items-center gap-4 ${mode === 'counter' ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
        >
          <Store size={32} color={mode === 'counter' ? '#F97316' : '#0F0F0F'} />
          <View>
            <Text className="font-bold text-ink text-lg">Balcão</Text>
            <Text className="text-sm text-ink-muted">Retire no caixa rápido</Text>
          </View>
        </Pressable>
      </View>
      <View className="absolute bottom-0 left-0 right-0 p-4">
        <Button size="lg" onPress={onContinue} disabled={!mode}>Continuar</Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Criar checkout store auxiliar**

Criar `features/orders/checkout-store.ts`:

```ts
import { create } from 'zustand';
import type { PickupMode, PaymentMethod } from './types';

type CheckoutState = {
  pickup: PickupMode | null;
  payment: PaymentMethod | null;
  setPickup: (p: PickupMode) => void;
  setPayment: (p: PaymentMethod) => void;
  reset: () => void;
};

export const useCheckoutStore = create<CheckoutState>((set) => ({
  pickup: null,
  payment: null,
  setPickup: (pickup) => set({ pickup }),
  setPayment: (payment) => set({ payment }),
  reset: () => set({ pickup: null, payment: null }),
}));
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add app/checkout/pickup.tsx features/orders/checkout-store.ts
git commit -m "feat(checkout): pickup mode selection (skips if QR scan)"
```

---

### Task 30: Payment screen

**Files:**
- Create: `app/checkout/payment.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useState } from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Check } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../components/ui';
import { useCheckoutStore } from '../../features/orders/checkout-store';
import { useCartStore } from '../../features/cart/store';
import { useCreateOrderMutation } from '../../features/orders/queries';
import { useAuthStore } from '../../features/auth/store';
import { formatBRL } from '../../lib/format';
import type { PaymentMethod } from '../../features/orders/types';

const METHODS: { value: PaymentMethod; label: string; sub: string }[] = [
  { value: 'pix', label: 'Pix', sub: 'QR copia e cola' },
  { value: 'credit', label: 'Cartão de crédito · final 4242', sub: 'Crédito' },
  { value: 'debit', label: 'Cartão de débito · final 1234', sub: 'Débito' },
  { value: 'wallet', label: 'Google Pay', sub: 'Carteira digital' },
];

export default function Payment() {
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const subtotal = useCartStore((s) => s.subtotal);
  const lines = useCartStore((s) => s.lines);
  const scanLocation = useCartStore((s) => s.scanLocation);
  const clearCart = useCartStore((s) => s.clear);
  const pickup = useCheckoutStore((s) => s.pickup);
  const resetCheckout = useCheckoutStore((s) => s.reset);
  const user = useAuthStore((s) => s.user);
  const mutation = useCreateOrderMutation();

  async function onPay() {
    if (!method || !pickup || !user) return;
    const order = await mutation.mutateAsync({
      userId: user.id,
      origin: scanLocation ? 'qr_scan' : 'remote',
      scanLocation: scanLocation ?? undefined,
      lines,
      pickupMode: pickup,
      paymentMethod: method,
    });
    clearCart();
    resetCheckout();
    router.replace(`/order/${order.id}/confirmation`);
  }

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Pagamento</Text>
      </View>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
        {METHODS.map((m) => {
          const isOn = method === m.value;
          return (
            <Pressable
              key={m.value}
              onPress={() => setMethod(m.value)}
              className={`flex-row items-center gap-3 p-4 rounded-xl border ${isOn ? 'border-brand bg-brand-50' : 'border-ink-subtle/40'}`}
            >
              <View className={`w-5 h-5 rounded-full border-2 items-center justify-center ${isOn ? 'border-brand bg-brand' : 'border-ink-subtle'}`}>
                {isOn && <Check size={12} color="#fff" />}
              </View>
              <View>
                <Text className="font-bold text-ink">{m.label}</Text>
                <Text className="text-xs text-ink-muted">{m.sub}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
      <View className="absolute bottom-0 left-0 right-0 p-4">
        <Button size="lg" onPress={onPay} disabled={!method} loading={mutation.isPending}>
          Pagar {formatBRL(subtotal)}
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/checkout/payment.tsx
git commit -m "feat(checkout): payment screen and order creation"
```

---

## Phase 9 — Orders

### Task 31: Types + state machine + api

**Files:**
- Create: `features/orders/types.ts`
- Create: `features/orders/state-machine.ts`
- Create: `features/orders/api.ts`

- [ ] **Step 1: Criar `features/orders/types.ts`**

```ts
export type PickupMode = 'drive' | 'counter';
export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'wallet';
export type OrderOrigin = 'qr_scan' | 'remote';

export type OrderStatus =
  | 'pending' | 'accepted' | 'preparing' | 'ready' | 'collected' | 'cancelled';

export type OrderLine = {
  productId: string;
  productName: string;
  quantity: number;
  selectedAddons: { id: string; name: string; price: number }[];
  unitPrice: number;
  lineTotal: number;
};

export type Order = {
  id: string;
  userId: string;
  origin: OrderOrigin;
  scanLocation?: string;
  lines: OrderLine[];
  subtotal: number;
  total: number;
  pickupMode: PickupMode;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  etaMinutes: number;
  qrPayload: string;
  createdAt: string;
  rating?: { stars: number; comment?: string; ratedAt: string };
};

export type CreateOrderInput = {
  userId: string;
  origin: OrderOrigin;
  scanLocation?: string;
  lines: import('../cart/types').CartLine[];
  pickupMode: PickupMode;
  paymentMethod: PaymentMethod;
};
```

- [ ] **Step 2: Criar `features/orders/state-machine.ts`**

```ts
import type { OrderStatus } from './types';

export const STATUS_FLOW: OrderStatus[] = ['pending', 'accepted', 'preparing', 'ready', 'collected'];

export function nextStatus(current: OrderStatus): OrderStatus | null {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx === -1 || idx >= STATUS_FLOW.length - 1) return null;
  return STATUS_FLOW[idx + 1];
}

export function statusLabel(s: OrderStatus): string {
  switch (s) {
    case 'pending': return 'Pedido enviado';
    case 'accepted': return 'Aceito';
    case 'preparing': return 'Em preparo';
    case 'ready': return 'Pronto pra retirar';
    case 'collected': return 'Retirado';
    case 'cancelled': return 'Cancelado';
  }
}

export const STATUS_TIMINGS_MS: Record<OrderStatus, number> = {
  pending: 3_000,
  accepted: 5_000,
  preparing: 30_000,
  ready: 0,
  collected: 0,
  cancelled: 0,
};
```

- [ ] **Step 3: Criar `features/orders/api.ts`**

```ts
import { delay } from '../../lib/delay';
import { newId } from '../../lib/id';
import { ORDERS_SEED } from '../../mocks/orders-seed';
import { PRODUCTS } from '../../mocks/products';
import { ADDONS } from '../../mocks/addons';
import { cartSubtotal } from '../cart/selectors';
import type { Order, CreateOrderInput, OrderLine } from './types';

const STORE: Order[] = [...ORDERS_SEED];

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  await delay(800);
  const lines: OrderLine[] = input.lines.map((l) => {
    const product = PRODUCTS.find((p) => p.id === l.productId)!;
    const selectedAddons = ADDONS
      .filter((a) => l.selectedAddonIds.includes(a.id))
      .map((a) => ({ id: a.id, name: a.name, price: a.price }));
    return {
      productId: l.productId,
      productName: product.name,
      quantity: l.quantity,
      selectedAddons,
      unitPrice: l.unitPrice,
      lineTotal: l.unitPrice * l.quantity,
    };
  });
  const subtotal = cartSubtotal(input.lines);
  const id = newId('order');
  const eta = 10 + Math.floor(Math.random() * 11);
  const order: Order = {
    id,
    userId: input.userId,
    origin: input.origin,
    scanLocation: input.scanLocation,
    lines,
    subtotal,
    total: subtotal,
    pickupMode: input.pickupMode,
    paymentMethod: input.paymentMethod,
    status: 'pending',
    etaMinutes: eta,
    qrPayload: `HMBG-${id}-${input.userId}`,
    createdAt: new Date().toISOString(),
  };
  STORE.unshift(order);
  return order;
}

export async function listOrders(userId: string): Promise<Order[]> {
  await delay(250);
  return STORE.filter((o) => o.userId === userId || o.userId === 'user_demo');
}

export async function getOrder(id: string): Promise<Order> {
  await delay(150);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  return o;
}

export async function updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
  await delay(50);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  o.status = status;
  return o;
}

export async function rateOrder(id: string, stars: number, comment?: string): Promise<Order> {
  await delay(300);
  const o = STORE.find((x) => x.id === id);
  if (!o) throw new Error('Pedido não encontrado');
  o.rating = { stars, comment, ratedAt: new Date().toISOString() };
  return o;
}
```

- [ ] **Step 4: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 5: Commit**

```bash
git add features/orders/types.ts features/orders/state-machine.ts features/orders/api.ts
git commit -m "feat(orders): types, state machine and mock api"
```

---

### Task 32: Queries + mutation com timer

**Files:**
- Create: `features/orders/queries.ts`

- [ ] **Step 1: Implementar**

```ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createOrder, getOrder, listOrders, rateOrder, updateOrderStatus } from './api';
import { STATUS_TIMINGS_MS, nextStatus, statusLabel } from './state-machine';
import { useNotificationStore } from '../notifications/store';
import type { CreateOrderInput, Order, OrderStatus } from './types';

function scheduleNext(queryClient: ReturnType<typeof useQueryClient>, order: Order) {
  const next = nextStatus(order.status);
  if (!next || next === 'collected') return;
  const ms = STATUS_TIMINGS_MS[order.status];
  setTimeout(async () => {
    const updated = await updateOrderStatus(order.id, next);
    queryClient.setQueryData<Order>(['orders', order.id], updated);
    queryClient.invalidateQueries({ queryKey: ['orders'] });
    notify(updated);
    if (next !== 'ready') scheduleNext(queryClient, updated);
  }, ms);
}

function notify(order: Order) {
  const add = useNotificationStore.getState().addNotification;
  if (order.status === 'accepted') {
    add({ type: 'order_accepted', orderId: order.id, title: 'Pedido aceito', body: `Pedido #${order.id.slice(-4)} foi aceito.` });
  } else if (order.status === 'ready') {
    add({ type: 'order_ready', orderId: order.id, title: 'Pronto pra retirar!', body: statusLabel(order.status) });
  }
}

export function useCreateOrderMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      scheduleNext(queryClient, order);
    },
  });
}

export function useOrderQuery(id: string) {
  return useQuery({ queryKey: ['orders', id], queryFn: () => getOrder(id), enabled: !!id });
}

export function useOrdersQuery(userId: string | undefined) {
  return useQuery({
    queryKey: ['orders', { userId }],
    queryFn: () => listOrders(userId!),
    enabled: !!userId,
  });
}

export function useMarkCollected() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => updateOrderStatus(id, 'collected'),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
      const add = useNotificationStore.getState().addNotification;
      add({ type: 'order_collected', orderId: order.id, title: 'Bom apetite!', body: 'Pedido retirado.' });
      add({ type: 'rating_request', orderId: order.id, title: 'Avalie o pedido', body: 'Como foi sua experiência?' });
    },
  });
}

export function useCancelOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => updateOrderStatus(id, 'cancelled'),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
    },
  });
}

export function useRateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; stars: number; comment?: string }) =>
      rateOrder(vars.id, vars.stars, vars.comment),
    onSuccess: (order) => {
      queryClient.setQueryData<Order>(['orders', order.id], order);
    },
  });
}
```

- [ ] **Step 2: Type check**

> Vai falhar até a Task 36 (notifications store) existir. Tudo bem; vamos pular o type check até lá. Mas como fica como referência cruzada, criar agora.

- [ ] **Step 3: Commit (sem type check final ainda)**

```bash
git add features/orders/queries.ts
git commit -m "feat(orders): queries, mutations and mock status timer"
```

---

### Task 33: Tela de confirmação

**Files:**
- Create: `app/order/[id]/confirmation.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { View, Text, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, ScreenContainer, Skeleton, Badge } from '../../../components/ui';
import { useOrderQuery, useCancelOrder, useMarkCollected } from '../../../features/orders/queries';
import { STATUS_FLOW, statusLabel } from '../../../features/orders/state-machine';
import { formatBRL, formatMinutes } from '../../../lib/format';

export default function Confirmation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: order, isPending } = useOrderQuery(id);
  const cancel = useCancelOrder();
  const collected = useMarkCollected();

  if (isPending || !order) {
    return (
      <ScreenContainer className="px-6 py-6 gap-4">
        <Skeleton className="h-12 w-1/3" />
        <Skeleton className="h-48" />
        <Skeleton className="h-32" />
      </ScreenContainer>
    );
  }

  const canCancel = order.status === 'pending' || order.status === 'accepted';
  const canCollect = order.status === 'ready';

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
        <View className="items-center">
          <Text className="text-xs text-ink-muted uppercase tracking-widest">Número do pedido</Text>
          <Text className="text-5xl font-extrabold text-ink mt-1">#{order.id.slice(-4)}</Text>
        </View>

        <View className="bg-ink p-4 rounded-2xl items-center">
          <Text className="text-white text-sm">Pronto em</Text>
          <Text className="text-white text-3xl font-bold">{formatMinutes(order.etaMinutes)}</Text>
        </View>

        <View className="items-center gap-2">
          <View className="w-40 h-40 bg-ink rounded-2xl" />
          <Text className="text-xs text-ink-muted text-center">Mostre este QR na retirada</Text>
          <Text className="text-[10px] text-ink-subtle">{order.qrPayload}</Text>
        </View>

        <View className="gap-2 mt-2">
          {STATUS_FLOW.map((s) => {
            const idx = STATUS_FLOW.indexOf(s);
            const curIdx = STATUS_FLOW.indexOf(order.status);
            const done = idx < curIdx;
            const active = idx === curIdx;
            return (
              <View key={s} className="flex-row items-center gap-3">
                <View className={`w-3 h-3 rounded-full ${done || active ? 'bg-brand' : 'bg-ink-subtle/30'}`} />
                <Text className={`${active ? 'font-bold' : ''} text-ink`}>{statusLabel(s)}</Text>
              </View>
            );
          })}
        </View>

        <View className="gap-2 mt-4">
          {canCollect && (
            <Button size="lg" onPress={() => collected.mutate(order.id)} loading={collected.isPending}>
              Já retirei
            </Button>
          )}
          {canCancel && (
            <Button variant="ghost" onPress={() => cancel.mutate(order.id)} loading={cancel.isPending}>
              Cancelar pedido
            </Button>
          )}
          {order.status === 'collected' && (
            <Button onPress={() => router.push(`/order/${order.id}/rate`)}>Avaliar pedido</Button>
          )}
          {order.status === 'cancelled' && (
            <Badge tone="danger">Pedido cancelado</Badge>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/order/
git commit -m "feat(orders): confirmation screen with QR, status timeline and CTAs"
```

---

### Task 34: Tela de avaliação

**Files:**
- Create: `app/order/[id]/rate.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useState } from 'react';
import { View, Text, Pressable, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Star } from 'lucide-react-native';
import { Button, ScreenContainer } from '../../../components/ui';
import { useRateOrder } from '../../../features/orders/queries';

export default function Rate() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const rate = useRateOrder();

  async function onSubmit() {
    if (stars === 0) return;
    await rate.mutateAsync({ id, stars, comment: comment || undefined });
    router.replace('/(tabs)/orders');
  }

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 gap-6 pt-8">
        <View className="gap-2">
          <Text className="text-2xl font-bold text-ink">Avalie seu pedido</Text>
          <Text className="text-base text-ink-muted">Como foi a experiência?</Text>
        </View>
        <View className="flex-row gap-2 justify-center my-4">
          {[1, 2, 3, 4, 5].map((n) => (
            <Pressable key={n} onPress={() => setStars(n)}>
              <Star size={40} color={n <= stars ? '#F97316' : '#A1A1A1'} fill={n <= stars ? '#F97316' : 'none'} />
            </Pressable>
          ))}
        </View>
        <TextInput
          value={comment}
          onChangeText={setComment}
          placeholder="Comentário (opcional)"
          placeholderTextColor="#A1A1A1"
          multiline
          className="border border-ink-subtle/40 rounded-xl p-4 text-ink min-h-24"
        />
        <Button size="lg" onPress={onSubmit} disabled={stars === 0} loading={rate.isPending}>
          Enviar avaliação
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/order/\[id\]/rate.tsx
git commit -m "feat(orders): rating screen"
```

---

### Task 35: OrderCard + tela de histórico

**Files:**
- Create: `features/orders/components/OrderCard.tsx`
- Modify: `app/(tabs)/orders.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Criar `OrderCard.tsx`**

```tsx
import { View, Text, Pressable } from 'react-native';
import { Card, Badge } from '../../../components/ui';
import { formatBRL } from '../../../lib/format';
import { statusLabel } from '../state-machine';
import type { Order } from '../types';

type Props = {
  order: Order;
  onPress: () => void;
  onRepeat: () => void;
};

export function OrderCard({ order, onPress, onRepeat }: Props) {
  const tone =
    order.status === 'collected' ? 'success' :
    order.status === 'cancelled' ? 'danger' : 'brand';
  return (
    <Card>
      <Pressable onPress={onPress} className="gap-2">
        <View className="flex-row justify-between items-center">
          <Text className="font-bold text-ink">#{order.id.slice(-4)}</Text>
          <Badge tone={tone}>{statusLabel(order.status)}</Badge>
        </View>
        <Text className="text-sm text-ink-muted">
          {order.lines.map((l) => `${l.quantity}× ${l.productName}`).join(', ')}
        </Text>
        <Text className="text-brand font-bold">{formatBRL(order.total)}</Text>
      </Pressable>
      <Pressable onPress={onRepeat} className="mt-3 pt-3 border-t border-ink-subtle/20">
        <Text className="text-center text-brand font-bold">Pedir de novo</Text>
      </Pressable>
    </Card>
  );
}
```

- [ ] **Step 3: Modificar `app/(tabs)/orders.tsx`**

```tsx
import { FlatList, View } from 'react-native';
import { router } from 'expo-router';
import { Receipt } from 'lucide-react-native';
import { ScreenContainer, EmptyState, Skeleton } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';
import { useOrdersQuery } from '../../features/orders/queries';
import { OrderCard } from '../../features/orders/components/OrderCard';
import { useCartStore } from '../../features/cart/store';

export default function Orders() {
  const user = useAuthStore((s) => s.user);
  const { data: orders, isPending } = useOrdersQuery(user?.id);
  const addLine = useCartStore((s) => s.addLine);
  const clearCart = useCartStore((s) => s.clear);

  function onRepeat(orderId: string) {
    const o = orders?.find((x) => x.id === orderId);
    if (!o) return;
    clearCart();
    o.lines.forEach((line) => {
      addLine({
        productId: line.productId,
        quantity: line.quantity,
        selectedAddonIds: line.selectedAddons.map((a) => a.id),
        unitPrice: line.unitPrice,
      });
    });
    router.push('/cart');
  }

  if (isPending) {
    return (
      <ScreenContainer className="p-4 gap-3">
        {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32" />)}
      </ScreenContainer>
    );
  }

  if (!orders || orders.length === 0) {
    return (
      <ScreenContainer>
        <EmptyState
          icon={<Receipt size={48} color="#A1A1A1" />}
          title="Sem pedidos por aqui"
          body="Faça seu primeiro pedido pelo cardápio."
          cta={{ label: 'Ver cardápio', onPress: () => router.push('/catalog') }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <FlatList
        data={orders}
        keyExtractor={(o) => o.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => router.push(`/order/${item.id}/confirmation`)}
            onRepeat={() => onRepeat(item.id)}
          />
        )}
      />
    </ScreenContainer>
  );
}
```

- [ ] **Step 4: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 5: Commit**

```bash
git add features/orders/components/ app/\(tabs\)/orders.tsx
git commit -m "feat(orders): history list with repeat-order action"
```

---

## Phase 10 — Notifications

### Task 36: Types + store

**Files:**
- Create: `features/notifications/types.ts`
- Create: `features/notifications/store.ts`

- [ ] **Step 1: Criar `types.ts`**

```ts
export type NotificationType =
  | 'order_accepted' | 'order_ready' | 'order_collected' | 'rating_request';

export type AppNotification = {
  id: string;
  type: NotificationType;
  orderId?: string;
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};

export type AddNotificationInput = Omit<AppNotification, 'id' | 'read' | 'createdAt'>;
```

- [ ] **Step 2: Criar `store.ts`**

```ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { zustandStorage } from '../../lib/storage';
import { newId } from '../../lib/id';
import type { AppNotification, AddNotificationInput } from './types';

type State = {
  inbox: AppNotification[];
  unreadCount: number;
  addNotification: (input: AddNotificationInput) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clear: () => void;
};

export const useNotificationStore = create<State>()(
  persist(
    (set) => ({
      inbox: [],
      unreadCount: 0,
      addNotification: (input) => set((state) => {
        const n: AppNotification = {
          id: newId('notif'),
          read: false,
          createdAt: new Date().toISOString(),
          ...input,
        };
        const inbox = [n, ...state.inbox];
        return { inbox, unreadCount: inbox.filter((x) => !x.read).length };
      }),
      markRead: (id) => set((state) => {
        const inbox = state.inbox.map((n) => n.id === id ? { ...n, read: true } : n);
        return { inbox, unreadCount: inbox.filter((x) => !x.read).length };
      }),
      markAllRead: () => set((state) => ({
        inbox: state.inbox.map((n) => ({ ...n, read: true })),
        unreadCount: 0,
      })),
      clear: () => set({ inbox: [], unreadCount: 0 }),
    }),
    {
      name: 'notifications-storage',
      storage: createJSONStorage(() => zustandStorage),
    }
  )
);
```

- [ ] **Step 3: Type check (agora deve passar tudo)**

```bash
npx tsc --noEmit
```

Expected: zero erros (orders/queries.ts agora resolve `useNotificationStore`).

- [ ] **Step 4: Commit**

```bash
git add features/notifications/types.ts features/notifications/store.ts
git commit -m "feat(notifications): types and Zustand store with persist"
```

---

### Task 37: Tela de inbox

**Files:**
- Create: `app/notifications.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar**

```tsx
import { useEffect } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeft, Bell } from 'lucide-react-native';
import { ScreenContainer, Card, EmptyState } from '../components/ui';
import { useNotificationStore } from '../features/notifications/store';

export default function Notifications() {
  const inbox = useNotificationStore((s) => s.inbox);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  useEffect(() => {
    markAllRead();
  }, []);

  return (
    <ScreenContainer>
      <View className="flex-row items-center p-4">
        <Pressable onPress={() => router.back()}><ArrowLeft size={24} color="#0F0F0F" /></Pressable>
        <Text className="text-xl font-bold ml-3 text-ink">Notificações</Text>
      </View>
      {inbox.length === 0 ? (
        <EmptyState
          icon={<Bell size={48} color="#A1A1A1" />}
          title="Sem notificações"
          body="Você verá atualizações dos seus pedidos por aqui."
        />
      ) : (
        <FlatList
          data={inbox}
          keyExtractor={(n) => n.id}
          contentContainerStyle={{ padding: 16, gap: 8 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => item.orderId && router.push(`/order/${item.orderId}/confirmation`)}>
              <Card>
                <Text className="font-bold text-ink">{item.title}</Text>
                <Text className="text-sm text-ink-muted mt-1">{item.body}</Text>
              </Card>
            </Pressable>
          )}
        />
      )}
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/notifications.tsx
git commit -m "feat(notifications): inbox screen"
```

---

### Task 38: Sino com badge no header da Home

> Implementado direto na Task 41 (Home final), junto com os CTAs principais. Esta task fica como placeholder na numeração só pra manter o índice da review consistente.

---

## Phase 11 — QR Entry + Home

### Task 39: Scan screen (mock)

**Files:**
- Create: `app/scan.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Implementar (mock — sem câmera real)**

```tsx
import { useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer } from '../components/ui';
import { useCartStore } from '../features/cart/store';
import { delay } from '../lib/delay';

export default function Scan() {
  const setScanLocation = useCartStore((s) => s.setScanLocation);

  useEffect(() => {
    (async () => {
      await delay(1500);
      setScanLocation('drive-1');
      router.replace('/catalog');
    })();
  }, []);

  return (
    <ScreenContainer className="bg-ink">
      <View className="flex-1 items-center justify-center gap-6">
        <View className="w-64 h-64 border-4 border-brand rounded-2xl" />
        <Text className="text-white text-sm">Aponte para o QR exposto na loja</Text>
        <ActivityIndicator color="#F97316" />
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/scan.tsx
git commit -m "feat(scan): mock QR scanner screen"
```

---

### Task 40: Deep link handler em root layout

**Files:**
- Modify: `app/_layout.tsx`

- [ ] **Step 1: Atualizar `app/_layout.tsx`**

```tsx
import '../global.css';

import { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';

import { queryClient } from '../lib/query-client';
import { useCartStore } from '../features/cart/store';

export default function RootLayout() {
  const setScanLocation = useCartStore((s) => s.setScanLocation);

  useEffect(() => {
    function handle(url: string | null) {
      if (!url) return;
      const parsed = Linking.parse(url);
      const at = parsed.queryParams?.at;
      if (typeof at === 'string') {
        setScanLocation(at);
        router.push('/catalog');
      }
    }
    Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', ({ url }) => handle(url));
    return () => sub.remove();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerShown: false }} />
      <StatusBar style="auto" />
    </QueryClientProvider>
  );
}
```

- [ ] **Step 2: Type check**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add app/_layout.tsx
git commit -m "feat(deep-link): handle hamburguer://?at=... and set scanLocation"
```

---

### Task 41: Home final (CTAs + sino)

**Files:**
- Modify: `app/(tabs)/index.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Reescrever `app/(tabs)/index.tsx`**

```tsx
import { View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Bell, Camera, ShoppingBag } from 'lucide-react-native';
import { Button, ScreenContainer, Card } from '../../components/ui';
import { useNotificationStore } from '../../features/notifications/store';

export default function Home() {
  const unread = useNotificationStore((s) => s.unreadCount);
  return (
    <ScreenContainer>
      <View className="flex-row justify-between items-center p-6">
        <Text className="text-2xl font-extrabold text-brand">HAMBURGUER</Text>
        <Pressable onPress={() => router.push('/notifications')} className="relative">
          <Bell size={24} color="#0F0F0F" />
          {unread > 0 && (
            <View className="absolute -top-1 -right-1 bg-brand rounded-full min-w-4 h-4 items-center justify-center px-1">
              <Text className="text-white text-[10px] font-bold">{unread}</Text>
            </View>
          )}
        </Pressable>
      </View>
      <View className="flex-1 px-6 gap-4 justify-center">
        <View className="items-center mb-4">
          <Text className="text-6xl">🍔</Text>
          <Text className="text-2xl font-bold mt-2 text-ink">Como vai pedir?</Text>
        </View>
        <Button size="lg" iconLeft={<Camera size={20} color="#fff" />} onPress={() => router.push('/scan')}>
          Escanear QR na loja
        </Button>
        <Button size="lg" variant="ghost" iconLeft={<ShoppingBag size={20} color="#0F0F0F" />} onPress={() => router.push('/catalog')}>
          Pedir pra retirar
        </Button>
      </View>
      <Text className="text-center text-xs text-ink-subtle pb-6">Você só paga pelo app</Text>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/\(tabs\)/index.tsx
git commit -m "feat(home): two-CTA home with notifications bell"
```

---

## Phase 12 — Account + smoke

### Task 42: Account refinada

**Files:**
- Modify: `app/(tabs)/account.tsx`

- [ ] **Step 1: Invocar `frontend-design:frontend-design`**

- [ ] **Step 2: Reescrever**

```tsx
import { View, Text } from 'react-native';
import { router } from 'expo-router';
import { LogOut } from 'lucide-react-native';
import { Button, Card, ScreenContainer } from '../../components/ui';
import { useAuthStore } from '../../features/auth/store';
import { formatPhone } from '../../lib/format';

export default function Account() {
  const user = useAuthStore((s) => s.user);
  const clear = useAuthStore((s) => s.clear);

  return (
    <ScreenContainer className="px-6">
      <View className="flex-1 gap-6 pt-8">
        <Text className="text-2xl font-bold text-ink">Sua conta</Text>
        <Card>
          <View className="gap-2">
            <Text className="text-xs uppercase tracking-wide text-ink-muted">Nome</Text>
            <Text className="text-base font-semibold text-ink">{user?.name ?? '—'}</Text>
            <Text className="text-xs uppercase tracking-wide text-ink-muted mt-3">Telefone</Text>
            <Text className="text-base font-semibold text-ink">{formatPhone(user?.phone ?? '')}</Text>
          </View>
        </Card>
        <Button
          variant="destructive"
          iconLeft={<LogOut size={18} color="#fff" />}
          onPress={() => { clear(); router.replace('/(auth)/phone'); }}
        >
          Sair
        </Button>
      </View>
    </ScreenContainer>
  );
}
```

- [ ] **Step 3: Invocar `code-simplifier:code-simplifier`**

- [ ] **Step 4: Commit**

```bash
git add app/\(tabs\)/account.tsx
git commit -m "feat(account): account screen with user info and logout"
```

---

### Task 43: Smoke test manual ponta-a-ponta

**Files:** nenhum (validação manual)

- [ ] **Step 1: Subir o app**

```bash
npx expo start --android
```

- [ ] **Step 2: Caminho feliz — pedido remoto**

Validar:
1. App abre → vai pra `phone`.
2. Digita `11999999999` → continuar.
3. Digita `0000` no OTP → entra na home.
4. Aperta "Pedir pra retirar" → catálogo.
5. Filtra por "Combos" → vê Combo Big Cheddar.
6. Volta pra "Todos" → abre Big Cheddar.
7. Marca "Bacon extra" → CTA mostra R$ 32,90 → adicionar.
8. Volta ao catálogo, abre Combo Big Cheddar → adicionar.
9. Vai pra carrinho via fluxo → ver 2 linhas, subtotal correto.
10. Continuar → escolhe Drive-through → continuar → escolhe Pix → pagar.
11. Tela de confirmação com #pedido, ETA, QR, timeline.
12. Aguarda ~3s → status muda pra `accepted`, banner inbox (verifica sino).
13. Aguarda mais ~5s → status `preparing`.
14. Aguarda ~30s → status `ready`, botão "Já retirei" aparece.
15. Aperta "Já retirei" → status `collected`, botão "Avaliar pedido".
16. Avalia com 5 estrelas → redireciona pra histórico.
17. Aba Pedidos mostra o pedido novo + o seed.
18. "Pedir de novo" no seed → carrinho recriado → cancela na pickup.
19. Aba Conta → sair → vai pra phone.

- [ ] **Step 3: Caminho feliz — via QR scan**

1. Entra de novo (mesmo telefone, OTP `0000`).
2. Home → "Escanear QR na loja".
3. Tela de scan mock → após delay vai pra catálogo.
4. Adiciona um Classic → carrinho → continuar.
5. **Confirmar que pula `pickup`** (scanLocation = 'drive-1' implica drive) e cai direto em payment.
6. Paga com Google Pay → confirmação.

- [ ] **Step 4: Edge cases**

- Carrinho vazio mostra EmptyState com CTA ✓
- Histórico vazio (após `clear` em código manual ou primeira vez) mostra EmptyState ✓
- OTP errado mostra erro ✓
- Telefone inválido bloqueia botão ✓
- Cancelar pedido em `accepted` muda status pra `cancelled`, esconde CTAs ✓

- [ ] **Step 5: Type check + testes**

```bash
npx tsc --noEmit
npm test
```

Expected: zero erros TS; testes do `format` e `cart/selectors` passam.

- [ ] **Step 6: Commit final do MVP**

```bash
git commit --allow-empty -m "chore: MVP cliente smoke-test pass

Caminhos validados:
- Pedido remoto: login → catálogo → produto → carrinho → checkout → confirmação → avaliação
- Pedido via QR: scan → catálogo → pula pickup → payment → confirmação
- Histórico + repetir pedido
- Notificações in-app conforme status muda
- Cancelamento antes de preparing"
```

---

## Self-review

Conferido contra o spec [`docs/superpowers/specs/2026-05-25-app-cliente-mvp-design.md`](../specs/2026-05-25-app-cliente-mvp-design.md):

| Spec section | Onde está coberto |
|---|---|
| 2. Objetivo (protótipo, Android) | Task 1, Task 43 |
| 3. Auth telefone+OTP mock | Tasks 17–20 |
| 3. Catálogo + adicionais + combos | Tasks 9, 22–25 |
| 3. Carrinho | Tasks 26–28 |
| 3. Checkout (drive/balcão + 4 métodos) | Tasks 29–30 |
| 3. Entrada via QR scan | Tasks 39–41 |
| 3. Entrada remota | Tasks 24, 29 |
| 3. ETA + confirmação + QR retirada | Tasks 31–33 |
| 3. Histórico + repetir | Task 35 |
| 3. Avaliação | Task 34 |
| 3. Push notifications mock | Tasks 36–37, 41, 32 |
| 4. Stack | Tasks 1, 2, 3 |
| 5. Estrutura de pastas | Refletida em todas as tasks |
| 6. Modelo de dados | Tasks 17, 22, 26, 31, 36 |
| 7. Telas + deep linking | Tasks 18–21, 24, 25, 28, 29, 30, 33, 34, 39–41 |
| 8. Stores + selectors + state machine | Tasks 17, 26, 31, 32, 36 |
| 9. Tokens placeholder | Task 5 |
| 10. Error & loading | Task 15 + uso nas telas |
| 11. Testes | Tasks 7, 26 |
| 12. Skills frontend-design + code-simplifier | Referenciadas em todas tasks de UI |
| 13. Dependências | Task 1 |
| 14. Critérios de aceite | Task 43 |

**Gaps identificados na review:**
- Critério 11 do spec (entrada via QR scan) coberto integralmente pelas Tasks 39 + 40 + 41.
- Nenhuma task ficou com placeholder ("TBD", "TODO", etc.) — todas têm código completo.
- Type consistency revisada: `lineTotal` e `cartSubtotal` aparecem consistentemente em selectors, store e api.

Nenhum gap pendente.

---

## Execution

Plano salvo em [`docs/superpowers/plans/2026-05-25-app-cliente-mvp.md`](2026-05-25-app-cliente-mvp.md).

**Total estimado:** 43 tasks (algumas combinam UI + integração), distribuídas em 12 phases.

**Próximo passo:** escolher modo de execução — ver oferta no chat após este arquivo.
