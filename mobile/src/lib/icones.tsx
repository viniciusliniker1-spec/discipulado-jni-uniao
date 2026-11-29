import React from 'react';
import { Image, Text } from 'react-native';

// Ícones do pacote da JNI União (recortados da arte enviada).
const MAPA: Record<string, any> = {
  biblia: require('../../assets/ic/biblia.png'),
  oracao: require('../../assets/ic/oracao.png'),
  comunidade: require('../../assets/ic/comunidade.png'),
  ritmo: require('../../assets/ic/ritmo.png'),
  play: require('../../assets/ic/play.png'),
  data: require('../../assets/ic/data17.png'),
  aviso: require('../../assets/ic/aviso.png'),
  agenda: require('../../assets/ic/agenda.png'),
  agendahora: require('../../assets/ic/agendahora.png'),
  venn: require('../../assets/ic/venn.png'),
  camera: require('../../assets/ic/camera.png'),
  camerafoto: require('../../assets/ic/camerafoto.png'),
  bussola: require('../../assets/ic/bussola.png'),
  bussolaN: require('../../assets/ic/bussolaN.png'),
  cadeado: require('../../assets/ic/cadeado.png'),
  broto: require('../../assets/ic/broto.png'),
};

// Aceita o nome de um ícone do pacote; se não existir, mostra o texto (emoji) como antes.
export function Ico({ n, size = 24, opacity = 1 }: { n: string; size?: number; opacity?: number }) {
  const src = MAPA[n];
  if (!src) return <Text style={{ fontSize: size * 0.9, opacity }}>{n}</Text>;
  return <Image source={src} style={{ width: size, height: size, opacity }} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no" />;
}
