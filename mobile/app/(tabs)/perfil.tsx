import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ENC } from '../../src/content';
import { Ico } from '../../src/lib/icones';
import { api } from '../../src/lib/api';
import { BarraAnimada } from '../../src/lib/anim';
import { escolherAvatar, lerAvatar, removerAvatar } from '../../src/lib/avatar';
import { AvatarView } from '../../src/lib/avatarview';
import { apagarCredenciais, biometriaDisponivel, temCredenciais } from '../../src/lib/biometria';
import { useSessao } from '../../src/lib/sessao';
import { T } from '../../src/lib/tema';
import { estilos } from '../../src/lib/ui';

const PAPEL: Record<string, string> = { aluno: 'Discípulo da JNI', discipulador: 'Discipulador da JNI', admin: 'Administração da JNI' };

function Item({ i, t, d, onPress, cor }: { i: string; t: string; d?: string; onPress: () => void; cor?: string }) {
  return (
    <Pressable onPress={onPress} style={s.item} accessibilityRole="button">
      <View style={{ width: 34, alignItems: 'center' }}><Ico n={i} size={28} /></View>
      <View style={{ flex: 1 }}>
        <Text style={[s.itemT, cor ? { color: cor } : null]}>{t}</Text>
        {!!d && <Text style={estilos.nota}>{d}</Text>}
      </View>
      <Text style={{ color: T.sub, fontSize: 24 }}>›</Text>
    </Pressable>
  );
}

export default function Perfil() {
  const { usuario, caps, sair, discipulador } = useSessao();
  const router = useRouter();
  const [foto, setFoto] = useState<string | null>(null);
  const [feitos, setFeitos] = useState<number | null>(null);
  const [bio, setBio] = useState(false);

  useFocusEffect(useCallback(() => {
    if (!usuario) return;
    lerAvatar(usuario.id).then(setFoto);
    temCredenciais().then(setBio);
    if (caps.curso) api.progressoDe(usuario.id).then(p => setFeitos(ENC.filter((e: any) => p[e.n] && p[e.n].done).length)).catch(() => setFeitos(0));
  }, [usuario, caps.curso]));

  async function trocarFoto() {
    if (!usuario) return;
    const botoes: any[] = [
      { text: 'Escolher da galeria', onPress: async () => { try { const u = await escolherAvatar(usuario.id); if (u) setFoto(u); } catch { Alert.alert('Não foi possível abrir a galeria'); } } },
    ];
    if (foto) botoes.push({ text: 'Remover foto', style: 'destructive', onPress: async () => { await removerAvatar(usuario.id); setFoto(null); } });
    botoes.push({ text: 'Cancelar', style: 'cancel' });
    Alert.alert('Foto de perfil', 'A foto fica guardada neste aparelho.', botoes);
  }

  async function biometria() {
    if (bio) {
      Alert.alert('Entrada com biometria', 'Apagar o acesso guardado neste aparelho?', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Apagar', style: 'destructive', onPress: async () => { await apagarCredenciais(); setBio(false); } },
      ]);
    } else {
      const ok = await biometriaDisponivel();
      Alert.alert('Entrada com biometria', ok ? 'Na próxima vez que você entrar com e-mail e senha, o app oferece guardar o acesso.' : 'Cadastre uma digital, rosto ou PIN nas configurações do celular para usar este recurso.');
    }
  }

  if (!usuario) return null;
  const papel = caps.admin ? 'admin' : usuario.papel;

  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={[estilos.pagina, { paddingTop: 52 }]}>
      <View style={{ alignItems: 'center' }}>
        <Pressable onPress={trocarFoto} accessibilityLabel="Trocar foto de perfil">
          <AvatarView nome={usuario.nome} uri={foto} tamanho={104} />
          <View style={s.editar}><Ico n="camera" size={16} /></View>
        </Pressable>
        <Text style={s.nome}>{usuario.nome}</Text>
        <Text style={s.papel}>{PAPEL[papel] || 'JNI União'}</Text>
        <Text style={estilos.nota}>{usuario.email}</Text>
      </View>

      {caps.curso && feitos !== null && (
        <View style={s.progresso}>
          <View style={estilos.linha}>
            <Text style={s.itemT}>Progresso no discipulado</Text>
            <Text style={{ color: T.cy, fontWeight: '900' }}>{feitos}/10</Text>
          </View>
          <View style={{ marginTop: 10 }}><BarraAnimada pct={feitos * 10} cor={T.or} fundo={T.elev} /></View>
          <Text style={[estilos.nota, { marginTop: 8 }]}>{feitos >= 10 ? 'Jornada concluída. Parabéns!' : 'Continue crescendo: ' + (10 - feitos) + ' encontro(s) para concluir.'}</Text>
        </View>
      )}

      {discipulador && (
        <View style={estilos.card}>
          <Text style={estilos.nota}>SEU DISCIPULADOR</Text>
          <Text style={[estilos.texto, { fontWeight: '800' }]}>{discipulador.nome}</Text>
        </View>
      )}

      <Text style={s.secao}>Minha conta</Text>
      <View style={s.lista}>
        {caps.curso && <Item i="bussolaN" t="Meu histórico" d="Encontros concluídos e dias praticados" onPress={() => router.push('/jornada')} />}
        <Item i="oracao" t="Pedidos de oração" d="Anotações guardadas neste aparelho" onPress={() => router.push('/oracao')} />
        <Item i="🔐" t="Entrar com biometria" d={bio ? 'Ativado neste aparelho' : 'Desativado'} onPress={biometria} />
      </View>

      <Text style={s.secao}>JNI União</Text>
      <View style={s.lista}>
        <Item i="📸" t="Instagram @jniuniaoofc" onPress={() => Linking.openURL('https://www.instagram.com/jniuniaoofc')} />
        <Item i="ℹ️" t="Sobre o Discipulado" d="Juventude Nazarena Internacional · Campinas" onPress={() => Alert.alert('Discipulado JNI União', '10 encontros individuais para uma fé vivida, na tradição wesleyana-nazarena, com ênfase na obra do Espírito Santo.')} />
        <Item i="⎋" t="Sair da conta" cor={T.err} onPress={async () => { await sair(); router.replace('/login'); }} />
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  editar: { position: 'absolute', right: 0, bottom: 0, width: 34, height: 34, borderRadius: 17, backgroundColor: T.bl, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: T.bg },
  nome: { color: T.text, fontSize: 24, fontWeight: '900', marginTop: 12, textAlign: 'center' },
  papel: { color: T.cy, fontWeight: '800', marginTop: 2 },
  progresso: { backgroundColor: '#2A1A12', borderWidth: 1, borderColor: '#5a2e14', borderRadius: 18, padding: 16, marginTop: 20, marginBottom: 12 },
  secao: { color: T.text, fontWeight: '900', fontSize: 17, marginTop: 12, marginBottom: 10 },
  lista: { backgroundColor: T.card, borderRadius: 18, borderWidth: 1, borderColor: T.line, overflow: 'hidden', marginBottom: 8 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 60, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: T.line },
  itemT: { color: T.text, fontWeight: '800', fontSize: 15 },
});
