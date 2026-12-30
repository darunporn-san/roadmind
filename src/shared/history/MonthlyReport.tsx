import { useSettings } from '../settings/state';
import { useState } from 'react';
import { View } from 'react-native';
import { Filters } from '../components/DesignPreview';
import { AppText, MapLines, MetricGroup, SurfaceCard, row, spread } from '../components/PreviewParts';
import { arc } from '../intelligence/Expenses';
import { money } from '../intelligence/fixtures';
import { Page } from '../intelligence/Parts';
import { useAppTheme } from '../theme/useAppTheme';
import { monthlyReport } from './records';

export function MonthlyReport() {
  const [filter, setFilter] = useState(0);
  const data = monthlyReport(filter, useSettings().settings.vehicle);
  const { colors } = useAppTheme();
  const total = data.fuel + data.toll;
  return <Page title="รายงานรายเดือน" subtitle="ธันวาคม 2569" active="history">
    <Filters labels={['ทั้งหมด', 'ไปทำงาน', 'ฟิวเจอร์พาร์ค']} active={filter} onChange={setFilter} />
    <SurfaceCard>
      <MetricGroup items={[[ 'road', String(data.distance), 'กม.'], ['drive', String(data.count), 'เที่ยว']]} />
      <MetricGroup items={[[ 'clock', Math.floor(data.minutes / 60) + ' ชม. ' + data.minutes % 60 + ' นาที', 'เวลารวม'],
        ['wallet', money(total), 'ค่าใช้จ่ายประมาณ']]} />
    </SurfaceCard>
    <SurfaceCard>
      <AppText size="card">ระยะทางรายสัปดาห์ (กม.)</AppText>
      <View style={spread}>
        {data.weeks.map((distance, index) => <View key={index} style={{ flex: 1, alignItems: 'center' }}>
          <AppText size="label">{distance}</AppText>
          <View style={{ height: 78, width: '80%', justifyContent: 'flex-end' }}>
            <View style={{ height: distance / Math.max(1, ...data.weeks) * 78, backgroundColor: colors.primary,
              borderTopLeftRadius: 8, borderTopRightRadius: 8, opacity: index === 3 ? 1 : 0.54 }} />
          </View>
          <AppText size="label">W{index + 1}</AppText>
        </View>)}
      </View>
    </SurfaceCard>
    <SurfaceCard>
      <AppText size="card">สัดส่วนค่าใช้จ่าย</AppText>
      <View style={row}>
        <View style={{ width: 116, height: 116, justifyContent: 'center', alignItems: 'center' }}>
          <MapLines weight={12} paths={[
            { color: colors.primary, points: arc(0, data.fuel / total) },
            { color: colors.warning, points: arc(data.fuel / total, 1) },
          ]} />
          <AppText size="label">{money(total)}</AppText>
        </View>
        <View style={{ flex: 1, gap: 12 }}>
          <View style={spread}><AppText>ค่าน้ำมัน</AppText><AppText>{money(data.fuel)}</AppText></View>
          <View style={spread}><AppText>ค่าทางด่วน</AppText><AppText>{money(data.toll)}</AppText></View>
        </View>
      </View>
    </SurfaceCard>
    <SurfaceCard>
      <AppText size="card">การเรียนรู้ถนน</AppText>
      <AppText>เรียนรู้ {data.learned} ช่วง · คุ้นเคย {data.familiar} ช่วง</AppText>
    </SurfaceCard>
  </Page>;
}
