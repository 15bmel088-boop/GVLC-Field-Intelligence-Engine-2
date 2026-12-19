const Field113=(()=>{
 const bins=new Map();
 for(const [i,poly] of GJrings.entries())for(const ring of poly)for(let a=0,b=ring.length-1;a<ring.length;b=a++){
  const [x,y]=ring[a],[u,v]=ring[b];
  for(let k=Math.floor(Math.min(y,v)*100);k<=Math.floor(Math.max(y,v)*100);k++){
   if(!bins.has(k)) bins.set(k,[]);
   bins.get(k).push([i,x,y,u,v]);
  }
 }
 function inside(lat,lng){
  const set=new Set();
  for(const [i,x,y,u,v] of bins.get(Math.floor(lat*100))||[])
   if((y>lat)!=(v>lat)&&lng<x+(u-x)*(lat-y)/(v-y))set.has(i)?set.delete(i):set.add(i);
  return set.size>0;
 }
 const iso=t=>new Date(t).toISOString().slice(0,10);
 function period(data){
  if(!data?.revision113)return null;const y=Number((data?.fileName||'').match(/20\d{2}/)?.[0]);
  const qs=(data?.bsColumns||[]).map(c=>Number(c.trim().match(/^Q([1-4])\s*BS$/i)?.[1])).sort();
  if(!y||!qs.length||qs.some((n,i)=>!n||i&&n!==qs[i-1]+1))return null;
  return [iso(Date.UTC(y,qs[0]*3,1)),iso(Date.UTC(y,qs.at(-1)*3+3,0))];
 }
 function range(ps,primary){
  if(!ps.length||ps.some(p=>!p.rows113))return null;
  const dates=new Set();for(const p of ps)for(const r of p.rows113)if(r[0])dates.add(r[0]);
  const days=[...dates].sort();if(!days.length)return null;
  let pair=period(primary);
  if(pair)for(let t=Date.parse(pair[0]);t<=Date.parse(pair[1]);t+=86400000)if(!dates.has(iso(t))){pair=null;break}
  const [a,b]=pair||[days[0],days.at(-1)];
  return {a,b,aligned:!!pair,earliestScanDateStr:a,latestScanDateStr:b,earliestScanDateMs:Date.parse(a),latestScanDateMs:Date.parse(b)};
 }
 function trim(p,span){
  let scans=0,mrp=0,pts=0;const segs=new Map(),pins=new Map();
  for(const [day,state,price,seg,sku,points,lat,lng] of p.rows113){
   if(state!==1||!day||day<span.a||day>span.b)continue;
   scans++;mrp+=price;pts+=points;
   const k=lat+','+lng;if(!pins.has(k))pins.set(k,{lat,lng,count:0});pins.get(k).count++;
   if(!segs.has(seg))segs.set(seg,{segment:seg,scans:0,mrp:0,products:new Map(),recentScans:0,priorScans:0});
   const s=segs.get(seg);s.scans++;s.mrp+=price;
   const recent=Date.parse(day)>span.latestScanDateMs-90*86400000;
   s[recent?'recentScans':'priorScans']++;
   if(sku){if(!s.products.has(sku))s.products.set(sku,{code:sku,count:0,recent:0,prior:0});const a=s.products.get(sku);a.count++;a[recent?'recent':'prior']++}
  }
  if(!scans)return null;
  return {...p,groupedPins:[...pins.values()],gjTotalScans:scans,gjTotalSellingPrice:mrp,gjTotalPointsAwarded:pts,gjSegmentBreakdown:[...segs.values()].map(s=>({...s,topSkus:[...s.products.values()]}))};
 }
 const id=x=>String(x||'').trim().toUpperCase();
 let banks=new Map();
 async function refresh(){
  const map=new Map();
  for(const r of await GVLC11.queryRows()){
   if(r.type!=='Bank')continue;
   const m=r.date.match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4}),?\s+(\d+):(\d+)(?::(\d+))?\s*(AM|PM)?/i);
   if(!m)continue;
   const [,d,mo,y,h,min,sec,ap]=m,t=Date.UTC(+y<100?2000+ +y:+y,mo-1,+d,ap?h%12+(/pm/i.test(ap)?12:0):+h,+min,Number(sec||0));
   const old=map.get(r.id);if(old&&old.t>t)continue;
   const result=old?.t===t&&old.result!==r.result?'Review':r.result;
   map.set(r.id,{...r,t,result});
  }
  banks=map;
 }
 function bank(gid){
  const r=banks.get(id(gid)),s=r?.result||'Unknown';
  return {source:'WhatsApp',shortLabel:s,label:s+(r?' · '+r.date:''),tone:s==='Approved'?'ok':s==='Rejected'?'bad':'warn',actionScript:s==='Approved'?null:s==='Rejected'?'bank_rejection':'bank_verification'};
 }
 return {inside,period,range,trim,id,iso,refresh,bank};
})();
