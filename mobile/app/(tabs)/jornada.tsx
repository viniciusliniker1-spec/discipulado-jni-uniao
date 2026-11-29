import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BLOCOS, ENC } from '../../src/content';
import { api } from '../../src/lib/api';
import { Aparece, BarraAnimada } from '../../src/lib/anim';
import { useSessao } from '../../src/lib/sessao';
import { T } from '../../src/lib/tema';
import { Carregando, Vazio, estilos } from '../../src/lib/ui';

export default function Jornada() {
  const { usuario, caps } = useSessao();
  const router = useRouter();
  const [prog, setProg] = useState<Record<number, any> | null>(null);
  useFocusEffect(useCallback(() => {
    if (usuario) api.progressoDe(usuario.id).then(setProg).catch(() => setProg({}));
  }, [usuario]));

  if (!caps.curso) {
    return (
      <View style={{ flex: 1, backgroundColor: T.bg, justifyContent: 'center' }}>
        <Vazio icone="bussolaN" titulo="Jornada do discípulo" texto="Esta área mostra o progresso de quem faz os 10 encontros. Para acompanhar seus discípulos, use a aba Início." />
      </View>
    );
  }
  if (!prog) return <Carregando />;

  const feito = (n: number) => !!(prog[n] && prog[n].done);
  const feitos = ENC.filter((e: any) => feito(e.n)).length;
  const atual: any = ENC.find((e: any) => !feito(e.n));
  const dias = ENC.reduce((t: number, e: any) => t + ((prog[e.n] && prog[e.n].dias) || []).filter(Boolean).length, 0);

  const estado = (n: number) => feito(n) ? 'ok' : atual && n === atual.n ? 'atual' : atual && n === atual.n + 1 ? 'disp' : 'fut';
  const ROT: any = { ok: 'Concluído', atual: 'Em andamento', disp: 'Disponível', fut: 'Em breve' };

  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={[estilos.pagina, { paddingTop: 52 }]}>
      <Text style={s.marca}>MINHA JORNADA</Text>
      <Aparece>
        <View style={s.resumo}>
          <View style={s.anel}>
            <Text style={s.anelN}>{feitos * 10}%</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.grande}>{feitos} de 10</Text>
            <Text style={estilos.nota}>encontros concluídos</Text>
            <View style={{ marginTop: 10 }}><BarraAnimada pct={feitos * 10} cor={T.cy} fundo={T.elev} /></View>
            <Text style={[estilos.nota, { marginTop: 8 }]}>{dias} dia(s) de desafio praticados</Text>
          </View>
        </View>
      </Aparece>

      <Text style={s.secao}>Trilha dos encontros</Text>
      {ENC.map((e: any, i: number) => {
        const st = estado(e.n);
        const cor = (BLOCOS as any)[e.n] ? (BLOCOS as any)[e.n][1] : T.cy;
        const etapa = (BLOCOS as any)[e.n] ? (BLOCOS as any)[e.n][0] : '';
        const d = ((prog[e.n] && prog[e.n].dias) || []).filter(Boolean).length;
        return (
          <Aparece key={e.n} atraso={Math.min(i, 6) * 50}>
            <Pressable onPress={() => router.push('/encontro/' + e.n)} style={s.linha} accessibilityRole="button">
              <View style={s.trilho}>
                <View style={[s.no, st === 'ok' && { backgroundColor: T.ok, borderColor: T.ok }, st === 'atual' && { borderColor: T.or, backgroundColor: 'rgba(255,106,26,0.18)' }, st === 'disp' && { borderColor: T.cy }]}>
                  <Text style={[s.noT, st === 'ok' && { color: '#07111F' }, st === 'atual' && { color: T.or }]}>{st === 'ok' ? '✓' : e.n}</Text>
                </View>
                {i < 9 && <View style={[s.fio, st === 'ok' && { backgroundColor: T.ok }]} />}
              </View>
              <View style={[s.cartao, st === 'atual' && { borderColor: T.or }, st === 'fut' && { opacity: 0.72 }]}>
                <Text style={[s.etapa, { color: cor }]}>{etapa.toUpperCase()}</Text>
                <Text style={s.titulo} numberOfLines={2}>{e.t}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 6, alignItems: 'center' }}>
                  <View style={[s.selo, st === 'ok' && { backgroundColor: 'rgba(47,208,138,0.15)' }, st === 'atual' && { backgroundColor: 'rgba(255,106,26,0.18)' }]}>
                    <Text style={[s.seloT, st === 'ok' && { color: T.ok }, st === 'atual' && { color: T.or }]}>{ROT[st]}</Text>
                  </View>
                  {d > 0 && <Text style={estilos.nota}>{d}/5 dias</Text>}
                </View>
              </View>
            </Pressable>
          </Aparece>
        );
      })}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  marca: { color: T.cy, fontWeight: '900', letterSpacing: 2, fontSize: 12, marginBottom: 12 },
  resumo: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: T.card, borderRadius: 20, padding: 18, borderWidth: 1, borderColor: T.line },
  anel: { width: 92, height: 92, borderRadius: 46, borderWidth: 8, borderColor: T.cy, alignItems: 'center', justifyContent: 'center' },
  anelN: { color: T.text, fontWeight: '900', fontSize: 22 },
  grande: { color: T.text, fontWeight: '900', fontSize: 26 },
  secao: { color: T.text, fontWeight: '900', fontSize: 17, marginTop: 22, marginBottom: 12 },
  linha: { flexDirection: 'row', gap: 12 },
  trilho: { alignItems: 'center', width: 40 },
  no: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: T.line, backgroundColor: T.card, alignItems: 'center', justifyContent: 'center' },
  noT: { color: T.sub, fontWeight: '900' },
  fio: { width: 3, flex: 1, minHeight: 24, backgroundColor: T.line, marginVertical: 2, borderRadius: 2 },
  cartao: { flex: 1, backgroundColor: T.card, borderRadius: 16, borderWidth: 1, borderColor: T.line, padding: 14, marginBottom: 12 },
  etapa: { fontSize: 11, fontWeight: '900', letterSpacing: 1 },
  titulo: { color: T.text, fontWeight: '800', fontSize: 16, marginTop: 2 },
  selo: { backgroundColor: T.elev, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 10 },
  seloT: { color: T.sub, fontWeight: '800', fontSize: 12 },
});
