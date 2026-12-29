import type { BlurViewProps } from 'expo-blur';
import { Pressable, Text, TextInput, View } from 'react-native';

import { messages } from '@/shared/strings';
import { useAppTheme } from '@/shared/theme/useAppTheme';
import { GlassSurface } from './GlassSurface';
import { Icon, type IconName } from './Icon';

export function GlassButton({ label, onPress, icon }: { label: string; onPress?: () => void; icon?: IconName }) {
  const { colors, spacing, typography, glass, touchTarget, dark } = useAppTheme();
  const disabled = !onPress;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: disabled ? colors.disabled : !dark ? colors.primaryPressed : colors.primary,
        opacity: pressed ? 0.95 : 1,
        padding: spacing[2],
        minHeight: touchTarget + spacing[1],
        borderRadius: glass.sheetRadius,
        justifyContent: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[2],
      })}>
      {icon && <Icon name={icon} color={disabled ? colors.textMuted : colors.onPrimary} />}
      <Text style={{
        color: disabled ? colors.textMuted : colors.onPrimary,
        fontSize: typography.body,
        fontWeight: '700',
        textAlign: 'center',
      }}>
        {label}
      </Text>
    </Pressable>
  );
}

type InputProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText?: (value: string) => void;
};

export function GlassInput({ label, placeholder, value, onChangeText, icon }: InputProps & { icon?: IconName }) {
  const { colors, spacing, typography, radius, touchTarget } = useAppTheme();
  return (
    <View style={{ gap: spacing[1] }}>
      {!icon && <Text style={{ color: colors.text, fontSize: typography.label }}>{label}</Text>}
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing[2],
        paddingHorizontal: spacing[2],
        borderRadius: radius.medium,
        backgroundColor: icon ? undefined : onChangeText ? colors.surface : colors.disabled,
      }}>
        {icon && <Icon name={icon} color={colors.textMuted} />}
        <TextInput
          accessibilityLabel={label}
          accessibilityState={{ disabled: !onChangeText }}
          editable={Boolean(onChangeText)}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          value={value}
          onChangeText={onChangeText}
          style={{ flex: 1, minHeight: touchTarget + spacing[1], color: colors.text, fontSize: typography.body }}
        />
      </View>
    </View>
  );
}

export function GlassSearchBar({ blurTarget, ...input }: Pick<InputProps, 'value' | 'onChangeText'> & {
  blurTarget?: BlurViewProps['blurTarget'];
}) {
  const { glass, spacing } = useAppTheme();
  return (
    <GlassSurface blurTarget={blurTarget} style={{ flex: 1, borderRadius: glass.sheetRadius, paddingHorizontal: spacing[1] }}>
      <GlassInput {...input} label={messages.search} placeholder={messages.search} icon="search" />
    </GlassSurface>
  );
}

export function FloatingActionButton({ label, icon, onPress }: {
  label: string;
  icon: IconName;
  onPress: () => void;
}) {
  const { touchTarget, colors } = useAppTheme();
  return (
    <GlassSurface style={{ borderRadius: touchTarget / 2 }}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
        style={{ width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} color={colors.accentText} />
      </Pressable>
    </GlassSurface>
  );
}
