import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

// Curva do Vini: sobe suave até 75% da linha e desce curto (pico em 75%)
export function pico75(p: number): number {
  if (p <= 0.75) { const a = Math.sin((p / 0.75) * (Math.PI / 2)); return a * a; }
  const b = Math.cos(((p - 0.75) / 0.25) * (Math.PI / 2)); return b * b;
}

export function useMovimentoReduzido() {
  const [r, setR] = useState(false);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then(setR).catch(() => {}); }, []);
  return r;
}

// Entrada de bloco: aparece subindo, com atraso escalonado
export function Aparece({ children, atraso = 0, style }: { children: React.ReactNode; atraso?: number; style?: any }) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido) { v.setValue(1); return; }
    Animated.timing(v, { toValue: 1, duration: 420, delay: atraso, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [reduzido]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

// Pulso de destaque (CTA): escala com a curva de pico em 75%
export function Pulso({ children, style }: { children: React.ReactNode; style?: any }) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (reduzido) return;
    
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(v, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }),
      Animated.delay(1600),
      Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
    ]));
    loop.start();
    
    return () => loop.stop();
  }, [reduzido]);
  const entrada = Array.from({ length: 21 }, (_, i) => i / 20);
  const escala = v.interpolate({ inputRange: entrada, outputRange: entrada.map(p => 1 + 0.035 * pico75(p)) });
  return <Animated.View style={[style, { transform: [{ scale: escala }] }]}>{children}</Animated.View>;
}

// Barra de progresso que preenche animada (chega ao valor com a curva suave)
export function BarraAnimada({ pct, cor, altura = 10, fundo }: { pct: number; cor: string; altura?: number; fundo: string }) {
  const reduzido = useMovimentoReduzido();
  const v = useRef(new Animated.Value(0)).current;
  const [larg, setLarg] = useState(0);
  useEffect(() => {
    if (reduzido) { v.setValue(pct); return; }
    Animated.timing(v, { toValue: pct, duration: 900, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [pct, reduzido]);
  return (
    <Animated.View onLayout={e => setLarg(e.nativeEvent.layout.width)} style={{ height: altura, borderRadius: altura, backgroundColor: fundo, overflow: 'hidden' }}>
      <Animated.View style={{ height: altura, borderRadius: altura, backgroundColor: cor, width: v.interpolate({ inputRange: [0, 100], outputRange: [0, larg] }) }} />
    </Animated.View>
  );
}
