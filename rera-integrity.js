/* GVLC v10.8 — shared project identity reconciliation. No network access. */
const GVLCIntegrity = (() => {
  const clean = v => { const s=String(v??'').trim(); return /^(null|undefined|-|n\/a)$/i.test(s)?'':s; };
  const id = p => /^\d{1,8}$/.test(clean(p[12])) && Number(p[12])>0 ? clean(p[12]) : '';
  const reg = p => clean(p[5]).toUpperCase();
  const gps = p => p[0]!=null && p[1]!=null && Number(p[0])>=19 && Number(p[0])<=25 && Number(p[1])>=68 && Number(p[1])<=75;
  const named = p => clean(p[3]) && !/^rera( project)?$/i.test(clean(p[3]));
  const loc = p => gps(p) ? `${Number(p[0]).toFixed(5)},${Number(p[1]).toFixed(5)}` : '';
  const weak = p => named(p)&&gps(p)?`${clean(p[3]).toLowerCase()}::${loc(p)}`:'';
  function normalize(p) {
    const q=Array.from({length:14},(_,i)=>clean(p[i]));
    q[0]=gps(p)?Number(Number(p[0]).toFixed(5)):null; q[1]=gps(p)?Number(Number(p[1]).toFixed(5)):null;
    q[9]=Math.max(0,Number(p[9])||0); q[2]=q[9]>0?(q[9]>=100?3:q[9]>=50?2:1):([2,3].includes(Number(p[2]))?Number(p[2]):1);
    q[3]=q[3]||'RERA Project'; q[12]=id(p); return q;
  }
  function merge(oldRows,newRows) {
    const rows=[], indexes=[new Map(),new Map(),new Map(),new Map()];
    const keys=p=>[id(p),reg(p),weak(p),!named(p)&&!id(p)&&!reg(p)?loc(p):''];
    const compatible=(a,b)=>(!id(a)||!id(b)||id(a)===id(b))&&(!reg(a)||!reg(b)||reg(a)===reg(b));
    function index(p,i){keys(p).forEach((k,j)=>{if(k){let s=indexes[j].get(k);if(!s)indexes[j].set(k,s=new Set());s.add(i);}});}
    for(const raw of [...(oldRows||[]),...(newRows||[])]){
      if(!Array.isArray(raw)||raw.length<3)continue; const p=normalize(raw); if(!gps(p)&&!id(p)&&!reg(p))continue;
      let match=-1;
      const ks=keys(p);
      for(let j=0;j<ks.length;j++){if(!ks[j])continue;const candidates=[...(indexes[j].get(ks[j])||[])].filter(i=>rows[i]&&keys(rows[i])[j]===ks[j]&&compatible(rows[i],p));if(candidates.length===1){match=candidates[0];break;}}
      if(match<0){match=rows.length;rows.push(p);} else {
        const a=rows[match]; if(!gps(a)&&gps(p)){a[0]=p[0];a[1]=p[1];}
        if(named(p)&&!named(a))a[3]=p[3];
        for(const j of [4,5,6,7,8,10,11,12,13])if(!a[j]&&p[j])a[j]=p[j];
        if(p[9]>0&&!a[9])a[9]=p[9];a[2]=a[9]>0?(a[9]>=100?3:a[9]>=50?2:1):Math.max(a[2],p[2]);
      } index(rows[match],match);
    }
    return {pins:rows.filter(gps),pendingDetails:rows.filter(p=>!gps(p))};
  }
  function lead(p, status){
    const cost=Number(p[9])||0, units=Number((clean(p[11]).match(/^\s*([\d,]+)/)||[])[1]?.replace(/,/g,''))||0;
    const identity=Boolean(reg(p)&&clean(p[6])); const large=cost>=50||units>=100;
    if(large&&identity&&status.isActive===true)return 'KAM Potential — registered / planned';
    if(large&&status.isActive!==false)return 'KAM Review';
    if(identity&&status.isActive===true&&status.endYear<=new Date().getFullYear()+1)return 'B2C Handover Review';
    if(identity&&status.isActive===true)return 'B2C Future Review';
    return 'Unclassified — verify';
  }
  const delivered=r=>Boolean(r?.isBankTransfer)&&/^delivered$/i.test(clean(r.status));
  return {clean,id,reg,gps,merge,lead,delivered};
})();
