import { Card, Screen } from '../components/ui';
import { monthOptions, ProfileForm } from '../components/ProfileForm';
import { BRAND } from '../lib/constants';
import { useData } from '../lib/data';

export default function Onboarding() {
  const { createProfile, session } = useData();
  const first = monthOptions()[3].value;
  // o Google manda full_name; outros provedores podem mandar só name
  const meta = session?.user.user_metadata;
  const googleName = ((meta?.full_name ?? meta?.name) as string | undefined)?.split(' ')[0] ?? '';
  return (
    <Screen title="Bora montar sua meta" subtitle="Seu planner para chegar no valor que você quer, no mês que escolher. Feito para designers, serve para qualquer profissional.">
      <Card>
        <ProfileForm
          initial={{ name: googleName, color: BRAND, goal: 5000, goal_month: first, profession: 'design' }}
          submitLabel="Começar"
          onSubmit={createProfile}
        />
      </Card>
    </Screen>
  );
}
