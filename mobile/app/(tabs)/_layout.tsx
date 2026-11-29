import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ico } from '../../src/lib/icones';
import { useSessao } from '../../src/lib/sessao';
import { Carregando } from '../../src/lib/ui';
import { T } from '../../src/lib/tema';

const icone = (n: string) => ({ focused }: { focused: boolean }) => <Ico n={n} size={28} opacity={focused ? 1 : 0.6} />;

export default function TabsLayout() {
  const { carregando, usuario } = useSessao();
  const ins = useSafeAreaInsets();
  // Respeita a área dos botões/gestos do Android: a barra sobe junto com o espaço do sistema.
  const base = Math.max(ins.bottom, 12);
  if (carregando) return <Carregando />;
  if (!usuario) return <Redirect href="/login" />;
  if (usuario.pendente) return <Redirect href="/escolher" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: T.cy,
        tabBarInactiveTintColor: T.sub,
        tabBarStyle: { backgroundColor: '#0B1A2F', borderTopColor: T.line, height: 62 + base, paddingBottom: base, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: T.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icone('venn') }} />
      <Tabs.Screen name="jornada" options={{ title: 'Jornada', tabBarIcon: icone('bussolaN') }} />
      <Tabs.Screen name="comunidade" options={{ title: 'Comunidade', tabBarIcon: icone('comunidade') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('camerafoto') }} />
    </Tabs>
  );
}
