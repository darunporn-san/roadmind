import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icon';
import { AppText, row, spread } from '../components/PreviewParts';
import { GlassBottomSheet, SpeedIndicator } from '../components/Surfaces';
import { useAppTheme } from '../theme/useAppTheme';
import { activePath } from './fixtures';
import { MapLabel, MockMap, Page } from './Parts';
import { useTrip } from './TripState';
import { GlassButton } from '../components/Controls';

export function ActiveTrip() {
  const { colors } = useAppTheme();
  const trip = useTrip();
  const router = useRouter();
  const stopped = trip.state === 'stopped';
  const status = stopped ? 'จบการเดินทาง' : trip.running ? 'กำลังบันทึกการเดินทาง' : 'หยุดชั่วคราว';
  return (
    <Page title="การเดินทางปัจจุบัน" active="drive">
      <GlassSurface style={{ ...spread, padding: 10 }}>
        <View style={row}>
          <View style={{ width: 10, height: 10, borderRadius: 5,
            backgroundColor: trip.running ? colors.familiar : colors.unknownRoad }} />
          <AppText size="label">{status}</AppText>
        </View>
        <AppText size="card">{trip.duration}</AppText>
      </GlassSurface>
      <View style={{ backgroundColor: colors.drivingPanel, borderRadius: 18, padding: 14, ...row }}>
        <Icon name="arrow" color={colors.drivingText} />
        <View>
          <Text style={{ color: colors.drivingText, fontWeight: '700', fontSize: 19 }}>{trip.live ? trip.status : 'ถนนสุขาภิบาล 5'}</Text>
          <Text style={{ color: colors.drivingText }}>{trip.live ? status : 'GPS จำลอง · ' + status}</Text>
        </View>
      </View>
      <MockMap height={300} paths={stopped || trip.live ? [] : [{ color: colors.activeRoute, points: activePath }]}
        marker={stopped || trip.live ? undefined : activePath.at(-1)} controls>
        <MapLabel>เส้นทางจำลอง</MapLabel>
      </MockMap>
      <GlassBottomSheet>
        <View style={spread}>
          <SpeedIndicator speed={trip.speed} />
          <View style={{ flex: 1, gap: 12 }}>
            <View style={row}><Icon name="routes" /><AppText size="heading">{trip.distance}</AppText></View>
            <View style={row}><Icon name="clock" /><AppText size="heading">{trip.duration}</AppText></View>
            <View style={row}><Icon name="road" /><AppText>{trip.live ? 'รอข้อมูลถนน' : 'สุขาภิบาล 5'}</AppText></View>
          </View>
        </View>
      </GlassBottomSheet>
      <View style={row}>
        <Pressable accessibilityRole="button" onPress={trip.toggle} style={{ flex: 1 }}>
          <GlassSurface style={{ ...row, justifyContent: 'center', minHeight: 52, borderRadius: 26 }}>
            <Icon name={trip.running ? 'pause' : 'arrow'} />
            <AppText>{trip.action}</AppText>
          </GlassSurface>
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => {
          const target = trip.stop();
          if (target) router.push(target);
        }} disabled={stopped}
          style={{ ...row, flex: 1, minHeight: 52, backgroundColor: stopped ? colors.disabled : colors.danger,
            justifyContent: 'center', borderRadius: 26 }}>
          <Icon name="stop" color={colors.drivingText} />
          <Text style={{ color: colors.drivingText, fontWeight: '700' }}>จบการเดินทาง</Text>
        </Pressable>
      </View>
      {trip.live && <GlassButton label="ยกเลิกการเดินทาง" onPress={trip.cancel} />}
    </Page>
  );
}
