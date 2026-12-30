import { useSettings } from '../settings/state';
import { useState } from 'react';
import { Image, Text, Alert, Pressable, Switch, View } from 'react-native';
import { tripSelection } from '../preparation/learning';
import { preparationKey } from "../preparation/fixtures";
import { PreparationScope, editSelection, changeEndpoint } from './state';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, SurfaceCard, row, spread } from '../components/PreviewParts';
import { GlassButton, GlassInput } from '../components/Controls';
import { GlassSurface } from '../components/GlassSurface';
import { Icon } from '../components/Icon';
import { PlanningPage, PlanningMap, Sheet, Chips, Familiarity } from './Visuals';
import { useAppTheme } from '../theme/useAppTheme';
import { aliases, alternatives, avoid, places, styles, title, usePlan, type Saved } from './state';

const line = { ...row, minHeight: 50 };
export function LocationSearch() {
  const plan = usePlan();
  const router = useRouter();
  const { slot, draft } = useLocalSearchParams<{ slot?: string; draft?: string }>();
  const [query, setQuery] = useState('');
  const [favorites, setFavorites] = useState(false);
  const { colors } = useAppTheme();
  function choose(id: number) {
    const selection = editSelection(draft);
    if (selection && slot !== undefined) {
      const pair = changeEndpoint(selection.pair, Number(slot), id);
      router.dismissTo({ pathname: '/route-comparison', params: {
        draft: preparationKey(pair, plan.recommended), filter: 0,
      } });
      return;
    }
    plan.choose(slot === '0' ? 0 : 1, id);
    if (slot === undefined) router.push('/route-comparison');
    else router.back();
  }
  const results = places.map((place,id) => ({place,id})).filter(({place,id}) =>
    query.trim() ? (place.join(' ') + ' ' + aliases[id]).includes(query.trim().toLowerCase()) :
    favorites ? plan.routes.some(route => route.pair.includes(id)) : id >= 2 && id < 5);
  return <PlanningPage title="ค้นหาสถานที่" search>
    <PlanningMap mode="search" locate={() => choose(5)}/>
    <Sheet>
      <View style={{alignSelf:'center',width:48,height:4,borderRadius:4,backgroundColor:colors.border}}/>
      <AppText size="heading">ค้นหาสถานที่</AppText>
      <GlassSurface style={{paddingHorizontal:8,borderRadius:24}}>
        <GlassInput label="ค้นหาสถานที่" placeholder="ค้นหาสถานที่, ที่อยู่, หรือชื่อร้าน" icon="search"
          value={query} onChangeText={setQuery}/>
      </GlassSurface>
    <View style={row}>
      {['บ้าน','ที่ทำงาน','รายการโปรด'].map((name,id) =>
        <Pressable key={name} style={{flex:1}} onPress={() => {
          if (id < 2) choose(id);
          else { setQuery(''); setFavorites(!favorites); }
        }}>
          <SurfaceCard>
            <View style={{alignItems:'center', minHeight:70,justifyContent:'center',gap:3}}>
              {id === 2 ? <Text style={{fontSize:31,color:colors.alert}}>♡</Text> : <Icon name={id === 0 ? 'home' : 'bag'} color={colors.accentText}/>}
              <Text style={{fontSize:15,fontWeight:'700',color:colors.text}}>{name}</Text>
              {id < 2 && <AppText muted size="label">{places[id]![1]}</AppText>}
            </View>
          </SurfaceCard>
        </Pressable>)}
    </View>
    <View style={{...spread,height:36}}>
      <AppText size="heading">{query ? 'ผลการค้นหา' : favorites ? 'รายการโปรด' : 'ล่าสุด'}</AppText>
      <Pressable style={line} onPress={() => router.push({ pathname: '/saved-routes', params: { draft } })}><AppText accent>ดูทั้งหมด</AppText></Pressable>
    </View>
    {!results.length && <AppText>ไม่พบสถานที่</AppText>}
    {results.map(({place,id}) => <Pressable key={id} style={{...line,borderBottomWidth:1,borderColor:colors.border}} onPress={() => choose(id)}>
      <Icon name="clock"/>
      <View style={{flex:1}}><AppText size="card">{place[0]}</AppText><AppText muted size="label">{place[1]}</AppText></View>
      <AppText>›</AppText>
    </Pressable>)}
  </Sheet></PlanningPage>;
}

export function RouteComparison() {
  const { draft } = useLocalSearchParams<{ draft?: string }>();
  const selection = editSelection(draft);
  return selection ? <PreparationScope selection={selection}><ComparisonContent/></PreparationScope> : <ComparisonContent/>;
}

function ComparisonContent() {
  const plan = usePlan();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { filter } = useLocalSearchParams<{ filter?: string }>();
  const draft = plan.scoped ? plan.key : undefined;
  function rank(value: number) {
    if (!draft) return plan.rank(value);
    const index = [plan.recommended, 0, 1, 1, 2][value]!;
    router.setParams({ draft: preparationKey(plan.pair, index), filter: value });
  }
  function preview(index: number) {
    if (draft) router.push({ pathname: '/route-preview', params: { draft: preparationKey(plan.pair, index) } });
    else {
      plan.select(index);
      router.push('/route-preview');
    }
  }
  return <PlanningPage title="เปรียบเทียบเส้นทาง" prepare={() => router.push({ pathname: '/preparation', params: { draft } })}>
    <SurfaceCard>
      <View style={row}>
        <View style={{flex:1}}>
          {plan.pair.map((id,slot) => <Pressable key={slot} style={{...line,minHeight:44,borderBottomWidth:slot ? 0 : 1,borderColor:colors.border}}
            onPress={() => router.push({pathname:'/location-search', params:{slot,draft}})}>
            <Icon name="pin" color={slot ? colors.alert : colors.primary}/>
            <AppText size="card">{places[id]!.join(' · ')}</AppText>
          </Pressable>)}
        </View>
        <Pressable style={{...line,width:48,justifyContent:'center'}} onPress={() => draft
          ? router.setParams({ draft: preparationKey([plan.pair[1], plan.pair[0]], plan.recommended), filter: 0 })
          : plan.choose(0,plan.pair[1])}>
          <AppText size="heading">⇅</AppText>
        </Pressable>
      </View>
    </SurfaceCard>
    <Chips labels={['ทั้งหมด','เร็วที่สุด','ขับง่าย','คุ้นเคย','ประหยัด']} active={draft ? Number(filter ?? [1, 3, 4][plan.index]) : plan.filter} onChange={rank}/>
    <PlanningMap mode="compare"/>
    {plan.options.map((route,index) =>
      <Pressable key={index} onPress={() => preview(index)}>
        <GlassSurface variant="glassElevated" style={{
          ...spread, paddingHorizontal:14, paddingVertical:6, minHeight:72,
          borderColor:index === plan.index ? colors.primary : colors.border,
          backgroundColor:index === plan.index ? colors.surfaceSecondary : colors.surface,
        }}>
          <Icon name={route.icon} color={index === 1 ? colors.familiar : colors.warning}/>
          <View style={{flex:1, gap:4}}>
            <AppText size="card">{index === 1 ? 'ขับง่าย / คุ้นเคย' : route.name}{index === plan.recommended ? ' (แนะนำ)' : ''}</AppText>
            <AppText size="label">{route.distance} กม. · {route.toll ? 'ทางด่วน ฿'+route.toll : 'ไม่มีทางด่วน'}</AppText>
          </View>
          <View style={{alignItems:'flex-end'}}>
            <Text style={{fontSize:22,fontWeight:'800',color:colors.text}}>{route.time} นาที</Text>
            <Familiarity percent={route.percent}/>
          </View>
        </GlassSurface>
      </Pressable>)}
  </PlanningPage>;
}

function NameEditor({value, submit}: {value:string; submit:(name:string)=>void}) {
  const [name,setName] = useState(value);
  return <SurfaceCard>
    <GlassInput placeholder="ชื่อ" label="ชื่อ" value={name} onChangeText={setName}/>
    <GlassButton label="บันทึก" onPress={name.trim() ? () => submit(name.trim()) : undefined}/>
  </SurfaceCard>;
}

export function RoutePreview() {
  const { routeId, draft } = useLocalSearchParams<{ routeId?: string; draft?: string }>();
  const selection = editSelection(draft) ?? (routeId && tripSelection(routeId));
  return selection ? <PreparationScope selection={selection}>
    <PreviewContent routeId={routeId}/>
  </PreparationScope> : <PreviewContent/>;
}

function PreviewContent({ routeId }: { routeId?: string }) {
  const router = useRouter();
  const plan = usePlan();
  const { colors } = useAppTheme();
  const [editing,setEditing] = useState(false);
  const [saved,setSaved] = useState(false);
  const route = plan.options[plan.index]!;
  const name = title(plan.pair);
  const commute = plan.pair[0] === 0 && plan.pair[1] === 1;
  const steps = commute && route.toll ? [
    'ออกจาก ถ.ลำลูกกา คลอง 2', 'ขึ้นทางพิเศษฉลองรัช', 'ลงทางด่วน เข้าสู่ ถ.รามอินทรา', 'เลี้ยวเข้าสู่ ถ.หัวหมาก',
  ] : ['ออกจาก '+places[plan.pair[0]]![1], route.toll ? 'เข้าสู่ทางด่วน' : 'ใช้ถนนหลัก',
    'เข้าสู่ถนนปลายทาง','ถึง '+places[plan.pair[1]]![1]];
  const distances = [0,0.142,0.625,0.85,1].map(value => +(route.distance*value).toFixed(1));
  return <PlanningPage title="ศึกษาเส้นทาง" preview>
    <PlanningMap mode="preview" route={plan.index}/>
    <Sheet>
      <AppText size="heading">{route.name} — {name}</AppText>
      <View style={row}>
        {([['drive',route.time+' นาที'],['road',route.distance+' กม.'],['bag','฿'+route.toll]] as const).map(([icon,value]) =>
          <View key={icon} style={{...row,flex:1,justifyContent:'center',borderRadius:14,backgroundColor:colors.surfaceSecondary,minHeight:44}}>
            <Icon name={icon}/><AppText size="card">{value}</AppText>
          </View>)}
      </View>
      <AppText size="card">จุดสำคัญตลอดเส้นทาง</AppText>
      {steps.map((step,index) => <View key={index} style={{...line,gap:16}}>
        {index < 3 && <View style={{position:'absolute',left:12,top:25,height:58,width:2,backgroundColor:colors.border}}/>}
        <View style={{width:26,height:26,alignItems:'center',justifyContent:'center',backgroundColor:colors.successText,borderRadius:16}}>
          <Text style={{color:colors.drivingText,fontWeight:'700'}}>{index+1}</Text>
        </View>
        <View style={{flex:1,borderBottomWidth:1,borderColor:colors.border,paddingBottom:5}}>
          <AppText size="card">{step}</AppText>
          <AppText muted size="label">ระยะ {distances[index]} - {distances[index+1]} กม.</AppText>
        </View>
      </View>)}
      <AppText muted>คุ้นเคย {route.percent}% · ความยาก {route.difficulty}/100 · น้ำมันและทางด่วน ฿{route.cost}</AppText>
      <View style={spread}>
        {(['departure', 'cost', 'progress'] as const).map((screen, i) =>
          <Pressable key={screen} style={{ minHeight: 48, justifyContent: 'center' }}
            onPress={() => router.push({ pathname: '/preparation', params: { screen, routeId, draft: plan.scoped ? plan.key : undefined } })}>
            <AppText accent>{['เวลาออก', 'ค่าเดินทาง', 'การเรียนรู้'][i]}</AppText>
          </Pressable>)}
      </View>
      <GlassButton label="เตรียมตัวก่อนออกเดินทาง" icon="road" onPress={() => router.push({ pathname: '/preparation', params: { routeId, draft: plan.scoped ? plan.key : undefined } })}/>
    {editing ? <NameEditor value={name} submit={value => {plan.save(value, plan.pair, plan.index); setEditing(false); setSaved(true);}}/> :
      <GlassButton label={saved ? "บันทึกแล้ว" : "บันทึกเส้นทาง"} onPress={saved ? undefined : () => setEditing(true)}/>}
  </Sheet></PlanningPage>;
}

export function SavedRoutes() {
  const { draft } = useLocalSearchParams<{ draft?: string }>();
  const plan = usePlan();
  const { colors } = useAppTheme();
  const router = useRouter();
  const [filter,setFilter] = useState(0);
  const [editing,setEditing] = useState<number>();
  function menu(route:Saved) {
    Alert.alert(route.name,undefined,[
      {text:'ยกเลิก',style:'cancel'},
      {text:'เปลี่ยนชื่อ',onPress:()=>setEditing(route.id)},
      {text:'ลบ',style:'destructive',onPress:()=>plan.setRoutes(list=>list.filter(item=>item.id!==route.id))}
    ]);
  }
  const visible = plan.routes.filter(({pair}) => !filter || pair.every(id=>id<2) === (filter===1));
  return <PlanningPage title="เส้นทางที่บันทึก" add={() => router.push({ pathname: '/location-search', params: { draft, slot: draft ? 1 : undefined } })}>
    <Chips labels={['ทั้งหมด','บ้าน ↔ ที่ทำงาน','ส่วนตัว']} active={filter} onChange={setFilter}/>
    {visible.map(item => {
      const route = alternatives(item.pair)[item.index]!;
      return <GlassSurface key={item.id} variant="glassElevated" style={{padding:10}}>
        <View style={row}>
          <Pressable style={{...row,flex:1}} onPress={() => {
            if (editSelection(draft)) {
              router.push({ pathname: '/route-preview', params: { draft: preparationKey(item.pair, item.index) } });
            } else {
              plan.open(item);
              router.push('/route-preview');
            }
          }}>
            <View style={{width:104}}><PlanningMap mode="thumbnail" route={item.index} thumbnail={item.pair[1]}/></View>
            <View style={{flex:1,alignItems:'flex-start',gap:7}}>
              <View style={row}>
                <Icon name={item.pair[0] === 0 ? 'home' : 'bag'} color={colors.accentText}/>
                <View style={{flex:1}}><AppText size="card">{item.name.replace('ฟิวเจอร์พาร์ค รังสิต','ฟิวเจอร์พาร์ค')}</AppText></View>
              </View>
              <AppText muted>{route.distance} กม. · {route.time} นาที</AppText>
              <Familiarity percent={route.percent}/>
            </View>
          </Pressable>
          <Pressable accessibilityLabel="จัดการเส้นทาง" hitSlop={12} style={{...line,width:22,alignSelf:'flex-start',justifyContent:'center'}} onPress={()=>menu(item)}>
            <AppText size="heading">⋮</AppText>
          </Pressable>
        </View>
        {editing === item.id && <NameEditor value={item.name} submit={name=>{
          plan.setRoutes(list=>list.map(route=>route.id===item.id ? {...route,name} : route));
          setEditing(undefined);
        }}/>}
      </GlassSurface>;
    })}
    {!visible.length && <AppText>ไม่มีเส้นทางที่บันทึก</AppText>}
  </PlanningPage>;
}

export function DrivingProfile() {
  const { vehicle } = useSettings().settings;
  const plan = usePlan();
  const [editing,setEditing] = useState(false);
  const { colors, dark } = useAppTheme();
  return <PlanningPage title="รูปแบบการขับรถ" profile>
    <GlassSurface style={{paddingHorizontal:16,paddingVertical:10, backgroundColor:dark ? colors.surfaceSecondary : '#DCE9F6',
      backgroundImage:dark ? undefined : 'linear-gradient(150deg, #E9F2FA, #B9D4ED, #E4EEF7)'}}>
      <Image source={require('./camry.png')} style={{alignSelf:'center',width:'80%',height:104}} resizeMode="contain"/>
      <Pressable accessibilityLabel="แก้ไขทะเบียน" onPress={()=>setEditing(true)}
        style={{position:'absolute',right:10,top:88,width:48,height:48,alignItems:'center',justifyContent:'center'}}>
        <GlassSurface style={{width:38,height:38,alignItems:'center',justifyContent:'center'}}>
          <AppText size="heading">✎</AppText>
        </GlassSurface>
      </Pressable>
      <AppText size="heading">{vehicle.name}</AppText>
      <AppText>ปี {vehicle.year}  │  {vehicle.model.replace(/^2\.5 /, '')}  │  เลขทะเบียน {plan.plate}</AppText>
      {editing && <NameEditor value={plan.plate} submit={value=>{plan.setPlate(value);setEditing(false);}}/>}
    </GlassSurface>
    <AppText size="heading">สไตล์การขับที่ต้องการ</AppText>
    <GlassSurface style={{paddingHorizontal:12,paddingVertical:4}}>
      {styles.map((style,index)=><Pressable key={style} style={{...line,minHeight:50,gap:16,borderBottomWidth:1,borderColor:colors.border}} onPress={()=>plan.setStyle(index)}
        accessibilityRole="radio" accessibilityState={{checked:index===plan.style}}>
        <View style={{width:22,height:22,borderRadius:12,borderWidth:2,borderColor:index===plan.style ? colors.primary : colors.textMuted,padding:2}}>
          {index===plan.style && <View style={{flex:1,backgroundColor:colors.primary,borderRadius:10}}/>}
        </View>
        <Icon color={[colors.familiar,colors.warning,colors.text,colors.warning][index]} name={(['road','routes','pin','wallet'] as const)[index]!}/>
        <View style={{flex:1}}><AppText size="card">เน้น{style}</AppText>
          <AppText muted size="label">{['เส้นทางไม่ซับซ้อน เลี้ยวต่างๆ น้อย','เลือกเส้นทางที่ใช้เวลาน้อยที่สุด','ใช้เส้นทางที่ขับผ่านบ่อยและคุ้นเคย','หลีกเลี่ยงทางด่วน ลดค่าใช้จ่าย'][index]}</AppText>
        </View>
      </Pressable>)}
    </GlassSurface>
    <AppText size="heading">ตัวเลือกเพิ่มเติม</AppText>
    <GlassSurface style={{paddingHorizontal:12}}>
      {avoid.map((label,index)=><View key={label} style={{...spread,minHeight:48,borderBottomWidth:1,borderColor:colors.border}}>
        <Icon name={(['routes','history','road'] as const)[index]!}/>
        <View style={{flex:1}}><AppText size="card">หลีกเลี่ยง{label}</AppText></View>
        <Switch trackColor={{false:colors.border,true:colors.primary}} thumbColor={colors.drivingText} value={plan.flags[index]} onValueChange={value=>plan.setFlags(plan.flags.map((flag,i)=>i===index?value:flag))}/>
      </View>)}
    </GlassSurface>
  </PlanningPage>;
}
