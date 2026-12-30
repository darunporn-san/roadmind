import { useSettings } from '../settings/state';
import { useState } from 'react';
import { View } from 'react-native';
import { Filters } from '../components/DesignPreview';
import { Icon } from '../components/Icon';
import { AppText, MapLines, SurfaceCard, row, spread } from '../components/PreviewParts';
import { GlassCard } from '../components/Surfaces';
import { useAppTheme } from '../theme/useAppTheme';
import { dateLabel, expenses, fuelCost, money, type MapPoint } from './fixtures';
import { Page } from './Parts';

export function arc(start: number, end: number): MapPoint[] {
  const steps = Math.ceil((end - start) * 48);
  return Array.from({ length: steps + 1 }, (_, index) => {
    const angle = (start + (end - start) * index / steps) * Math.PI * 2;
    return [50 + 44 * Math.sin(angle), 50 - 44 * Math.cos(angle)];
  });
}

export function Expenses() {
  const { colors } = useAppTheme();
  const [period, setPeriod] = useState(0);
  const { vehicle } = useSettings().settings;
  const data = expenses(period, vehicle);
  const fuelShare = data.fuel / data.total;
  return (
    <Page title="ค่าเดินทาง" subtitle="ธันวาคม 2569" active="history">
      <Filters labels={['เดือนนี้', '7 วันล่าสุด', 'วันนี้']} active={period} onChange={setPeriod} />
      <GlassCard>
        <View style={spread}>
          <View>
            <AppText muted>ค่าเดินทางทั้งหมดโดยประมาณ</AppText>
            <AppText size="display">{money(data.total)}</AppText>
            <AppText muted>ระยะทาง {data.distance} กม.</AppText>
          </View>
          <Icon name="fuel" color={colors.accentText} />
        </View>
      </GlassCard>
      <SurfaceCard>
        <View style={row}>
          <View style={{ width: 120, height: 120, alignItems: 'center', justifyContent: 'center' }}>
            <MapLines weight={12} paths={[
              { color: colors.familiar, points: arc(0, fuelShare) },
              { color: colors.primary, points: arc(fuelShare, 1) },
            ]} />
            <AppText size="card">{Math.round(fuelShare * 100)}%</AppText>
            <AppText size="label">ค่าน้ำมัน</AppText>
          </View>
          <View style={{ flex: 1, gap: 12 }}>
            {([['ค่าน้ำมัน', data.fuel, colors.familiar], ['ค่าทางด่วน', data.toll, colors.primary]] as const).map(([label, amount, color]) =>
              <View key={label} style={spread}>
                <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color }} />
                <AppText size="label">{label}</AppText>
                <AppText size="label">{money(amount)}</AppText>
              </View>)}
            <AppText size="label" muted>ยังไม่มีค่าใช้จ่ายที่ยืนยันแล้ว</AppText>
          </View>
        </View>
      </SurfaceCard>
      <GlassCard>
        <AppText size="card">แนวโน้มรายสัปดาห์</AppText>
        <View style={spread}>
          {data.weeks.map((amount, i) =>
            <View key={i} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
              <View style={{ height: 72, width: '75%', justifyContent: 'flex-end' }}>
                <View style={{ height: amount / Math.max(...data.weeks) * 72, backgroundColor: colors.primary,
                  opacity: 0.7, borderTopLeftRadius: 6, borderTopRightRadius: 6 }} />
              </View>
              <AppText size="label">W{i + 1}</AppText>
              <AppText size="label">{money(Math.round(amount))}</AppText>
            </View>)}
        </View>
      </GlassCard>
      <SurfaceCard>
        <View style={row}>
          <Icon name="fuel" color={colors.familiar} />
          <View style={{ flex: 1 }}>
            <AppText size="card">ประมาณการค่าน้ำมัน</AppText>
            <AppText>{money(fuelCost(100, vehicle))} / 100 กม.</AppText>
            <AppText muted size="label">{vehicle.kmPerLitre} กม./ลิตร · {vehicle.bahtPerLitre} บาท/ลิตร</AppText>
          </View>
        </View>
      </SurfaceCard>
      <AppText size="heading">ค่าใช้จ่ายรายเที่ยว</AppText>
      {data.trips.map((trip, index) => {
        const entry = data.entries[index]!;
        return (
          <SurfaceCard key={trip.id}>
            <View style={spread}>
              <View style={{ flex: 1 }}>
                <AppText>{trip.name}</AppText>
                <AppText muted size="label">{dateLabel(trip.day)} · {trip.distance} กม.</AppText>
              </View>
              <AppText>{money(entry.total)}</AppText>
            </View>
            <AppText size="label" muted>ประมาณการ · น้ำมัน {money(entry.fuel)} · ทางด่วน {money(entry.toll)}</AppText>
          </SurfaceCard>
        );
      })}
    </Page>
  );
}
