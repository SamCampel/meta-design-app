import { Card, Screen } from '../components/ui';
import { monthOptions, ProfileForm } from '../components/ProfileForm';
import { APP_COLORS } from '../lib/constants';
import { useData } from '../lib/data';

export default function Onboarding() {
  const { createProfile, session } = useData();
  const first = monthOptions()[3].value;
  const googleName = (session?.user.user_metadata?.full_name as string | undefined)?.split(' ')[0] ?? '';
  return (
    <Screen title="Bora montar sua meta" subtitle="Seu planner de designer para chegar no valor que você quer, no mês que escolher.">
      <Card>
        <ProfileForm
          initial={{ name: googleName, color: APP_COLORS[0], goal: 5000, goal_month: first }}
          submitLabel="Começar"
          onSubmit={createProfile}
        />
      </Card>
    </Screen>
  );
}
