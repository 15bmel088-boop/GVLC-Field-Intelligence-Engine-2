// GVLC Field Intelligence Engine v10.7 — KAM Pre-Sales Radar, Parent Builder Mapping & Cluster B2C Handover
// Engineered & Designed by Akshay Shringi — 100% Offline IndexedDB (Zero Cloud / Zero Paid APIs)
const GVLCKamModule = (() => {
  "use strict";

  const META_KEY_BUILDERS = "gvlc_kam_builders_v1";
  const META_KEY_SITE_META = "gvlc_kam_site_meta_v1";
  const META_KEY_GUJRERA_PINS = "gujrera_live_pins_v96";

  const DEFAULT_SAMPLE_BUILDERS = [
    { id: "b_shivalik", name: "Shivalik Group", keywords: ["shivalik", "shilp"], owner: "", dmsAccountId: "" },
    { id: "b_goyal", name: "Goyal & Co.", keywords: ["goyal", "orchid", "riviera"], owner: "", dmsAccountId: "" },
    { id: "b_sun", name: "Sun Builders", keywords: ["sun builders", "sun south", "sun rising", "sun evo", "sun sky"], owner: "", dmsAccountId: "" },
    { id: "b_adani", name: "Adani Realty", keywords: ["adani", "shantigram"], owner: "", dmsAccountId: "" },
    { id: "b_safal", name: "Safal Construction", keywords: ["safal", "mondeal", "pegasus"], owner: "", dmsAccountId: "" },
    { id: "b_pacifica", name: "Pacifica Companies", keywords: ["pacifica", "reflections", "madrid county"], owner: "", dmsAccountId: "" }
  ];

  let allSites = [];       // Normalized from GujRERA live pins
  let builders = [];       // Parent Builder Accounts
  let siteMetaMap = {};    // { [gvlcSiteId]: { dmsId, ownership, builderId, stage, completion, milestones:{}, kamExec, estValue, contact, remarks, updatedAt } }

  let state = {
    cluster: "ALL",
    city: "ALL",
    ownership: "ALL",      // ALL | KAM | B2C | UNASSIGNED
    builderId: "ALL",
    search: "",
    viewMode: "list",      // list | map | builders
    page: 1,
    pageSize: 40
  };

  let initialized = false;
  let lastFiltered = [];
  let mapViewport = null;
  let mapResizeObserver = null;

  function esc(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function inferCity(lat, lng, rawDist) {
    const d = String(rawDist || "").trim();
    if (d && d.toLowerCase() !== "unknown") return d;
    const hubs = [
      ["Ahmedabad", 23.0225, 72.5714, 42],
      ["Gandhinagar", 23.2156, 72.6369, 24],
      ["Surat", 21.1702, 72.8311, 38],
      ["Vadodara", 22.3072, 73.1812, 32],
      ["Rajkot", 22.3039, 70.8022, 32],
      ["Bhavnagar", 21.7645, 72.1519, 28],
      ["Jamnagar", 22.4707, 70.0577, 28],
      ["Bharuch", 21.7051, 72.9959, 25],
      ["Anand", 22.5645, 72.9289, 22],
      ["Mehsana", 23.5880, 72.3693, 25],
      ["Gandhidham", 23.0753, 70.1337, 30],
      ["Bhuj", 23.2420, 69.6669, 30],
      ["Vapi", 20.3893, 72.9106, 25],
      ["Navsari", 20.9467, 72.9520, 22],
      ["Junagadh", 21.5222, 70.4579, 25]
    ];
    let best = "Other Gujarat", bestD = 9999;
    for (let i = 0; i < hubs.length; i++) {
      const dl = (lat - hubs[i][1]) * 111;
      const dn = (lng - hubs[i][2]) * 102;
      const km = Math.sqrt(dl * dl + dn * dn);
      if (km <= hubs[i][3] && km < bestD) { bestD = km; best = hubs[i][0]; }
    }
    return best;
  }

  function inferCluster(city, lat, lng) {
    const c = String(city || "").toLowerCase();
    if (/ahmedabad|gandhinagar|anand|nadiad|kheda|sanand/.test(c)) return "Central Gujarat";
    if (/surat|vadodara|baroda|bharuch|ankleshwar|vapi|valsad|navsari/.test(c)) return "South Gujarat";
    if (/rajkot|bhavnagar|jamnagar|junagadh|morbi|porbandar|amreli|surendranagar/.test(c)) return "Saurashtra";
    if (/kutch|kachchh|bhuj|gandhidham|mundra|anjar/.test(c)) return "Kutch";
    if (/mehsana|mahesana|palanpur|patan|himmatnagar|sabarkantha|banaskantha/.test(c)) return "North Gujarat";
    if (lng < 70.45 && lat > 22.6) return "Kutch";
    if (lng < 72.1) return "Saurashtra";
    if (lat < 22.45) return "South Gujarat";
    if (lat > 23.45) return "North Gujarat";
    return "Central Gujarat";
  }

  function makeStableSiteId(city, lat, lng, name) {
    const code = String(city || "GUJ").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase().padEnd(3, "X");
    const seed = `${lat.toFixed(4)}|${lng.toFixed(4)}|${String(name || "").toLowerCase().slice(0, 24)}`;
    let h = 5381;
    for (let i = 0; i < seed.length; i++) h = ((h << 5) + h) ^ seed.charCodeAt(i);
    const num = (Math.abs(h) % 900000) + 100000;
    return `GJ-${code}-${num}`;
  }

  async function loadStorage() {
    try {
      const bRec = await MasterDB.getMeta(META_KEY_BUILDERS);
      const raw = bRec ? (bRec.value || bRec) : null;
      // Older versions spread arrays into numeric properties in IndexedDB.
      const bVal = Array.isArray(raw) ? raw : raw && typeof raw === "object" ? Object.keys(raw).filter(k=>/^\d+$/.test(k)).sort((a,b)=>+a-+b).map(k=>raw[k]).filter(b=>b&&b.id&&b.name) : null;
      if (Array.isArray(bVal) && (bVal.length || Array.isArray(raw))) {
        builders = bVal;
      } else {
        builders = DEFAULT_SAMPLE_BUILDERS.map((x) => ({ ...x, keywords: [...x.keywords] }));
        await saveBuilders();
      }
    } catch (_) {
      builders = DEFAULT_SAMPLE_BUILDERS.map((x) => ({ ...x, keywords: [...x.keywords] }));
    }

    try {
      const mRec = await MasterDB.getMeta(META_KEY_SITE_META);
      const mVal = mRec ? (mRec.value || mRec) : null;
      siteMetaMap = (mVal && typeof mVal === "object" && !Array.isArray(mVal)) ? Object.fromEntries(Object.entries(mVal).filter(([k,v])=>k.startsWith("GJ-")&&v&&typeof v==="object")) : {};
    } catch (_) {
      siteMetaMap = {};
    }

    await loadSitesFromRera();
  }

  async function saveBuilders() {
    await MasterDB.putMeta(META_KEY_BUILDERS, {value: builders});
  }

  async function saveSiteMetaMap() {
    await MasterDB.putMeta(META_KEY_SITE_META, {value: siteMetaMap});
  }

  async function loadSitesFromRera() {
    let rawPins = [];
    let directoryEvidence = {};
    try {
      let val = null;
      if (typeof V8MicroMarkets !== "undefined" && typeof V8MicroMarkets.loadLiveGujReraData === "function") {
        val = await V8MicroMarkets.loadLiveGujReraData();
      }
      if (!val || !Array.isArray(val.pins)) {
        const r = await MasterDB.getMeta(META_KEY_GUJRERA_PINS);
        val = r ? (r.value || r) : null;
      }
      if (val && Array.isArray(val.pins)) {rawPins = val.pins; directoryEvidence = val.directoryEvidence || {};}
    } catch (_) {}

    const seen = new Set();
    const seenIdentity = new Set();
    allSites = [];
    for (let i = 0; i < rawPins.length; i++) {
      const p = rawPins[i];
      if (!Array.isArray(p) || p.length < 3) continue;
      const lat = Number(p[0]), lng = Number(p[1]);
      if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat)>90 || Math.abs(lng)>180 || (lat===0&&lng===0)) continue;
      const name = String(p[3] || "RERA Project").trim();
      const city = inferCity(lat, lng, p[4]);
      const cluster = inferCluster(city, lat, lng);
      const identity = JSON.stringify([lat,lng,name.toLowerCase(),String(p[12]||p[5]||"")]);
      if(seenIdentity.has(identity))continue;
      seenIdentity.add(identity);
      const baseId = makeStableSiteId(city, lat, lng, name);
      let gvlcSiteId=baseId;
      if(seen.has(baseId)){
        // Preserve the existing key for the first record, but never drop a distinct colliding site.
        let hash=2166136261;for(const ch of identity){hash=Math.imul(hash^ch.charCodeAt(0),16777619);}
        gvlcSiteId=baseId+"-"+(hash>>>0).toString(36);
        let seq=1;while(seen.has(gvlcSiteId))gvlcSiteId=baseId+"-"+(hash>>>0).toString(36)+"-"+(seq++);
      }
      seen.add(gvlcSiteId);
      allSites.push({
        gvlcSiteId,
        lat,
        lng,
        tier: Number(p[2] || 1),
        name,
        city,
        cluster,
        regNo: String(p[5] || ""),
        promoter: String(p[6] || ""),
        address: String(p[7] || ""),
        costCr: Number(p[9] || 0),
        projectId: String(p[12] || ""),
        scheduled: (typeof GVLCOpportunity!=="undefined" ? [p[10],directoryEvidence[p[12]]?.registeredEnd,directoryEvidence[p[12]]?.extension].map(GVLCOpportunity.date).filter(Boolean).sort().pop() : p[10]) || "",
        officialStatus: String(directoryEvidence[p[12]]?.status || ""),
        rawCost: String(directoryEvidence[p[12]]?.rawCost || "")
      });
    }
  }

  function getSiteMeta(siteId) {
    return siteMetaMap[siteId] || {
      dmsId: "",
      ownership: "UNASSIGNED", // KAM | B2C | UNASSIGNED
      builderId: "",
      stage: "",
      completion: "",
      milestones: { comm: false, visit: false, disc: false, pres: false, quote: false },
      kamExec: "",
      estValue: "",
      contact: "",
      remarks: "",
      updatedAt: ""
    };
  }

  function getBuilderById(bid) {
    if (!bid) return null;
    return builders.find((b) => b.id === bid) || null;
  }

  async function autoMapBuildersToSites() {
    if (!allSites.length) {
      if (typeof showToast === "function") showToast("Sync RERA sites and configure the official KAM roster first!");
      return 0;
    }
    const before = {...siteMetaMap};
    let matched=0;const cfg=GVLCOpportunity.settings();
    for(const site of allSites){const a=GVLCOpportunity.account(site.promoter,cfg);if(!a.confirmed||!site.regNo)continue;const current=getSiteMeta(site.gvlcSiteId);if(current.ownership!=="UNASSIGNED"&&current.ownership!=="KAM")continue;const b=builders.find(x=>GVLCOpportunity.account(x.name,cfg).group===a.group)||builders.find(x=>String(x.name).toLowerCase()===String(a.group).toLowerCase());if(current.ownership==="KAM"&&current.builderId&&(!b||current.builderId!==b.id))continue;if(current.ownership!=="KAM"||current.kamExec!==a.owner){siteMetaMap[site.gvlcSiteId]={...current,ownership:"KAM",builderId:b?.id||current.builderId||"",kamExec:a.owner||current.kamExec||"",updatedAt:new Date().toISOString().slice(0,10)};matched++;}}
    try { await saveSiteMetaMap(); } catch(err) {siteMetaMap=before;alert("Could not save site assignments. Please retry.");return 0;}
    if (typeof showToast === "function") {
      showToast(`⚡ Auto-Mapped ${matched.toLocaleString("en-IN")} sites using confirmed exact promoter aliases. Existing manual assignments retained.`);
    }
    render();
    return matched;
  }

  async function bulkAssignRemainingToB2c() {
    if (!allSites.length) return;
    const scopeLabel = state.cluster === "ALL" ? "All Gujarat" : state.cluster;
    const before = {...siteMetaMap};
    let count = 0;
    for (let i = 0; i < allSites.length; i++) {
      const s = allSites[i];
      if (state.cluster !== "ALL" && s.cluster !== state.cluster) continue;
      if (state.city !== "ALL" && s.city !== state.city) continue;
      const cur = getSiteMeta(s.gvlcSiteId);
      if (cur.ownership === "KAM") continue; // Strictly protect KAM sites!
      if (cur.ownership !== "B2C") {
        siteMetaMap[s.gvlcSiteId] = {
          ...cur,
          ownership: "B2C",
          updatedAt: new Date().toISOString().slice(0, 10)
        };
        count++;
      }
    }
    try { await saveSiteMetaMap(); } catch(err) {siteMetaMap=before;alert("Could not save site assignments. Please retry.");return;}
    if (typeof showToast === "function") {
      showToast(`🛒 Assigned ${count.toLocaleString("en-IN")} remaining sites in ${scopeLabel} to B2C Retail!`);
    }
    render();
  }

  function getFilteredSites() {
    const q = state.search.trim().toLowerCase();
    return allSites.filter((s) => {
      if (state.cluster !== "ALL" && s.cluster !== state.cluster) return false;
      if (state.city !== "ALL" && s.city !== state.city) return false;
      const m = getSiteMeta(s.gvlcSiteId);
      if (state.ownership !== "ALL" && m.ownership !== state.ownership) return false;
      if (state.builderId !== "ALL" && m.builderId !== state.builderId) return false;
      if (q) {
        const bObj = getBuilderById(m.builderId);
        const hay = `${s.name} ${s.gvlcSiteId} ${m.dmsId || ""} ${s.city} ${s.promoter} ${bObj ? bObj.name : ""} ${m.remarks || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function formatMilestonesSummary(ms) {
    if (!ms) return "";
    const list = [];
    if (ms.comm) list.push("Comm");
    if (ms.visit) list.push("Visit");
    if (ms.disc) list.push("Disc");
    if (ms.pres) list.push("Pres");
    if (ms.quote) list.push("Quote");
    return list.join(" → ");
  }

  function exportKamOrB2cExcel(mode) {
    // mode: "KAM_ACTIVITY" | "B2C_HANDOVER"
    if (typeof GVLCLocator === "undefined" || typeof GVLCLocator.exportMultiSheetXlsx !== "function") {
      if (typeof showToast === "function") showToast("Excel exporter unavailable.");
      return;
    }
    const headers = [
      "Sr No", "GVLC Site ID", "DMS Site ID", "Project / Site Name", "Account Ownership",
      "Parent Builder Account", "Cluster", "City", "Site Stage", "Expected Completion",
      "Milestones Done", "KAM Executive", "Expected Value (₹ L)", "Contact / Remarks",
      "Latitude", "Longitude", "Google Maps Link", "Google Search Link", "Last Updated"
    ];

    const rows = [];
    for (let i = 0; i < allSites.length; i++) {
      const s = allSites[i];
      if (state.cluster !== "ALL" && s.cluster !== state.cluster) continue;
      if (state.city !== "ALL" && s.city !== state.city) continue;
      const m = getSiteMeta(s.gvlcSiteId);
      if (mode === "B2C_HANDOVER") {
        if (m.ownership !== "B2C") continue; // Zero overlap with KAM!
      } else {
        // KAM_ACTIVITY: include KAM sites or any site with DMS ID / milestones / remarks
        const hasActivity = Boolean(m.dmsId || m.stage || m.remarks || formatMilestonesSummary(m.milestones));
        if (m.ownership !== "KAM" && !hasActivity) continue;
      }
      const bObj = getBuilderById(m.builderId);
      const gmaps = `https://www.google.com/maps/search/?api=1&query=${s.lat},${s.lng}`;
      const gsearch = `https://www.google.com/search?q=${encodeURIComponent(`${s.name} ${s.city} builder office contact`)}`;
      rows.push([
        rows.length + 1,
        s.gvlcSiteId,
        m.dmsId || "",
        s.name,
        m.ownership === "KAM" ? "KAM (Top Builder)" : (m.ownership === "B2C" ? "Assigned to B2C" : "Unassigned"),
        bObj ? bObj.name : (s.promoter || ""),
        s.cluster,
        s.city,
        m.stage || "",
        m.completion || "",
        formatMilestonesSummary(m.milestones),
        m.kamExec || (bObj ? bObj.owner : ""),
        m.estValue || "",
        [m.contact, m.remarks].filter(Boolean).join(" | "),
        s.lat,
        s.lng,
        gmaps,
        gsearch,
        m.updatedAt || ""
      ]);
    }

    if (!rows.length) {
      if (typeof showToast === "function") {
        showToast(mode === "B2C_HANDOVER"
          ? "No sites marked 'Assigned to B2C' in this cluster yet!"
          : "No KAM or updated sites found to export yet!");
      }
      return;
    }

    const dateTag = new Date().toISOString().slice(0, 10);
    const clTag = state.cluster === "ALL" ? "AllGujarat" : state.cluster.replace(/\s+/g, "");
    const fname = mode === "B2C_HANDOVER"
      ? `GVLC_B2C_Retail_Handover_${clTag}_${dateTag}.xlsx`
      : `GVLC_KAM_Activity_DMS_${clTag}_${dateTag}.xlsx`;
    const sheetName = mode === "B2C_HANDOVER" ? "B2C_Retail_Handover" : "KAM_Activity_DMS";
    GVLCLocator.exportMultiSheetXlsx([
      { name: sheetName, headers, rows, numericCols: new Set([0, 14, 15]) }
    ], fname).then(()=>{if(typeof showToast==="function")showToast(`📥 Exported ${rows.length.toLocaleString("en-IN")} sites to ${fname}!`);}).catch(err=>{if(typeof showToast==="function")showToast("Export failed: "+err.message);});
  }

  function openSiteCardModal(siteId) {
    const s = allSites.find((x) => x.gvlcSiteId === siteId);
    if (!s) return;
    const m = getSiteMeta(siteId);
    const ms = m.milestones || {};
    const bodyEl = document.getElementById("v7ListModalBody");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    const modal = document.getElementById("v7ListModal");
    if (!modal || !bodyEl) return;

    titleEl.textContent = `🏢 ${s.name}`;
    if (summaryEl) {
      summaryEl.innerHTML = `<strong>${esc(s.gvlcSiteId)}</strong> • ${esc(s.cluster)} • ${esc(s.city)} (${s.lat.toFixed(4)}, ${s.lng.toFixed(4)})`;
    }
    if (actionBtn) actionBtn.classList.add("hidden");

    const builderOpts = `<option value="">-- Not Linked to Parent Builder --</option>` +
      builders.map((b) => `<option value="${esc(b.id)}" ${m.builderId === b.id ? "selected" : ""}>${esc(b.name)}</option>`).join("");

    const gmapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${s.lat},${s.lng}`;
    const gsearchUrl = `https://www.google.com/search?q=${encodeURIComponent(`${s.name} ${s.city} builder contact`)}`;

    bodyEl.innerHTML = `
      <div style="display:flex; gap:6px; margin-bottom:10px; flex-wrap:wrap;">
        <a href="${gsearchUrl}" target="_blank" rel="noopener" class="btn btn-secondary btn-xs" style="text-decoration:none;">🔍 Search on Google</a>
        <a href="${gmapsUrl}" target="_blank" rel="noopener" class="btn btn-primary btn-xs" style="text-decoration:none; background:#0f766e;">📍 Directions</a>
      </div>

      <div style="background:#fdf2f8;border:1px solid #f5d0fe;border-radius:8px;padding:8px;margin-bottom:10px;font-size:11.5px;overflow-wrap:anywhere;">
        <strong style="color:#810055;">GujRERA source details (read-only)</strong><br>
        Registration: ${esc(s.regNo || "Unknown")} · ID: ${esc(s.projectId || "Unknown")}<br>
        Promoter: ${esc(s.promoter || "Unknown")}<br>
        Address: ${esc(s.address || "Unknown")}<br>
        Scheduled completion / extension: ${esc(s.scheduled || "Unknown")}<br>
        Official status: ${esc(s.officialStatus || "Unknown")}<br>
        Project cost: ${s.costCr>0 ? `₹${esc(s.costCr)} Cr (stored)` : s.rawCost ? `${esc(s.rawCost)} (raw; unit unverified)` : "Unknown"}<br>
        <span class="muted-note">Scheduled date is not actual possession. Verify GPS match and site stage.</span>
      </div>

      <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:8px; padding:8px; margin-bottom:10px;">
        <div style="font-size:11px; font-weight:700; color:#334155; margin-bottom:6px;">Account Ownership (KAM vs B2C Retail)</div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="btn btn-xs kam-own-btn" data-own="KAM" style="${m.ownership === "KAM" ? "background:#810055;color:#fff;" : "background:#fff;color:#334155;border:1px solid #cbd5e1;"}">🏢 KAM (Top Builder)</button>
          <button type="button" class="btn btn-xs kam-own-btn" data-own="B2C" style="${m.ownership === "B2C" ? "background:#15803d;color:#fff;" : "background:#fff;color:#334155;border:1px solid #cbd5e1;"}">🛒 Assigned to B2C</button>
          <button type="button" class="btn btn-xs kam-own-btn" data-own="UNASSIGNED" style="${m.ownership === "UNASSIGNED" ? "background:#475569;color:#fff;" : "background:#fff;color:#334155;border:1px solid #cbd5e1;"}">⏳ Unassigned</button>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">DMS Site ID / Ref No.</label>
          <input type="text" id="kamInDmsId" class="search-input" style="padding:6px; font-size:12px;" value="${esc(m.dmsId || "")}" placeholder="e.g. DMS-AHM-8821" />
        </div>
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">Link Parent Builder</label>
          <select id="kamInBuilder" class="search-input" style="padding:6px; font-size:12px;">${builderOpts}</select>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">Site Stage</label>
          <select id="kamInStage" class="search-input" style="padding:6px; font-size:12px;">
            <option value="">-- Select Stage --</option>
            ${["Excavation", "RCC Structure", "Brickwork / Plaster", "Finishing / Doors", "Ready / Handover"].map((st) =>
              `<option value="${st}" ${m.stage === st ? "selected" : ""}>${st}</option>`).join("")}
          </select>
        </div>
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">Expected Completion</label>
          <input type="text" id="kamInComp" class="search-input" style="padding:6px; font-size:12px;" value="${esc(m.completion || "")}" placeholder="e.g. Q4 2026 / 2027" />
        </div>
      </div>

      <div style="background:#fdf2f8; border:1px solid #f5d0fe; border-radius:8px; padding:8px; margin-bottom:8px;">
        <div style="font-size:11px; font-weight:700; color:#810055; margin-bottom:6px;">KAM Activity Milestones</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:5px; font-size:11.5px;">
          <label><input type="checkbox" id="kamMsComm" ${ms.comm ? "checked" : ""}/> Communication Done</label>
          <label><input type="checkbox" id="kamMsVisit" ${ms.visit ? "checked" : ""}/> Visit Done</label>
          <label><input type="checkbox" id="kamMsDisc" ${ms.disc ? "checked" : ""}/> Product Discussion</label>
          <label><input type="checkbox" id="kamMsPres" ${ms.pres ? "checked" : ""}/> Presentation Done</label>
          <label><input type="checkbox" id="kamMsQuote" ${ms.quote ? "checked" : ""}/> Quote Submitted</label>
        </div>
      </div>

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-bottom:8px;">
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">KAM Executive</label>
          <input type="text" id="kamInExec" class="search-input" style="padding:6px; font-size:12px;" value="${esc(m.kamExec || "")}" placeholder="Name" />
        </div>
        <div>
          <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">Expected Value (₹ L)</label>
          <input type="text" id="kamInVal" class="search-input" style="padding:6px; font-size:12px;" value="${esc(m.estValue || "")}" placeholder="e.g. 25" />
        </div>
      </div>

      <div style="margin-bottom:10px;">
        <label style="font-size:10.5px; font-weight:700; display:block; margin-bottom:2px;">Builder Contact / Remarks</label>
        <input type="text" id="kamInRemarks" class="search-input" style="padding:6px; font-size:12px;" value="${esc(m.remarks || "")}" placeholder="Purchase manager name, phone, next follow-up..." />
      </div>

      <button type="button" id="kamSaveSiteBtn" class="btn btn-primary btn-sm" style="width:100%;">💾 Save KAM Site Update</button>
    `;

    let selectedOwn = m.ownership || "UNASSIGNED";
    bodyEl.querySelectorAll(".kam-own-btn").forEach((btn) => {
      btn.onclick = () => {
        selectedOwn = btn.dataset.own;
        bodyEl.querySelectorAll(".kam-own-btn").forEach((b) => {
          const o = b.dataset.own;
          if (o === selectedOwn) {
            b.style.background = o === "KAM" ? "#810055" : (o === "B2C" ? "#15803d" : "#475569");
            b.style.color = "#fff";
            b.style.border = "none";
          } else {
            b.style.background = "#fff";
            b.style.color = "#334155";
            b.style.border = "1px solid #cbd5e1";
          }
        });
      };
    });

    document.getElementById("kamSaveSiteBtn").onclick = async () => {
      const bId = document.getElementById("kamInBuilder").value;
      if (bId && selectedOwn === "UNASSIGNED") selectedOwn = "KAM";
      const previous = siteMetaMap[siteId];
      siteMetaMap[siteId] = {
        ...m,
        dmsId: document.getElementById("kamInDmsId").value.trim(),
        ownership: selectedOwn,
        builderId: bId,
        stage: document.getElementById("kamInStage").value,
        completion: document.getElementById("kamInComp").value.trim(),
        milestones: {
          comm: document.getElementById("kamMsComm").checked,
          visit: document.getElementById("kamMsVisit").checked,
          disc: document.getElementById("kamMsDisc").checked,
          pres: document.getElementById("kamMsPres").checked,
          quote: document.getElementById("kamMsQuote").checked
        },
        kamExec: document.getElementById("kamInExec").value.trim(),
        estValue: document.getElementById("kamInVal").value.trim(),
        contact: m.contact || "",
        remarks: document.getElementById("kamInRemarks").value.trim(),
        updatedAt: new Date().toISOString().slice(0, 10)
      };
      const saveButton = document.getElementById("kamSaveSiteBtn");
      saveButton.disabled=true;
      try { await saveSiteMetaMap(); } catch (err) {
        if(previous)siteMetaMap[siteId]=previous;else delete siteMetaMap[siteId];
        saveButton.disabled=false;
        alert("Could not save site details. Please retry: "+(err.message||err));return;
      }
      modal.classList.add("hidden");
      if (typeof showToast === "function") showToast(`✅ Saved KAM update for ${s.name}`);
      render();
    };

    modal.classList.remove("hidden");
  }

  function renderMapCanvas(container, sites) {
    container.innerHTML = `<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:6px;">
      <div class="small-label" style="margin:0 0 5px;">🟣 KAM • 🟢 B2C • 🔵 Unassigned • Gray: mixed cluster</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:6px;align-items:center;">
        <button type="button" id="kamZoomIn" class="btn btn-primary btn-xs" aria-label="Zoom in">＋ Zoom</button>
        <button type="button" id="kamZoomOut" class="btn btn-secondary btn-xs" aria-label="Zoom out">− Zoom</button>
        <button type="button" id="kamFit" class="btn btn-secondary btn-xs">↺ Fit all</button>
        <button type="button" id="kamExpand" class="btn btn-secondary btn-xs" aria-pressed="false">⛶ Expand</button>
        <span id="kamMapCount" role="status" style="font-size:11px;color:#475569;"></span>
      </div>
      <canvas id="kamMapCanvas" tabindex="0" aria-label="Local project coordinate map. Arrow keys pan; plus and minus zoom. Use List view for keyboard site selection." style="width:100%;height:340px;background:#e2e8f0;border-radius:6px;cursor:grab;display:block;touch-action:none;"></canvas>
      <div class="muted-note" style="margin-top:5px;">Scroll to zoom • drag to pan • tap a pin to edit • tap a numbered cluster to choose a site. Coordinate plot, not a street map.</div>
      <div id="kamMapChoices" hidden style="margin-top:6px;"></div>
    </div>`;
    const canvas=container.querySelector('#kamMapCanvas'), ctx=canvas.getContext('2d'), count=container.querySelector('#kamMapCount'), choices=container.querySelector('#kamMapChoices');
    if(!sites.length){count.textContent='No matching sites';return;}
    let minLat=90,maxLat=-90,minLng=180,maxLng=-180;
    for(const s of sites){minLat=Math.min(minLat,s.lat);maxLat=Math.max(maxLat,s.lat);minLng=Math.min(minLng,s.lng);maxLng=Math.max(maxLng,s.lng);}
    const cos=Math.max(0.01,Math.cos((minLat+maxLat)*Math.PI/360));
    const key=JSON.stringify([state.cluster,state.city,state.ownership,state.builderId,state.search,sites.length,minLat,maxLat,minLng,maxLng]);
    if(!mapViewport||mapViewport.key!==key)mapViewport={key,x:(minLng+maxLng)/2*cos,y:(minLat+maxLat)/2,zoom:1,expanded:false};
    const v=mapViewport;
    let w=0,h=0,scale=1,hitboxes=[],raf=0,drag=null;
    const color=o=>o==='KAM'?'#810055':o==='B2C'?'#15803d':'#2563eb';
    function requestDraw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;draw();});}
    function draw(){
      if(!canvas.isConnected)return;
      const rect=canvas.getBoundingClientRect();w=rect.width;h=rect.height;if(w<1||h<1)return;
      const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);
      scale=Math.min(Math.max(1,w-36)/Math.max(.002,(maxLng-minLng)*cos),Math.max(1,h-36)/Math.max(.002,maxLat-minLat))*v.zoom;
      ctx.fillStyle='#f1f5f9';ctx.fillRect(0,0,w,h);ctx.strokeStyle='#e2e8f0';ctx.lineWidth=1;
      for(let g=1;g<6;g++){ctx.beginPath();ctx.moveTo(w*g/6,0);ctx.lineTo(w*g/6,h);ctx.moveTo(0,h*g/6);ctx.lineTo(w,h*g/6);ctx.stroke();}
      const cells=new Map();let visible=0;const cellSize=26;
      for(const s of sites){const x=w/2+(s.lng*cos-v.x)*scale,y=h/2-(s.lat-v.y)*scale;if(x<0||x>w||y<0||y>h)continue;visible++;
        const k=`${Math.floor(x/cellSize)},${Math.floor(y/cellSize)}`,o=getSiteMeta(s.gvlcSiteId).ownership||'UNASSIGNED';let c=cells.get(k);if(!c){c={x:0,y:0,sites:[],owners:new Set()};cells.set(k,c);}c.x+=x;c.y+=y;c.sites.push(s);c.owners.add(o);}
      hitboxes=[];for(const c of cells.values()){const n=c.sites.length,x=c.x/n,y=c.y/n,r=n>1?Math.min(15,8+Math.log10(n)*3):5;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=c.owners.size===1?color([...c.owners][0]):'#475569';ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.1;ctx.stroke();if(n>1){ctx.fillStyle='white';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(n>999?'999+':String(n),x,y);}hitboxes.push({x,y,r,sites:c.sites});}
      count.textContent=`${visible.toLocaleString('en-IN')} / ${sites.length.toLocaleString('en-IN')} sites in view · ${v.zoom.toFixed(1)}×`;
    }
    function clearChoices(){choices.hidden=true;choices.replaceChildren();}
    function zoom(f,x=w/2,y=h/2){const next=Math.max(.5,Math.min(1024,v.zoom*f)),ratio=next/v.zoom;if(ratio===1)return;v.x+=(x-w/2)/scale*(1-1/ratio);v.y-=(y-h/2)/scale*(1-1/ratio);v.zoom=next;clearChoices();draw();}
    function chooseSites(group){clearChoices();choices.hidden=false;let page=0;const size=25;
      const heading=document.createElement('strong');heading.textContent=`${group.length} nearby sites — select a project`;choices.append(heading);
      const list=document.createElement('div');list.style.cssText='display:grid;gap:4px;margin:6px 0;max-height:230px;overflow:auto;';choices.append(list);
      const nav=document.createElement('div');choices.append(nav);
      function show(){list.replaceChildren();nav.replaceChildren();for(const s of group.slice(page*size,(page+1)*size)){const btn=document.createElement('button');btn.type='button';btn.className='btn btn-secondary btn-xs';btn.style.cssText='text-align:left;white-space:normal;';btn.textContent=`${s.name} · ${s.city} · ${getSiteMeta(s.gvlcSiteId).ownership}`;btn.onclick=()=>openSiteCardModal(s.gvlcSiteId);list.append(btn);}for(const [label,delta] of [['← Previous',-1],['Next →',1]]){const b=document.createElement('button');b.type='button';b.className='btn btn-secondary btn-xs';b.textContent=label;b.disabled=page+delta<0||(page+delta)*size>=group.length;b.onclick=()=>{page+=delta;show();};nav.append(b);}const info=document.createElement('span');info.textContent=` Page ${page+1}/${Math.ceil(group.length/size)}`;nav.append(info);}
      show();
    }
    function selectAt(x,y){let best=null,dist=Infinity;for(const hit of hitboxes){const d=Math.hypot(hit.x-x,hit.y-y);if(d<=hit.r+5&&d<dist){best=hit;dist=d;}}if(!best){clearChoices();return;}if(best.sites.length===1)openSiteCardModal(best.sites[0].gvlcSiteId);else chooseSites(best.sites);}
    const pos=e=>{const r=canvas.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
    canvas.addEventListener('wheel',e=>{e.preventDefault();const p=pos(e);zoom(Math.exp(Math.max(-1,Math.min(1,-e.deltaY*.002))),p.x,p.y);},{passive:false});
    canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;const p=pos(e);drag={id:e.pointerId,x:p.x,y:p.y,baseX:v.x,baseY:v.y,moved:false};canvas.setPointerCapture(e.pointerId);canvas.style.cursor='grabbing';});
    canvas.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=pos(e),dx=p.x-drag.x,dy=p.y-drag.y;if(Math.hypot(dx,dy)>4)drag.moved=true;if(drag.moved){v.x=drag.baseX-dx/scale;v.y=drag.baseY+dy/scale;clearChoices();requestDraw();}});
    canvas.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const moved=drag.moved;drag=null;canvas.style.cursor='grab';if(!moved){const p=pos(e);selectAt(p.x,p.y);}});
    canvas.addEventListener('pointercancel',()=>{drag=null;canvas.style.cursor='grab';});
    canvas.addEventListener('lostpointercapture',()=>{drag=null;canvas.style.cursor='grab';});
    canvas.addEventListener('keydown',e=>{if(['+','=','-','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='+'||e.key==='=')zoom(1.5);else if(e.key==='-')zoom(1/1.5);else{v.x+=({ArrowLeft:-50,ArrowRight:50}[e.key]||0)/scale;v.y+=({ArrowDown:-50,ArrowUp:50}[e.key]||0)/scale;clearChoices();draw();}}});
    container.querySelector('#kamZoomIn').onclick=()=>zoom(1.5);container.querySelector('#kamZoomOut').onclick=()=>zoom(1/1.5);
    container.querySelector('#kamFit').onclick=()=>{v.x=(minLng+maxLng)/2*cos;v.y=(minLat+maxLat)/2;v.zoom=1;clearChoices();draw();};
    const expand=container.querySelector('#kamExpand');function resize(){canvas.style.height=v.expanded?'min(65vh,700px)':'340px';expand.textContent=v.expanded?'⛶ Compact':'⛶ Expand';expand.setAttribute('aria-pressed',String(v.expanded));draw();}expand.onclick=()=>{v.expanded=!v.expanded;resize();};
    resize();if(typeof ResizeObserver!=='undefined'){mapResizeObserver=new ResizeObserver(()=>requestDraw());mapResizeObserver.observe(canvas);}
  }

  function renderBuildersView(container) {
    const countsByBuilder = {};
    allSites.forEach((s) => {
      const m = getSiteMeta(s.gvlcSiteId);
      if (m.builderId) {
        if (!countsByBuilder[m.builderId]) countsByBuilder[m.builderId] = { total: 0, visited: 0, quoted: 0 };
        countsByBuilder[m.builderId].total++;
        if (m.milestones && m.milestones.visit) countsByBuilder[m.builderId].visited++;
        if (m.milestones && m.milestones.quote) countsByBuilder[m.builderId].quoted++;
      }
    });

    const cards = builders.map((b) => {
      const st = countsByBuilder[b.id] || { total: 0, visited: 0, quoted: 0 };
      return `
        <div class="v7-hub-card" style="margin-bottom:6px; display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <div style="flex:1;">
            <strong style="color:#810055; font-size:12px;">🏢 ${esc(b.name)}</strong>
            <div style="font-size:10px; color:#475569;">Keywords: ${esc((b.keywords || []).join(", "))}</div>
            <div style="font-size:10.5px; color:#0f766e; margin-top:2px;">Sites: <strong>${st.total}</strong> • Visited: <strong>${st.visited}</strong> • Quote: <strong>${st.quoted}</strong></div>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <button type="button" class="btn btn-primary btn-xs kam-view-b-sites" data-bid="${esc(b.id)}">View Sites</button>
            <button type="button" class="btn btn-secondary btn-xs kam-del-b" data-bid="${esc(b.id)}" style="color:#dc2626;">Delete</button>
          </div>
        </div>
      `;
    }).join("") || `<div class="muted-note">No Top Builders added yet. Paste your list below!</div>`;

    container.innerHTML = `
      <div class="v7-hub-card" style="margin-bottom:8px; background:#fdf2f8; border-color:#f5d0fe;">
        <div style="font-weight:800; color:#810055; font-size:11.5px; margin-bottom:4px;">➕ Bulk Add Top 30–40 Builders</div>
        <div style="font-size:10px; color:#475569; margin-bottom:4px;">One per line: <code>Builder Name : keyword1, keyword2</code></div>
        <textarea id="kamBulkBuildersTxt" rows="3" class="search-input" style="font-size:11px; padding:6px; margin-bottom:6px;" placeholder="e.g.&#10;Bakeri Group : bakeri, city&#10;Arvind SmartSpaces : arvind, uplife"></textarea>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" id="kamBulkAddSaveBtn" class="btn btn-primary btn-xs">✅ Add Builders</button>
          <button type="button" id="kamRunAutoMapBtn2" class="btn btn-whatsapp btn-xs">⚡ Auto-Map All Sites</button>
        </div>
      </div>
      ${cards}
    `;

    document.getElementById("kamBulkAddSaveBtn").onclick = async () => {
      const txt = (document.getElementById("kamBulkBuildersTxt").value || "").trim();
      if (!txt) return;
      const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      const before = builders.slice();
      let added = 0;
      lines.forEach((line) => {
        const parts = line.split(":");
        const name = (parts[0] || "").trim();
        if (!name) return;
        const kws = parts[1]
          ? parts[1].split(",").map((k) => k.trim().toLowerCase()).filter(Boolean)
          : [name.toLowerCase()];
        builders.push({
          id: "b_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          name,
          keywords: kws,
          owner: "",
          dmsAccountId: ""
        });
        added++;
      });
      try {await saveBuilders();} catch(err){builders=before;alert("Could not save builder list. Please retry.");return;}
      if (typeof showToast === "function") showToast(`✅ Added ${added} Parent Builder Accounts!`);
      render();
    };

    document.getElementById("kamRunAutoMapBtn2").onclick = () => autoMapBuildersToSites();

    container.querySelectorAll(".kam-view-b-sites").forEach((btn) => {
      btn.onclick = () => {
        state.builderId = btn.dataset.bid;
        state.ownership = "ALL";
        state.viewMode = "list";
        state.page = 1;
        render();
      };
    });

    container.querySelectorAll(".kam-del-b").forEach((btn) => {
      btn.onclick = async () => {
        const before=builders;
        builders = builders.filter((b) => b.id !== btn.dataset.bid);
        try {await saveBuilders();} catch(err){builders=before;alert("Could not save builder list. Please retry.");return;}
        if (typeof showToast === "function") showToast("Removed builder account.");
        render();
      };
    });
  }

  function render() {
    const root = document.getElementById("kamModuleRoot");
    if (!root) return;

    const kamCount = allSites.filter((s) => getSiteMeta(s.gvlcSiteId).ownership === "KAM").length;
    const b2cCount = allSites.filter((s) => getSiteMeta(s.gvlcSiteId).ownership === "B2C").length;
    const unCount = allSites.length - kamCount - b2cCount;

    const clusters = ["ALL", "Central Gujarat", "South Gujarat", "Saurashtra", "Kutch", "North Gujarat"];
    const citiesSet = new Set();
    allSites.forEach((s) => {
      if (state.cluster === "ALL" || s.cluster === state.cluster) citiesSet.add(s.city);
    });
    const cities = ["ALL", ...Array.from(citiesSet).sort()];
    if (!cities.includes(state.city)) state.city = "ALL";

    lastFiltered = getFilteredSites();
    const totalPages = Math.max(1, Math.ceil(lastFiltered.length / state.pageSize));
    if (state.page > totalPages) state.page = 1;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageItems = lastFiltered.slice(startIdx, startIdx + state.pageSize);

    const activeBuilder = state.builderId !== "ALL" ? getBuilderById(state.builderId) : null;

    root.innerHTML = `
      <section class="card" style="margin-bottom:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px; gap:6px; flex-wrap:wrap;">
          <div class="drawer-title" style="margin:0;">🏢 KAM Pre-Sales Radar &amp; B2C Handover</div>
          <button type="button" id="kamReloadReraBtn" class="btn btn-secondary btn-xs">🔄 Refresh RERA</button>
        </div>

        <div style="font-size:11px; color:#334155; background:#f8fafc; border:1px solid #e2e8f0; border-radius:6px; padding:6px 8px; margin-bottom:8px;">
          Total RERA: <strong>${allSites.length.toLocaleString("en-IN")}</strong> •
          <span style="color:#810055;">🏢 KAM: <strong>${kamCount.toLocaleString("en-IN")}</strong></span> •
          <span style="color:#15803d;">🛒 B2C: <strong>${b2cCount.toLocaleString("en-IN")}</strong></span> •
          <span style="color:#475569;">⏳ Unassigned: <strong>${unCount.toLocaleString("en-IN")}</strong></span>
        </div>

        <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; margin-bottom:6px;">
          <select id="kamClusterSel" class="search-input" style="padding:6px; font-size:11.5px;">
            ${clusters.map((c) => `<option value="${esc(c)}" ${state.cluster === c ? "selected" : ""}>${c === "ALL" ? "🌐 All Clusters" : esc(c)}</option>`).join("")}
          </select>
          <select id="kamCitySel" class="search-input" style="padding:6px; font-size:11.5px;">
            ${cities.map((c) => `<option value="${esc(c)}" ${state.city === c ? "selected" : ""}>${c === "ALL" ? "🏙️ All Cities" : esc(c)}</option>`).join("")}
          </select>
        </div>

        <input type="text" id="kamSearchInput" class="search-input" style="padding:7px 10px; font-size:12px; margin-bottom:6px;" value="${esc(state.search)}" placeholder="🔍 Search Project, Builder, GVLC ID or DMS Site ID..." />

        <div style="display:flex; gap:4px; flex-wrap:wrap; margin-bottom:8px;">
          ${[
            ["ALL", "All"],
            ["KAM", "🏢 KAM Only"],
            ["B2C", "🛒 B2C"],
            ["UNASSIGNED", "⏳ Unassigned"]
          ].map(([k, lbl]) => `
            <button type="button" class="btn btn-xs kam-own-filter" data-own="${k}" style="${state.ownership === k ? "background:#810055;color:#fff;" : "background:#f1f5f9;color:#334155;"}">${lbl}</button>
          `).join("")}
          ${activeBuilder ? `<button type="button" id="kamClearBuilderFilter" class="btn btn-xs" style="background:#fef3c7; color:#92400e;">🏢 ${esc(activeBuilder.name)} ✕</button>` : ""}
        </div>

        <div style="display:flex; gap:5px; flex-wrap:wrap; margin-bottom:6px;">
          <button type="button" id="kamViewListBtn" class="btn btn-xs" style="${state.viewMode === "list" ? "background:#1e3a8a;color:#fff;" : "background:#f1f5f9;color:#334155;"}">📋 List (${lastFiltered.length.toLocaleString("en-IN")})</button>
          <button type="button" id="kamViewMapBtn" class="btn btn-xs" style="${state.viewMode === "map" ? "background:#1e3a8a;color:#fff;" : "background:#f1f5f9;color:#334155;"}">🗺️ Map View</button>
          <button type="button" id="kamViewBuildersBtn" class="btn btn-xs" style="${state.viewMode === "builders" ? "background:#1e3a8a;color:#fff;" : "background:#f1f5f9;color:#334155;"}">🏗️ Top Builders (${builders.length})</button>
        </div>

        <div style="display:flex; gap:5px; flex-wrap:wrap; padding-top:6px; border-top:1px dashed #cbd5e1;">
          <button type="button" id="kamAutoMapBtn" class="btn btn-secondary btn-xs">⚡ Auto-Map Builders</button>
          <button type="button" id="kamBulkB2cBtn" class="btn btn-secondary btn-xs" style="color:#15803d;">🛒 Assign Remaining → B2C</button>
          <button type="button" id="kamExportKamBtn" class="btn btn-primary btn-xs">📊 KAM Activity Excel</button>
          <button type="button" id="kamExportB2cBtn" class="btn btn-whatsapp btn-xs">📥 B2C Handover Excel</button>
        </div>
      </section>

      <div id="kamContentBody"></div>
    `;

    // Wire header controls
    document.getElementById("kamReloadReraBtn").onclick = async () => {
      await loadSitesFromRera();
      if (typeof showToast === "function") showToast(`🔄 Loaded ${allSites.length.toLocaleString("en-IN")} RERA sites into KAM Radar.`);
      render();
    };
    document.getElementById("kamClusterSel").onchange = (e) => { state.cluster = e.target.value; state.city = "ALL"; state.page = 1; render(); };
    document.getElementById("kamCitySel").onchange = (e) => { state.city = e.target.value; state.page = 1; render(); };
    document.getElementById("kamSearchInput").oninput = (e) => { state.search = e.target.value; state.page = 1; renderBodyOnly(); };
    root.querySelectorAll(".kam-own-filter").forEach((b) => {
      b.onclick = () => { state.ownership = b.dataset.own; state.page = 1; render(); };
    });
    const clrB = document.getElementById("kamClearBuilderFilter");
    if (clrB) clrB.onclick = () => { state.builderId = "ALL"; state.page = 1; render(); };

    document.getElementById("kamViewListBtn").onclick = () => { state.viewMode = "list"; render(); };
    document.getElementById("kamViewMapBtn").onclick = () => { state.viewMode = "map"; render(); };
    document.getElementById("kamViewBuildersBtn").onclick = () => { state.viewMode = "builders"; render(); };

    document.getElementById("kamAutoMapBtn").onclick = () => autoMapBuildersToSites();
    document.getElementById("kamBulkB2cBtn").onclick = () => bulkAssignRemainingToB2c();
    document.getElementById("kamExportKamBtn").onclick = () => exportKamOrB2cExcel("KAM_ACTIVITY");
    document.getElementById("kamExportB2cBtn").onclick = () => exportKamOrB2cExcel("B2C_HANDOVER");

    renderBodyOnly();
  }

  function renderBodyOnly() {
    const body = document.getElementById("kamContentBody");
    if (!body) return;
    lastFiltered = getFilteredSites();

    if (mapResizeObserver) {mapResizeObserver.disconnect();mapResizeObserver=null;}
    if (state.viewMode === "builders") {
      renderBuildersView(body);
      return;
    }
    if (state.viewMode === "map") {
      renderMapCanvas(body, lastFiltered);
      return;
    }

    if (!allSites.length) {
      body.innerHTML = `<div class="card muted-note" style="text-align:center; padding:16px;">No GujRERA sites synced yet. Open <strong>Micro-Market → Road Pin Ranker → Sync Sites</strong> first, then tap <strong>🔄 Refresh RERA</strong>.</div>`;
      return;
    }
    if (!lastFiltered.length) {
      body.innerHTML = `<div class="card muted-note" style="text-align:center; padding:14px;">No sites match your current filters.</div>`;
      return;
    }

    const totalPages = Math.max(1, Math.ceil(lastFiltered.length / state.pageSize));
    if (state.page > totalPages) state.page = 1;
    const startIdx = (state.page - 1) * state.pageSize;
    const pageItems = lastFiltered.slice(startIdx, startIdx + state.pageSize);

    const listHtml = pageItems.map((s) => {
      const m = getSiteMeta(s.gvlcSiteId);
      const bObj = getBuilderById(m.builderId);
      const badge = m.ownership === "KAM"
        ? `<span style="background:#810055;color:#fff;padding:2px 6px;border-radius:10px;font-size:9.5px;font-weight:700;">🏢 KAM</span>`
        : (m.ownership === "B2C"
          ? `<span style="background:#15803d;color:#fff;padding:2px 6px;border-radius:10px;font-size:9.5px;font-weight:700;">🛒 B2C</span>`
          : `<span style="background:#e2e8f0;color:#475569;padding:2px 6px;border-radius:10px;font-size:9.5px;font-weight:700;">⏳ Unassigned</span>`);
      const msText = formatMilestonesSummary(m.milestones);
      return `
        <div class="v7-hub-card kam-site-row" data-sid="${esc(s.gvlcSiteId)}" style="margin-bottom:6px; cursor:pointer;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:6px;">
            <div style="flex:1;">
              <strong style="font-size:12px; color:#0f172a;">${esc(s.name)}</strong>
              <div style="font-size:10px; color:#475569;">${esc(s.gvlcSiteId)}${m.dmsId ? ` • <strong>DMS: ${esc(m.dmsId)}</strong>` : ""} • ${esc(s.city)} (${esc(s.cluster)})</div>
              ${bObj ? `<div style="font-size:10.5px; color:#810055; font-weight:700;">🏗️ ${esc(bObj.name)}</div>` : ""}
              ${(m.stage || msText) ? `<div style="font-size:10px; color:#0f766e; margin-top:2px;">${m.stage ? `Stage: ${esc(m.stage)}` : ""}${m.stage && msText ? " • " : ""}${msText ? `✅ ${esc(msText)}` : ""}</div>` : ""}
            </div>
            <div>${badge}</div>
          </div>
        </div>
      `;
    }).join("");

    const pagerHtml = totalPages > 1 ? `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 2px; font-size:11px;">
        <button type="button" id="kamPrevPage" class="btn btn-secondary btn-xs" ${state.page <= 1 ? "disabled" : ""}>← Prev</button>
        <span>Page <strong>${state.page}</strong> of <strong>${totalPages}</strong> (${lastFiltered.length.toLocaleString("en-IN")} sites)</span>
        <button type="button" id="kamNextPage" class="btn btn-secondary btn-xs" ${state.page >= totalPages ? "disabled" : ""}>Next →</button>
      </div>
    ` : "";

    body.innerHTML = listHtml + pagerHtml;

    body.querySelectorAll(".kam-site-row").forEach((el) => {
      el.onclick = () => openSiteCardModal(el.dataset.sid);
    });
    const prevBtn = document.getElementById("kamPrevPage");
    const nextBtn = document.getElementById("kamNextPage");
    if (prevBtn) prevBtn.onclick = () => { if (state.page > 1) { state.page--; renderBodyOnly(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
    if (nextBtn) nextBtn.onclick = () => { if (state.page < totalPages) { state.page++; renderBodyOnly(); window.scrollTo({ top: 0, behavior: "smooth" }); } };
  }

  async function openTab() {
    if (!initialized) {
      await loadStorage();
      initialized = true;
    } else if (!allSites.length) {
      await loadSitesFromRera();
    }
    render();
  }

  return {
    openTab,
    autoMapBuildersToSites,
    bulkAssignRemainingToB2c,
    exportKamOrB2cExcel
  };
})();
