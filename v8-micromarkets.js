/* ============================================================================
   GVLC Field Intelligence Engine v8.4 — Micro-Market Clusters, Primary vs.
   Tertiary Intelligence, Pan-India Clustering & Multi-Page City-Wise PDF
   ============================================================================ */
const V8MicroMarkets = (() => {
  "use strict";

  const STORAGE_KEY_ZONES = "gvlc_v82_custom_zones_v1";
  const META_KEY_PRIMARY = "primary_sales_v82";
  const TERTIARY_MRP_TO_BASIC = 0.51;

  // Updated 6 Gujarat Micro-Market Clusters aligned with Primary Sales Excel
  const DEFAULT_GUJARAT_ZONES = [
    {
      id: "gj_central",
      primaryKey: "CENTRAL GUJARAT_CLUSTER",
      state: "Gujarat",
      name: "Central Gujarat Cluster",
      majorTowns: ["Vadodara", "Anand", "Nadiad", "Kheda", "Godhra", "Dahod", "Halol"],
      hubLat: 22.3072,
      hubLng: 73.1812,
      landmark: "central_gujarat",
      districts: ["vadodara", "baroda", "anand", "nadiad", "kheda", "godhra", "panchmahal", "dahod", "chhota udepur", "halol", "karjan", "dabhoi", "petlad", "borsad", "khambhat", "kapadvanj", "umreth", "savli", "padra", "vaghodia"]
    },
    {
      id: "gj_east_ahm",
      primaryKey: "EAST AHMEDABAD_CLUSTER",
      state: "Gujarat",
      name: "East Ahmedabad Cluster",
      majorTowns: ["Naroda", "Nikol", "Vastral", "Odhav", "Maninagar", "Vatva", "Bapunagar", "Nava Naroda"],
      hubLat: 23.0250,
      hubLng: 72.6450,
      landmark: "ahmedabad",
      isEastAhm: true,
      districts: ["naroda", "nikol", "vastral", "odhav", "maninagar", "vatva", "bapunagar", "krishnanagar", "amraiwadi", "isanpur", "khokhra", "ramol", "ctm", "hatkeshwar", "rakhiyal", "gomtipur", "saraspur", "shahibaug", "kubernagar", "sardarnagar", "meghaninagar", "east ahmedabad"]
    },
    {
      id: "gj_west_ahm_north",
      primaryKey: "WEST AHMEDABAD + NORTH GUJARAT_CLUSTER",
      state: "Gujarat",
      name: "West Ahmedabad + North Gujarat",
      majorTowns: ["West Ahmedabad", "Gandhinagar", "Mehsana", "Palanpur", "Deesa", "Patan", "Himatnagar", "Modasa"],
      hubLat: 23.4500,
      hubLng: 72.4200,
      landmark: "north_gujarat",
      isWestAhm: true,
      districts: ["gandhinagar", "mehsana", "mahesana", "palanpur", "deesa", "patan", "banaskantha", "sabarkantha", "himatnagar", "himmatnagar", "unjha", "visnagar", "kadi", "kalol", "sidhpur", "modasa", "aravalli", "idar", "vijapur", "radhanpur", "tharad", "sanand", "bavla", "dholka", "viramgam", "dehgam", "mansa", "satellite", "bopal", "south bopal", "gota", "chandkheda", "thaltej", "prahladnagar", "vastrapur", "navrangpura", "paldi", "ranip", "ghatlodia", "sola", "science city", "shela", "shilaj", "west ahmedabad", "ahmedabad"]
    },
    {
      id: "gj_saurashtra_kutch",
      primaryKey: "SAURASHTRA + KUTCH_CLUSTER",
      state: "Gujarat",
      name: "Saurashtra + Kutch Cluster",
      majorTowns: ["Rajkot", "Jamnagar", "Bhavnagar", "Junagadh", "Morbi", "Bhuj", "Gandhidham", "Anjar"],
      hubLat: 22.5500,
      hubLng: 70.4500,
      landmark: "saurashtra_kutch",
      districts: ["rajkot", "jamnagar", "bhavnagar", "junagadh", "morbi", "surendranagar", "amreli", "porbandar", "veraval", "gir somnath", "botad", "devbhumi dwarka", "dwarka", "gondal", "jetpur", "dhoraji", "wankaner", "mahuva", "palitana", "una", "keshod", "upleta", "jasdan", "sihor", "dhrangadhra", "limbdi", "kutch", "kachchh", "bhuj", "gandhidham", "anjar", "adipur", "mundra", "mandvi", "bhachau", "rapar", "nakhatrana", "naliya", "lakhpat", "kandla"]
    },
    {
      id: "gj_south_1",
      primaryKey: "SOUTH GUJARAT 1_CLUSTER",
      state: "Gujarat",
      name: "South Gujarat 1 Cluster",
      majorTowns: ["Bharuch", "Ankleshwar", "Panoli", "Dahej", "Jambusar", "Rajpipla"],
      hubLat: 21.7051,
      hubLng: 72.9959,
      landmark: "south_gujarat_1",
      districts: ["bharuch", "ankleshwar", "panoli", "dahej", "jambusar", "rajpipla", "narmada", "valia", "jhagadia", "hansot", "amodh", "vagra"]
    },
    {
      id: "gj_south_2",
      primaryKey: "SOUTH GUJARAT 2_CLUSTER",
      state: "Gujarat",
      name: "South Gujarat 2 Cluster",
      majorTowns: ["Surat", "Navsari", "Bardoli", "Vyara", "Valsad", "Kamrej", "Olpad", "Vapi"],
      hubLat: 21.1702,
      hubLng: 72.8311,
      landmark: "surat",
      districts: ["surat", "navsari", "bardoli", "vyara", "kamrej", "valsad", "parvat patiya", "dindoli", "olpad", "bhagal", "vapi", "tapi", "dang", "ahwa", "bilimora", "chikhli", "daman", "silvassa", "kim", "kadodara", "palsana", "udhna", "katargam", "varachha", "adajan", "vesu", "piplod", "sachin", "mota varachha", "amroli"]
    }
  ];

  // Compact Pan-India State -> Districts Dictionary for BD Managers nationwide
  const INDIA_STATE_DISTRICTS = {
    "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udepur", "Dahod", "Dang", "Devbhumi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"],
    "Maharashtra": ["Mumbai", "Mumbai Suburban", "Thane", "Pune", "Nagpur", "Nashik", "Aurangabad", "Solapur", "Kolhapur", "Satara", "Sangli", "Ahmednagar", "Jalgaon", "Amravati", "Nanded", "Raigad", "Palghar", "Ratnagiri", "Latur", "Dhule", "Akola", "Chandrapur"],
    "Rajasthan": ["Jaipur", "Jodhpur", "Kota", "Udaipur", "Ajmer", "Bikaner", "Alwar", "Bhilwara", "Sikar", "Pali", "Sri Ganganagar", "Bharatpur", "Nagaur", "Chittorgarh", "Bundi", "Baran", "Jhalawar", "Tonk", "Sawai Madhopur", "Jhunjhunu", "Churu", "Barmer", "Jaisalmer"],
    "Delhi NCR": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "South Delhi", "West Delhi", "Gurugram", "Faridabad", "Noida", "Ghaziabad", "Greater Noida", "Sonipat"],
    "Uttar Pradesh": ["Lucknow", "Kanpur Nagar", "Agra", "Varanasi", "Prayagraj", "Meerut", "Bareilly", "Aligarh", "Moradabad", "Saharanpur", "Gorakhpur", "Jhansi", "Mathura", "Ayodhya", "Muzaffarnagar", "Gautam Buddha Nagar", "Ghaziabad"],
    "Madhya Pradesh": ["Indore", "Bhopal", "Jabalpur", "Gwalior", "Ujjain", "Sagar", "Dewas", "Satna", "Ratlam", "Rewa", "Katni", "Singrauli", "Chhindwara", "Neemuch", "Mandsaur"],
    "Karnataka": ["Bengaluru Urban", "Bengaluru Rural", "Mysuru", "Hubballi-Dharwad", "Mangaluru", "Belagavi", "Kalaburagi", "Davanagere", "Ballari", "Shivamogga", "Tumakuru", "Udupi"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore", "Thoothukudi", "Thanjavur", "Tiruppur", "Kanchipuram"],
    "Telangana": ["Hyderabad", "Rangareddy", "Medchal-Malkajgiri", "Warangal", "Nizamabad", "Karimnagar", "Khammam", "Nalgonda", "Mahabubnagar"],
    "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Tirupati", "Kakinada", "Rajahmundry", "Anantapur", "Kadapa"],
    "West Bengal": ["Kolkata", "Howrah", "North 24 Parganas", "South 24 Parganas", "Hooghly", "Siliguri", "Darjeeling", "Asansol", "Durgapur", "Bardhaman", "Nadia", "Murshidabad"],
    "Punjab": ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Hoshiarpur", "Pathankot", "Moga", "Ferozepur"],
    "Haryana": ["Gurugram", "Faridabad", "Panipat", "Ambala", "Karnal", "Hisar", "Rohtak", "Sonipat", "Panchkula", "Yamunanagar", "Rewari"],
    "Kerala": ["Ernakulam", "Thiruvananthapuram", "Kozhikode", "Thrissur", "Kollam", "Kannur", "Malappuram", "Kottayam", "Alappuzha", "Palakkad"],
    "Bihar": ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia", "Darbhanga", "Begusarai", "Arrah", "Katihar", "Munger"],
    "Odisha": ["Khordha (Bhubaneswar)", "Cuttack", "Sundargarh (Rourkela)", "Ganjam (Berhampur)", "Sambalpur", "Puri", "Balasore"],
    "Assam": ["Kamrup Metro (Guwahati)", "Dibrugarh", "Jorhat", "Silchar (Cachar)", "Nagaon", "Tinsukia", "Tezpur (Sonitpur)"],
    "Jharkhand": ["Ranchi", "East Singhbhum (Jamshedpur)", "Dhanbad", "Bokaro", "Hazaribagh", "Deoghar"],
    "Chhattisgarh": ["Raipur", "Durg (Bhilai)", "Bilaspur", "Korba", "Rajnandgaon", "Jagdalpur"],
    "Uttarakhand": ["Dehradun", "Haridwar", "Nainital (Haldwani)", "Udham Singh Nagar", "Roorkee"],
    "Himachal Pradesh": ["Shimla", "Kangra", "Mandi", "Solan", "Kullu", "Una", "Hamirpur"],
    "Goa": ["North Goa", "South Goa"]
  };

  // LOB Mapping: Scan Product Segment -> Primary LOB (Digital | AS | Lock)
  const DIGITAL_RE = /(digital|smart\s*lock|biometric|electronic|advantis|catus|fingerprint|rfid)/i;
  const ARCH_SOLUTIONS_RE = /(kitchen|furniture|door\s*closer|bed\s*fitting|wardrobe|architectural|drawer|channel|hinge|telescopic|slim\s*box|tandem|glass\s*fitting|patch|floor\s*spring)/i;

  function mapSegmentToLob(segName) {
    const s = String(segName || "");
    if (DIGITAL_RE.test(s)) return "Digital";
    if (ARCH_SOLUTIONS_RE.test(s)) return "AS";
    return "Lock";
  }

  function loadZones() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ZONES);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return DEFAULT_GUJARAT_ZONES.map((z) => ({
      ...z,
      districts: [...z.districts],
      majorTowns: z.majorTowns ? [...z.majorTowns] : []
    }));
  }

  function saveZones(zones) {
    try {
      localStorage.setItem(STORAGE_KEY_ZONES, JSON.stringify(zones));
    } catch (_) {}
  }

  // Primary Sales Persistence (IndexedDB Meta)
  async function savePrimarySalesData(payload) {
    return MasterDB.putMeta(META_KEY_PRIMARY, payload);
  }

  async function getPrimarySalesData() {
    return MasterDB.getMeta(META_KEY_PRIMARY);
  }

  // Parse Primary Micro-Market Excel (auto-sums all * BS columns, DST+DLR, skips Grand Total row)
  async function parseAndSavePrimaryFile(file) {
    const parsed = await XLSXParser.parseFile(file);
    const headers = parsed.headers || [];
    const norm = (h) => String(h || "").trim().toLowerCase().replace(/\s+/g, " ");

    const colMm = headers.find((h) => /micro\s*market/i.test(norm(h))) || "";
    const colLob = headers.find((h) => norm(h) === "lob") || headers.find((h) => /\blob\b/i.test(norm(h)) && !/dedicated/i.test(norm(h))) || "";
    const colType = headers.find((h) => norm(h) === "type") || "";
    const colBp = headers.find((h) => /bp\s*code|unique\s*code/i.test(norm(h))) || "";

    // Dynamically detect ALL "* BS" and "* DS" columns (Q1/Q2/Q3/Q4 BS & DS)
    const bsCols = headers.filter((h) => /\bbs\b/i.test(norm(h)) && !/\bds\b/i.test(norm(h)));
    const dsCols = headers.filter((h) => /\bds\b/i.test(norm(h)) && !/\bbs\b/i.test(norm(h)));
    if (!colMm || !bsCols.length) {
      throw new Error("Could not find 'Micromarket' and '* BS' columns in Primary Sales file.");
    }

    const byCluster = {};
    let totalBsLakhs = 0;
    let totalDsLakhs = 0;
    let validRows = 0;

    for (let i = 0; i < parsed.rows.length; i++) {
      const r = parsed.rows[i];
      const mmRaw = String(r[colMm] || "").trim();
      const bpRaw = colBp ? String(r[colBp] || "").trim() : "ok";
      // Skip blank / Grand Total row
      if (!mmRaw || /^total$/i.test(mmRaw) || (!bpRaw && !mmRaw)) continue;

      const lobRaw = colLob ? String(r[colLob] || "").trim() : "";
      const lob = /digital/i.test(lobRaw) ? "Digital" : (/^as$|arch/i.test(lobRaw) ? "AS" : (/lock/i.test(lobRaw) ? "Lock" : ""));
      if (!lob) continue;

      let rowBs = 0;
      bsCols.forEach((c) => {
        const v = Number(String(r[c] || "0").replace(/[^0-9.-]/g, ""));
        if (Number.isFinite(v)) rowBs += v;
      });
      let rowDs = 0;
      dsCols.forEach((c) => {
        const v = Number(String(r[c] || "0").replace(/[^0-9.-]/g, ""));
        if (Number.isFinite(v)) rowDs += v;
      });

      const key = mmRaw.toUpperCase();
      if (!byCluster[key]) {
        byCluster[key] = {
          clusterName: mmRaw,
          AS: 0, Lock: 0, Digital: 0, total: 0,
          AS_DS: 0, Lock_DS: 0, Digital_DS: 0, totalDS: 0,
          dstCount: 0, dlrCount: 0
        };
      }
      byCluster[key][lob] += rowBs;
      byCluster[key].total += rowBs;
      byCluster[key][lob + "_DS"] += rowDs;
      byCluster[key].totalDS += rowDs;
      if (colType) {
        const tp = String(r[colType] || "").trim().toUpperCase();
        if (tp === "DST") byCluster[key].dstCount++;
        else if (tp === "DLR") byCluster[key].dlrCount++;
      }
      totalBsLakhs += rowBs;
      totalDsLakhs += rowDs;
      validRows++;
    }

    // Round cleanly to 2 decimals
    Object.values(byCluster).forEach((c) => {
      ["AS", "Lock", "Digital", "total", "AS_DS", "Lock_DS", "Digital_DS", "totalDS"].forEach((k) => {
        c[k] = Math.round((c[k] || 0) * 100) / 100;
      });
    });

    const payload = {
      fileName: file.name,
      uploadedAt: Date.now(),
      bsColumns: bsCols,
      dsColumns: dsCols,
      rowCount: validRows,
      totalBsLakhs: Math.round(totalBsLakhs * 100) / 100,
      totalDsLakhs: Math.round(totalDsLakhs * 100) / 100,
      byCluster
    };
    await savePrimarySalesData(payload);
    return payload;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function cleanLocStr(v) {
    const s = String(v || "").trim();
    if (!s || /^(null|na|n\/a|none|undefined|-+)$/i.test(s)) return "";
    return s;
  }

  function titleCase(s) {
    return String(s || "").toLowerCase().replace(/\b\w/g, (m) => m.toUpperCase());
  }

  // Strict Gujarat State Bounding Box (excludes Rajasthan/Barmer, MP, MH out-of-state scans)
  function isInsideGujaratGps(lat, lng) {
    const la = Number(lat || 0);
    const ln = Number(lng || 0);
    if (!la || !ln) return false;
    // Exclude Barmer / Jalore / Sirohi / Udaipur (Rajasthan north/northeast of Gujarat border)
    if (la < 20.05 || la > 24.72 || ln < 68.10 || ln > 74.48) return false;
    // Tighter northwest Rajasthan border cut (Barmer is ~25.75N, Jalore ~25.34N, Sanchore ~24.75N)
    if (la > 24.55 && ln < 71.95) return false;
    return true;
  }

  // Returns { inGujaratRatio, bestGjPin, hasGps } so migrant carpenters only contribute their Gujarat scans
  function getGujaratGpsStats(profile) {
    const pins = Array.isArray(profile && profile.groupedPins) ? profile.groupedPins : [];
    if (pins.length) {
      let totalPinScans = 0;
      let gjPinScans = 0;
      let bestGjPin = null;
      for (let i = 0; i < pins.length; i++) {
        const pt = pins[i];
        const cnt = Number(pt.count || 1);
        totalPinScans += cnt;
        if (isInsideGujaratGps(pt.lat, pt.lng)) {
          gjPinScans += cnt;
          if (!bestGjPin || cnt > (Number(bestGjPin.count) || 0)) bestGjPin = pt;
        }
      }
      return {
        hasGps: true,
        inGujaratRatio: totalPinScans > 0 ? (gjPinScans / totalPinScans) : 0,
        bestGjPin
      };
    }
    const lat = Number((profile && (profile.latestLat || profile.primaryLat)) || 0);
    const lng = Number((profile && (profile.latestLng || profile.primaryLng)) || 0);
    if (lat && lng) {
      const ok = isInsideGujaratGps(lat, lng);
      return {
        hasGps: true,
        inGujaratRatio: ok ? 1 : 0,
        bestGjPin: ok ? { lat, lng, count: 1 } : null
      };
    }
    return { hasGps: false, inGujaratRatio: 1, bestGjPin: null };
  }

  // Option A (District/City match + Sabarmati River East/West GPS split for Ahmedabad) + Option B (GPS Hub fallback)
  function assignZone(profile, dsrMember, zones) {
    const gjStats = getGujaratGpsStats(profile);
    // If profile has GPS pins and NONE are in Gujarat, exclude from Gujarat clusters
    const isGujaratOnlyMode = zones.every((z) => String(z.state || "").toLowerCase() === "gujarat");
    if (isGujaratOnlyMode && gjStats.hasGps && gjStats.inGujaratRatio <= 0) return null;

    const pin0 = gjStats.bestGjPin || ((profile && Array.isArray(profile.groupedPins) && profile.groupedPins[0]) ? profile.groupedPins[0] : null);
    const lat = Number((pin0 && pin0.lat) || (profile && (profile.latestLat || profile.primaryLat)) || (dsrMember && dsrMember.lat) || 0);
    const lng = Number((pin0 && pin0.lng) || (profile && (profile.latestLng || profile.primaryLng)) || (dsrMember && dsrMember.lng) || 0);

    const activeLoc = [
      cleanLocStr(profile && profile.city),
      cleanLocStr(dsrMember && dsrMember.city),
      cleanLocStr(dsrMember && dsrMember.district)
    ].filter(Boolean).join(" ").toLowerCase();

    // Special Sabarmati River GPS Split for Ahmedabad (Lng > 72.57 -> East Ahmedabad, Lng <= 72.57 -> West Ahmedabad + North Gujarat)
    const eastAhmZone = zones.find((z) => z.isEastAhm || z.id === "gj_east_ahm");
    const westAhmZone = zones.find((z) => z.isWestAhm || z.id === "gj_west_ahm_north");
    if (eastAhmZone && westAhmZone && lat >= 22.85 && lat <= 23.22 && lng >= 72.35 && lng <= 72.80) {
      return lng > 72.57 ? eastAhmZone : westAhmZone;
    }

    if (activeLoc) {
      // Check East Ahmedabad specific area keywords first before generic "ahmedabad"
      if (eastAhmZone) {
        for (let j = 0; j < (eastAhmZone.districts || []).length; j++) {
          const kw = String(eastAhmZone.districts[j] || "").trim().toLowerCase();
          if (kw && activeLoc.includes(kw)) return eastAhmZone;
        }
      }
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        const list = z.districts || [];
        for (let j = 0; j < list.length; j++) {
          const kw = String(list[j] || "").trim().toLowerCase();
          if (kw && activeLoc.includes(kw)) return z;
        }
      }
    }

    // Fallback B: Actual Scan GPS hub proximity
    if (lat && lng) {
      let best = null;
      let bestKm = 180;
      for (let i = 0; i < zones.length; i++) {
        const z = zones[i];
        if (!z.hubLat || !z.hubLng) continue;
        const d = haversineKm(lat, lng, Number(z.hubLat), Number(z.hubLng));
        if (d < bestKm) {
          bestKm = d;
          best = z;
        }
      }
      if (best) return best;
    }
    return null;
  }

  // Resolve clean City/Town label for city-wise deep-dive pages (blocks out-of-state hometowns like Barmer)
  function resolveTownLabel(profile, dsrMember, zone) {
    const c1 = cleanLocStr(profile && profile.city);
    const c2 = cleanLocStr(dsrMember && dsrMember.city);
    let raw = c1 || c2;
    if (raw && zone) {
      const rawLow = raw.toLowerCase();
      // Normalize Ahmedabad East/West
      if (/^ahmedabad$/i.test(rawLow)) {
        if (zone.id === "gj_east_ahm") return "East Ahmedabad";
        if (zone.id === "gj_west_ahm_north") return "West Ahmedabad";
      }
      // Verify that the city/town actually belongs to this cluster's districts/towns (ignore native hometowns like Barmer)
      const validList = (zone.districts || []).concat((zone.majorTowns || []).map((t) => String(t).toLowerCase()));
      const isLocalTown = validList.some((kw) => kw && (rawLow.includes(kw) || kw.includes(rawLow)));
      if (isLocalTown) return titleCase(raw);
    }
    if (zone && zone.id === "gj_east_ahm") return "East Ahmedabad (GPS)";
    if (zone && zone.id === "gj_west_ahm_north") return "West Ahmedabad / North GJ (GPS)";
    return (zone && zone.majorTowns && zone.majorTowns[0]) ? `${zone.majorTowns[0]} Area (GPS)` : "Other Towns (GPS)";
  }

  function escapeXml(s) {
    return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // Bespoke Offline SVG Landmark Banners for all 6 Gujarat Clusters + Pan-India
  function getLandmarkSvg(landmarkKey, zoneName, subtitle) {
    const commonOpen = `<svg viewBox="0 0 800 124" xmlns="http://www.w3.org/2000/svg" style="width:100%; height:96px; display:block; border-radius:10px;">
      <defs>
        <linearGradient id="gPlum" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#4d0033"/>
          <stop offset="55%" stop-color="#810055"/>
          <stop offset="100%" stop-color="#ad1e78"/>
        </linearGradient>
      </defs>
      <rect width="800" height="124" fill="url(#gPlum)"/>
      <circle cx="725" cy="34" r="24" fill="#fbbf24" opacity="0.22"/>
      <circle cx="725" cy="34" r="13" fill="#fde68a" opacity="0.34"/>`;

    let art = "";
    if (landmarkKey === "ahmedabad") {
      art = `
        <path d="M0,108 Q200,74 400,108 T800,108 L800,124 L0,124 Z" fill="#ffffff" opacity="0.14"/>
        <path d="M470,108 Q545,30 620,108 M510,108 Q585,38 660,108 M550,108 Q625,46 700,108" stroke="#fde68a" stroke-width="2.4" fill="none" opacity="0.72"/>
        <path d="M685,108 A42,42 0 0,1 769,108 Z" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.45"/>`;
    } else if (landmarkKey === "central_gujarat") {
      art = `
        <path d="M485,108 L485,76 Q510,48 535,76 L535,108 M535,108 L535,62 Q580,18 625,62 L625,108 M625,108 L625,76 Q650,48 675,76 L675,108" fill="#ffffff" opacity="0.18"/>
        <line x1="580" y1="22" x2="580" y2="42" stroke="#fde68a" stroke-width="2.5"/>
        <rect x="465" y="105" width="230" height="5" fill="#fde68a" opacity="0.5"/>`;
    } else if (landmarkKey === "surat") {
      art = `
        <line x1="565" y1="22" x2="565" y2="108" stroke="#fde68a" stroke-width="4" opacity="0.82"/>
        <line x1="565" y1="28" x2="465" y2="106" stroke="#ffffff" stroke-width="1.4" opacity="0.5"/>
        <line x1="565" y1="42" x2="500" y2="106" stroke="#ffffff" stroke-width="1.4" opacity="0.5"/>
        <line x1="565" y1="28" x2="665" y2="106" stroke="#ffffff" stroke-width="1.4" opacity="0.5"/>
        <line x1="565" y1="42" x2="630" y2="106" stroke="#ffffff" stroke-width="1.4" opacity="0.5"/>
        <polygon points="715,34 742,56 715,90 688,56" fill="none" stroke="#fde68a" stroke-width="2" opacity="0.72"/>`;
    } else if (landmarkKey === "south_gujarat_1") {
      // Golden Bridge / Narmada River span for Bharuch & Ankleshwar
      art = `
        <path d="M460,96 L760,96" stroke="#fde68a" stroke-width="3" opacity="0.8"/>
        <path d="M475,96 L505,58 L535,96 L565,58 L595,96 L625,58 L655,96 L685,58 L715,96 L745,58" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.6"/>
        <path d="M460,108 Q535,100 610,108 T760,108" stroke="#fde68a" stroke-width="1.6" fill="none" opacity="0.5"/>`;
    } else if (landmarkKey === "saurashtra_kutch") {
      // Heritage archways + Kutchi diamond mirror-work
      art = `
        <path d="M475,108 L475,70 Q500,48 525,70 L525,108 M540,108 L540,70 Q565,48 590,70 L590,108" stroke="#fde68a" stroke-width="2" fill="none" opacity="0.7"/>
        <polygon points="650,48 672,70 650,92 628,70" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.6"/>
        <polygon points="710,48 732,70 710,92 688,70" fill="none" stroke="#fde68a" stroke-width="2" opacity="0.75"/>`;
    } else if (landmarkKey === "north_gujarat") {
      art = `
        <path d="M475,108 L495,88 L515,108 L535,88 L555,108 L575,88 L595,108 L615,88 L635,108 L655,88 L675,108" stroke="#fde68a" stroke-width="2.2" fill="none" opacity="0.75"/>
        <path d="M515,84 L575,38 L635,84" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.55"/>`;
    } else {
      art = `
        <circle cx="625" cy="64" r="34" fill="none" stroke="#fde68a" stroke-width="2" stroke-dasharray="6 4" opacity="0.65"/>
        <circle cx="625" cy="64" r="10" fill="#fde68a" opacity="0.7"/>
        <path d="M545,106 L625,64 L715,94" stroke="#ffffff" stroke-width="1.8" fill="none" opacity="0.5"/>`;
    }

    const sub = subtitle || "Godrej Locks & Architectural Solutions • Primary vs. Tertiary Field Intelligence";
    const titleText = `<text x="26" y="42" fill="#fde68a" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" letter-spacing="1.4">GVLC FIELD INTELLIGENCE ENGINE v8.4</text>
      <text x="26" y="76" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800">${escapeXml(zoneName)}</text>
      <text x="26" y="102" fill="#f3d4e8" font-family="Segoe UI, Arial, sans-serif" font-size="11">${escapeXml(sub)}</text>`;

    return `${commonOpen}${art}${titleText}</svg>`;
  }

  // Compute full analytics (Territory + Primary vs Tertiary LOB + City-Wise Deep-Dive)
  async function computeZoneAnalytics(zoneId) {
    const zones = loadZones();
    const selectedZone = zoneId === "__ALL__" ? null : zones.find((z) => z.id === zoneId) || zones[0];
    const profiles = await MasterDB.getAllScanProfiles();
    const members = await MasterDB.getAllMembers();
    const scanInfo = await MasterDB.getScanProfilesInfo();
    const primaryData = await getPrimarySalesData();

    const dsrById = new Map();
    const dsrByMob = new Map();
    members.forEach((m) => {
      if (m.gvlcId) dsrById.set(String(m.gvlcId).trim().toUpperCase(), m);
      if (m.mobile) dsrByMob.set(XLSXParser.normalizePhone(m.mobile), m);
    });

    const matchedProfiles = [];
    const segCounts = new Map();
    const skuCounts = new Map();
    const lobTertiaryMrp = { AS: 0, Lock: 0, Digital: 0 };
    const cityMap = new Map(); // townName -> { name, activeCount, mrp, scans, segMap, skuMap }

    let totalMrp = 0;
    let totalPts = 0;
    let totalScans = 0;
    let goldPlatCount = 0;
    let archSolutionsCount = 0;

    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      const gid = String(p.membershipId || "").trim().toUpperCase();
      const mob = XLSXParser.normalizePhone(p.mobile || "");
      const dsr = (gid && dsrById.get(gid)) || (mob && dsrByMob.get(mob)) || null;

      const assignedZ = assignZone(p, dsr, zones);
      if (!assignedZ) continue;
      if (selectedZone && assignedZ.id !== selectedZone.id) continue;

      const isGjZone = String(assignedZ.state || "").toLowerCase() === "gujarat";
      const useExactGj = Boolean(isGjZone && p.gjExactTracked);
      const gjRatio = isGjZone ? (useExactGj ? 1 : getGujaratGpsStats(p).inGujaratRatio) : 1;
      if (isGjZone && useExactGj && (Number(p.gjTotalScans) || 0) <= 0) continue;
      if (isGjZone && !useExactGj && gjRatio <= 0) continue;

      matchedProfiles.push({ ...p, dsr });
      const pMrp = useExactGj ? (Number(p.gjTotalSellingPrice) || 0) : ((Number(p.totalSellingPrice) || 0) * gjRatio);
      const pScans = useExactGj ? (Number(p.gjTotalScans) || 0) : Math.round((Number(p.totalScans) || 0) * gjRatio);
      totalMrp += pMrp;
      totalPts += useExactGj ? (Number(p.gjTotalPointsAwarded) || 0) : ((Number(p.totalPointsAwarded) || 0) * gjRatio);
      totalScans += pScans;

      const tier = String((dsr && dsr.memberType) || p.memberType || "").toLowerCase();
      if (tier.includes("gold") || tier.includes("plat")) goldPlatCount++;

      const townName = resolveTownLabel(p, dsr, assignedZ || selectedZone);
      if (!cityMap.has(townName)) {
        cityMap.set(townName, { name: townName, activeCount: 0, mrp: 0, scans: 0, segMap: new Map(), skuMap: new Map() });
      }
      const cObj = cityMap.get(townName);
      cObj.activeCount += 1;
      cObj.mrp += pMrp;
      cObj.scans += pScans;

      const segs = (useExactGj && Array.isArray(p.gjSegmentBreakdown))
        ? p.gjSegmentBreakdown
        : (Array.isArray(p.segmentBreakdown) ? p.segmentBreakdown : (Array.isArray(p.topSegments) ? p.topSegments : []));
      let hasArch = false;
      if (segs.length) {
        segs.forEach((s) => {
          const sName = String(s.segment || s.name || "Other").trim() || "Other";
          const sCnt = Math.max(1, Math.round(Number(s.scans || s.count || 1) * gjRatio));
          const sMrp = Number(s.mrp || 0) * gjRatio;

          const sRec = Number(s.recentScans || 0);
          const sPri = Number(s.priorScans || 0);
          const prevSeg = segCounts.get(sName) || { count: 0, mrp: 0, recent: 0, prior: 0 };
          prevSeg.count += sCnt;
          prevSeg.mrp += sMrp;
          prevSeg.recent += sRec;
          prevSeg.prior += sPri;
          segCounts.set(sName, prevSeg);

          const cPrevSeg = cObj.segMap.get(sName) || { count: 0, mrp: 0 };
          cPrevSeg.count += sCnt;
          cPrevSeg.mrp += sMrp;
          cObj.segMap.set(sName, cPrevSeg);

          const lob = mapSegmentToLob(sName);
          lobTertiaryMrp[lob] += sMrp;
          if (lob === "AS") hasArch = true;
          cObj.lobScans = cObj.lobScans || { AS: 0, Lock: 0, Digital: 0 };
          cObj.lobScans[lob] = (cObj.lobScans[lob] || 0) + sCnt;

          if (Array.isArray(s.topSkus)) {
            s.topSkus.forEach((sk) => {
              const code = String(sk.code || sk.name || "").trim();
              const cnt = Math.max(1, Math.round(Number(sk.count || sk.scans || 1) * gjRatio));
              if (code) {
                const prevSk = skuCounts.get(code) || { count: 0, recent: 0, prior: 0 };
                prevSk.count += cnt;
                prevSk.recent += Number(sk.recent || 0);
                prevSk.prior += Number(sk.prior || 0);
                skuCounts.set(code, prevSk);
                cObj.skuMap.set(code, (cObj.skuMap.get(code) || 0) + cnt);
              }
            });
          }
        });
      }
      if (hasArch) archSolutionsCount++;
    }

    let spanMonths = 6;
    if (scanInfo && scanInfo.earliestScanDateMs && scanInfo.latestScanDateMs) {
      const days = Math.max(30, (scanInfo.latestScanDateMs - scanInfo.earliestScanDateMs) / 86400000);
      spanMonths = Math.max(1, Math.round((days / 30) * 10) / 10);
    }

    const calcMomentum = (rec, pri) => {
      if (!rec && !pri) return { label: "—", color: "#6b7280", dir: "flat" };
      if (pri === 0 && rec > 0) return { label: "↑ New", color: "#0f766e", dir: "up" };
      const diffPct = Math.round(((rec - pri) / Math.max(1, pri)) * 100);
      if (diffPct >= 10) return { label: `↑ +${diffPct}%`, color: "#0f766e", dir: "up" };
      if (diffPct <= -10) return { label: `↓ ${diffPct}%`, color: "#dc2626", dir: "down" };
      return { label: "→ Steady", color: "#4b5563", dir: "flat" };
    };

    const segTotal = Array.from(segCounts.values()).reduce((a, b) => a + b.count, 0) || 1;
    const segments = Array.from(segCounts.entries())
      .map(([name, obj]) => {
        const monthlyAvgScans = Math.max(1, Math.round(obj.count / spanMonths));
        const nextMonthTargetScans = Math.max(2, Math.ceil(monthlyAvgScans * 1.15));
        return {
          name,
          lob: mapSegmentToLob(name),
          count: obj.count,
          mrp: Math.round(obj.mrp),
          pct: Math.round((obj.count / segTotal) * 1000) / 10,
          monthlyAvgScans,
          nextMonthTargetScans,
          momentum: calcMomentum(obj.recent, obj.prior)
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    const topSkus = Array.from(skuCounts.entries())
      .map(([code, obj]) => {
        const count = typeof obj === "number" ? obj : obj.count;
        const monthlyAvg = Math.max(1, Math.round(count / spanMonths));
        const recommendedStock = Math.max(2, Math.ceil(monthlyAvg * 1.15));
        return {
          code,
          totalScans: count,
          monthlyAvg,
          recommendedStock,
          momentum: typeof obj === "number" ? calcMomentum(0, 0) : calcMomentum(obj.recent, obj.prior)
        };
      })
      .sort((a, b) => b.totalScans - a.totalScans)
      .slice(0, 15);

    // Primary Sales Match (in Lakhs)
    let primaryCluster = null;
    if (primaryData && primaryData.byCluster) {
      if (!selectedZone) {
        // Aggregate all clusters
        const sum = { AS: 0, Lock: 0, Digital: 0, total: 0, AS_DS: 0, Lock_DS: 0, Digital_DS: 0, totalDS: 0 };
        Object.values(primaryData.byCluster).forEach((c) => {
          ["AS", "Lock", "Digital", "total", "AS_DS", "Lock_DS", "Digital_DS", "totalDS"].forEach((k) => {
            sum[k] += Number(c[k] || 0);
          });
        });
        primaryCluster = {};
        Object.keys(sum).forEach((k) => { primaryCluster[k] = Math.round(sum[k] * 100) / 100; });
      } else {
        const pk = String(selectedZone.primaryKey || selectedZone.name || "").toUpperCase();
        primaryCluster = primaryData.byCluster[pk] || null;
        if (!primaryCluster) {
          const hitKey = Object.keys(primaryData.byCluster).find((k) => k.includes(selectedZone.name.toUpperCase().split(" ")[0]));
          if (hitKey) primaryCluster = primaryData.byCluster[hitKey];
        }
      }
    }

    // Build Primary (DS vs BS) vs Tertiary LOB Comparison Rows (in ₹ Lakhs — Basic to Basic via MRP * 0.51)
    const lobRows = ["AS", "Lock", "Digital"].map((lob) => {
      const primL = primaryCluster ? Number(primaryCluster[lob] || 0) : 0;
      const primDsL = primaryCluster ? Number(primaryCluster[lob + "_DS"] || 0) : 0;
      const achPct = primDsL > 0 ? Math.round((primL / primDsL) * 1000) / 10 : 0;
      const tertMrpL = Math.round((lobTertiaryMrp[lob] / 100000) * 100) / 100;
      const tertL = Math.round(((lobTertiaryMrp[lob] * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;
      const penPct = primL > 0 ? Math.round((tertL / primL) * 1000) / 10 : 0;
      let status = "No Primary Data";
      let tone = "#6b7280";
      if (primL > 0) {
        if (penPct >= 35) { status = "🔥 High Pull — Stock Up"; tone = "#0f766e"; }
        else if (penPct >= 15) { status = "✅ Healthy Pull"; tone = "#2563eb"; }
        else { status = "⚠️ Slow Pull / Low Scan — Plan Meet"; tone = "#dc2626"; }
      }
      return { lob, primL, primDsL, achPct, tertL, tertMrpL, penPct, status, tone };
    });

    // Build City / Town Deep-Dive Breakdown (Top 8 towns with >= 1 carpenter)
    const cityBreakdown = Array.from(cityMap.values())
      .filter((c) => c.activeCount > 0)
      .sort((a, b) => b.mrp - a.mrp)
      .slice(0, 8)
      .map((c) => {
        const cSegTotal = Array.from(c.segMap.values()).reduce((acc, v) => acc + v.count, 0) || 1;
        const cSegs = Array.from(c.segMap.entries())
          .map(([name, obj]) => ({
            name,
            count: obj.count,
            mrp: Math.round(obj.mrp),
            pct: Math.round((obj.count / cSegTotal) * 1000) / 10
          }))
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        const cSkus = Array.from(c.skuMap.entries())
          .map(([code, count]) => {
            const monthlyAvg = Math.max(1, Math.round(count / spanMonths));
            return { code, totalScans: count, monthlyAvg, recommendedStock: Math.max(2, Math.ceil(monthlyAvg * 1.15)) };
          })
          .sort((a, b) => b.totalScans - a.totalScans)
          .slice(0, 10);
        const lSc = (c.lobScans && c.lobScans.Lock) || 0;
        const aSc = (c.lobScans && c.lobScans.AS) || 0;
        const totalLSc = Math.max(1, lSc + aSc + ((c.lobScans && c.lobScans.Digital) || 0));
        const asSharePct = Math.round((aSc / totalLSc) * 1000) / 10;
        const isCrossSellOpp = Boolean(lSc >= 25 && asSharePct < 30);
        return {
          name: c.name,
          activeCount: c.activeCount,
          mrp: Math.round(c.mrp),
          scans: c.scans,
          sharePct: totalMrp > 0 ? Math.round((c.mrp / totalMrp) * 1000) / 10 : 0,
          monthlyRunRate: Math.round(c.mrp / spanMonths),
          topSegment: cSegs[0] ? cSegs[0].name : "NA",
          lockScans: lSc,
          asScans: aSc,
          asSharePct,
          isCrossSellOpp,
          segments: cSegs,
          topSkus: cSkus
        };
      });

    return {
      zone: selectedZone || { id: "__ALL__", name: "All Gujarat Micro-Market Clusters", landmark: "india", majorTowns: ["Ahmedabad", "Vadodara", "Surat", "Rajkot", "Bhuj", "Bharuch"] },
      dateRange: scanInfo && scanInfo.earliestScanDateStr && scanInfo.latestScanDateStr
        ? `${scanInfo.earliestScanDateStr} → ${scanInfo.latestScanDateStr}`
        : "Last 6 Months",
      primaryFileName: primaryData ? primaryData.fileName : "",
      primaryBsCols: primaryData ? (primaryData.bsColumns || []).join(" + ") : "",
      primaryTotalL: primaryCluster ? primaryCluster.total : 0,
      primaryTotalDsL: primaryCluster ? (primaryCluster.totalDS || 0) : 0,
      crossSellTowns: cityBreakdown.filter((c) => c.isCrossSellOpp),
      spanMonths,
      activeCount: matchedProfiles.length,
      goldPlatCount,
      archSolutionsCount,
      totalMrp: Math.round(totalMrp),
      totalMrpL: Math.round((totalMrp / 100000) * 100) / 100,
      totalBasicL: Math.round(((totalMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      totalPts: Math.round(totalPts),
      totalScans,
      lobRows,
      segments,
      topSkus,
      cityBreakdown
    };
  }

  function buildSegmentSvgChart(segments) {
    if (!segments.length) return `<div style="font-size:12px; color:#6b7280; padding:10px;">Upload 6-Month Scan Sales Report to populate Product Segment charts.</div>`;
    const palette = ["#810055", "#b81d7a", "#d97706", "#0f766e", "#2563eb", "#7c3aed", "#dc2626", "#4b5563"];
    const r = 44, cx = 54, cy = 54, circ = 2 * Math.PI * r;
    let offset = 0;
    const slices = segments.map((s, idx) => {
      const col = palette[idx % palette.length];
      const len = (s.pct / 100) * circ;
      const slice = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${col}" stroke-width="18" stroke-dasharray="${len.toFixed(2)} ${(circ - len).toFixed(2)}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 ${cx} ${cy})" />`;
      offset += len;
      return slice;
    }).join("");

    const pieSvg = `<svg viewBox="0 0 108 108" style="width:108px; height:108px; flex-shrink:0;">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#f3e8ef" stroke-width="18"/>
      ${slices}
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Segoe UI, Arial" font-size="10.5" font-weight="800" fill="#810055">${segments.length} Segs</text>
    </svg>`;

    const bars = segments.map((s, idx) => {
      const col = palette[idx % palette.length];
      return `
        <div style="margin-bottom:5px;">
          <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:2px;">
            <span style="font-weight:600; color:#1f2937;"><span style="display:inline-block; width:8px; height:8px; border-radius:2px; background:${col}; margin-right:5px;"></span>${escapeXml(s.name)}</span>
            <span style="color:#4b5563;"><strong>${s.pct}%</strong> (${s.count.toLocaleString("en-IN")})</span>
          </div>
          <div style="height:7px; background:#f3e8ef; border-radius:99px; overflow:hidden;">
            <div style="width:${Math.min(100, Math.max(2, s.pct))}%; height:100%; background:${col}; border-radius:99px;"></div>
          </div>
        </div>
      `;
    }).join("");

    return `<div style="display:flex; align-items:center; gap:14px;">${pieSvg}<div style="flex:1;">${bars}</div></div>`;
  }

  // Vector Grouped Bar Chart: Primary BS (₹ L) vs Tertiary Scan Value (₹ L) by LOB
  function buildPrimaryVsTertiarySvg(lobRows) {
    const maxVal = Math.max(10, ...lobRows.map((r) => Math.max(r.primL, r.tertL)));
    const rowsHtml = lobRows.map((r) => {
      const wP = Math.min(100, Math.round((r.primL / maxVal) * 100));
      const wT = Math.min(100, Math.round((r.tertL / maxVal) * 100));
      return `
        <div style="margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:2px;">
            <strong style="color:#1f2937;">${escapeXml(r.lob)}</strong>
            <span style="color:#4b5563;">Primary BS: <strong>₹${r.primL.toFixed(1)}L</strong> • Tertiary Basic: <strong style="color:#0f766e;">₹${r.tertL.toFixed(1)}L</strong> (${r.penPct}%)</span>
          </div>
          <div style="height:8px; background:#f3e8ef; border-radius:4px; overflow:hidden; margin-bottom:2px;">
            <div style="width:${wP}%; height:100%; background:#810055;"></div>
          </div>
          <div style="height:8px; background:#ecfdf5; border-radius:4px; overflow:hidden;">
            <div style="width:${wT}%; height:100%; background:#0f766e;"></div>
          </div>
        </div>
      `;
    }).join("");

    return `
      <div style="background:#fdf9fb; border:1px solid #ead1e1; border-radius:8px; padding:10px 12px;">
        <div style="display:flex; gap:14px; font-size:10.5px; margin-bottom:8px; font-weight:700;">
          <span><span style="display:inline-block; width:10px; height:10px; background:#810055; border-radius:2px; margin-right:4px;"></span>Primary Billed Sales (₹ Lakhs)</span>
          <span><span style="display:inline-block; width:10px; height:10px; background:#0f766e; border-radius:2px; margin-right:4px;"></span>Tertiary Basic Value (MRP × 0.51, ₹ Lakhs)</span>
        </div>
        ${rowsHtml}
      </div>
    `;
  }

  // Multi-Page (4-5+ Pages) Executive Territory & City-Wise PDF Report (Zero Carpenter Names)
  function exportExecutivePdf(data) {
    const win = window.open("", "_blank");
    if (!win) {
      if (typeof showToast === "function") showToast("Popup blocked — allow popups to generate PDF.");
      return;
    }

    const townsList = (data.zone.majorTowns && data.zone.majorTowns.length)
      ? data.zone.majorTowns
      : data.cityBreakdown.map((c) => c.name);
    const townBadgesHtml = townsList.map((t) => `<span style="display:inline-block; background:#fdf2f8; border:1px solid #e9b8d7; color:#810055; font-size:10px; font-weight:700; padding:2px 8px; border-radius:99px; margin:2px 4px 2px 0;">📍 ${escapeXml(t)}</span>`).join("");

    const bannerSvg = getLandmarkSvg(data.zone.landmark, data.zone.name, `Territory & City-Wise Demand Brief • ${townsList.slice(0, 6).join(" • ")}`);
    const segChartHtml = buildSegmentSvgChart(data.segments);
    const pvstChartHtml = buildPrimaryVsTertiarySvg(data.lobRows);

    const topSeg = data.segments[0];
    const secondSeg = data.segments[1];
    const topCity = data.cityBreakdown[0];
    const avgMonthlyMrp = Math.round(data.totalMrp / (data.spanMonths || 6));
    const overallPen = data.primaryTotalL > 0 ? Math.round((data.totalBasicL / data.primaryTotalL) * 1000) / 10 : 0;

    const trendOneLiner = topSeg
      ? `Over the last ${data.spanMonths} months, <strong>${escapeXml(topSeg.name)}</strong> led <strong>${escapeXml(data.zone.name)}</strong> with <strong>${topSeg.pct}%</strong> scan share${secondSeg ? ` (followed by <strong>${escapeXml(secondSeg.name)}</strong> at ${secondSeg.pct}%)` : ""}${topCity ? `, driven primarily by <strong>${escapeXml(topCity.name)}</strong> (${topCity.sharePct}% of cluster value)` : ""}.${data.primaryTotalL > 0 ? ` Against <strong>₹${data.primaryTotalL.toFixed(1)}L</strong> Primary BS, Tertiary Basic Pull (MRP × 0.51) stands at <strong>₹${data.totalBasicL.toFixed(1)}L (${overallPen}%)</strong>.` : ""}`
      : `Upload the 6-Month Scan Sales Report to generate automated territory trend insights for ${escapeXml(data.zone.name)}.`;

    const lobTableRows = data.lobRows.map((r) => `
      <tr>
        <td><strong>${escapeXml(r.lob)}</strong></td>
        <td style="text-align:right;">${r.primDsL > 0 ? `₹${r.primDsL.toFixed(1)} L` : "—"}</td>
        <td style="text-align:right;">${r.primL > 0 ? `₹${r.primL.toFixed(2)} L` : "—"}</td>
        <td style="text-align:right; font-weight:700; color:${r.achPct >= 85 ? "#0f766e" : "#d97706"};">${r.primDsL > 0 ? `${r.achPct}%` : "—"}</td>
        <td style="text-align:right;">₹${r.tertL.toFixed(2)} L</td>
        <td style="text-align:right; font-weight:800; color:#810055;">${r.primL > 0 ? `${r.penPct}%` : "—"}</td>
        <td style="font-weight:700; color:${r.tone};">${escapeXml(r.status)}</td>
      </tr>
    `).join("");

    const segTableRows = data.segments.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeXml(s.name)}</strong> <span style="font-size:9.5px; color:#6b7280;">(${escapeXml(s.lob)})</span></td>
        <td style="text-align:right;">${s.count.toLocaleString("en-IN")}</td>
        <td style="text-align:right;">₹${s.mrp.toLocaleString("en-IN")}</td>
        <td style="text-align:right; font-weight:800; color:#810055;">${s.pct}%</td>
        <td style="text-align:right; font-weight:700; color:${s.momentum.color};">${escapeXml(s.momentum.label)}</td>
        <td style="text-align:right; font-weight:700; color:#0f766e;">${s.nextMonthTargetScans.toLocaleString("en-IN")} scans/mo</td>
      </tr>
    `).join("") || `<tr><td colspan="6" style="text-align:center; color:#6b7280;">No product segment scan data in this zone.</td></tr>`;

    const skuRows = data.topSkus.map((s, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td><strong>${escapeXml(s.code)}</strong></td>
        <td style="text-align:right;">${s.totalScans.toLocaleString("en-IN")}</td>
        <td style="text-align:right;">${s.monthlyAvg.toLocaleString("en-IN")} / mo</td>
        <td style="text-align:right; font-weight:700; color:${s.momentum.color};">${escapeXml(s.momentum.label)}</td>
        <td style="text-align:right; font-weight:800; color:#0f766e;">${s.recommendedStock.toLocaleString("en-IN")} units</td>
      </tr>
    `).join("") || `<tr><td colspan="5" style="text-align:center; color:#6b7280;">Upload Scan Sales Report with Product Codes to generate SKU demand forecast.</td></tr>`;

    // City-Wise Overview Bar Chart + Summary Table (Page 3)
    const cityBarsHtml = data.cityBreakdown.map((c) => `
      <div style="margin-bottom:6px;">
        <div style="display:flex; justify-content:space-between; font-size:11px; margin-bottom:2px;">
          <strong>📍 ${escapeXml(c.name)}</strong>
          <span><strong>${c.sharePct}%</strong> • ₹${(c.mrp / 100000).toFixed(2)}L • ${c.activeCount} Active Base</span>
        </div>
        <div style="height:8px; background:#f3e8ef; border-radius:99px; overflow:hidden;">
          <div style="width:${Math.min(100, Math.max(3, c.sharePct))}%; height:100%; background:#810055;"></div>
        </div>
      </div>
    `).join("");

    // Dynamic City / Town Deep-Dive Pages (2 cities per page or 1 per block cleanly)
    const totalPages = 3 + Math.ceil(data.cityBreakdown.length / 2);
    let cityDetailPagesHtml = "";
    for (let i = 0; i < data.cityBreakdown.length; i += 2) {
      const pair = data.cityBreakdown.slice(i, i + 2);
      const pageNum = 4 + Math.floor(i / 2);
      const blocks = pair.map((c) => {
        const cSegBars = c.segments.map((sg) => `
          <div style="display:flex; align-items:center; gap:8px; font-size:10.5px; margin-bottom:3px;">
            <span style="width:130px; font-weight:600; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeXml(sg.name)}</span>
            <div style="flex:1; height:6px; background:#f3e8ef; border-radius:99px; overflow:hidden;"><div style="width:${Math.min(100, Math.max(3, sg.pct))}%; height:100%; background:#810055;"></div></div>
            <span style="width:72px; text-align:right; color:#4b5563;"><strong>${sg.pct}%</strong> (${sg.count})</span>
          </div>
        `).join("");

        const cSkuRows = c.topSkus.slice(0, 7).map((sk, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${escapeXml(sk.code)}</strong></td>
            <td style="text-align:right;">${sk.totalScans.toLocaleString("en-IN")}</td>
            <td style="text-align:right;">${sk.monthlyAvg}/mo</td>
            <td style="text-align:right; font-weight:800; color:#0f766e;">${sk.recommendedStock} units</td>
          </tr>
        `).join("") || `<tr><td colspan="5" style="text-align:center; color:#6b7280;">No SKU codes recorded for this town.</td></tr>`;

        return `
          <div style="border:1px solid #ead1e1; border-radius:10px; padding:10px 12px; margin-bottom:14px; background:#fff;">
            <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:2px solid #f3d4e8; padding-bottom:5px; margin-bottom:8px;">
              <div>
                <div style="font-size:14px; font-weight:800; color:#810055;">📍 ${escapeXml(c.name)} — Town Tertiary Pattern</div>
                <div style="font-size:10.5px; color:#6b7280;">Cluster Share: <strong>${c.sharePct}%</strong> • Top Segment: <strong>${escapeXml(c.topSegment)}</strong></div>
              </div>
              <div style="text-align:right; font-size:11px;">
                <div><strong>₹${(c.mrp / 100000).toFixed(2)} L</strong> Scan MRP</div>
                <div style="color:#6b7280;">${c.activeCount} Active Base • ${c.scans.toLocaleString("en-IN")} Scans</div>
              </div>
            </div>
            <div style="margin-bottom:8px;">${cSegBars}</div>
            <div style="font-size:10.5px; font-weight:800; color:#810055; margin-bottom:4px; text-transform:uppercase;">Top Moving SKUs in ${escapeXml(c.name)} (Dealer Stock Target +15%)</div>
            <table>
              <thead><tr><th>#</th><th>Product Code / SKU</th><th style="text-align:right;">Scans</th><th style="text-align:right;">Avg/Mo</th><th style="text-align:right;">Target Stock</th></tr></thead>
              <tbody>${cSkuRows}</tbody>
            </table>
          </div>
        `;
      }).join("");

      cityDetailPagesHtml += `
        <div class="page">
          <div style="background:#810055; color:#fff; padding:9px 14px; border-radius:8px; display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <div style="font-size:14px; font-weight:800;">${escapeXml(data.zone.name)} — City / Town Deep-Dive</div>
            <div style="font-size:10.5px; color:#fde68a;">Area-Specific Tertiary SKUs</div>
          </div>
          ${blocks}
          <div class="footer">GVLC Field Intelligence Engine v8.4 • City-Wise Tertiary Intelligence • Page ${pageNum} of ${totalPages}</div>
        </div>
      `;
    }

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(data.zone.name)} — GVLC Territory Intelligence Report</title>
  <style>
    @page { size: A4; margin: 11mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #1f2937; margin: 0; padding: 0; background: #fff; }
    .page { page-break-after: always; padding: 2px 0; }
    .page:last-child { page-break-after: auto; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 10px 0; }
    .kpi { background: #fdf2f8; border: 1px solid #f3d4e8; border-top: 3px solid #810055; border-radius: 8px; padding: 8px 10px; }
    .kpi-lbl { font-size: 9.5px; text-transform: uppercase; color: #6b7280; font-weight: 700; }
    .kpi-val { font-size: 16px; font-weight: 800; color: #810055; margin-top: 2px; }
    .trend-banner { background: #fdf2f8; border: 1px solid #e9b8d7; border-left: 5px solid #810055; border-radius: 8px; padding: 9px 12px; font-size: 11px; line-height: 1.45; margin: 8px 0 10px; }
    .sec-title { font-size: 12px; font-weight: 800; color: #810055; border-bottom: 2px solid #f3d4e8; padding-bottom: 3px; margin: 12px 0 7px; text-transform: uppercase; letter-spacing: 0.5px; }
    table { width: 100%; border-collapse: collapse; font-size: 10.5px; }
    th { background: #810055; color: #fff; text-align: left; padding: 5px 7px; font-weight: 700; }
    td { padding: 5px 7px; border-bottom: 1px solid #f3e8ef; }
    tr:nth-child(even) td { background: #fdf9fb; }
    .note-box { background: #fffbeb; border: 1px solid #fde68a; border-left: 4px solid #d97706; border-radius: 6px; padding: 8px 10px; font-size: 10.5px; margin-top: 10px; }
    .footer { font-size: 9.5px; color: #6b7280; text-align: center; margin-top: 12px; border-top: 1px solid #e5e7eb; padding-top: 5px; }
  </style>
</head>
<body>
  <!-- PAGE 1: EXECUTIVE OVERVIEW + PRIMARY VS TERTIARY LOB HEALTH -->
  <div class="page">
    ${bannerSvg}
    <div style="display:flex; justify-content:space-between; font-size:10.5px; color:#4b5563; margin-top:6px;">
      <span><strong>Scan Window:</strong> ${escapeXml(data.dateRange)} (${data.spanMonths} mo)</span>
      <span><strong>Primary Data:</strong> ${data.primaryBsCols ? escapeXml(data.primaryBsCols) : "Not Uploaded"}</span>
      <span><strong>Generated:</strong> ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
    </div>

    <div style="margin:7px 0;">${townBadgesHtml}</div>

    <div class="trend-banner">
      <strong>📈 6-Month Territory Trend:</strong> ${trendOneLiner}
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-lbl">Primary Billed (BS)</div><div class="kpi-val">${data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)} L` : "—"}</div></div>
      <div class="kpi"><div class="kpi-lbl">Tertiary Basic (×0.51)</div><div class="kpi-val">₹${data.totalBasicL.toFixed(1)} L</div></div>
      <div class="kpi"><div class="kpi-lbl">Scan Penetration</div><div class="kpi-val">${data.primaryTotalL > 0 ? `${overallPen}%` : "—"}</div></div>
      <div class="kpi"><div class="kpi-lbl">Active Base / Towns</div><div class="kpi-val">${data.activeCount.toLocaleString("en-IN")} / ${data.cityBreakdown.length}</div></div>
    </div>

    <div class="sec-title">1. Primary Billed Sales vs. Tertiary Scan Pull (By LOB)</div>
    ${pvstChartHtml}

    <table style="margin-top:8px;">
      <thead>
        <tr>
          <th>LOB</th>
          <th style="text-align:right;">Target DS (₹ L)</th>
          <th style="text-align:right;">Billed BS (₹ L)</th>
          <th style="text-align:right;">Ach %</th>
          <th style="text-align:right;">Tertiary Basic (₹ L)</th>
          <th style="text-align:right;">Scan / BS %</th>
          <th>Territory Signal</th>
        </tr>
      </thead>
      <tbody>${lobTableRows}</tbody>
    </table>
    <div class="note-box">
      <strong>Note for BD / Sales Team:</strong> Primary BS reflects net billed sales (DST + DLR) in ₹ Lakhs; Tertiary Basic is converted apples-to-apples from contractor-scanned MRP using the 0.51 factor (MRP × 0.51). High Scan % signals strong retail pull (prioritize stock replenishment); Low Scan % with high Primary indicates channel inventory or GVLC activation opportunity.
    </div>
    <div class="footer">GVLC Field Intelligence Engine v8.4 • Internal Sales &amp; Channel Brief • Page 1 of ${totalPages}</div>
  </div>

  <!-- PAGE 2: PRODUCT SEGMENT SHARE & TERRITORY TOP 15 SKUs -->
  <div class="page">
    <div style="background:#810055; color:#fff; padding:10px 14px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:10px; color:#fde68a; font-weight:700; letter-spacing:1px;">TERRITORY PRODUCT MIX &amp; INVENTORY TARGETS</div>
        <div style="font-size:16px; font-weight:800;">${escapeXml(data.zone.name)} — Segment Share &amp; Top 15 SKUs</div>
      </div>
      <div style="font-size:10.5px;">+15% Safety Buffer</div>
    </div>

    <div class="sec-title">2. Product Segment Share Breakdown</div>
    ${segChartHtml}

    <table style="margin-top:8px;">
      <thead>
        <tr>
          <th>#</th>
          <th>Product Segment (LOB)</th>
          <th style="text-align:right;">Scans</th>
          <th style="text-align:right;">Scan MRP</th>
          <th style="text-align:right;">Share %</th>
          <th style="text-align:right;">3M Trend</th>
          <th style="text-align:right;">Next-Mo Demand (+15%)</th>
        </tr>
      </thead>
      <tbody>${segTableRows}</tbody>
    </table>

    <div class="sec-title">3. Top 15 High-Velocity Product Codes (Cluster-Wide Dealer Stocking)</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product Code / SKU</th>
          <th style="text-align:right;">Period Scans</th>
          <th style="text-align:right;">Monthly Avg</th>
          <th style="text-align:right;">3M Trend</th>
          <th style="text-align:right;">Next-Month Target Stock (+15%)</th>
        </tr>
      </thead>
      <tbody>${skuRows}</tbody>
    </table>
    <div class="footer">GVLC Field Intelligence Engine v8.4 • Page 2 of ${totalPages}</div>
  </div>

  <!-- PAGE 3: CITY & TOWN CONTRIBUTION SUMMARY -->
  <div class="page">
    <div style="background:#810055; color:#fff; padding:10px 14px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:10px; color:#fde68a; font-weight:700; letter-spacing:1px;">MICRO-MARKET GEOGRAPHIC BREAKDOWN</div>
        <div style="font-size:16px; font-weight:800;">${escapeXml(data.zone.name)} — City &amp; Major Town Performance</div>
      </div>
      <div style="font-size:10.5px;">${data.cityBreakdown.length} Active Towns</div>
    </div>

    <div class="sec-title">4. Tertiary Scan Share by City / Major Town</div>
    <div style="background:#fdf9fb; border:1px solid #ead1e1; border-radius:8px; padding:10px 12px; margin-bottom:10px;">
      ${cityBarsHtml || `<div style="font-size:11px; color:#6b7280;">No city breakdown available.</div>`}
    </div>

    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>City / Major Town</th>
          <th style="text-align:right;">Active Base</th>
          <th style="text-align:right;">Total Scans</th>
          <th style="text-align:right;">Scan MRP (₹ L)</th>
          <th style="text-align:right;">Share %</th>
          <th>Dominant Segment</th>
        </tr>
      </thead>
      <tbody>
        ${data.cityBreakdown.map((c, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td><strong>${escapeXml(c.name)}</strong></td>
            <td style="text-align:right;">${c.activeCount}</td>
            <td style="text-align:right;">${c.scans.toLocaleString("en-IN")}</td>
            <td style="text-align:right;">₹${(c.mrp / 100000).toFixed(2)} L</td>
            <td style="text-align:right; font-weight:800; color:#810055;">${c.sharePct}%</td>
            <td>${escapeXml(c.topSegment)}</td>
          </tr>
        `).join("")}
      </tbody>
    </table>

    ${data.crossSellTowns && data.crossSellTowns.length ? `
      <div style="background:#fef2f2; border:1px solid #fecaca; border-left:4px solid #dc2626; border-radius:6px; padding:8px 10px; font-size:10.5px; margin-top:10px;">
        <strong style="color:#991b1b;">🎯 Architectural Solutions (AS) Cross-Sell Radar:</strong>
        High Lock scanning but low AS adoption (&lt;30%) detected in:
        <strong>${data.crossSellTowns.map((t) => `${escapeXml(t.name)} (Locks: ${t.lockScans}, AS: ${t.asSharePct}%)`).join(" • ")}</strong>.
        Ideal towns for Kitchen/Furniture product trials &amp; contractor demo meets.
      </div>
    ` : ""}

    <div class="note-box">
      <strong>Next Pages:</strong> Detailed town-by-town tertiary scanning patterns and area-specific Top SKU stocking lists follow on Pages 4–${totalPages} for focused BD beat planning.
    </div>
    <div class="footer">GVLC Field Intelligence Engine v8.4 • Page 3 of ${totalPages}</div>
  </div>

  <!-- PAGES 4+: CITY / TOWN SPECIFIC DEEP-DIVE PAGES -->
  ${cityDetailPagesHtml}

  
</body>
</html>`;
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => { try { win.focus(); win.print(); } catch (_) {} }, 350);
  }


  // V8.4: 1-Tap Offline WhatsApp Executive Summary Card (1080x1350 PNG)
  function exportWhatsAppCardPng(data) {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");

    // Background
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1080, 1350);

    // Top Plum Header Banner
    const grad = ctx.createLinearGradient(0, 0, 1080, 210);
    grad.addColorStop(0, "#4d0033");
    grad.addColorStop(0.6, "#810055");
    grad.addColorStop(1, "#ad1e78");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 210);

    ctx.fillStyle = "#fde68a";
    ctx.font = "bold 22px Segoe UI, Arial, sans-serif";
    ctx.fillText("GODREJ LOCKS & ARCHITECTURAL SOLUTIONS • GVLC v8.4", 48, 56);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 44px Segoe UI, Arial, sans-serif";
    ctx.fillText(String(data.zone.name || "Gujarat Territory").slice(0, 34), 48, 118);

    const townsTxt = ((data.zone.majorTowns && data.zone.majorTowns.length) ? data.zone.majorTowns : data.cityBreakdown.map((c) => c.name)).slice(0, 6).join(" • ");
    ctx.fillStyle = "#f3d4e8";
    ctx.font = "600 21px Segoe UI, Arial, sans-serif";
    ctx.fillText(`📍 ${townsTxt.slice(0, 74)}`, 48, 162);

    ctx.fillStyle = "#fde68a";
    ctx.font = "600 18px Segoe UI, Arial, sans-serif";
    ctx.fillText(`Window: ${data.dateRange}  |  Generated: ${new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}`, 48, 192);

    // 4 KPI Boxes
    const overallPen = data.primaryTotalL > 0 ? Math.round((data.totalBasicL / data.primaryTotalL) * 1000) / 10 : 0;
    const overallAch = data.primaryTotalDsL > 0 ? Math.round((data.primaryTotalL / data.primaryTotalDsL) * 1000) / 10 : 0;
    const kpis = [
      { lbl: "PRIMARY BS (ACH%)", val: data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)}L` : "—", sub: overallAch > 0 ? `${overallAch}% of DS` : "Billed Sales", col: "#810055" },
      { lbl: "TERTIARY BASIC", val: `₹${data.totalBasicL.toFixed(1)}L`, sub: "MRP × 0.51", col: "#0f766e" },
      { lbl: "SCAN / BS %", val: data.primaryTotalL > 0 ? `${overallPen}%` : "—", sub: "Basic-to-Basic", col: "#2563eb" },
      { lbl: "ACTIVE BASE", val: `${data.activeCount}`, sub: `${data.cityBreakdown.length} Active Towns`, col: "#b45309" }
    ];
    kpis.forEach((k, idx) => {
      const x = 48 + idx * 252;
      const y = 236;
      ctx.fillStyle = "#fdf2f8";
      ctx.fillRect(x, y, 236, 126);
      ctx.fillStyle = k.col;
      ctx.fillRect(x, y, 236, 8);
      ctx.fillStyle = "#6b7280";
      ctx.font = "bold 16px Segoe UI, Arial, sans-serif";
      ctx.fillText(k.lbl, x + 16, y + 36);
      ctx.fillStyle = k.col;
      ctx.font = "bold 34px Segoe UI, Arial, sans-serif";
      ctx.fillText(k.val, x + 16, y + 82);
      ctx.fillStyle = "#4b5563";
      ctx.font = "600 17px Segoe UI, Arial, sans-serif";
      ctx.fillText(k.sub, x + 16, y + 110);
    });

    // Section 1: Primary vs Tertiary by LOB
    let y = 406;
    ctx.fillStyle = "#810055";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    ctx.fillText("1. PRIMARY (BS) VS. TERTIARY BASIC (BY LOB)", 48, y);
    ctx.fillStyle = "#f3d4e8";
    ctx.fillRect(48, y + 10, 984, 3);
    y += 42;

    const maxLob = Math.max(10, ...data.lobRows.map((r) => Math.max(r.primL, r.tertL)));
    data.lobRows.forEach((r) => {
      ctx.fillStyle = "#1f2937";
      ctx.font = "bold 21px Segoe UI, Arial, sans-serif";
      ctx.fillText(r.lob, 48, y);

      ctx.fillStyle = "#4b5563";
      ctx.font = "600 19px Segoe UI, Arial, sans-serif";
      ctx.fillText(`BS: ₹${r.primL.toFixed(1)}L${r.achPct > 0 ? ` (${r.achPct}% Ach)` : ""}  •  Tertiary: ₹${r.tertL.toFixed(1)}L (${r.penPct}%)`, 160, y);

      ctx.fillStyle = r.tone;
      ctx.font = "bold 18px Segoe UI, Arial, sans-serif";
      ctx.fillText(r.status.replace(/[🔥✅⚠️]/g, "").trim(), 760, y);

      // Bars
      ctx.fillStyle = "#f3e8ef";
      ctx.fillRect(48, y + 12, 984, 14);
      ctx.fillStyle = "#810055";
      ctx.fillRect(48, y + 12, Math.max(8, (r.primL / maxLob) * 984), 14);

      ctx.fillStyle = "#ecfdf5";
      ctx.fillRect(48, y + 30, 984, 14);
      ctx.fillStyle = "#0f766e";
      ctx.fillRect(48, y + 30, Math.max(8, (r.tertL / maxLob) * 984), 14);
      y += 72;
    });

    // Section 2: Top 4 Product Segments
    y += 18;
    ctx.fillStyle = "#810055";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    ctx.fillText("2. TOP PRODUCT SEGMENTS & 3-MONTH MOMENTUM", 48, y);
    ctx.fillStyle = "#f3d4e8";
    ctx.fillRect(48, y + 10, 984, 3);
    y += 44;

    data.segments.slice(0, 4).forEach((s, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#fdf9fb" : "#ffffff";
      ctx.fillRect(48, y - 26, 984, 42);
      ctx.fillStyle = "#1f2937";
      ctx.font = "bold 20px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${idx + 1}. ${s.name}`, 62, y + 2);
      ctx.fillStyle = "#810055";
      ctx.font = "bold 20px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${s.pct}%`, 540, y + 2);
      ctx.fillStyle = s.momentum.color;
      ctx.font = "bold 19px Segoe UI, Arial, sans-serif";
      ctx.fillText(s.momentum.label, 680, y + 2);
      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 19px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${s.nextMonthTargetScans}/mo`, 860, y + 2);
      y += 44;
    });

    // Section 3: Top 5 High-Velocity SKUs
    y += 22;
    ctx.fillStyle = "#810055";
    ctx.font = "bold 24px Segoe UI, Arial, sans-serif";
    ctx.fillText("3. TOP 5 HIGH-VELOCITY SKUs (DEALER STOCK TARGET +15%)", 48, y);
    ctx.fillStyle = "#f3d4e8";
    ctx.fillRect(48, y + 10, 984, 3);
    y += 44;

    data.topSkus.slice(0, 5).forEach((sk, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#fdf9fb" : "#ffffff";
      ctx.fillRect(48, y - 26, 984, 42);
      ctx.fillStyle = "#1f2937";
      ctx.font = "bold 20px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${idx + 1}. ${sk.code}`, 62, y + 2);
      ctx.fillStyle = "#4b5563";
      ctx.font = "600 19px Segoe UI, Arial, sans-serif";
      ctx.fillText(`${sk.totalScans} scans (${sk.monthlyAvg}/mo)`, 440, y + 2);
      ctx.fillStyle = sk.momentum.color;
      ctx.font = "bold 19px Segoe UI, Arial, sans-serif";
      ctx.fillText(sk.momentum.label, 720, y + 2);
      ctx.fillStyle = "#0f766e";
      ctx.font = "bold 20px Segoe UI, Arial, sans-serif";
      ctx.fillText(`Target: ${sk.recommendedStock}`, 870, y + 2);
      y += 44;
    });

    // Cross-Sell Alert Strip (if any)
    if (data.crossSellTowns && data.crossSellTowns.length) {
      y += 14;
      ctx.fillStyle = "#fef2f2";
      ctx.fillRect(48, y, 984, 72);
      ctx.fillStyle = "#dc2626";
      ctx.fillRect(48, y, 8, 72);
      ctx.fillStyle = "#991b1b";
      ctx.font = "bold 19px Segoe UI, Arial, sans-serif";
      ctx.fillText("🎯 AS CROSS-SELL RADAR (High Lock Base, Low AS Adoption):", 70, y + 28);
      ctx.fillStyle = "#1f2937";
      ctx.font = "600 18px Segoe UI, Arial, sans-serif";
      const csTxt = data.crossSellTowns.slice(0, 3).map((t) => `${t.name} (AS ${t.asSharePct}%)`).join(" • ");
      ctx.fillText(csTxt, 70, y + 56);
    }

    // Footer
    ctx.fillStyle = "#6b7280";
    ctx.font = "600 16px Segoe UI, Arial, sans-serif";
    ctx.fillText("GVLC Field Intelligence Engine v8.4 • 100% Offline Gujarat-Only Territory Brief", 48, 1320);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `GVLC_WhatsApp_Card_${String(data.zone.name || "Territory").replace(/[^a-z0-9]+/gi, "_")}.png`;
    a.click();
    if (typeof showToast === "function") showToast("📸 Saved 1-Page WhatsApp Executive Card (PNG)!");
  }

  // Render Micro-Market Dashboard & Pan-India Configurator inside v7ListModal
  let activeZoneId = "gj_central";
  let showConfig = false;

  async function openMicroMarketModal() {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const zones = loadZones();
    if (activeZoneId !== "__ALL__" && !zones.some((z) => z.id === activeZoneId)) {
      activeZoneId = zones[0] ? zones[0].id : "__ALL__";
    }

    titleEl.textContent = "🗺️ Micro-Market Intelligence (v8.4)";
    summaryEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
        <select id="v8ZoneSelect" style="flex:1; min-width:170px; padding:6px 8px; border-radius:7px; border:1px solid #d1d5db; font-weight:700; color:#810055;">
          <option value="__ALL__" ${activeZoneId === "__ALL__" ? "selected" : ""}>🇮🇳 All Configured Clusters (${zones.length})</option>
          ${zones.map((z) => `<option value="${escapeXml(z.id)}" ${activeZoneId === z.id ? "selected" : ""}>📍 ${escapeXml(z.name)}</option>`).join("")}
        </select>
        <button type="button" id="v8ToggleCfgBtn" class="btn btn-secondary btn-xs">${showConfig ? "📊 Analytics" : "⚙️ Pan-India"}</button>
      </div>
    `;

    if (showConfig) {
      actionBtn.classList.add("hidden");
      const states = Object.keys(INDIA_STATE_DISTRICTS).sort();
      bodyEl.innerHTML = `
        <div class="v7-hub-card" style="margin-bottom:8px;">
          <div class="small-label">🇮🇳 Add Custom Pan-India Micro-Market</div>
          <div class="map-grid" style="margin-bottom:6px;">
            <label>State
              <select id="v8CfgState">
                ${states.map((st) => `<option value="${escapeXml(st)}">${escapeXml(st)}</option>`).join("")}
              </select>
            </label>
            <label>Cluster Name
              <input type="text" id="v8CfgZoneName" placeholder="e.g. Pune & West MH" />
            </label>
          </div>
          <div id="v8CfgDistrictChips" style="display:flex; flex-wrap:wrap; gap:4px; max-height:110px; overflow-y:auto; padding:6px; background:#f9fafb; border:1px solid #e5e7eb; border-radius:7px; margin-bottom:6px;"></div>
          <div class="input-actions" style="margin-top:0;">
            <button type="button" id="v8SaveCustomZoneBtn" class="btn btn-primary btn-xs">💾 Save Cluster</button>
            <button type="button" id="v8ResetZonesBtn" class="btn btn-secondary btn-xs">↺ Reset Gujarat 6</button>
          </div>
        </div>
        <div class="v7-hub-card" style="margin-bottom:8px;">
          <div class="small-label">📁 Bulk Upload / Export Cluster Mapping (JSON / CSV)</div>
          <div class="input-actions" style="margin-top:4px;">
            <label for="v8BulkZoneFile" class="btn btn-secondary btn-xs" style="margin:0;">⬆️ Import JSON/CSV</label>
            <input type="file" id="v8BulkZoneFile" accept=".json,.csv" class="hidden" />
            <button type="button" id="v8ExportZonesJsonBtn" class="btn btn-secondary btn-xs">⬇️ Export JSON</button>
          </div>
        </div>
        <div class="small-label">Configured Clusters (${zones.length})</div>
        ${zones.map((z) => `
          <div class="v7-red-row" style="padding:7px 9px; background:#fff; border:1px solid #ead1e1; border-radius:8px; margin-bottom:5px; display:flex; justify-content:space-between; align-items:center;">
            <div><strong>${escapeXml(z.name)}</strong> <span style="font-size:11px; color:#6b7280;">(${escapeXml(z.state || "India")} • ${(z.districts || []).length} towns)</span></div>
            <button type="button" class="btn btn-secondary btn-xs v8-del-zone" data-zid="${escapeXml(z.id)}">✕</button>
          </div>
        `).join("")}
      `;

      const renderDistrictChips = (st) => {
        const box = document.getElementById("v8CfgDistrictChips");
        const dlist = INDIA_STATE_DISTRICTS[st] || [];
        box.innerHTML = dlist.map((d) => `<label style="display:inline-flex; align-items:center; gap:3px; font-size:11px; background:#fff; border:1px solid #e5e7eb; padding:2px 6px; border-radius:99px; cursor:pointer;"><input type="checkbox" class="v8-dist-chk" value="${escapeXml(d.toLowerCase())}" />${escapeXml(d)}</label>`).join("");
      };
      const stSel = document.getElementById("v8CfgState");
      renderDistrictChips(stSel.value);
      stSel.onchange = () => renderDistrictChips(stSel.value);

      document.getElementById("v8SaveCustomZoneBtn").onclick = () => {
        const name = document.getElementById("v8CfgZoneName").value.trim();
        const checked = Array.from(document.querySelectorAll(".v8-dist-chk:checked")).map((c) => c.value);
        if (!name || !checked.length) {
          if (typeof showToast === "function") showToast("Enter a Cluster Name and select at least 1 district.");
          return;
        }
        const cur = loadZones();
        cur.push({ id: "z_" + Date.now(), state: stSel.value, name, landmark: "india", majorTowns: checked.map(titleCase), districts: checked });
        saveZones(cur);
        if (typeof showToast === "function") showToast(`Saved cluster "${name}"!`);
        openMicroMarketModal();
      };

      document.getElementById("v8ResetZonesBtn").onclick = () => {
        saveZones(DEFAULT_GUJARAT_ZONES);
        if (typeof showToast === "function") showToast("Reset to default 6 Gujarat clusters.");
        openMicroMarketModal();
      };

      document.getElementById("v8ExportZonesJsonBtn").onclick = () => {
        const blob = new Blob([JSON.stringify(loadZones(), null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "GVLC_MicroMarkets_Config_v82.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 500);
      };

      document.getElementById("v8BulkZoneFile").onchange = async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const txt = await f.text();
        try {
          let imported = [];
          if (f.name.toLowerCase().endsWith(".json")) {
            imported = JSON.parse(txt);
          } else {
            const map = new Map();
            txt.split(/\r?\n/).slice(1).forEach((line) => {
              const parts = line.split(",").map((s) => s.trim().replace(/^"|"$/g, ""));
              if (parts.length >= 3 && parts[1] && parts[2]) {
                const k = `${parts[0]}::${parts[1]}`;
                if (!map.has(k)) map.set(k, { id: "z_" + map.size + "_" + Date.now(), state: parts[0], name: parts[1], landmark: "india", majorTowns: [], districts: [] });
                map.get(k).districts.push(parts[2].toLowerCase());
                map.get(k).majorTowns.push(parts[2]);
              }
            });
            imported = Array.from(map.values());
          }
          if (Array.isArray(imported) && imported.length) {
            saveZones(imported);
            if (typeof showToast === "function") showToast(`Imported ${imported.length} clusters!`);
            openMicroMarketModal();
          }
        } catch (err) {
          if (typeof showToast === "function") showToast("Invalid JSON/CSV file.");
        }
      };

      bodyEl.querySelectorAll(".v8-del-zone").forEach((b) => {
        b.onclick = () => {
          const filtered = loadZones().filter((z) => z.id !== b.dataset.zid);
          if (filtered.length) saveZones(filtered);
          openMicroMarketModal();
        };
      });
    } else {
      const data = await computeZoneAnalytics(activeZoneId);
      actionBtn.classList.remove("hidden");
      actionBtn.textContent = "📄 Export Detailed Territory PDF";
      actionBtn.onclick = () => exportExecutivePdf(data);

      bodyEl.innerHTML = `
        <div style="margin-bottom:8px;">${getLandmarkSvg(data.zone.landmark, data.zone.name)}</div>
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin-bottom:8px;">
          <div class="v7-hub-card" style="margin:0; padding:8px;"><div class="muted-note">Primary Billed (BS)</div><div style="font-size:16px; font-weight:800; color:#810055;">${data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)} L` : "Not Uploaded"}</div></div>
          <div class="v7-hub-card" style="margin:0; padding:8px;"><div class="muted-note">Tertiary Basic (×0.51)</div><div style="font-size:16px; font-weight:800; color:#0f766e;">₹${data.totalBasicL.toFixed(1)} L</div></div>
        </div>
        <div class="v7-hub-card" style="margin-bottom:8px;">
          <div class="small-label">⚖️ Primary vs. Tertiary (AS / Lock / Digital)</div>
          ${buildPrimaryVsTertiarySvg(data.lobRows)}
        </div>
        <div class="v7-hub-card" style="margin-bottom:8px;">
          <div class="small-label">📊 Product Segment Share (${escapeXml(data.dateRange)})</div>
          ${buildSegmentSvgChart(data.segments)}
        </div>
        <div style="display:flex; gap:6px; margin-bottom:8px;">
          <button type="button" id="v8WaCardBtn" class="btn btn-whatsapp btn-sm" style="flex:1;">📸 Save 1-Page WhatsApp Card (PNG)</button>
        </div>
        ${data.crossSellTowns && data.crossSellTowns.length ? `
          <div class="v7-hub-card" style="margin-bottom:8px; background:#fef2f2; border-color:#fecaca;">
            <div class="small-label" style="color:#991b1b;">🎯 AS Cross-Sell Radar (${data.crossSellTowns.length} Towns)</div>
            <div style="font-size:11.5px; color:#1f2937;">High Lock base, low AS (&lt;30%): <strong>${data.crossSellTowns.map((t) => `${escapeXml(t.name)} (${t.asSharePct}%)`).join(", ")}</strong></div>
          </div>
        ` : ""}
        <div class="v7-hub-card" style="margin-bottom:0;">
          <div class="small-label">📍 City / Town Breakdown (${data.cityBreakdown.length} Towns in PDF)</div>
          ${data.cityBreakdown.slice(0, 6).map((c) => `
            <div style="display:flex; justify-content:space-between; font-size:11.5px; padding:4px 0; border-bottom:1px solid #f3e8ef;">
              <span><strong>${escapeXml(c.name)}</strong> (${c.activeCount} base)</span>
              <span style="font-weight:700; color:#810055;">₹${(c.mrp / 100000).toFixed(2)}L (${c.sharePct}%)</span>
            </div>
          `).join("") || `<div class="muted-note">Upload 6-Mo Scan Sales Report to view city-wise breakdown.</div>`}
        </div>
      `;
    }

    modal.classList.remove("hidden");

    const waBtn = document.getElementById("v8WaCardBtn");
    if (waBtn) waBtn.onclick = async () => exportWhatsAppCardPng(await computeZoneAnalytics(activeZoneId));
    document.getElementById("v8ZoneSelect").onchange = (e) => {
      activeZoneId = e.target.value;
      openMicroMarketModal();
    };
    document.getElementById("v8ToggleCfgBtn").onclick = () => {
      showConfig = !showConfig;
      openMicroMarketModal();
    };
  }


  // V8.4.2: GPS Hubs for Major Towns (so town filters work even when Excel City is blank/district)
  const TOWN_GPS_HUBS = {
    // Central Gujarat
    "vadodara": { lat: 22.3072, lng: 73.1812, r: 30, aliases: ["baroda"] },
    "anand": { lat: 22.5645, lng: 72.9289, r: 22 },
    "nadiad": { lat: 22.6916, lng: 72.8634, r: 22 },
    "kheda": { lat: 22.7506, lng: 72.6847, r: 22 },
    "godhra": { lat: 22.7788, lng: 73.6143, r: 30, aliases: ["panchmahal"] },
    "dahod": { lat: 22.8395, lng: 74.2531, r: 35 },
    "halol": { lat: 22.5028, lng: 73.4716, r: 20 },
    // East Ahmedabad
    "naroda": { lat: 23.0686, lng: 72.6536, r: 6 },
    "nikol": { lat: 23.0402, lng: 72.6683, r: 6 },
    "vastral": { lat: 23.0016, lng: 72.6611, r: 6 },
    "odhav": { lat: 23.0249, lng: 72.6657, r: 6 },
    "maninagar": { lat: 22.9962, lng: 72.6034, r: 6 },
    "vatva": { lat: 22.9613, lng: 72.6256, r: 7 },
    "bapunagar": { lat: 23.0387, lng: 72.6289, r: 5 },
    "nava naroda": { lat: 23.0660, lng: 72.6710, r: 6 },
    // West Ahmedabad + North Gujarat
    "west ahmedabad": { lat: 23.0300, lng: 72.5100, r: 22, isWestAhm: true },
    "gandhinagar": { lat: 23.2156, lng: 72.6369, r: 22 },
    "mehsana": { lat: 23.5880, lng: 72.3693, r: 30, aliases: ["mahesana"] },
    "palanpur": { lat: 24.1724, lng: 72.4346, r: 30, aliases: ["banaskantha"] },
    "deesa": { lat: 24.2585, lng: 72.1907, r: 28 },
    "patan": { lat: 23.8493, lng: 72.1266, r: 30 },
    "himatnagar": { lat: 23.5969, lng: 72.9630, r: 30, aliases: ["himmatnagar", "sabarkantha"] },
    "modasa": { lat: 23.4628, lng: 73.2988, r: 30, aliases: ["aravalli"] },
    // Saurashtra + Kutch
    "rajkot": { lat: 22.3039, lng: 70.8022, r: 35 },
    "jamnagar": { lat: 22.4707, lng: 70.0577, r: 35 },
    "bhavnagar": { lat: 21.7645, lng: 72.1519, r: 35 },
    "junagadh": { lat: 21.5222, lng: 70.4579, r: 35 },
    "morbi": { lat: 22.8173, lng: 70.8377, r: 30 },
    "bhuj": { lat: 23.2420, lng: 69.6669, r: 40, aliases: ["kutch", "kachchh"] },
    "gandhidham": { lat: 23.0753, lng: 70.1337, r: 25, aliases: ["adipur", "kandla"] },
    "anjar": { lat: 23.1116, lng: 70.0285, r: 20 },
    // South Gujarat 1
    "bharuch": { lat: 21.7051, lng: 72.9959, r: 25 },
    "ankleshwar": { lat: 21.6264, lng: 73.0152, r: 18 },
    "panoli": { lat: 21.5640, lng: 72.9920, r: 15 },
    "dahej": { lat: 21.7124, lng: 72.5877, r: 20 },
    "jambusar": { lat: 22.0544, lng: 72.8024, r: 22 },
    "rajpipla": { lat: 21.8691, lng: 73.5030, r: 28, aliases: ["narmada"] },
    // South Gujarat 2
    "surat": { lat: 21.1702, lng: 72.8311, r: 24 },
    "navsari": { lat: 20.9467, lng: 72.9520, r: 22 },
    "bardoli": { lat: 21.1255, lng: 73.1122, r: 20 },
    "vyara": { lat: 21.1105, lng: 73.3941, r: 25, aliases: ["tapi"] },
    "valsad": { lat: 20.5992, lng: 72.9342, r: 22 },
    "kamrej": { lat: 21.2699, lng: 72.9616, r: 14 },
    "olpad": { lat: 21.3374, lng: 72.7524, r: 16 },
    "vapi": { lat: 20.3893, lng: 72.9106, r: 22, aliases: ["daman", "silvassa"] }
  };

  function matchesClusterAndTowns(rec, clusterId, selectedTowns) {
    if (!clusterId) return true;
    const zones = loadZones();
    const targetZone = zones.find((z) => z.id === clusterId);
    if (!targetZone) return true;

    const assigned = assignZone(rec, rec, zones);
    if (!assigned || assigned.id !== targetZone.id) return false;

    if (Array.isArray(selectedTowns) && selectedTowns.length > 0) {
      const townSet = selectedTowns.map((t) => String(t || "").trim().toLowerCase()).filter(Boolean);
      if (!townSet.length) return true;

      // Extract record's best GPS coordinate (prioritize Gujarat pin if available)
      const gjStats = getGujaratGpsStats(rec);
      const pin0 = gjStats.bestGjPin || ((rec && Array.isArray(rec.groupedPins) && rec.groupedPins[0]) ? rec.groupedPins[0] : null);
      const lat = Number((pin0 && pin0.lat) || rec.latestLat || rec.primaryLat || rec.lat || 0);
      const lng = Number((pin0 && pin0.lng) || rec.latestLng || rec.primaryLng || rec.lng || 0);
      const hasCoords = Boolean(lat && lng);

      const hay = [
        cleanLocStr(rec.city),
        cleanLocStr(rec.district),
        cleanLocStr(rec.branchName)
      ].join(" ").toLowerCase();

      return townSet.some((tw) => {
        const hub = TOWN_GPS_HUBS[tw];
        // 1. GPS proximity match (primary — catches blank/district/village City rows!)
        if (hasCoords && hub) {
          if (hub.isWestAhm) {
            if (lat >= 22.85 && lat <= 23.22 && lng >= 72.35 && lng <= 72.57) return true;
          } else if (haversineKm(lat, lng, hub.lat, hub.lng) <= hub.r) {
            return true;
          }
        }
        // 2. Text / alias match (fallback for records without GPS)
        if (hay.includes(tw)) return true;
        if (hub && Array.isArray(hub.aliases) && hub.aliases.some((al) => hay.includes(al))) return true;
        return false;
      });
    }
    return true;
  }

  function getZoneHub(clusterId) {
    const zones = loadZones();
    const z = zones.find((x) => x.id === clusterId);
    if (!z) return { lat: 23.0225, lng: 72.5714 };
    return { lat: Number(z.hubLat) || 23.0225, lng: Number(z.hubLng) || 72.5714 };
  }

  return {
    loadZones,
    matchesClusterAndTowns,
    getZoneHub,
    assignZone,
    openMicroMarketModal,
    parseAndSavePrimaryFile,
    getPrimarySalesData,
    savePrimarySalesData,
    ARCH_SOLUTIONS_RE
  };
})();
