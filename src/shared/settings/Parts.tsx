import { useRouter } from 'expo-router';
import { type PropsWithChildren, type ReactNode } from 'react';
import { Image, Pressable, Switch, Text, View } from 'react-native';
import { Icon, type IconName } from '../components/Icon';
import { AppText, row } from '../components/PreviewParts';
import { Page } from '../intelligence/Parts';
import { useAppTheme } from '../theme/useAppTheme';

const center = { alignItems: 'center', justifyContent: 'center' } as const;

export function SettingsPage({ title, children }: PropsWithChildren<{ title: string }>) {
  const router = useRouter();
  const { colors, dark } = useAppTheme();
  const header = <View style={{ ...row, minHeight: 48 }}>
    <Pressable accessibilityLabel="ย้อนกลับ" accessibilityRole="button" onPress={() => router.back()}
      style={{ ...center, width: 48, height: 48 }}>
      <Text style={{ fontSize: 32, color: colors.text }}>‹</Text>
    </Pressable>
    <Text style={{ flex: 1, textAlign: 'center', fontSize: 21, fontWeight: '700', color: colors.text }}>{title}</Text>
    <View style={{ width: 48 }} />
  </View>;
  const backdrop = <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, height: 340 }}>
    <Image source={dark ? require('../icons/map-dark.png') : require('../icons/map-light.png')}
      style={{ width: '100%', height: '100%', opacity: 0.28 }} />
    <View style={{ position: 'absolute', width: '100%', height: '100%',
      backgroundImage: 'linear-gradient(180deg, ' + colors.primary + '35, ' + colors.background + ')' }} />
  </View>;
  return <Page active="profile" title={title} header={header} backdrop={backdrop}>{children}</Page>;
}

export function Badge({ icon, waves }: { icon: IconName; waves?: boolean }) {
  const { colors } = useAppTheme();
  const bars = [6, 16, 28, 44, 20, 54, 30, 16, 8];
  const wave = (heights: number[]) => <View style={{ ...row, gap: 5 }}>
    {heights.map((height, index) => <View key={index}
      style={{ width: 4, height, borderRadius: 4, backgroundColor: colors.primary, opacity: 0.45 }} />)}
  </View>;
  return <View style={{ ...row, justifyContent: 'center', height: 88 }}>
    {waves && wave(bars)}
    <View style={{ ...center, width: 78, height: 78, borderRadius: 40, backgroundColor: colors.primaryPressed,
      borderWidth: 4, borderColor: colors.surface, elevation: 4 }}>
      <View style={{ transform: [{ scale: 1.35 }] }}><Icon name={icon} color={colors.drivingText} /></View>
    </View>
    {waves && wave([...bars].reverse())}
  </View>;
}

type SettingRowProps = {
  icon: IconName;
  title: string;
  detail?: string;
  value?: boolean;
  onToggle?: (value: boolean) => void;
  onPress?: () => void;
  danger?: boolean;
  right?: ReactNode;
  last?: boolean;
};

export function SettingRow({ icon, title, detail, value, onToggle, onPress, danger, right, last }: SettingRowProps) {
  const { colors } = useAppTheme();
  const color = danger ? colors.dangerText : colors.text;
  return <Pressable accessibilityRole={onToggle ? 'switch' : onPress ? 'button' : undefined}
    accessibilityState={onToggle ? { checked: value } : undefined}
    onPress={onToggle ? () => onToggle(!value) : onPress}
    style={{ ...row, minHeight: 62, paddingHorizontal: 8, paddingVertical: 4, gap: 14,
      borderBottomWidth: last ? 0 : 1, borderColor: colors.border }}>
    <Icon name={icon} color={color} />
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 17, color, fontWeight: '700' }}>{title}</Text>
      {detail && <AppText muted size="label">{detail}</AppText>}
    </View>
    {right}
    {onToggle && <Switch value={value} onValueChange={onToggle} accessibilityLabel={title}
      style={{ transform: [{ scale: 1.32 }], marginHorizontal: 6 }}
      thumbColor={colors.drivingText} trackColor={{ false: colors.border, true: colors.primary }} />}
    {onPress && <AppText size="heading">›</AppText>}
  </Pressable>;
}
