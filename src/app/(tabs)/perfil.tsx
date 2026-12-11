import { useState } from 'react';
import { Text, View } from 'react-native';
import { ProfileForm } from '../../components/ProfileForm';
import { Button, Card, F, Muted, Screen, SectionHead, useTheme } from '../../components/ui';
import { useData } from '../../lib/data';

export default function ProfileScreen() {
  const t = useTheme();
  const d = useData();
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!d.profile) return null;

  return (
    <Screen title="Perfil">
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <View style={{ width: 52, height: 52, borderRadius: 52, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={[F.semibold, { color: t.onAccent, fontSize: 20 }]}>{d.profile.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[F.semibold, { color: t.ink, fontSize: 18 }]}>{d.profile.name}</Text>
            <Muted>{d.session?.user.email}</Muted>
          </View>
        </View>
        <SectionHead title="Você e sua meta" />
        <ProfileForm
          initial={d.profile}
          submitLabel={saved ? 'Salvo ✓' : 'Salvar'}
          onSubmit={async (v) => {
            await d.updateProfile(v);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
          }}
        />
      </Card>

      <Card>
        <SectionHead title="Conta" />
        <View style={{ gap: 8 }}>
          <Button label="Sair" onPress={d.signOut} />
          {confirm ? (
            <View style={{ gap: 8, marginTop: 8, padding: 14, borderRadius: 20, backgroundColor: t.soft }}>
              <Muted>Isso apaga sua conta e todos os seus dados para sempre. Não dá para desfazer.</Muted>
              <Button label="Sim, apagar minha conta" danger onPress={d.deleteAccount} />
              <Button label="Cancelar" ghost onPress={() => setConfirm(false)} />
            </View>
          ) : (
            <Button label="Apagar conta" ghost onPress={() => setConfirm(true)} />
          )}
        </View>
      </Card>
    </Screen>
  );
}
