import { useContext, useState, type PropsWithChildren } from 'react';
import { Image, Pressable, Text, View, type ViewStyle } from 'react-native';
import { useRouter } from 'expo-router';
import { GlassMode, GlassSurface } from '../components/GlassSurface';
import { AppText, MapLines, row, spread } from '../components/PreviewParts';
import { Icon } from '../components/Icon';
import { FloatingActionButton } from '../components/Controls';
import { Page } from '../intelligence/Parts';
import { useAppTheme } from '../theme/useAppTheme';
import { usePlan } from './state';

const centered = { alignItems: 'center', justifyContent: 'center' } as const;
export function PlanningPage({ children, title, profile, add, prepare, search, preview }: PropsWithChildren<{
  title: string; profile?: boolean; add?: () => void; prepare?: () => void; search?: boolean; preview?: boolean;
}>) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const header = <View style={{ marginBottom: preview ? -48 : -6, zIndex: 1 }}>
    <View style={{ ...row, height: 32, paddingLeft: 8, gap: 5 }}>
      <View style={{ ...centered, width: 22, height: 22, borderRadius: 11, backgroundColor: colors.primary }}>
        <Image source={require('../icons/routes.png')} style={{ width: 15, height: 15, tintColor: colors.drivingText }}/>
      </View>
      <Text style={{ fontSize: 19, fontWeight: '900', fontStyle: 'italic', color: colors.text }}>
        Road<Text style={{color: colors.accentText}}>Mind</Text>
      </Text>
      {search && <Pressable style={{ marginLeft: 'auto', padding: 8, marginRight: 44, height:48 }} onPress={() => router.back()}>
        <AppText muted>ย้อนกลับ</AppText>
      </Pressable>}
    </View>
    {!search && <View style={{ ...spread, height: 48 }}>
      <Pressable accessibilityLabel="ย้อนกลับ" onPress={() => router.back()} style={{ ...centered, width: 48, height: 48 }}>
        <GlassSurface variant="glassOverlay" style={{ ...centered, width: 38, height: 38, borderRadius: 20 }}>
          <Text style={{ fontSize: 24, color: colors.text }}>←</Text>
        </GlassSurface>
      </Pressable>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: 22, textAlign: 'center', flex: 1 }}>{title}</Text>
      <Pressable disabled={!add && !prepare} accessibilityLabel={prepare ? 'เตรียมตัวก่อนออกเดินทาง' : add ? 'เพิ่มเส้นทาง' : undefined} onPress={prepare ?? add}
        style={{ ...centered, width: 48, height: 48 }}>
        {prepare && <Icon name="road"/>}
        {add && <Text style={{ color: colors.text, fontSize: 30 }}>＋</Text>}
      </Pressable>
    </View>}
  </View>;
  return <Page title={title} active={profile ? 'profile' : 'routes'} header={header}>{children}</Page>;
}

export function Sheet({children}: PropsWithChildren) {
  const { glass, colors } = useAppTheme();
  return <GlassSurface variant="glassBottomSheet" style={{
    marginTop: -32, marginHorizontal: -16, borderRadius: glass.sheetRadius,
    padding: 16, paddingTop: 12, gap: 8, backgroundColor: colors.background,
  }}>{children}</GlassSurface>;
}

export function Familiarity({percent}: {percent: number}) {
  const { colors } = useAppTheme();
  return <View style={{ backgroundColor: colors.familiar + '36', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 }}>
    <Text style={{ color: colors.successText, fontSize: 14, fontWeight: '700' }}>คุ้นเคย {percent}%</Text>
  </View>;
}

export function Chips({labels, active, onChange}: {labels: string[]; active: number; onChange: (index:number)=>void}) {
  const { colors } = useAppTheme();
  return <View style={{ ...row, gap: 5 }}>
    {labels.map((label, index) => <Pressable key={label} accessibilityRole="button"
      accessibilityState={{ selected: index === active }} onPress={() => onChange(index)}
      style={{ flex: labels.length === 3 && index === 1 ? 1.7 : 1, minHeight: 48, justifyContent: 'center' }}>
      <GlassSurface variant="glassElevated" style={{
        ...centered, height: labels.length === 5 ? 48 : 40, borderRadius: 20,
        backgroundColor: index === active ? colors.primaryPressed : colors.surface,
      }}>
        {labels.length === 5 && index > 0 && <Image
          source={[require('../icons/clock.png'),require('../icons/drive.png'),require('../icons/bag.png'),require('../icons/wallet.png')][index - 1]}
          style={{width:16,height:16,tintColor:index === active ? colors.drivingText : colors.text}}/>}
        <Text style={{ color: index === active ? colors.drivingText : colors.text, fontSize: 13, fontWeight: '700' }}>{label}</Text>
      </GlassSurface>
    </Pressable>)}
  </View>;
}

export const paths = [
  [[18,16],[23,29],[33,36],[41,49],[50,57],[56,73],[67,78],[78,86]],
  [[18,16],[28,18],[41,32],[53,43],[61,57],[64,72],[78,86]],
  [[18,16],[28,46],[38,53],[51,54],[61,63],[66,77],[78,86]],
] as const;

function Pin({start, small, search, highlight}: {start?:boolean; small?:boolean; search?:boolean; highlight?:boolean}) {
  const { colors } = useAppTheme();
  const size = small ? 11 : 23;
  return <View style={{
    position: 'absolute', left: search ? '58%' : start ? '18%' : '78%',
    top: search ? '35%' : small ? start ? '78%' : '48%' : start ? '16%' : '86%', marginLeft: -size/2, marginTop: -size/2,
    transform: [{scale:highlight ? 1.5 : 1}],
  }}>
    {start ? <View style={{
      backgroundColor: colors.primary, borderColor: colors.surface, borderWidth: small ? 2 : 4,
      width: size, height: size, borderRadius: size, elevation: 4,
    }}/> : <View style={{
      ...centered, width: size, height: size, borderRadius: size, borderBottomRightRadius: 2,
      backgroundColor: colors.alert, transform: [{rotate:'45deg'}], marginTop: -size/3,
    }}><View style={{width:size/2, height:size/2, borderRadius:size, backgroundColor:colors.drivingText}}/></View>}
  </View>;
}

function Label({ children, top, left, color }: PropsWithChildren<{top:number; left:number; color?:string}>) {
  const { colors } = useAppTheme();
  return <View style={{
    position:'absolute', top: top+'%', left: left+'%', paddingHorizontal: 7, paddingVertical: 4,
    backgroundColor: color ?? colors.surface + 'DB', borderRadius: 9,
  }}>
    <Text style={{color:color ? colors.drivingText : colors.text, fontWeight:'700', fontSize:13}}>{children}</Text>
  </View>;
}

export function PlanningMap({mode, locate, route = 0, thumbnail = 0}: {
  mode: 'search' | 'compare' | 'preview' | 'thumbnail'; locate?:()=>void; route?:number; thumbnail?:number;
}) {
  const { colors, dark } = useAppTheme();
  const { toggle, opaque } = useContext(GlassMode);
  const [highlight, setHighlight] = useState<'origin' | 'destination'>();
  const plan = usePlan();
  const [fast, familiar, economy] = plan.options;
  const search = mode === 'search';
  const preview = mode === 'preview';
  const small = mode === 'thumbnail';
  const compare = mode === 'compare';
  const lines = [colors.primary, colors.familiar, colors.newRoad].map((color,index) => ({color, points: paths[index]!}));
  const selected = {color:colors.primary, points: small ? [
    [18,78], [26,65], [34,64], [42 + thumbnail * 3,52], [55,47], [78,48],
  ] as const : paths[route]!};
  return <View style={{
    height: small ? 104 : search ? 286 : preview ? 366 : 242,
    marginHorizontal: search || preview ? -16 : 0, overflow:'hidden',
    borderRadius: small ? 9 : compare ? 20 : 0, backgroundColor:colors.map,
  }}>
    <Image source={dark ? require('./roads-dark.png') : require('./roads-light.png')}
      style={{ width:'100%', height:'100%', position:'absolute', opacity:opaque ? 0.5 : 1 }} resizeMode="stretch"/>
    {!search && <MapLines paths={compare ? lines : [selected]} weight={small ? 3 : preview ? 7 : 5}/>}
    {search && <View style={{
      position:'absolute', top:'35%', left:'58%', width:88, height:88, marginLeft:-44, marginTop:-44,
      borderRadius:44, borderWidth:1, borderColor:colors.primary+'44', backgroundColor:colors.primary+'18',
    }}/>}
    <Pin start small={small} search={search} highlight={highlight === 'origin'}/>
    {!search && <Pin small={small} highlight={highlight === 'destination'}/>}
    {search && <>
      <Label top={13} left={26}>ลำลูกกา</Label><Label top={42} left={16}>สายไหม</Label>
      <Label top={48} left={48}>ดอนเมือง</Label><Label top={70} left={62}>หัวหมาก</Label>
    </>}
    {compare && <>
      <Label top={13} left={46} color={colors.successText}>{familiar!.time} นาที</Label>
      <Label top={37} left={65} color={colors.primaryPressed}>{fast!.time} นาที</Label>
      <Label top={60} left={21} color={colors.warning}>{economy!.time} นาที</Label>
    </>}
    {preview && <>
      <Label top={9} left={26}>{plan.labels.origin}</Label>
      <Label top={39} left={42} color={colors.primaryPressed}>{plan.pair[0] === 0 && plan.pair[1] === 1 ? 'สุขาภิบาล 5' : 'ถนนหลัก'}</Label>
      <Label top={61} left={24} color={colors.successText}>{plan.options[route]!.toll ? 'ทางพิเศษฉลองรัช' : 'ถนนหลัก'}</Label>
      <Label top={54} left={60}>{plan.labels.destination}</Label>
      <View style={{position:'absolute',right:14,top:112}}>
        <FloatingActionButton label="เน้นปลายทาง" icon="arrow" onPress={() => setHighlight('destination')}/>
      </View>
      <View style={{position:'absolute',right:14,bottom:38}}>
        <FloatingActionButton label="เน้นต้นทาง" icon="pin" onPress={() => setHighlight('origin')}/>
      </View>
    </>}
    {!small && <View style={{position:'absolute', right:14, top:search ? undefined : preview ? 52 : 9, bottom:search ? 36 : undefined}}>
      <FloatingActionButton label={search ? 'ตำแหน่งปัจจุบันจำลอง' : 'ชั้นแผนที่'} icon={search ? 'pin' : 'layers'} onPress={locate ?? toggle}/>
    </View>}
    {!small && <View style={{ position:'absolute', alignSelf:'center', bottom:search || preview ? 23 : 8,
      backgroundColor:colors.surface+'DB', paddingHorizontal:7, borderRadius:8 }}>
      <AppText size="label">ข้อมูลจำลอง</AppText>
    </View>}
  </View>;
}
