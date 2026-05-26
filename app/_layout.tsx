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
