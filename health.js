(()=>{
 const $=x=>document.getElementById(x),out=$('results113'),btn=$('recheck'),{id,iso}=Field113;
 const fmt=n=>n.toLocaleString('en-IN'),el=(tag,t)=>{const d=document.createElement(tag);d.textContent=t;out.append(d);return d};
 function line(t,bad=false){const d=el('div',t);d.style.cssText='padding:6px 0;font-size:12px;line-height:1.45;border-bottom:1px solid #dee7eb;color:'+(bad?'#a43113':'#234457')}
 function download(label,headers,rows){
  const b=el('button',label);b.className='btn btn-secondary btn-sm';
  b.onclick=()=>{const csv=[headers,...rows].map(a=>a.map(v=>'"'+String(v??'').replace(/^[\s]*[=+@-]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n');
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download='GVLC_'+label.replace(/ /g,'_')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)};
 }
 async function check(){
  if(btn.disabled)return;btn.disabled=true;out.textContent='Checking records…';
  try{
   const [m,p,v,e,primary,scan,master,red,slots,reg]=await Promise.all([MasterDB.getAllMembers(),MasterDB.getAllScanProfiles(),MasterDB.getAllPersonalMeets(),MasterDB.getPointExpiryList(),V8MicroMarkets.getPrimarySalesData(),MasterDB.getScanProfilesInfo(),MasterDB.getMasterInfo(),MasterDB.getRedemptionsInfo(),MasterDB.getPersonalMeetSlotsMeta(),MasterDB.getMeta('reg113')]);
   await Field113.refresh();
   const idx=new Map(m.map(a=>[id(a.gvlcId),a])),miss=new Map();
   function add(k,mob,source){
    k=id(k);const a=idx.get(k);
    if(a&&(!mob||XLSXParser.normalizePhone(a.mobile)===XLSXParser.normalizePhone(mob)))return;
    const key=k||'No ID '+mob;
    if(!miss.has(key))miss.set(key,[k,mob,a?'Mobile conflict':'Missing ID',new Set()]);
    miss.get(key)[3].add(source);
   }
   p.forEach(a=>add(a.membershipId,a.mobile,'Scan'));v.forEach(a=>add(a.gvlcId,a.mobile,'Meet'));(e?.items||[]).forEach(a=>add(a.gvlcId,a.mobile,'Expiry'));
   out.replaceChildren();const rows=[...miss.values()].map(([k,t,s,src])=>[k,t,s,[...src].join(' + ')]);
   $('health').querySelector('summary').textContent='Data Health · '+rows.length+' DSR checks';
   line(fmt(m.length)+' members • '+rows.length+' IDs missing or conflicting. '+(rows.length?'Refresh Detailed Sales and review remaining IDs.':'No matching issues found.'),!!rows.length);
   if(rows.length)download('DSR checks',['GVLC ID','Mobile','Issue','Source'],rows);
   if(master?.review?.length){line(master.review.length+' DSR rows held for phone review. Shared numbers are excluded from automatic matching.',true);download('Phone review',['GVLC ID','Normalized mobile','Issue'],master.review)}
   el('h4','Report freshness · last local import');
   const days=JSON.parse(localStorage.getItem('cadence113')||'{}');
   for(const [name,rec,defaultDays] of [['DSR',master,1],['Scans',scan,7],['Meet',Object.values(slots).sort((a,b)=>Date.parse(b.updatedAt)-Date.parse(a.updatedAt))[0],7],['Expiry',e,30],['Primary',primary,92],['Redemption',red,7]]){
    const age=Date.now()-Date.parse(rec?.updatedAt),n=days[name]||defaultDays;
    line(name+' • '+(rec?.updatedAt||'Missing')+(age>=n*86400000?' • Update due':''),!rec||age>=n*86400000);
    const input=el('input','');input.type='number';input.min=1;input.max=365;input.value=n;input.style.width='62px';input.onchange=()=>{if(input.checkValidity()&&input.value){days[name]=+input.value;localStorage.setItem('cadence113',JSON.stringify(days));check()}};el('small',' days between updates');
   }
   const r=Field113.range(p,primary);
   line(r?.aligned?'Matched BS and scans • '+r.a+' to '+r.b:'Comparison off. Re-import original Scan and Primary (FY in filename, Q1 BS etc.). All days of the billed period must be present.',!r?.aligned);
   const visits=new Map();for(const a of v)if(a.dateMs){const k=id(a.gvlcId)||a.mobile;visits.set(k,Math.max(visits.get(k)||0,a.dateMs))}
   const due=[...visits].map(([k,t])=>[k,iso(t),GVLC11.monthShift(iso(t),3)]).sort((a,b)=>a[2].localeCompare(b[2]));
   line(v.length+' saved visits • '+due.filter(a=>a[2]<=GVLCOpportunity.today()).length+' due by report dates');if(v.length)download('Reported visits',['ID or mobile','Last meet','Next eligible'],due);
   const ex=e?.items||[],sum=ex.reduce((n,a)=>n+(Number(String(a.expiringPoints).replaceAll(',',''))||0),0);
   line(ex.length+' expiry records • '+fmt(sum)+' points • ₹'+fmt(sum*.2));
   if(ex.length)download('Expiry review',['ID','Balance','Expiring','Gap to voucher','Gap to bank','KYC','WhatsApp bank'],ex.map(a=>{const balance=Number(String(a.currentPoints).replaceAll(',',''));return [a.gvlcId,a.currentPoints,a.expiringPoints,...[2500,5000].map(n=>a.currentPoints!==''&&Number.isFinite(balance)?Math.max(0,n-balance):'Unknown'),idx.get(id(a.gvlcId))?.kycStatus,Field113.bank(a.gvlcId).shortLabel]}));
   const replies=m.map(a=>[a.gvlcId,Field113.bank(a.gvlcId)]).filter(a=>a[1].shortLabel!=='Unknown');
   line('Bank replies • '+replies.length+' IDs • '+replies.filter(a=>a[1].shortLabel==='Rejected').length+' rejected',replies.some(a=>a[1].shortLabel==='Rejected'));
   if(replies.length)download('Bank review',['ID','Latest WhatsApp status'],replies.map(([k,b])=>[k,b.label]));
   if(!r)return;
   el('h4','Gujarat · all uploaded scan dates');
   const states=new Map(reg?.entries||[]),mix=[0,0,0,0,0,0],months=new Map(),trend=[];
   for(const a of p){
    const k=id(a.membershipId),origin=states.get(k),hist={};
    for(const [day,state,price] of a.rows113){
     mix[!state?0:state===1?!origin?3:origin==='GUJARAT'?1:2:origin==='GUJARAT'?4:5]++;
     if(state!==1||!day)continue;
     const mo=day.slice(0,7);if(!months.has(mo))months.set(mo,[0,0]);const row=months.get(mo);row[0]++;row[1]+=price*.51;hist[mo]=(hist[mo]||0)+1;
    }
    if(Object.keys(hist).length)trend.push([k,hist,idx.get(k)?.kycStatus,Field113.bank(k).shortLabel]);
   }
   line('Gujarat '+fmt(mix[1]+mix[2]+mix[3])+' • local '+fmt(mix[1])+' • inbound '+fmt(mix[2])+' • registration unknown '+fmt(mix[3]));
   line('Outside '+fmt(mix[4]+mix[5])+' • known outbound '+fmt(mix[4])+' • no valid GPS '+fmt(mix[0]));
   line('Optional registration file (CSV / XLSX) • Membership ID, Registration State. Use full state names. Upload replaces this lookup only.');
   const input=el('input','');input.type='file';input.accept='.csv,.xlsx';input.onchange=async()=>{try{
    const parsed=await XLSXParser.parseFile(input.files[0]),map=new Map();
    for(const a of parsed.rows){const k=id(a['Membership ID']),value=id(a['Registration State']);if(!k||!value||['UNKNOWN','NULL','NA','N/A'].includes(value))continue;if(map.has(k)&&map.get(k)!==value)throw Error('Conflicting states for '+k);map.set(k,value)}
    if(!map.size)throw Error('Check column names');await MasterDB.putMeta('reg113',{entries:[...map]});check()
   }catch(err){line(err.message,true)}};
   const ms=[...months.keys()].sort();line('Scan dates '+scan.dateFrom+' – '+scan.dateTo+' • first and last month may be partial.');
   for(const mo of ms){const [count,value]=months.get(mo);line(mo+' • '+fmt(count)+' scans • ₹'+(value/1e5).toFixed(2)+' L basic')}
   download('Gujarat monthly',['ID',...ms,'KYC','Bank (context only)'],trend.map(([k,h,...a])=>[k,...ms.map(x=>h[x]||0),...a]));
   line('Gujarat polygon • DataMeet / ECI via geoBoundaries, CC BY 2.5 IN. Scan location is indicative. Developed by Akshay Shringi.');
  }catch(e){line(e.message,true)}finally{btn.disabled=false}
 }
 btn.onclick=check;$('health').ontoggle=()=>{if($('health').open)check()};
 $('syncHubToggleBtn').addEventListener('click',()=>{if(!$('syncHubPanel').classList.contains('hidden'))check()});
})();
