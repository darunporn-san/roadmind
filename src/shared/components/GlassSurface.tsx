import { BlurView, type BlurViewProps } from 'expo-blur';
import { createContext, useContext, useState, type PropsWithChildren } from 'react';
import { Platform, StyleSheet, View, type ViewStyle } from 'react-native';

import { useAppTheme } from '@/shared/theme/useAppTheme';

export const GlassMode = createContext({
  opaque: false,
  toggle: () => {},
});

export function GlassProvider({ children, initialOpaque = false }: PropsWithChildren<{ initialOpaque?: boolean }>) {
  const [opaque, setOpaque] = useState(initialOpaque);
  return (
    <GlassMode.Provider value={{ opaque, toggle: () => setOpaque(value => !value) }}>
      {children}
    </GlassMode.Provider>
  );
}

function alpha(hex: string, opacity: number) {
  return hex + Math.round(opacity * 255).toString(16).padStart(2, '0');
}

type Variant = 'glassLight' | 'glassDark' | 'glassElevated' | 'glassOverlay' | 'glassNavigation' | 'glassBottomSheet' | 'glassFallback';

export function useGlassStyle(driving = false, variant?: Variant): ViewStyle {
  const { colors, glass, dark } = useAppTheme();
  const { opaque } = useContext(GlassMode);
  const opacity = driving ? glass.drivingOpacity : glass[variant ?? (dark ? 'glassDark' : 'glassLight')];
  return {
    backgroundColor: opaque ? colors.surface : alpha(colors.surface, opacity),
    borderColor: alpha(colors.border, glass.borderOpacity),
    borderWidth: glass.borderWidth,
    borderRadius: glass.cardRadius,
    elevation: glass.elevation,
    ...glass.shadow,
  };
}

type Props = PropsWithChildren<{
  style?: ViewStyle;
  driving?: boolean;
  variant?: Variant;
  blurTarget?: BlurViewProps['blurTarget'];
}>;

export function GlassSurface({ children, style, driving = false, blurTarget, variant }: Props) {
  const { colors, glass, dark } = useAppTheme();
  const { opaque } = useContext(GlassMode);
  const surface = useGlassStyle(driving, variant);
  const radius = style?.borderRadius ?? surface.borderRadius;
  const blur = blurTarget && variant !== 'glassFallback' && !opaque && !driving && Platform.OS === 'android' && Platform.Version >= 31;
  return (
    <View style={[surface, style]}>
      {blur && (
        <BlurView
          pointerEvents="none"
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={glass.blurIntensity}
          tint={dark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: 'hidden' }]}
        />
      )}
      {blur && dark && (
        <View pointerEvents="none" style={[StyleSheet.absoluteFill, {
          borderRadius: radius,
          backgroundColor: alpha(colors.surface, glass.darkBlurTint),
        }]} />
      )}
      {children}
    </View>
  );
}
