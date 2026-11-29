import AsyncStorage from '@react-native-async-storage/async-storage';
import { Stack } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSessao } from '../src/lib/sessao';
import { T } from '../src/lib/tema';
import { Botao, Vazio, estilos } from '../src/lib/ui';

type Pedido = { id: string; texto: string; ok: boolean };

// Pedidos de oração pessoais, guardados neste aparelho
export default function Oracao() {
  const { usuario } = useSessao();
  const chave = 'oracao:' + (usuario ? usuario.id : '');
  const [lista, setLista] = useState<Pedido[]>([]);
  const [texto, setTexto] = useState('');
  useEffect(() => { AsyncStorage.getItem(chave).then(v => { if (v) setLista(JSON.parse(v)); }).catch(() => {}); }, [chave]);
  const gravar = (l: Pedido[]) => { setLista(l); AsyncStorage.setItem(chave, JSON.stringify(l)).catch(() => {}); };

  return (
    <>
      <Stack.Screen options={{ title: 'Pedidos de oração' }} />
      <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={estilos.pagina} keyboardShouldPersistTaps="handled">
        <View style={estilos.card}>
          <Text style={estilos.texto}>Escreva o que você quer levar a Deus.</Text>
          <TextInput style={[estilos.input, estilos.inputMulti]} multiline value={texto} onChangeText={setTexto} placeholder="Meu pedido de oração…" placeholderTextColor={T.sub} />
          <Botao texto="Adicionar pedido" disabled={!texto.trim()} onPress={() => { gravar([{ id: String(Date.now()), texto: texto.trim(), ok: false }, ...lista]); setTexto(''); }} />
          <Text style={[estilos.nota, { marginTop: 8 }]}>Guardado só neste aparelho. Ninguém mais vê.</Text>
        </View>
        {lista.length === 0 && <Vazio icone="oracao" titulo="Nenhum pedido ainda" texto="Quando você adicionar, ele aparece aqui para marcar como respondido." />}
        {lista.map(p => (
          <View key={p.id} style={[estilos.card, p.ok && { borderColor: T.ok }]}>
            <Text style={[estilos.texto, p.ok && { opacity: 0.7, textDecorationLine: 'line-through' }]}>{p.texto}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Pressable style={[estilos.chip, { marginBottom: 0 }, p.ok && estilos.chipOn]} onPress={() => gravar(lista.map(x => x.id === p.id ? { ...x, ok: !x.ok } : x))}>
                <Text style={[estilos.chipTexto, p.ok && estilos.chipTextoOn]}>{p.ok ? '✓ Respondido' : 'Marcar respondido'}</Text>
              </Pressable>
              <Pressable style={[estilos.chip, { marginBottom: 0 }]} onPress={() => gravar(lista.filter(x => x.id !== p.id))}>
                <Text style={[estilos.chipTexto, { color: T.err }]}>Apagar</Text>
              </Pressable>
            </View>
          </View>
        ))}
      </ScrollView>
    </>
  );
}
