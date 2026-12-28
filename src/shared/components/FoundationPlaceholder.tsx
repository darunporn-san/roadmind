import { StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/shared/theme/useAppTheme';

type FoundationPlaceholderProps = {
  title: string;
  description: string;
};

export function FoundationPlaceholder({ title, description }: FoundationPlaceholderProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      <Text
        accessibilityRole="header"
        style={[styles.title, { color: theme.colors.text, fontSize: theme.typography.title }]}>
        {title}
      </Text>
      <Text
        style={[
          styles.description,
          {
            color: theme.colors.textMuted,
            fontSize: theme.typography.body,
            marginTop: theme.spacing[2],
          },
        ]}>
        {description}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontWeight: '700',
  },
  description: {
    lineHeight: 25,
  },
});