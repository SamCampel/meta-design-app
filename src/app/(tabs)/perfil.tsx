import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { ProfileForm } from '../../components/ProfileForm';
import { Avatar, Button, Card, F, Muted, Screen, SectionHead, Segmented, useTheme } from '../../components/ui';
import { useData } from '../../lib/data';
import { ThemeMode, usePrefs } from '../../lib/prefs';

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: 'auto', label: 'Automático' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

export default function ProfileScreen() {
  const t = useTheme();
  const d = useData();
  const prefs = usePrefs();
  const [saved, setSaved] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [restored, setRestored] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  // muda a chave do formulário para ele recarregar os valores depois de restaurar
  const [formKey, setFormKey] = useState(0);
  if (!d.profile) return null;

  async function pickPhoto() {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.6 });
    if (r.canceled || !r.assets?.length) return;
    const a = r.assets[0];
    setPhotoBusy(true);
    await d.uploadAvatar({ uri: a.uri, mimeType: a.mimeType, fileSize: a.fileSize, file: a.file });
    setPhotoBusy(false);
  }

  async function removePhoto() {
    setPhotoBusy(true);
    await d.removeAvatar();
    setPhotoBusy(false);
  }

  async function restore() {
    await d.restoreDefaults();
    prefs.setThemeMode('auto');
    setConfirmRestore(false);
    setFormKey((k) => k + 1);
    setRestored(true);
    setTimeout(() => setRestored(false), 2500);
  }

  return (
    <Screen title="Perfil">
      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 }}>
          <Avatar size={64} />
          <View style={{ flex: 1 }}>
            <Text style={[F.semibold, { color: t.ink, fontSize: 18 }]}>{d.profile.name}</Text>
            <Muted>{d.session?.user.email}</Muted>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
          <Button label={d.profile.avatar_path ? 'Trocar foto' : 'Adicionar foto'} small onPress={pickPhoto} loading={photoBusy} />
          {d.profile.avatar_path && !photoBusy ? <Button label="Remover foto" small ghost onPress={removePhoto} /> : null}
        </View>
        <SectionHead title="Você e sua meta" />
        <ProfileForm
          key={formKey}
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
        <SectionHead title="Aparência" />
        <Segmented value={prefs.themeMode} onChange={(v) => prefs.setThemeMode(v as ThemeMode)} options={THEME_OPTIONS} />
        <Muted style={{ marginTop: 10 }}>Automático segue o tema do celular ou do navegador. Vale só para este aparelho.</Muted>
      </Card>

      <Card>
        <SectionHead title="Restaurar padrões" />
        {confirmRestore ? (
          <View style={{ gap: 8, padding: 14, borderRadius: 20, backgroundColor: t.soft }}>
            <Muted>
              Volta a cor de destaque e a aparência para o padrão e recoloca os hábitos sugeridos que você removeu. Seus serviços, tarefas, ideias e
              hábitos atuais continuam como estão.
            </Muted>
            <Button label="Sim, restaurar" accent onPress={restore} />
            <Button label="Cancelar" ghost onPress={() => setConfirmRestore(false)} />
          </View>
        ) : (
          <View style={{ gap: 8 }}>
            <Muted>Cor, aparência e hábitos sugeridos como no primeiro dia. Nada é apagado.</Muted>
            <Button label={restored ? 'Padrões restaurados ✓' : 'Restaurar padrões'} ghost onPress={() => setConfirmRestore(true)} />
          </View>
        )}
      </Card>

      <Card>
        <SectionHead title="Conta" />
        <View style={{ gap: 8 }}>
          <Button label="Sair" onPress={d.signOut} />
          {confirm ? (
            <View style={{ gap: 8, marginTop: 8, padding: 14, borderRadius: 20, backgroundColor: t.soft }}>
              <Muted>Isso apaga sua conta, sua foto e todos os seus dados para sempre. Não dá para desfazer.</Muted>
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
