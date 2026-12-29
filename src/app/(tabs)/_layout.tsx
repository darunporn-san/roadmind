import { Tabs } from 'expo-router';
import { useTabStyle } from '@/shared/components/TabStyle';

import { Icon } from '@/shared/components/Icon';
import { tabs } from '@/shared/strings';

export default function TabLayout() {
  const options = useTabStyle();
  return (
    <Tabs
      safeAreaInsets={{ bottom: 0 }}
      screenOptions={{
        headerShown: false,
        ...options,
      }}>
      {Object.entries(tabs).map(([name, tab]) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: tab.title,
            tabBarAccessibilityLabel: tab.title,
            tabBarIcon: ({ color }) => <Icon name={tab.icon} color={color} />,
          }}
        />
      ))}
    </Tabs>
  );
}
