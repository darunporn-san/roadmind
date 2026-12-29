import { HomePreview } from '@/shared/components/DesignPreview';
import { Screen } from '@/shared/components/Screen';

export default function HomeScreen() {
  return (
    <Screen tabbed>
      <HomePreview />
    </Screen>
  );
}
