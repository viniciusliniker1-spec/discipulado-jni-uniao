import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { BLOCOS, ENC, linkVersiculo } from '../../src/content';
import { T } from '../../src/lib/tema';

function Sec({ t }: { t: string }) {
  return (
    <View style={s.sec}>
      <Text style={s.secChev}>»</Text>
      <Text style={s.secTitulo}>{t}</Text>
    </View>
  );
}

function Lista({ itens, cor }: { itens: string[]; cor: string }) {
  return (
    <View>
      {itens.map((x, i) => (
        <View key={i} style={s.passo}>
          <View style={[s.bola, { backgroundColor: cor }]}><Text style={s.bolaT}>{i + 1}</Text></View>
          <Text style={[s.texto, { flex: 1 }]}>{x}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Conduzir() {
  const { n: nStr } = useLocalSearchParams<{ n: string }>();
  const n = Number(nStr);
  const router = useRouter();
  const e: any = ENC[n - 1];
  if (!e) return null;
  const d = e.disc;
  const cor = (BLOCOS as any)[n] ? (BLOCOS as any)[n][1] : T.cy;
  const bloco = (BLOCOS as any)[n] ? (BLOCOS as any)[n][0] : '';
  return (
    <>
      <Stack.Screen options={{ title: 'Como conduzir ' + n }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }}>
        <View style={[s.pilula, { backgroundColor: cor }]}><Text style={s.pilulaT}>Encontro {n} · {bloco}</Text></View>
        <View style={s.capa}>
          <Text style={[s.capaNum, { color: cor }]}>{n}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.capaTitulo}>{e.t}</Text>
            <Text style={s.capaSub}>{e.s}</Text>
          </View>
        </View>

        <Sec t="Como conduzir" />
        <View style={s.conduzir}>
          <Text style={s.conduzirT}>PASSO A PASSO NA CONVERSA</Text>
          <Lista itens={d.conduzir} cor={T.bl} />
        </View>

        <View style={s.dinamica}>
          <Text style={s.dinamicaT}>DINÂMICA: {String(d.dinamica.nome).toUpperCase()}</Text>
          <View style={s.tempo}><Text style={s.tempoT}>⏱ {d.dinamica.tempo}</Text></View>
          <Lista itens={d.dinamica.passos} cor={T.or} />
        </View>

        <View style={s.vida}>
          <Text style={s.vidaT}>VIDA NA VIDA</Text>
          <Text style={s.texto}>{d.vida}</Text>
        </View>

        <View style={s.espirito}>
          <Text style={s.espiritoT}>PONTO DE ATENÇÃO: DEPENDÊNCIA DO ESPÍRITO</Text>
          <Text style={s.texto}>{e.es} Ore para que o próprio Espírito conduza a conversa e a vida do jovem, e não apenas o seu esforço.</Text>
        </View>

        <Sec t="Conteúdo que o jovem vê" />
        <Text style={s.dica}>Modelo do encontro, sem respostas de ninguém.</Text>

        <View style={s.card}>
          <Text style={s.negrito}>Textos bíblicos</Text>
          <View style={{ marginTop: 10 }}>
            {e.txt.map((r: string) => (
              <Pressable key={r} onPress={() => Linking.openURL(linkVersiculo(r))} style={s.verso}>
                <Text style={s.versoT}>{r}  <Text style={{ fontSize: 12 }}>NVI ↗</Text></Text>
              </Pressable>
            ))}
          </View>
          <View style={s.obs}><Text style={s.italico}><Text style={{ fontWeight: '800', fontStyle: 'normal' }}>Pergunta de observação: </Text>{e.obs}</Text></View>
        </View>

        <View style={s.nucleo}>
          <Text style={s.nucleoT}>NÚCLEO TEOLÓGICO</Text>
          <Text style={s.nucleoP}>{e.nuc}</Text>
        </View>
        <View style={s.naz}>
          <Text style={s.nazT}>CONEXÃO COM A DOUTRINA NAZARENA</Text>
          <Text style={s.texto}>{e.naz}</Text>
        </View>

        <View style={s.card}>
          <Text style={s.negrito}>Perguntas para a conversa</Text>
          <Lista itens={e.perg} cor={T.cy} />
          <View style={s.abrir}>
            <Text style={s.negrito}>Para abrir a conversa:</Text>
            <Text style={s.italico}>{e.abrir}</Text>
          </View>
        </View>

        <View style={s.desafio}>
          <Text style={s.desafioT}>DESAFIO DA SEMANA</Text>
          <Text style={s.desafioP}>{e.des}</Text>
        </View>

        <Sec t="Mensagem de meio de semana" />
        <View style={s.card}>
          <Text style={s.italico}>“{e.msg}”</Text>
          <Pressable style={s.enviar} onPress={() => { Share.share({ message: e.msg }).catch(() => {}); }}>
            <Text style={s.enviarT}>Copiar ou enviar mensagem</Text>
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          {n > 1 && <Pressable style={[s.fraco, { flex: 1 }]} onPress={() => router.replace('/conduzir/' + (n - 1))}><Text style={s.fracoT}>← Anterior</Text></Pressable>}
          {n < 10 && <Pressable style={[s.fraco, { flex: 1 }]} onPress={() => router.replace('/conduzir/' + (n + 1))}><Text style={s.fracoT}>Próximo →</Text></Pressable>}
        </View>
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  pilula: { alignSelf: 'flex-start', borderRadius: 99, paddingVertical: 4, paddingHorizontal: 14, marginBottom: 10 },
  pilulaTexto: { color: '#07111F', fontWeight: '900', fontSize: 12 },
  pilulaT: { color: '#07111F', fontWeight: '900', fontSize: 12 },
  capa: { backgroundColor: T.card, borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: T.line },
  capaNum: { fontSize: 56, fontWeight: '900' },
  capaTitulo: { color: T.text, fontSize: 22, fontWeight: '900' },
  capaSub: { color: T.sub, marginTop: 6, lineHeight: 20 },
  sec: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 26, marginBottom: 10 },
  secChev: { color: T.cy, fontSize: 26, fontWeight: '900', transform: [{ rotate: '-90deg' }], width: 22, textAlign: 'center' },
  secTitulo: { color: T.text, fontSize: 19, fontWeight: '900', flex: 1 },
  card: { backgroundColor: T.card, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: T.line },
  texto: { fontSize: 15, lineHeight: 23, color: T.text },
  negrito: { fontWeight: '800', color: T.text, fontSize: 15 },
  negritoG: { fontWeight: '800', color: T.text, fontSize: 16, lineHeight: 23 },
  dica: { fontSize: 13, color: T.sub, lineHeight: 19, marginTop: 4 },
  italico: { fontStyle: 'italic', fontSize: 15, lineHeight: 23, color: T.text, marginTop: 4 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: T.line, backgroundColor: T.elev, marginTop: 8 },
  checkOn: { backgroundColor: '#0E3550', borderColor: T.cy },
  caixa: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: T.sub, alignItems: 'center', justifyContent: 'center' },
  caixaOn: { backgroundColor: T.cy, borderColor: T.cy },
  visto: { color: '#07111F', fontWeight: '900', fontSize: 14 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: T.sub, alignItems: 'center', justifyContent: 'center' },
  radioPonto: { width: 12, height: 12, borderRadius: 6 },
  quizOk: { backgroundColor: '#0F3A2A', borderColor: T.ok },
  quizErro: { backgroundColor: '#3A1A22', borderColor: T.mar },
  abrir: { backgroundColor: T.elev, borderLeftWidth: 4, borderLeftColor: T.cy, borderRadius: 12, padding: 14, marginTop: 14 },
  verso: { backgroundColor: T.cy, borderRadius: 99, minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, alignSelf: 'flex-start', marginBottom: 8 },
  versoOn: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.cy },
  versoTexto: { color: '#07111F', fontWeight: '900', fontSize: 15 },
  versoT: { color: '#07111F', fontWeight: '900', fontSize: 15 },
  obs: { backgroundColor: '#0E2A55', borderLeftWidth: 4, borderLeftColor: T.bl, borderRadius: 12, padding: 14, marginTop: 8 },
  espirito: { backgroundColor: '#2A1A12', borderWidth: 1, borderColor: '#5A2E14', borderLeftWidth: 6, borderLeftColor: T.or, borderRadius: 18, padding: 16, marginBottom: 12 },
  espiritoT: { color: T.or, fontWeight: '900', fontSize: 14, marginBottom: 6, letterSpacing: 0.3 },
  nucleo: { backgroundColor: T.elev, borderLeftWidth: 6, borderLeftColor: T.cy, borderRadius: 18, padding: 18, marginBottom: 12 },
  nucleoT: { color: T.cy, fontWeight: '900', fontSize: 14, marginBottom: 8 },
  nucleoP: { color: T.text, fontSize: 17, fontWeight: '600', lineHeight: 26 },
  naz: { backgroundColor: '#2A1620', borderLeftWidth: 6, borderLeftColor: T.mar, borderRadius: 18, padding: 18, marginBottom: 12 },
  nazT: { color: T.mar, fontWeight: '900', fontSize: 14, marginBottom: 6 },
  detalhe: { backgroundColor: T.card, borderWidth: 1, borderStyle: 'dashed', borderColor: T.line, borderRadius: 14, padding: 14, minHeight: 52, justifyContent: 'center', marginBottom: 12 },
  detalheT: { color: T.cy, fontWeight: '800', fontSize: 15 },
  area: { borderWidth: 1, borderColor: T.line, borderRadius: 14, padding: 14, minHeight: 110, textAlignVertical: 'top', fontSize: 16, lineHeight: 23, backgroundColor: T.elev, color: T.text, marginTop: 8 },
  campo: { borderWidth: 1, borderColor: T.line, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, backgroundColor: T.elev, color: T.text, marginTop: 4, minHeight: 48 },
  desafio: { backgroundColor: T.bl, borderRadius: 18, padding: 20, marginBottom: 12 },
  desafioT: { color: '#CFE0FF', fontWeight: '900', fontSize: 14, marginBottom: 8 },
  desafioP: { color: '#fff', fontSize: 17, fontWeight: '600', lineHeight: 26 },
  dia: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 14, borderWidth: 2, borderColor: T.line, backgroundColor: T.elev },
  diaOn: { backgroundColor: T.bl, borderColor: T.bl },
  diaT: { fontWeight: '800', color: T.text },
  fraco: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.line, borderRadius: 14, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, alignItems: 'center', marginTop: 10 },
  fracoT: { color: T.text, fontWeight: '700' },
  concluir: { backgroundColor: T.or, borderRadius: 16, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  concluirOk: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.ok },
  concluirT: { color: '#fff', fontWeight: '900', fontSize: 16 },
  conduzir: { backgroundColor: '#0E2A55', borderLeftWidth: 6, borderLeftColor: T.bl, borderRadius: 18, padding: 18, marginBottom: 12 },
  conduzirT: { color: '#8FB4FF', fontWeight: '900', fontSize: 14 },
  dinamica: { backgroundColor: '#2A1A12', borderLeftWidth: 6, borderLeftColor: T.or, borderRadius: 18, padding: 18, marginBottom: 12 },
  dinamicaT: { color: T.or, fontWeight: '900', fontSize: 14 },
  tempo: { alignSelf: 'flex-start', backgroundColor: T.or, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 12, marginTop: 8 },
  tempoT: { color: '#fff', fontWeight: '800', fontSize: 12 },
  vida: { backgroundColor: '#0C2A36', borderLeftWidth: 6, borderLeftColor: T.cy, borderRadius: 18, padding: 18, marginBottom: 12 },
  vidaT: { color: T.cy, fontWeight: '900', fontSize: 14, marginBottom: 6 },
  passo: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 12 },
  bola: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  bolaT: { color: '#fff', fontWeight: '900', fontSize: 13 },
  enviar: { backgroundColor: T.bl, borderRadius: 14, minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  enviarT: { color: '#fff', fontWeight: '800' },
  titAcordeao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
