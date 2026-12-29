import { Image, type ColorValue } from 'react-native';

import { useAppTheme } from '@/shared/theme/useAppTheme';

const icons = {
  bell: require('../icons/bell.png'),
  wallet: require('../icons/wallet.png'),
  road: require('../icons/road.png'),
  pin: require('../icons/pin.png'),
  arrow: require('../icons/arrow.png'),
  bag: require('../icons/bag.png'),
  clock: require('../icons/clock.png'),
  gear: require('../icons/gear.png'),
  pause: require('../icons/pause.png'),
  stop: require('../icons/stop.png'),
  sound: require('../icons/sound.png'),
  calendar: require('../icons/calendar.png'),
  moon: require('../icons/moon.png'),
  shield: require('../icons/shield.png'),
  fuel: require('../icons/fuel.png'),
  search: require('../icons/search.png'),
  layers: require('../icons/layers.png'),
  home: require('../icons/home.png'),
  drive: require('../icons/drive.png'),
  routes: require('../icons/routes.png'),
  history: require('../icons/history.png'),
  profile: require('../icons/profile.png'),
  check: require('../icons/check.png'),
  error: require('../icons/error.png'),
  empty: require('../icons/empty.png'),
};

export type IconName = keyof typeof icons;

export function Icon({ name, color }: { name: IconName; color?: ColorValue }) {
  const theme = useAppTheme();
  const size = theme.iconSize;
  return (
    <Image
      accessible={false}
      source={icons[name]}
      style={{ width: size, height: size, tintColor: color ?? theme.colors.text }}
    />
  );
}
