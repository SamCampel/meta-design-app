import { useState } from 'react';
import { View } from 'react-native';
import { ProfileForm } from '../../components/ProfileForm';
import { Button, Card, H2, Muted, Screen } from '../../components/ui';
import { useData } from '../../lib/data';

export default function ProfileScreen() {
  const d = useData();
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  if (!d.profile) return null;

  return (
    <Screen title="Perfil">
      <Card>
        <H2>Você e sua meta</H2>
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
        <H2>Conta</H2>
        <Muted style={{ marginBottom: 12 }}>Conectado como {d.session?.user.email}</Muted>
        <View style={{ gap: 8 }}>
          <Button label="Sair" ghost onPress={d.signOut} />
          {confirm ? (
            <>
              <Muted>Isso apaga sua conta e todos os seus dados para sempre. Não dá para desfazer.</Muted>
              <Button label="Sim, apagar minha conta" danger onPress={d.deleteAccount} />
              <Button label="Cancelar" ghost onPress={() => setConfirm(false)} />
            </>
          ) : (
            <Button label="Apagar conta" ghost onPress={() => setConfirm(true)} />
          )}
        </View>
      </Card>
    </Screen>
  );
}
