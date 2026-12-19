/* ============================================================================
   GVLC Field Intelligence Engine v11.3 — Micro-Market Clusters, Primary vs.
   Tertiary Intelligence, Pan-India Clustering & Multi-Page City-Wise PDF
   ============================================================================ */
const V8MicroMarkets = (() => {
  "use strict";

  const STORAGE_KEY_ZONES = "gvlc_v82_custom_zones_v1";
  const META_KEY_PRIMARY = "primary_sales_v82";
  const META_KEY_RERA = "rera_projects_v90";
  const META_KEY_BIZOM = "bizom_retailers_v90";
  const META_KEY_AGENCIES = "local_agencies_hubs_v92";
  const META_KEY_GUJRERA_PINS = "gujrera_live_pins_v96";
  const STORAGE_KEY_MKT_SCOPE = "gvlc_v92_mkt_scope_v1";
  const STORAGE_KEY_CUSTOM_BRANCHES = "gvlc_v92_custom_branches_v1";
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
    if(/^digital locks?$/i.test(s))return 'Digital';
    if(/^(kitchen|furniture) fittings$/i.test(s))return 'AS';
    if(/^(mortise|rim|cylindrical|furniture) locks$/i.test(s))return 'Lock';
    return 'Unclassified';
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
  async function loadReraData() {
    try {
      const m = await MasterDB.getMeta(META_KEY_RERA);
      if (!m) return null;
      return m.value ? m.value : m;
    } catch (e) { return null; }
  }

  async function loadBizomData() {
    try {
      const m = await MasterDB.getMeta(META_KEY_BIZOM);
      if (!m) return null;
      return m.value ? m.value : m;
    } catch (e) { return null; }
  }

  async function saveReraData(payload) {
    return MasterDB.putMeta(META_KEY_RERA, payload);
  }

  async function saveBizomData(payload) {
    return MasterDB.putMeta(META_KEY_BIZOM, payload);
  }

  async function parseAndSaveReraFile(file) {
    const sheets = await XLSXParser.parseAllSheets(file);
    if (!Array.isArray(sheets) || !sheets.length) {
      throw new Error("No readable worksheets found in RERA file.");
    }

    // 1. Prefer exact named project sheet (Deets_Geocoded / Deets / RERA / Projects)
    const preferredNames = ["deets_geocoded", "deets", "rera", "projects"];
    let targetSheet = null;
    for (const pref of preferredNames) {
      const hit = sheets.find((s) => String(s.sheetName || "").trim().toLowerCase() === pref && Array.isArray(s.rows) && s.rows.length > 0);
      if (hit) { targetSheet = hit; break; }
    }
    // 2. Fallback: find sheet whose headers contain both a site/project column and a city/doors/units column
    if (!targetSheet) {
      targetSheet = sheets.find((s) => {
        const hl = (s.headers || []).map((h) => String(h || "").toLowerCase());
        const hasSite = hl.some((h) => h.includes("site") || h.includes("project"));
        const hasMeta = hl.some((h) => h.includes("city") || h.includes("door") || h.includes("unit"));
        return hasSite && hasMeta && Array.isArray(s.rows) && s.rows.length > 0;
      });
    }
    if (!targetSheet) {
      targetSheet = sheets.find((s) => Array.isArray(s.rows) && s.rows.length > 0);
    }
    if (!targetSheet || !targetSheet.rows.length) {
      throw new Error("No valid RERA project rows found.");
    }

    const headers = targetSheet.headers || [];
    const findHeader = (kws) => headers.find((h) => {
      const hl = String(h || "").trim().toLowerCase();
      return kws.some((k) => hl.includes(k));
    }) || "";

    const hGroup = findHeader(["group", "builder", "developer", "account"]);
    const hSite = findHeader(["site name", "project name", "site", "project"]);
    const hCity = findHeader(["city", "area"]);
    const hBhk = findHeader(["bhk", "config"]);
    const hUnits = findHeader(["unit"]);
    const hDoors = findHeader(["total door", "total_door"]);
    const hDoorPerUnit = headers.find((h) => String(h || "").trim().toLowerCase() === "doors") || "";
    const hPoss = findHeader(["clean_possession", "posession", "possession", "wave", "year"]);
    const hLat = findHeader(["lat"]);
    const hLng = findHeader(["lng", "lon"]);
    const hLoc = findHeader(["mapped_locality", "locality"]);

    const projects = [];
    let totalUnits = 0, totalDoors = 0, immediate2627Doors = 0;

    for (let r = 0; r < targetSheet.rows.length; r++) {
      const row = targetSheet.rows[r];
      if (!row || typeof row !== "object") continue;
      const site = hSite ? String(row[hSite] || "").trim() : "";
      const group = hGroup ? String(row[hGroup] || "").trim() : "";
      if (!site && !group) continue;

      const city = hCity ? String(row[hCity] || "").trim() : "";
      const bhk = hBhk ? String(row[hBhk] || "").trim() : "";
      const units = hUnits ? (Number(String(row[hUnits] || "0").replace(/[^0-9.]/g, "")) || 0) : 0;
      let doors = hDoors ? (Number(String(row[hDoors] || "0").replace(/[^0-9.]/g, "")) || 0) : 0;
      if (!doors && hDoorPerUnit && units > 0) {
        doors = units * (Number(String(row[hDoorPerUnit] || "6").replace(/[^0-9.]/g, "")) || 6);
      }
      const poss = hPoss ? String(row[hPoss] || "").trim() : "";
      const is2627 = poss.includes("2026") || poss.includes("2027");
      const isPrem = /[45678]|villa|bungalow|penthouse/i.test(bhk);
      const lat = hLat ? parseFloat(String(row[hLat] || "").trim()) : NaN;
      const lng = hLng ? parseFloat(String(row[hLng] || "").trim()) : NaN;
      const locality = hLoc ? String(row[hLoc] || "").trim() : "";

      totalUnits += units;
      totalDoors += doors;
      if (is2627) immediate2627Doors += doors;
      projects.push({
        group, site, city, bhk, units, doors, poss, is2627, isPrem, locality,
        lat: Number.isFinite(lat) ? lat : null,
        lng: Number.isFinite(lng) ? lng : null
      });
    }

    if (!projects.length) {
      throw new Error("Could not extract any project rows. Ensure columns like Site Name, Group Name, City & Total Doors exist.");
    }

    const payload = {
      fileName: file.name,
      sheetName: targetSheet.sheetName || "",
      uploadedAt: new Date().toISOString(),
      totalSites: projects.length,
      totalUnits: Math.round(totalUnits),
      totalDoors: Math.round(totalDoors),
      immediate2627Doors: Math.round(immediate2627Doors),
      projects
    };
    await saveReraData(payload);
    return payload;
  }

  async function parseAndSaveBizomFile(file) {
    const sheets = await XLSXParser.parseAllSheets(file);
    const targetSheet = Array.isArray(sheets) ? sheets.find((s) => Array.isArray(s.rows) && s.rows.length > 0) : null;
    if (!targetSheet) throw new Error("No valid Bizom retailer rows found.");

    const headers = targetSheet.headers || [];
    const findHeader = (kws) => headers.find((h) => {
      const hl = String(h || "").trim().toLowerCase();
      return kws.some((k) => hl.includes(k));
    }) || "";

    const hName = findHeader(["outlet", "retailer", "dealer", "shop", "name"]);
    const hCity = findHeader(["city", "town", "beat", "area"]);
    const hLat = findHeader(["lat"]);
    const hLng = findHeader(["lng", "lon"]);

    const retailers = [];
    for (let r = 0; r < targetSheet.rows.length; r++) {
      const row = targetSheet.rows[r];
      if (!row || typeof row !== "object") continue;
      const name = hName ? String(row[hName] || "").trim() : "";
      if (!name) continue;
      const city = hCity ? String(row[hCity] || "").trim() : "";
      const lat = hLat ? parseFloat(String(row[hLat] || "").trim()) : NaN;
      const lng = hLng ? parseFloat(String(row[hLng] || "").trim()) : NaN;
      retailers.push({
        name, city,
        lat: Number.isFinite(lat) ? lat : null,
        lng: Number.isFinite(lng) ? lng : null
      });
    }
    const payload = {
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      totalRetailers: retailers.length,
      retailers
    };
    await saveBizomData(payload);
    return payload;
  }

  async function loadAgenciesData() {
    try {
      const m = await MasterDB.getMeta(META_KEY_AGENCIES);
      if (!m) return null;
      return m.value ? m.value : m;
    } catch (e) { return null; }
  }

  async function saveAgenciesData(payload) {
    return MasterDB.putMeta(META_KEY_AGENCIES, payload);
  }
  async function loadLiveGujReraData() {
    try {
      const m = await MasterDB.getMeta(META_KEY_GUJRERA_PINS);
      if (!m) return null;
      return m.value ? m.value : m;
    } catch (_) { return null; }
  }

  async function saveLiveGujReraData(payload) {
    return MasterDB.putMeta(META_KEY_GUJRERA_PINS, payload);
  }

  async function peekBrowserGujReraCapture() {
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        const res = await chrome.storage.local.get("gvlc_gujrera_live_capture");
        return res["gvlc_gujrera_live_capture"] || null;
      }
    } catch (_) {}
    return null;
  }

  function computeGujReraMetroBreakdown(pins) {
    const counts = { Ahmedabad: 0, Surat: 0, Gandhinagar: 0, Vadodara: 0, Rajkot: 0 };
    if (!Array.isArray(pins) || !pins.length) return counts;
    const centers = [
      { k: "Ahmedabad", lat: 23.0380, lng: 72.5750, r: 26 },
      { k: "Surat", lat: 21.1820, lng: 72.8220, r: 22 },
      { k: "Gandhinagar", lat: 23.1820, lng: 72.6420, r: 18 },
      { k: "Vadodara", lat: 22.3050, lng: 73.1800, r: 20 },
      { k: "Rajkot", lat: 22.2900, lng: 70.7850, r: 18 }
    ];
    for (let i = 0; i < pins.length; i++) {
      const la = Number(pins[i][0]), ln = Number(pins[i][1]);
      for (let c = 0; c < centers.length; c++) {
        if (haversineKm(la, ln, centers[c].lat, centers[c].lng) <= centers[c].r) {
          counts[centers[c].k]++;
        }
      }
    }
    return counts;
  }

  function inferGujaratCityFromGps(lat, lng) {
    const hubs = [
      { name: "Ahmedabad", lat: 23.0380, lng: 72.5750, r: 28 },
      { name: "Gandhinagar", lat: 23.1950, lng: 72.6420, r: 20 },
      { name: "Surat", lat: 21.1820, lng: 72.8220, r: 26 },
      { name: "Vadodara", lat: 22.3050, lng: 73.1800, r: 24 },
      { name: "Rajkot", lat: 22.2900, lng: 70.7850, r: 22 },
      { name: "Bhavnagar", lat: 21.7645, lng: 72.1519, r: 20 },
      { name: "Jamnagar", lat: 22.4707, lng: 70.0577, r: 20 },
      { name: "Junagadh", lat: 21.5222, lng: 70.4579, r: 18 },
      { name: "Anand", lat: 22.5645, lng: 72.9289, r: 18 },
      { name: "Bharuch", lat: 21.7051, lng: 72.9959, r: 20 },
      { name: "Navsari", lat: 20.9467, lng: 72.9520, r: 18 },
      { name: "Valsad / Vapi", lat: 20.4800, lng: 72.9200, r: 24 },
      { name: "Mehsana", lat: 23.5880, lng: 72.3693, r: 20 },
      { name: "Morbi", lat: 22.8173, lng: 70.8377, r: 20 },
      { name: "Kutch (Bhuj/Gandhidham)", lat: 23.1600, lng: 69.9000, r: 45 }
    ];
    let best = "", bestD = 999;
    for (let i = 0; i < hubs.length; i++) {
      const d = haversineKm(lat, lng, hubs[i].lat, hubs[i].lng);
      if (d <= hubs[i].r && d < bestD) { bestD = d; best = hubs[i].name; }
    }
    return best || "Gujarat (Other)";
  }

  function makeUniqueGujReraKey(p) {
    const rid = String(p[12] || "").trim();
    if (/^\d{1,8}$/.test(rid)) return `ID::${rid}`;
    const reg = String(p[5] || "").trim().toUpperCase();
    if (reg) return `REG::${reg}`;
    const nm = String(p[3] || "").trim().toLowerCase();
    if (nm && nm !== "rera project" && nm !== "rera") {
      return `NM::${nm}::${Math.round(Number(p[0]) * 200)},${Math.round(Number(p[1]) * 200)}`;
    }
    return `PT::${Number(p[0]).toFixed(3)},${Number(p[1]).toFixed(3)}`;
  }

  // Classify Under Construction (2026+) vs Completed/Old (<2026) from Project Date string
  function classifyProjectCompletionStatus(dateStr) {
    const s = String(dateStr || "").trim();
    if (!s) return { label: "Date unavailable", isActive: null, endYear: 0 };
    const years = (s.match(/\b(20\d{2})\b/g) || []).map(Number).filter((y) => y >= 2005 && y <= 2045);
    if (!years.length) return { label: "Date Unclear", isActive: null, endYear: 0 };
    const endYear = years[years.length - 1];
    if (endYear >= new Date().getFullYear() && endYear <= new Date().getFullYear()+1) return { label: `Scheduled handover (${endYear})`, isActive: true, endYear };
    if (endYear > new Date().getFullYear()+1) return { label: `Future scheduled date (${endYear})`, isActive: true, endYear };
    return { label: `Past scheduled date — verify (${endYear})`, isActive: false, endYear };
  }

  // Parse official GujRERA Stage-2 JSON from GET /project_reg/map/project-attr/{ID}
  function parseGujReraAttrJson(json) {
    if (!json || typeof json !== "object") return null;
    const flat = {};
    const flatten = (node, pref, depth) => {
      if (!node || depth > 4 || typeof node !== "object") return;
      if (Array.isArray(node)) { if (node.length === 1 && typeof node[0] === "object") flatten(node[0], pref, depth + 1); return; }
      Object.keys(node).forEach((k) => {
        const v = node[k];
        if (v === null || v === undefined) return;
        const fk = pref ? `${pref}_${k}` : k;
        if (typeof v !== "object") { if (!(k in flat)) flat[k] = v; flat[fk] = v; }
        else flatten(v, fk, depth + 1);
      });
    };
    flatten(json.data || json, "", 0);

    const pick = (kws) => {
      const ks = Object.keys(flat);
      for (let w = 0; w < kws.length; w++) {
        const kw = kws[w];
        for (let i = 0; i < ks.length; i++) {
          const kl = ks[i].toLowerCase();
          if (kl === kw || kl.includes(kw)) {
            const s = String(flat[ks[i]]).trim();
            if (s && s !== "null" && s !== "undefined" && s !== "-") return s;
          }
        }
      }
      return "";
    };

    const name = pick(["projectname", "projname", "project_name", "sitename", "name"]);
    const regNo = pick(["regno", "reg_no", "rerareg", "registrationno", "projectreg"]);
    const promoter = pick(["promotername", "promoter_name", "promoter", "builder", "firmname", "companyname"]);
    const addr = pick(["projectaddress", "project_address", "siteaddress", "address", "location"]);
    const dist = pick(["districtname", "district", "distname", "city", "taluka"]);
    const pType = pick(["projecttype", "project_type", "projtype", "type"]);
    const blocks = pick(["projectblock", "blocks", "block"]);

    // Cost is converted only where the source explicitly declares a currency unit.
    const rawCostStr = pick(["projectcost", "projcost", "totalcost", "totcost", "estcost", "cost", "budget"]);
    let costCr=0,tier=0;
    const explicit=String(rawCostStr||"").trim().match(/^\s*(?:₹\s*)?([\d,.]+)\s*(crores?|cr|lakhs?|lac)\s*$/i);
    const rupees=String(rawCostStr||"").trim().match(/^(?:₹|INR|Rs\.?)\s*([\d,.eE+-]+)$/i);
    if(explicit)costCr=Number(explicit[1].replace(/,/g,""))/( /^cr/i.test(explicit[2])?1:100);
    else if(rupees)costCr=Number(rupees[1].replace(/,/g,""))/1e7;
    if(!Number.isFinite(costCr)||costCr<=0)costCr=0;
    if(costCr)tier=costCr>=100?3:costCr>=50?2:1;

    const startDt = pick(["startdate", "start_date", "commencement", "projstart", "approveddate"]);
    const endDt = pick(["completiondate", "enddate", "end_date", "extdate", "projend", "projectdate", "possession"]);
    const pDate = (startDt && endDt && startDt !== endDt && !endDt.includes(startDt)) ? `${startDt} - ${endDt}` : (endDt || startDt);

    const totU = pick(["totalunit", "totunit", "noofunit", "totalnoofunit", "units"]);
    const bkdU = pick(["booked", "bkd", "sold"]);
    const unbkdU = pick(["unbooked", "unbkd", "avail"]);
    const units = (totU && (bkdU || unbkdU)) ? `${totU} (Bkd:${bkdU || 0}, UnBkd:${unbkdU || 0})` : (totU || "");

    if (!regNo && !promoter && !addr && !costCr && !units) {
      return { _unmatchedKeys: Object.keys(flat).slice(0, 18) };
    }
    return { name, regNo, promoter, addr, dist, pType, blocks, costCr, tier, pDate, units };
  }

  let directEnrichStopFlag = false;
  let directEnrichRunning = false;

  async function importBrowserGujReraCapture() {
    const buf = await peekBrowserGujReraCapture();
    if (!buf || !(buf.pins?.length || buf.pendingDetails?.length)) return null;
    const prev = await loadLiveGujReraData();
    const result = GVLCIntegrity.merge([...(prev?.pins||[]),...(prev?.pendingDetails||[])], [...(buf.pins||[]),...(buf.pendingDetails||[])]);
    const merged=result.pins;
    const cityCounts = computeGujReraMetroBreakdown(merged);
    const payload = {
      ...(prev||{}),
      pins: merged,
      pendingDetails: result.pendingDetails,
      totalPins: merged.length,
      withIdCount: merged.filter((p) => /^\d{1,8}$/.test(String(p[12] || ""))).length,
      redCount: merged.filter((p) => p[2] === 3).length,
      greenCount: merged.filter((p) => p[2] === 2).length,
      blueCount: merged.filter((p) => p[2] === 1).length,
      enrichedCount: merged.filter((p) => p[5] || p[6]).length,
      cityCounts,
      districts: Array.from(new Set([...(prev?.districts || []), ...(buf.districts || [])])),
      method: buf.method || "API",
      sampleKeys: (buf.sampleKeys && buf.sampleKeys.length) ? buf.sampleKeys : (prev?.sampleKeys || []),
      updatedAt: new Date().toISOString()
    };
    await saveLiveGujReraData(payload);
    // Keep the capture buffer until explicitly reset; sync is idempotent and cannot delete concurrent captures.
    return payload;
  }

  // V10.0: 3-Sheet KAM (Key Account Management) & B2C Retail Split Excel Export with Project Status (Active 2026+ vs Completed)
  async function exportKamB2bB2cExcel(activeOnly = false) {
    const saved = await loadLiveGujReraData();
    const pins = (saved && Array.isArray(saved.pins)) ? saved.pins : [];
    if (!pins.length && !(saved?.pendingDetails?.length)) {
      if (typeof showToast === "function") showToast("No GujRERA projects synced yet — capture from GujRERA Map first!");
      return;
    }
    if (typeof showToast === "function") showToast(`⏳ Building KAM account & B2C calendar Excel for ${pins.length.toLocaleString("en-IN")} unique sites...`);

    const mkt = await computeMarketingBlueprint();
    await resolveAllRealRoadsForMetros(mkt.metros, false);

    const allRoads = [];
    mkt.metros.forEach((m) => {
      (m.rankedRoads || []).forEach((rd) => {
        allRoads.push({ city: m.cfg.name, shortLabel: rd.shortLabel, points: rd.points || [] });
      });
    });

    const noiseRe = /\bews\b|\blig\b|\bmig\b|industrial\s*park|industrial\s*estate|garment\s*park|apparel\s*park|plotting/i;

    const leadHeaders = [
      "Sr No", "Project / Site Name", "Project stage proxy (scheduled date)", "RERA Reg No.", "Promoter / Builder Firm",
      "Project Address", "District / City", "Project Type", "Project Blocks",
      "Project Cost (₹ Cr; see cost basis)", "Budget Slab", "Effective scheduled completion (not possession)", "Units (Total / Bkd / UnBkd)",
      "Nearest Major Road", "Dist to Road (km)", "Latitude", "Longitude",
      "Google Maps Link", "Builder Contact Search Link", "Lead Classification", "Numeric Project ID", "Identity / Location Evidence", "Official raw project cost (unit unverified unless explicit)", "Official project status (raw)", "Registered end date (raw)", "Extension date (raw)", "Builder / Key Account Group", "KAM Owner", "Group match evidence", "Account selection basis", "Project cost basis", "Days to scheduled completion", "Window / review indicator", "Indicative window start", "Indicative window month", "Product context", "Context for consideration", "As-of date", "Planning end (expected possession if supplied)", "Date basis", "Registered start / sample review from", "Sample review until (assumed)", "Sample status", "Bulk order window from (6 months)", "Bulk order window to (4 months)", "Bulk order status", "Price agreement valid from", "Price agreement valid to", "Price agreement status", "Field-reported stage", "Field sample status", "Field bulk status", "Total units (source)", "Booked units (source)", "Unbooked units (source)", "Unit / block evidence", "Review reason", "Official units response (raw; unverified)"
    ];

    const kamRows = [];
    const b2cRows = [];
    const reviewRows = [], candidateRows=[], eventRows=[];
    const cfg = GVLCOpportunity.settings(), asOf = GVLCOpportunity.today(), accountSummary = new Map(), calendar = new Map();
    cfg.portfolio=GVLCOpportunity.portfolio(pins,saved.directoryEvidence||{},cfg);
    const oppFor = p => GVLCOpportunity.evaluate(p, saved.directoryEvidence?.[p[12]]||{},cfg,asOf);
    // Sort: Active 2026+ first, then Cost Cr desc, then Enriched first
    const sortedPins = pins.slice();
    const unitEvidence=p=>{const ev=saved.directoryEvidence?.[p[12]]||{},parsed=GVLCReraDirectory.parseUnitSummary(p[11]);const conflict=!!(ev.unitConflict||parsed.unitConflict);const total=ev.totalUnits||parsed.units||"";let booked=ev.bookedUnits||parsed.booked||"",unbooked=ev.unbookedUnits||parsed.unbooked||"";const bad=conflict||!!(total&&((booked!==""&&+booked>+total)||(unbooked!==""&&+unbooked>+total)||(booked!==""&&unbooked!==""&&+booked+ +unbooked!==+total)));if(bad||!total){booked="";unbooked="";}return {total,booked,unbooked,conflict:bad,raw:ev.rawUnits||""};};
    const coverageExtra=(p,o)=>{const ev=saved.directoryEvidence?.[p[12]]||{},u=unitEvidence(p);const reason=!p[5]||!p[6]?"Identity missing":o.cancel?"Adverse official status":o.complete?"Completion evidence":/plotted|plotting|industrial park|industrial estate/i.test(p[8]||"")?"Non-building project":/commercial/i.test(p[8]||"")&&!/mixed/i.test(p[8]||"")?"Commercial channel context":o.days===null?"Scheduled date missing":o.days<0?"Scheduled date passed — actual stage unknown":o.candidate?"Builder affiliation / roster pending":"See lead classification";return [u.total,u.booked,u.unbooked,u.conflict?"Source booking split inconsistent — total source-reported; split withheld":u.total||p[13]?"Source fields present; verify scope":ev.detailSaved?"Detail fetched; units/blocks absent or unparsed":"Detail enrichment pending",reason,u.raw];};
    const oppExtra = o => [o.group,o.owner,o.accountEvidence,o.accountBasis,o.costBasis,o.days??"",o.priority,o.reach,o.due,o.products,o.action,o.asOf,o.end,o.dateBasis,o.sampleFrom,o.sampleTo,o.sampleState,o.bulkFrom,o.bulkTo,o.bulkState,o.validFrom,o.validTo,o.agreement,o.actualStage,o.sampleActual,o.bulkActual];
    function addAccount(o,p,dist){
      if(o.route!=="KAM"||!o.group)return;
      const key=GVLCReraDirectory.norm(o.group);let a=accountSummary.get(key);
      if(!a){a={group:o.group,owner:o.owner,bases:new Set(),cities:new Set(),total:0,upcoming:0,watch:0,review:0,known:0,value:0,next:""};accountSummary.set(key,a);}
      a.bases.add(o.accountBasis);a.cities.add(dist);a.total++;
      if(o.lead.startsWith("KAM Potential"))a.upcoming++;else if(o.lead.startsWith("KAM Watchlist"))a.watch++;else a.review++;
      if(o.cost!==null){a.known++;a.value+=o.cost;}
      if(o.reach&&(!a.next||o.reach<a.next))a.next=o.reach;
    }
    function addCalendar(o,dist){if(!o.due||!(/^(KAM Potential|KAM Watchlist|B2C)/.test(o.lead)))return;const month=o.due;const group=o.route==="KAM"?o.group:"Consumer outreach (all eligible accounts)";const key=JSON.stringify([month,dist,o.route,group,o.owner]);const old=calendar.get(key)||{month,dist,route:o.route,group,owner:o.owner,count:0,overdue:0};old.count++;if(o.reach<asOf)old.overdue++;calendar.set(key,old);}

    sortedPins.forEach((p) => {
      const lat = Number(p[0]), lng = Number(p[1]), tier = Number(p[2] || 1);
      const name = String(p[3] || "RERA Project");
      // Keep excluded segment names visible for review rather than losing them.

      const opp=oppFor(p), pDate=opp.scheduled;
      if (activeOnly && (opp.days===null||opp.days<0||opp.complete||opp.cancel)) return;

      const dist = String(p[4] || "").trim() || inferGujaratCityFromGps(lat, lng);
      const regNo = String(p[5] || "");
      const promoter = String(p[6] || "");
      const addr = String(p[7] || "");
      const pType = String(p[8] || "");
      const blocks = String(p[13] || "");
      const costCr = opp.cost; 
      const ue=unitEvidence(p);const units=ue.total?(ue.total+(ue.booked!==""||ue.unbooked!==""?` (Bkd:${ue.booked||"unknown"}, UnBkd:${ue.unbooked||"unknown"})`:"")):"";
      const unitNumMatch = units.match(/\d+/);
      const unitNum = unitNumMatch ? Number(unitNumMatch[0]) : 0;
      const slab = costCr > 0 ? (costCr >= 100 ? "100+ Cr" : costCr >= 50 ? "50–<100 Cr" : "<50 Cr") : "Unknown / unverified";

      let bestRd = "Other Area", bestKm = 999;
      for (let r = 0; r < allRoads.length; r++) {
        const d = distPointToPolylineKm(lat, lng, allRoads[r].points);
        if (d < bestKm) { bestKm = d; bestRd = `${allRoads[r].city}: ${allRoads[r].shortLabel}`; }
      }
      const nearRdLabel = bestKm <= 2.5 ? bestRd : "Outside Major Road 2.5km";
      const nearRdKm = bestKm <= 2.5 ? Number(bestKm.toFixed(2)) : "";
      const gmaps = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
      const bSearch = `https://www.google.com/search?q=${encodeURIComponent(`${promoter || name} ${dist} office contact number`)}`;

      const classification = opp.lead;
      const row = [
        0, name, opp.stage, regNo, promoter, addr, dist, pType, blocks,
        costCr > 0 ? costCr : "", slab, pDate, units,
        nearRdLabel, nearRdKm, lat, lng, gmaps, bSearch, classification, p[12] || "", saved.directoryEvidence?.[p[12]] ? (saved.directoryEvidence[p[12]].detailSaved ? "Official directory + detail response; GPS provisional" : "Official directory; GPS name/district match provisional") : (p[12] ? "Captured ID; location not independently verified" : "Map pin only"), saved.directoryEvidence?.[p[12]]?.rawCost||"", saved.directoryEvidence?.[p[12]]?.status||"", saved.directoryEvidence?.[p[12]]?.registeredEnd||"", saved.directoryEvidence?.[p[12]]?.extension||"", ...oppExtra(opp), ...coverageExtra(p,opp)
      ];

      addAccount(opp,p,dist);
      const event=(kind,from,to,state,action)=>{if(!from)return;const next=from;eventRows.push([next.slice(0,7),kind,opp.group,opp.owner,dist,name,regNo,p[12]||"",from,to,state,action,opp.dateBasis,gmaps]);};
      if (classification.startsWith("KAM Potential")||classification.startsWith("KAM Watchlist")) {
        kamRows.push(row);
        if(opp.sampleOpen)event("KAM sample-flat review",opp.reach,opp.sampleTo&&opp.sampleTo>=asOf?opp.sampleTo:asOf,opp.sampleState,"Foundation and sample status unconfirmed; no bulk commitment");
        else if(opp.sampleFrom&&opp.sampleTo>=asOf&&opp.sampleFrom<opp.bulkFrom&&!['ordered','installed','approved'].includes(GVLCReraDirectory.norm(opp.sampleActual)))event("KAM sample-flat review",opp.sampleFrom,opp.sampleTo,opp.sampleState,"Foundation and sample status unconfirmed; no bulk commitment");
        event("KAM bulk procurement",opp.bulkFrom,opp.bulkTo,opp.bulkState,"Door installation, tender, price and order status unconfirmed");
        if(opp.validTo&&opp.validTo<opp.bulkTo)event("KAM price agreement renewal",GVLCOpportunity.shift(opp.validTo,-2),opp.validTo,opp.agreement,"Recorded agreement expiry and SKU rate context");
      } else if(!classification.startsWith("B2C")) reviewRows.push(row);
      if(opp.candidate){const cr=row.slice();cr[19]="Candidate — review for official KAM roster, not assigned";candidateRows.push(cr);}
      if(opp.b2c){const b={...opp,...opp.b2c,route:"B2C"};const br=row.slice(0,26).concat(oppExtra(b),coverageExtra(p,b));br[19]=b.lead;b2cRows.push(br);addCalendar({...b,owner:""},dist);event("B2C consumer / dealer outreach",b.reach,b.b2cEnd,b.priority,b.action);}
      if(opp.confirmed)addCalendar(opp,dist);
    });

    for(const p of saved.pendingDetails||[]) reviewRows.push([0,p[3],"Location pending",p[5],p[6],p[7],p[4],p[8],p[13],p[9]||"","Unknown / unverified",p[10],p[11],"","","","","","","Unclassified — location missing",p[12]]);
    const priorityOrder=r=>r[32]?.startsWith("P1")?0:r[32]?.startsWith("P2")?1:r[32]?.startsWith("P3")?2:3;
    // columns 26 group, 27 owner, 31 days, 32 priority, 34 contact month
    kamRows.sort((a,b)=>String(a[26]).localeCompare(String(b[26]))||priorityOrder(a)-priorityOrder(b)||String(a[34]).localeCompare(String(b[34]))||(Number(b[9])||0)-(Number(a[9])||0));
    b2cRows.sort((a,b)=>String(a[6]).localeCompare(String(b[6]))||String(a[34]).localeCompare(String(b[34]))||(Number(b[9])||0)-(Number(a[9])||0));
    const candGroups=new Map();for(const r of candidateRows){const g=r[26];const v=candGroups.get(g)||{n:0,future:0,past:0,unknown:0,cities:new Set(),aliases:new Set()};v.n++;if(r[31]==="")v.unknown++;else if(Number(r[31])>=0)v.future++;else v.past++;v.cities.add(r[6]);v.aliases.add(r[4]);candGroups.set(g,v);}const candidateSummary=[...candGroups].map(([g,v])=>[g,v.n,v.future,v.past,v.unknown,[...v.cities].sort().join(", "),[...v.aliases].sort().join("; "),"Candidate only — company affiliation and roster not confirmed"]);
    const accountRows=[...accountSummary.values()].sort((a,b)=>b.upcoming-a.upcoming||a.group.localeCompare(b.group)).map(a=>[a.group,a.owner,[...a.bases].join("; "),[...a.cities].sort().join(", "),a.total,a.upcoming,a.watch,a.review,a.known,Math.round(a.value*100)/100,a.next]);
    const calendarRows=[...calendar.values()].sort((a,b)=>a.month.localeCompare(b.month)||a.dist.localeCompare(b.dist)||a.route.localeCompare(b.route)||a.group.localeCompare(b.group)).map(a=>[a.month,a.dist,a.route,a.group,a.owner,a.count,a.overdue]);
    candidateRows.sort((a,b)=>(Number(b[9])||0)-(Number(a[9])||0));candidateRows.forEach((r,i)=>r[0]=i+1);
    eventRows.sort((a,b)=>a[0].localeCompare(b[0])||a[1].localeCompare(b[1])||a[2].localeCompare(b[2]));
    reviewRows.forEach((r,i)=>r[0]=i+1);
    kamRows.forEach((r, i) => { r[0] = i + 1; });
    b2cRows.forEach((r, i) => { r[0] = i + 1; });

    const roadHeaders = [
      "City", "Road Rank", "Commute Road Corridor", "RERA location records (850m; overlap possible)",
      ">100 Cr Sites (Red)", "50-100 Cr Sites (Green)", "<50 Cr Sites (Blue)",
      "Active GVLC Carpenters", "GVLC Scans (report period)", "Combined Score (/100)", "Observed demand signal", "Unknown Budget Sites", "Geometry evidence"
    ];
    const roadRows = [];
    mkt.metros.forEach((m) => {
      (m.rankedRoads || []).forEach((rd) => {
        roadRows.push([
          m.cfg.name, rd.rank, rd.name || rd.shortLabel, rd.reraTotal,
          rd.reraRed, rd.reraGreen, rd.reraBlue,
          rd.gvlcCarp, rd.gvlcScans, rd.combinedScore, rd.verdict, rd.reraUnknown||0, roadStatus(rd)+(rd.geometrySource?" — "+rd.geometrySource:"")
        ]);
      });
    });

    const dateTag = new Date().toISOString().slice(0, 10);
    const suffix = activeOnly ? "_Active2026Plus" : "";
    const fname = `GVLC_KAM_B2C_GujRERA_Leads${suffix}_${dateTag}.xlsx`;
    await GVLCLocator.exportMultiSheetXlsx([
      { name: "KAM_Key_Account_Leads", headers: leadHeaders, rows: kamRows, numericCols: new Set([0, 9, 14, 15, 16,31,52,53,54]), linkCols:[17,18], filter:true },
      { name: "B2C_Retail_Project_Leads", headers: leadHeaders, rows: b2cRows, numericCols: new Set([0, 9, 14, 15, 16,31,52,53,54]), linkCols:[17,18], filter:true },
      { name: "B2C_Road_Corridor_Rank", headers: roadHeaders, rows: roadRows, numericCols: new Set([1, 3, 4, 5, 6, 7, 8, 9, 11]),filter:true },
      { name: "Unclassified_Review", headers: leadHeaders, rows: reviewRows, numericCols: new Set([0,9,14,15,16,31,52,53,54]),linkCols:[17,18],filter:true },
      { name:"KAM_Builder_Accounts",headers:["Builder / Account group","Assigned KAM","Selection basis (provisional)","Districts","Total mapped projects","Upcoming KAM","Future watch","Review / old / inactive","Projects with cost estimate","Combined project cost (₹ Cr, may be estimated)","Earliest indicative window"],rows:accountRows,numericCols:[4,5,6,7,8,9],filter:true },
      { name:"Monthly_Reachout_Calendar",headers:["Indicative event month (original)","District","Channel","Account group","Assigned KAM","Project count","Past indicative dates"],rows:calendarRows,numericCols:[5,6],filter:true },
      { name:"Planning_Rules",headers:["Rule","Value"],rows:[["As of",asOf],["Candidate review threshold (₹ Cr; not KAM eligibility)",cfg.threshold],["Official KAM eligibility","Confirmed roster + exact legal promoter alias; candidates never treated as assigned"],["Sample-flat builder pattern","30–40% field estimate; not order probability"],["Sample review months after registered start (assumption)",cfg.sampleMonths],["Bulk order window","6 to 4 months before planning end"],["B2C scope","All eligible projects including confirmed KAM at handover; overlaps intentional"],["Agreement validity","User supplied; no assumed renewal or SKU price"],["Manual field feedback","Recorded separately from official schedule"],["Raw cost INR assumption",cfg.assumeINR?"Enabled — estimated, not verified":"Disabled"],["KAM lead time months",cfg.kamLead],["KAM watch months",cfg.kamWatch],["B2C pre-end months",cfg.b2cLead],["B2C post-end review months",cfg.b2cAfter],["Account roster (group | owner | exact aliases | confirmed/candidate | valid from | valid to)",cfg.roster],["Scope","Mapped project records only; unmatched records retained for review"],["Date caution","Registered completion is not actual possession or construction stage"],["Cost caution","Project cost is not Godrej order potential; validate currency unit"],["GPS caution","Name/district matches provisional; verify before visit"]],filter:true },
      {name:"KAM_Account_Candidates",headers:leadHeaders,rows:candidateRows,numericCols:[0,9,14,15,16,31,52,53,54],linkCols:[17,18],filter:true},
      {name:"Candidate_Builder_Summary",headers:["Potential builder group","Mapped projects","Scheduled date not passed","Scheduled date passed","Date unknown","Districts","Observed legal promoters","Evidence / status"],rows:candidateSummary,numericCols:[1,2,3,4],filter:true},
      {name:"Data_Coverage",headers:["Metric","Count / context"],rows:[["Mapped projects",pins.length],["Numeric project IDs",pins.filter(GVLCIntegrity.id).length],["Units available",pins.filter(p=>unitEvidence(p).total).length],["Projects with inconsistent booking split",pins.filter(p=>unitEvidence(p).conflict).length],["B2C rows with total units",b2cRows.filter(r=>r[52]!=="").length],["Review rows with total units",reviewRows.filter(r=>r[52]!==undefined&&r[52]!=="").length],["Blocks available",pins.filter(p=>String(p[13]||"").trim()).length],["Confirmed KAM rows",kamRows.length],["Potential builder rows (overlap intentional)",candidateRows.length],["KAM sheet empty explanation",kamRows.length?"Confirmed roster + date criteria applied":"No eligible confirmed roster matches; see Candidate_Builder_Summary and configure KAM/B2C Rules"],["Raw cost INR estimate",cfg.assumeINR?"Enabled — unverified":"Disabled"],["Purpose","Supplementary intelligence; departmental decisions remain with respective teams"]],filter:true},
      {name:"Procurement_Action_Calendar",headers:["Indicative event month (original)","Opportunity / event","Account group","KAM owner","District","Project","RERA registration","Numeric project ID","Window from","Window to","Status / evidence","Context / considerations","Date basis","Google Maps Link"],rows:eventRows,linkCols:[13],filter:true}
    ], fname);
    if (typeof showToast === "function") showToast(`📥 Exported ${fname} (KAM: ${kamRows.length.toLocaleString("en-IN")} | B2C: ${b2cRows.length.toLocaleString("en-IN")} | Review: ${reviewRows.length.toLocaleString("en-IN")})!`);
  }

  async function clearLiveGujReraData() {
    await saveLiveGujReraData({ pins: [], totalPins: 0, redCount: 0, greenCount: 0, blueCount: 0, districts: [] });
    try {
      if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
        await chrome.storage.local.remove("gvlc_gujrera_live_capture");
      }
    } catch (_) {}
  }


  async function parseAndSaveAgenciesFile(file) {
    const sheets = await XLSXParser.parseAllSheets(file);
    const preferred = ["6_local_agencies_hubs", "agencies", "hubs"];
    let targetSheet = null;
    for (const p of preferred) {
      const hit = sheets.find((s) => String(s.sheetName || "").trim().toLowerCase().includes(p) && Array.isArray(s.rows) && s.rows.length > 0);
      if (hit) { targetSheet = hit; break; }
    }
    if (!targetSheet) targetSheet = sheets.find((s) => Array.isArray(s.rows) && s.rows.length > 0);
    if (!targetSheet) throw new Error("No valid agency/hub rows found.");

    const headers = targetSheet.headers || [];
    const findH = (kws) => headers.find((h) => kws.some((k) => String(h || "").trim().toLowerCase().includes(k))) || "";
    const hCity = findH(["city", "town"]);
    const hType = findH(["entry type", "type", "category"]);
    const hName = findH(["name", "agency", "hub", "market"]);
    const hDesc = findH(["corridor", "desc", "area"]);
    const hContact = findH(["contact", "phone", "mobile"]);
    const hRate = findH(["rate", "price", "rent"]);
    const hLat = findH(["lat"]);
    const hLng = findH(["lng", "lon"]);

    const agencies = [];
    const hubs = [];
    for (let i = 0; i < targetSheet.rows.length; i++) {
      const row = targetSheet.rows[i];
      if (!row || typeof row !== "object") continue;
      const city = hCity ? String(row[hCity] || "").trim() : "";
      const name = hName ? String(row[hName] || "").trim() : "";
      if (!city || !name) continue;
      const tp = hType ? String(row[hType] || "").trim().toLowerCase() : "agency";
      const desc = hDesc ? String(row[hDesc] || "").trim() : "";
      const contact = hContact ? String(row[hContact] || "").trim() : "";
      const rateRange = hRate ? String(row[hRate] || "").trim() : "";
      const lat = hLat ? parseFloat(String(row[hLat] || "").trim()) : NaN;
      const lng = hLng ? parseFloat(String(row[hLng] || "").trim()) : NaN;
      if (tp.includes("hub") || tp.includes("market") || tp.includes("hardware")) {
        hubs.push({
          city, name, short: name.slice(0, 18), desc: desc || "Local wholesale hardware hub",
          lat: Number.isFinite(lat) ? lat : null, lng: Number.isFinite(lng) ? lng : null
        });
      } else {
        agencies.push({ city, name, corridors: desc, contact: contact || "Direct Enquiry", rateRange: rateRange || "Verify live rate with agency" });
      }
    }
    const payload = {
      fileName: file.name,
      uploadedAt: new Date().toISOString(),
      agencyCount: agencies.length,
      hubCount: hubs.length,
      totalEntries: agencies.length + hubs.length,
      agencies,
      hubs
    };
    await saveAgenciesData(payload);
    return payload;
  }

  async function parseAndSavePrimaryFile(file) {
    const parsed = await XLSXParser.parseFile(file);
    const headers = parsed.headers || [];
    const norm = (h) => String(h || "").trim().toLowerCase().replace(/\s+/g, " ");

    const colMm = headers.find((h) => /micro\s*market/i.test(norm(h))) || "";
    const colLob = headers.find((h) => norm(h) === "lob") || headers.find((h) => /\blob\b/i.test(norm(h)) && !/dedicated/i.test(norm(h))) || "";
    const colType = headers.find((h) => norm(h) === "type") || "";
    const colBp = headers.find((h) => /bp\s*code|unique\s*code/i.test(norm(h))) || "";

    // Dynamically detect ALL "* BS" and "* DS" columns (Q1/Q2/Q3/Q4 BS & DS)
    const bsCols=headers.filter(h=>/^q[1-4]\s*bs$/i.test(norm(h)));
    const dsCols=headers.filter(h=>/^q[1-4]\s*ds$/i.test(norm(h))&&bsCols.some(b=>norm(b).slice(0,2)===norm(h).slice(0,2)));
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
        const v = Number(String(r[c] || "0").replace(/[,₹\s]/g, ""));
        if (!Number.isFinite(v))throw Error("Invalid BS value at row "+(i+2));rowBs+=v;
      });
      let rowDs = 0;
      dsCols.forEach((c) => {
        const v = Number(String(r[c] || "0").replace(/[,₹\s]/g, ""));
        if (!Number.isFinite(v))throw Error("Invalid DS value at row "+(i+2));rowDs+=v;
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
        c[k] = c[k] || 0;
      });
    });

    const payload = {
      fileName: file.name,
      uploadedAt: Date.now(),
      revision113:true,bsColumns: bsCols,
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
  function isInsideGujaratGps(lat, lng) {return Field113.inside(lat,lng);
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
    const titleText = `<text x="26" y="42" fill="#fde68a" font-family="Segoe UI, Arial, sans-serif" font-size="11.5" font-weight="700" letter-spacing="1.4">GVLC FIELD INTELLIGENCE ENGINE v11.3</text>
      <text x="26" y="76" fill="#ffffff" font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="800">${escapeXml(zoneName)}</text>
      <text x="26" y="102" fill="#f3d4e8" font-family="Segoe UI, Arial, sans-serif" font-size="11">${escapeXml(sub)}</text>`;

    return `${commonOpen}${art}${titleText}</svg>`;
  }

  // Compute full analytics (Territory + Primary vs Tertiary LOB + City-Wise Deep-Dive)
  async function computeZoneAnalytics(zoneId,latest=null) {
    const zones = loadZones();
    const selectedZone = zoneId === "__ALL__" ? null : zones.find((z) => z.id === zoneId) || zones[0];
    const source=latest?.profiles||await MasterDB.getAllScanProfiles();
    const members=latest?.members||await MasterDB.getAllMembers();
    const primary=latest||zones.some(z=>String(z.state).toLowerCase()!=="gujarat")?null:await getPrimarySalesData();
    const scanInfo=Field113.range(source,primary);
    const primaryData=scanInfo?.aligned?primary:null;
    const profiles=scanInfo?source:[];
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
      const p=latest?profiles[i]:Field113.trim(profiles[i],scanInfo);if(!p)continue;
      const gid = String(p.membershipId || "").trim().toUpperCase();
      const mob = XLSXParser.normalizePhone(p.mobile || "");
      const dsr = (gid && dsrById.get(gid)) || (mob && dsrByMob.get(mob)) || null;

      const assignedZ = assignZone(p, dsr, zones);
      if (!assignedZ && selectedZone) continue;
      if (selectedZone && assignedZ.id !== selectedZone.id) continue;

      const isGjZone = true;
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

      const townName = resolveTownLabel(p, dsr, assignedZ || selectedZone || {districts:[],name:"Unassigned"});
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
          lobTertiaryMrp[lob]=(lobTertiaryMrp[lob]||0)+sMrp;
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
      spanMonths=scanInfo.aligned ? (Number(scanInfo.b.slice(0,4))-Number(scanInfo.a.slice(0,4)))*12+Number(scanInfo.b.slice(5,7))-Number(scanInfo.a.slice(5,7))+1 : Math.max(1,Math.round(days/30.44*10)/10);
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
        const monthlyAvgScans = Math.round(obj.count / spanMonths * 10) / 10;
        const nextMonthTargetScans = monthlyAvgScans;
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
        const monthlyAvg = Math.round(count / spanMonths * 10) / 10;
        const recommendedStock = monthlyAvg;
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
      let status = "No comparison";
      let tone = "#6b7280";
      if (lobTertiaryMrp.Unclassified>0) {status="Partial LOB";}else if (primL > 0) {
        if (penPct >= 35) { status = "Higher observed scan / BS ratio"; tone = "#0f766e"; }
        else if (penPct >= 15) { status = "Mid-range observed ratio"; tone = "#2563eb"; }
        else { status = "Lower observed scan / BS ratio"; tone = "#dc2626"; }
      }
      return { lob, partial:!!lobTertiaryMrp.Unclassified, primL, primDsL, achPct, tertL, tertMrpL, penPct, status, tone };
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
            const monthlyAvg = Math.round(count / spanMonths * 10) / 10;
            return { code, totalScans: count, monthlyAvg, recommendedStock: monthlyAvg };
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
        : "Re-import raw Scan Sales",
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
    if (!segments.length) return `<div style="font-size:12px; color:#6b7280; padding:10px;">Upload Scan Sales Report to populate Product Segment charts.</div>`;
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
            <span style="color:#4b5563;">Primary BS: <strong>${r.primL?"₹"+r.primL.toFixed(1)+"L":"—"}</strong> • Tertiary Basic: <strong style="color:#0f766e;">₹${r.tertL.toFixed(1)}L</strong> ${r.primL&&!r.partial?"("+r.penPct+"%)":""}</span>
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
    const overallPen = data.primaryTotalL > 0 ? (data.totalBasicL / data.primaryTotalL * 100).toFixed(2) : 0;

    const trendOneLiner = topSeg
      ? `Over the last ${data.spanMonths} months, <strong>${escapeXml(topSeg.name)}</strong> led <strong>${escapeXml(data.zone.name)}</strong> with <strong>${topSeg.pct}%</strong> scan share${secondSeg ? ` (followed by <strong>${escapeXml(secondSeg.name)}</strong> at ${secondSeg.pct}%)` : ""}${topCity ? `, driven primarily by <strong>${escapeXml(topCity.name)}</strong> (${topCity.sharePct}% of cluster value)` : ""}.${data.primaryTotalL > 0 ? ` Against <strong>₹${data.primaryTotalL.toFixed(1)}L</strong> Primary BS, Tertiary Basic Pull (MRP × 0.51) stands at <strong>₹${data.totalBasicL.toFixed(1)}L (${overallPen}%)</strong>.` : ""}`
      : `Upload the Scan Sales Report to generate automated territory trend insights for ${escapeXml(data.zone.name)}.`;

    const lobTableRows = data.lobRows.map((r) => `
      <tr>
        <td><strong>${escapeXml(r.lob)}</strong></td>
        <td style="text-align:right;">${r.primDsL > 0 ? `₹${r.primDsL.toFixed(1)} L` : "—"}</td>
        <td style="text-align:right;">${r.primL > 0 ? `₹${r.primL.toFixed(2)} L` : "—"}</td>
        <td style="text-align:right; font-weight:700; color:${r.achPct >= 85 ? "#0f766e" : "#d97706"};">${r.primDsL > 0 ? `${r.achPct}%` : "—"}</td>
        <td style="text-align:right;">₹${r.tertL.toFixed(2)} L</td>
        <td style="text-align:right; font-weight:800; color:#810055;">${r.primL > 0 && !r.partial ? `${r.penPct}%` : "—"}</td>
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
    `).join("") || `<tr><td colspan="5" style="text-align:center; color:#6b7280;">Upload Scan Sales Report with Product Codes to generate SKU scan baseline.</td></tr>`;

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
            <div style="font-size:10.5px; font-weight:800; color:#810055; margin-bottom:4px; text-transform:uppercase;">Top Moving SKUs in ${escapeXml(c.name)} (Observed scan volume)</div>
            <table>
              <thead><tr><th>#</th><th>Product Code / SKU</th><th style="text-align:right;">Scans</th><th style="text-align:right;">Avg/Mo</th><th style="text-align:right;">Scans/mo (baseline)</th></tr></thead>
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
          <div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page ${pageNum} of ${totalPages}</div>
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

    <p style="font-size:9px;color:#475569">Supplementary field intelligence for consideration by the respective teams. Business decisions, stocking, campaign timing and budgets remain with the respective functions.</p>
    <div class="trend-banner">
      <strong>📈 Territory Trend:</strong> ${trendOneLiner}
    </div>

    <div class="kpi-grid">
      <div class="kpi"><div class="kpi-lbl">Primary Billed (BS) · ${data.primaryTotalL?"matched":"comparison off"}</div><div class="kpi-val">${data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)} L` : "—"}</div></div>
      <div class="kpi"><div class="kpi-lbl">Tertiary Basic (×0.51)</div><div class="kpi-val">₹${data.totalBasicL.toFixed(1)} L</div></div>
      <div class="kpi"><div class="kpi-lbl">Matched Scan / BS ratio</div><div class="kpi-val">${data.primaryTotalL > 0 ? `${overallPen}%` : "—"}</div></div>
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
      <strong>Note for BD / Sales Team:</strong> Primary BS reflects net billed sales (DST + DLR) in ₹ Lakhs; Tertiary Basic is estimated from contractor-scanned MRP using the 0.51 factor. Unclassified segments count in totals only. LOB mapping is indicative. Cluster assignment uses member location. Gujarat boundary © DataMeet / ECI via geoBoundaries, CC BY 2.5 IN.
    </div>
    <div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page 1 of ${totalPages}</div>
  </div>

  <!-- PAGE 2: PRODUCT SEGMENT SHARE & TERRITORY TOP 15 SKUs -->
  <div class="page">
    <div style="background:#810055; color:#fff; padding:10px 14px; border-radius:8px; display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div style="font-size:10px; color:#fde68a; font-weight:700; letter-spacing:1px;">TERRITORY PRODUCT MIX &amp; SCAN BASELINE</div>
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
          <th style="text-align:right;">Observed monthly scans</th>
        </tr>
      </thead>
      <tbody>${segTableRows}</tbody>
    </table>

    <div class="sec-title">3. Top 15 High-Velocity Product Codes (Cluster-wide scan activity)</div>
    <table>
      <thead>
        <tr>
          <th>#</th>
          <th>Product Code / SKU</th>
          <th style="text-align:right;">Period Scans</th>
          <th style="text-align:right;">Monthly Avg</th>
          <th style="text-align:right;">3M Trend</th>
          <th style="text-align:right;">Observed monthly scans</th>
        </tr>
      </thead>
      <tbody>${skuRows}</tbody>
    </table>
    <div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page 2 of ${totalPages}</div>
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
        This is a recorded product-mix difference; category demand and activity suitability have not been assessed.
      </div>
    ` : ""}

    <div class="note-box">
      <strong>Next Pages:</strong> Detailed town-by-town tertiary scanning patterns and area-specific Top SKU scan baselines follow on Pages 4–${totalPages} for reference.
    </div>
    <div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page 3 of ${totalPages}</div>
  </div>

  <!-- PAGES 4+: CITY / TOWN SPECIFIC DEEP-DIVE PAGES -->
  ${cityDetailPagesHtml}

  
</body>
</html>`;
    win.document.open();
    win.document.write(GVLC11.neutralReport(html));
    win.document.close();
    setTimeout(() => {
      try {
        const btn = win.document.getElementById("mktPrintBtn");
        if (btn) btn.addEventListener("click", () => win.print());
      } catch (_) {}
    }, 150);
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
    ctx.fillText("GODREJ LOCKS & ARCHITECTURAL SOLUTIONS • GVLC v11.3", 48, 56);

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
    const overallPen = data.primaryTotalL > 0 ? (data.totalBasicL / data.primaryTotalL * 100).toFixed(2) : 0;
    const overallAch = data.primaryTotalDsL > 0 ? Math.round((data.primaryTotalL / data.primaryTotalDsL) * 1000) / 10 : 0;
    const kpis = [
      { lbl: "PRIMARY BS (ACH%)", val: data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)}L` : "—", sub: overallAch > 0 ? `${overallAch}% of DS` : "Billed Sales", col: "#810055" },
      { lbl: "TERTIARY BASIC", val: `₹${data.totalBasicL.toFixed(1)}L`, sub: "MRP × 0.51", col: "#0f766e" },
      { lbl: "SCAN / BS %", val: data.primaryTotalL > 0 ? `${overallPen}%` : "—", sub: "Indicative only", col: "#2563eb" },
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
      ctx.fillText(`BS: ${r.primL?"₹"+r.primL.toFixed(1)+"L":"—"}${r.achPct > 0 ? ` (${r.achPct}% Ach)` : ""}  •  Tertiary: ₹${r.tertL.toFixed(1)}L ${r.primL&&!r.partial?"("+r.penPct+"%)":""}`, 160, y);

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
    ctx.fillText("3. TOP 5 HIGH-VELOCITY SKUs (OBSERVED SCANS)", 48, y);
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
      ctx.fillText(`Avg: ${sk.monthlyAvg}`, 870, y + 2);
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
    ctx.fillText("Supplementary field intelligence • scan baseline, not a stock target", 48, 1298);
    ctx.fillText("Developed by Akshay Shringi • GVLC Field Intelligence Engine v11.3", 48, 1320);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `GVLC_WhatsApp_Card_${String(data.zone.name || "Territory").replace(/[^a-z0-9]+/gi, "_")}.png`;
    a.click();
    if (typeof showToast === "function") showToast("📸 Saved 1-Page WhatsApp Executive Card (PNG)!");
  }


  // ============================================================================
  // V9.2: PAN-INDIA STATE & CUSTOM BRANCH MARKETING INTELLIGENCE ENGINE
  // - Strict State / Multi-State Custom Branch GPS Boundary Filtering
  // - Population-First Top 4 Cities per State (Gujarat keeps all 5 metros)
  // - Precision 1:1 Pixel-Locked Maps (540x445) + ~100m Weighted-Centroid Heatmaps
  // - Option B: Clean Street Map + Real Junction Street View Pins (Zero Fake Lines)
  // - Graceful Degradation for Optional Uploads (Scan-Only, RERA-Only, etc.)
  // ============================================================================

  // 22 Indian States/Regions: Exact GPS Bounding Boxes + Population-First Top 4 Cities + Major Wholesale Hardware Hubs
  const PAN_INDIA_STATES = {
    "Gujarat": {
      bbox: { minLat: 20.05, maxLat: 24.72, minLng: 68.10, maxLng: 74.48, excludeNwRaj: true },
      exhibitions: [
        "Earthcon Expo Ahmedabad 2027 (B2B): Jan 21–23, 2027 • Gujarat Univ. Convention Centre",
        "ACE REFLECT Ahmedabad 2027 (B2B Arch & Hardware): Feb 19–20, 2027 • GUECC, Ahmedabad",
        "EngiExpo Surat 2027 (B2B): Feb 6–8, 2027 • Vanita Vishram Ground (Rajkot: Nov 21–24, 2027)",
        "GATE 2027 — GCCI Annual Trade Expo (B2B): Apr 22–24, 2027 • Helipad Exhibition Centre, Gandhinagar",
        "CREDAI Property Shows (B2C + B2B): Ahmedabad (GIHED), Surat (GLAM/HALO), Vadodara & Rajkot"
      ],
      cities: [] // Uses full curated GUJARAT_CURATED_METROS below (5 Priority Metros)
    },
    "Maharashtra": {
      bbox: { minLat: 15.60, maxLat: 22.05, minLng: 72.60, maxLng: 80.95 },
      cities: [
        { id: "mumbai", name: "Mumbai", center: { lat: 19.0760, lng: 72.8777 }, radiusKm: 32, hardwareHubs: [
          { name: "Lohar Chawl / Abdul Rehman St", short: "Lohar Chawl", lat: 18.9478, lng: 72.8335, desc: "Mumbai's #1 traditional wholesale locks & architectural hardware hub" },
          { name: "Andheri / Oshiwara / Jogeshwari Ply Hub", short: "Andheri / Oshiwara", lat: 19.1365, lng: 72.8375, desc: "Major Western Suburbs furniture fittings, plywood & interior showroom belt" },
          { name: "Thane / Ghodbunder / Bhiwandi Strip", short: "Thane Hub", lat: 19.2183, lng: 72.9781, desc: "High-growth MMR residential hardware & modular kitchen market" }
        ]},
        { id: "pune", name: "Pune", center: { lat: 18.5204, lng: 73.8567 }, radiusKm: 26, hardwareHubs: [
          { name: "Bhawani Peth / Timber Market", short: "Timber Market", lat: 18.5110, lng: 73.8645, desc: "Pune's #1 wholesale hardware, plywood, hinges & locks hub" },
          { name: "Baner / Balewadi / Wakad Corridor", short: "Baner–Wakad", lat: 18.5590, lng: 73.7868, desc: "Premium Digital Lock, AS & Home Locker experience gallery belt" },
          { name: "Pimpri–Chinchwad / Bhosari Hub", short: "PCMC Hub", lat: 18.6279, lng: 73.8009, desc: "High-volume PCMC residential & contractor supply cluster" }
        ]},
        { id: "nagpur", name: "Nagpur", center: { lat: 21.1458, lng: 79.0882 }, radiusKm: 22, hardwareHubs: [
          { name: "Itwari / Lakadganj Timber & Hardware Hub", short: "Itwari / Lakadganj", lat: 21.1538, lng: 79.1085, desc: "Vidarbha's largest wholesale hardware, locks & timber market" },
          { name: "Wardha Road / Dharampeth Strip", short: "Wardha Rd Hub", lat: 21.1180, lng: 79.0680, desc: "Premium architectural fittings & modern residential showroom corridor" }
        ]},
        { id: "nashik", name: "Nashik", center: { lat: 19.9975, lng: 73.7898 }, radiusKm: 20, hardwareHubs: [
          { name: "Main Road / Saraf Bazar / Dwarka Hub", short: "Dwarka / Main Rd", lat: 19.9985, lng: 73.7960, desc: "Core wholesale hardware, locks & tools trade hub" },
          { name: "Gangapur Road / College Rd Corridor", short: "Gangapur Rd", lat: 20.0085, lng: 73.7580, desc: "Premium residential & modular kitchen showroom belt" }
        ]}
      ]
    },
    "Delhi NCR": {
      bbox: { minLat: 28.20, maxLat: 28.92, minLng: 76.78, maxLng: 77.65 },
      cities: [
        { id: "delhi", name: "Delhi", center: { lat: 28.6139, lng: 77.2090 }, radiusKm: 28, hardwareHubs: [
          { name: "Chawri Bazar / Hauz Qazi Hardware Hub", short: "Chawri Bazar", lat: 28.6493, lng: 77.2263, desc: "North India's largest wholesale locks, fittings & brass hardware hub" },
          { name: "Kirti Nagar Furniture & Ply Market", short: "Kirti Nagar", lat: 28.6512, lng: 77.1415, desc: "Asia's largest furniture, plywood & modular architectural hardware hub" },
          { name: "Paharganj / Kotla Mubarakpur Strip", short: "Kotla / Paharganj", lat: 28.5740, lng: 77.2260, desc: "South & Central Delhi interior hardware & contractor supply markets" }
        ]},
        { id: "gurugram", name: "Gurugram", center: { lat: 28.4595, lng: 77.0266 }, radiusKm: 22, hardwareHubs: [
          { name: "Sikanderpur / MG Road / Golf Course Ext", short: "MG Rd / GCR", lat: 28.4795, lng: 77.0920, desc: "Luxury Digital Locks, Home Lockers & designer architectural galleries" },
          { name: "Old Railway Road / Sadar Bazar Hub", short: "Sadar / Old Rly Rd", lat: 28.4630, lng: 77.0280, desc: "Core wholesale hardware, plywood & contractor procurement hub" }
        ]},
        { id: "noida", name: "Noida & Greater Noida", center: { lat: 28.5355, lng: 77.3910 }, radiusKm: 24, hardwareHubs: [
          { name: "Sector 9 / Sector 10 Hardware Market", short: "Sec 9–10 Hub", lat: 28.5910, lng: 77.3260, desc: "Noida's primary wholesale hardware, laminates & fittings market" },
          { name: "Noida Extension / Sector 104–110 Belt", short: "Noida Ext Strip", lat: 28.5950, lng: 77.4350, desc: "Mega high-rise handover belt for Digital Locks & Kitchen Fittings" }
        ]},
        { id: "faridabad", name: "Faridabad & Ghaziabad", center: { lat: 28.4089, lng: 77.3178 }, radiusKm: 22, hardwareHubs: [
          { name: "NIT / Old Faridabad Hardware Market", short: "NIT Market", lat: 28.3960, lng: 77.3040, desc: "Core wholesale hardware & plywood trade hub" }
        ]}
      ]
    },
    "Rajasthan": {
      bbox: { minLat: 23.05, maxLat: 30.20, minLng: 69.45, maxLng: 78.28 },
      cities: [
        { id: "jaipur", name: "Jaipur", center: { lat: 26.9124, lng: 75.7873 }, radiusKm: 24, hardwareHubs: [
          { name: "Atish Market / Tripolia / Kishanpole", short: "Atish Market", lat: 26.9195, lng: 75.8190, desc: "Jaipur's #1 wholesale hardware, locks & architectural fittings market" },
          { name: "New Atish Market / Mansarovar / Ajmer Rd", short: "New Atish / Ajmer Rd", lat: 26.8780, lng: 75.7580, desc: "Modern plywood, laminate & Digital Lock showroom belt" }
        ]},
        { id: "jodhpur", name: "Jodhpur", center: { lat: 26.2389, lng: 73.0243 }, radiusKm: 20, hardwareHubs: [
          { name: "Sojati Gate / Tripolia / Sardarpura", short: "Sojati / Sardarpura", lat: 26.2865, lng: 73.0270, desc: "Core wholesale hardware, locks & furniture fittings hub" }
        ]},
        { id: "kota", name: "Kota", center: { lat: 25.2138, lng: 75.8648 }, radiusKm: 18, hardwareHubs: [
          { name: "Rampura Bazar / Gumanpura / Aerodrome", short: "Gumanpura Hub", lat: 25.1760, lng: 75.8450, desc: "Primary Kota wholesale hardware & plywood supply corridor" }
        ]},
        { id: "udaipur", name: "Udaipur", center: { lat: 24.5854, lng: 73.7125 }, radiusKm: 18, hardwareHubs: [
          { name: "Bapu Bazar / Surajpole / Sukher Strip", short: "Surajpole / Sukher", lat: 24.5810, lng: 73.7020, desc: "Udaipur wholesale hardware, marble & interior fittings hub" }
        ]}
      ]
    },
    "Karnataka": {
      bbox: { minLat: 11.55, maxLat: 18.48, minLng: 74.05, maxLng: 78.60 },
      cities: [
        { id: "bengaluru", name: "Bengaluru", center: { lat: 12.9716, lng: 77.5946 }, radiusKm: 30, hardwareHubs: [
          { name: "SP Road / Bamboo Bazar / Chickpet", short: "SP Rd / Bamboo Bzr", lat: 12.9665, lng: 77.5815, desc: "Bengaluru's primary wholesale hardware, locks & timber hub" },
          { name: "BTM / HSR / Outer Ring Rd / Whitefield", short: "ORR / Whitefield", lat: 12.9350, lng: 77.6750, desc: "High-income IT corridor for Digital Locks, AS & Home Lockers" }
        ]},
        { id: "mysuru", name: "Mysuru", center: { lat: 12.2958, lng: 76.6394 }, radiusKm: 18, hardwareHubs: [
          { name: "Shivarampet / Sayyaji Rao Rd", short: "Sayyaji Rao Rd", lat: 12.3105, lng: 76.6520, desc: "Core Mysuru wholesale hardware & plywood hub" }
        ]},
        { id: "hubballi", name: "Hubballi–Dharwad", center: { lat: 15.3647, lng: 75.1240 }, radiusKm: 20, hardwareHubs: [
          { name: "Durgad Bail / Gokul Road", short: "Durgad Bail", lat: 15.3490, lng: 75.1410, desc: "North Karnataka wholesale hardware & building material hub" }
        ]},
        { id: "mangaluru", name: "Mangaluru", center: { lat: 12.9141, lng: 74.8560 }, radiusKm: 18, hardwareHubs: [
          { name: "Bunder / Hampankatta Hardware Hub", short: "Bunder Hub", lat: 12.8660, lng: 74.8360, desc: "Coastal Karnataka primary wholesale hardware & fittings market" }
        ]}
      ]
    },
    "Tamil Nadu": {
      bbox: { minLat: 8.05, maxLat: 13.58, minLng: 76.22, maxLng: 80.36 },
      cities: [
        { id: "chennai", name: "Chennai", center: { lat: 13.0827, lng: 80.2707 }, radiusKm: 28, hardwareHubs: [
          { name: "Parrys Corner / Sowcarpet / Broadway", short: "Parrys / Broadway", lat: 13.0920, lng: 80.2855, desc: "Tamil Nadu's #1 wholesale hardware, locks & fittings market" },
          { name: "OMR / Porur / Velachery Corridor", short: "OMR / Velachery", lat: 12.9760, lng: 80.2210, desc: "Premium residential & modular kitchen gallery belt" }
        ]},
        { id: "coimbatore", name: "Coimbatore", center: { lat: 11.0168, lng: 76.9558 }, radiusKm: 22, hardwareHubs: [
          { name: "Oppanakara St / Town Hall / Avinashi Rd", short: "Town Hall Hub", lat: 10.9970, lng: 76.9600, desc: "Core Coimbatore wholesale hardware & architectural fittings hub" }
        ]},
        { id: "madurai", name: "Madurai", center: { lat: 9.9252, lng: 78.1198 }, radiusKm: 18, hardwareHubs: [
          { name: "West Masi St / Town Hall Rd", short: "West Masi Hub", lat: 9.9185, lng: 78.1145, desc: "South Tamil Nadu wholesale hardware & lock hub" }
        ]},
        { id: "trichy", name: "Tiruchirappalli", center: { lat: 10.7905, lng: 78.7047 }, radiusKm: 18, hardwareHubs: [
          { name: "Gandhi Market / Big Bazar St", short: "Big Bazar Hub", lat: 10.8220, lng: 78.6940, desc: "Central Tamil Nadu hardware trade hub" }
        ]}
      ]
    },
    "Telangana": {
      bbox: { minLat: 15.82, maxLat: 19.92, minLng: 77.22, maxLng: 81.32 },
      cities: [
        { id: "hyderabad", name: "Hyderabad", center: { lat: 17.3850, lng: 78.4867 }, radiusKm: 30, hardwareHubs: [
          { name: "Goshamahal / Begum Bazar / Troop Bazar", short: "Goshamahal Hub", lat: 17.3790, lng: 78.4720, desc: "Telangana's #1 wholesale hardware, locks & architectural fittings market" },
          { name: "Gachibowli / Jubilee Hills / Kokapet", short: "West IT Corridor", lat: 17.4320, lng: 78.3820, desc: "Luxury high-rise Digital Lock & Home Locker market" }
        ]},
        { id: "warangal", name: "Warangal", center: { lat: 17.9689, lng: 79.5941 }, radiusKm: 18, hardwareHubs: [
          { name: "Beat Bazar / Hanamkonda Chowrasta", short: "Hanamkonda Hub", lat: 18.0005, lng: 79.5660, desc: "Core Warangal hardware & plywood market" }
        ]},
        { id: "nizamabad", name: "Nizamabad", center: { lat: 18.6725, lng: 78.0941 }, radiusKm: 16, hardwareHubs: [
          { name: "Gunj Road / Station Road Hub", short: "Gunj Rd Hub", lat: 18.6710, lng: 78.0980, desc: "District hardware & timber trade belt" }
        ]},
        { id: "karimnagar", name: "Karimnagar", center: { lat: 18.4386, lng: 79.1288 }, radiusKm: 16, hardwareHubs: [
          { name: "Tower Circle / Market Road", short: "Tower Circle", lat: 18.4360, lng: 79.1260, desc: "Core Karimnagar hardware & fittings hub" }
        ]}
      ]
    },
    "Uttar Pradesh": {
      bbox: { minLat: 23.85, maxLat: 30.42, minLng: 77.08, maxLng: 84.65 },
      cities: [
        { id: "lucknow", name: "Lucknow", center: { lat: 26.8467, lng: 80.9462 }, radiusKm: 24, hardwareHubs: [
          { name: "Latouche Road / Aminabad / Ganeshganj", short: "Latouche Rd Hub", lat: 26.8475, lng: 80.9275, desc: "Lucknow's #1 wholesale hardware, locks & tools hub" },
          { name: "Gomti Nagar / Faizabad Rd Strip", short: "Gomti Nagar Hub", lat: 26.8580, lng: 81.0020, desc: "Premium residential & modular kitchen showroom belt" }
        ]},
        { id: "kanpur", name: "Kanpur", center: { lat: 26.4499, lng: 80.3319 }, radiusKm: 22, hardwareHubs: [
          { name: "Halsey Road / Moolganj / Gumti No. 5", short: "Halsey Rd Hub", lat: 26.4670, lng: 80.3510, desc: "Central UP wholesale hardware & locks market" }
        ]},
        { id: "agra", name: "Agra", center: { lat: 27.1767, lng: 78.0081 }, radiusKm: 20, hardwareHubs: [
          { name: "Belanganj / Rawatpara / Sanjay Place", short: "Belanganj Hub", lat: 27.1850, lng: 78.0210, desc: "Core Agra wholesale hardware & plywood hub" }
        ]},
        { id: "varanasi", name: "Varanasi", center: { lat: 25.3176, lng: 82.9739 }, radiusKm: 20, hardwareHubs: [
          { name: "Lohatia / Maidagin / Sigra Hub", short: "Lohatia / Sigra", lat: 25.3205, lng: 83.0055, desc: "Purvanchal's core wholesale hardware & locks market" }
        ]}
      ]
    },
    "Madhya Pradesh": {
      bbox: { minLat: 21.08, maxLat: 26.88, minLng: 74.02, maxLng: 82.82 },
      cities: [
        { id: "indore", name: "Indore", center: { lat: 22.7196, lng: 75.8577 }, radiusKm: 22, hardwareHubs: [
          { name: "Siyaganj / Jawahar Marg / Loha Mandi", short: "Siyaganj Hub", lat: 22.7185, lng: 75.8645, desc: "MP's #1 wholesale hardware, locks & architectural fittings market" },
          { name: "Vijay Nagar / AB Road / Nipania", short: "Vijay Nagar Hub", lat: 22.7530, lng: 75.8935, desc: "Affluent residential & modern showroom corridor" }
        ]},
        { id: "bhopal", name: "Bhopal", center: { lat: 23.2599, lng: 77.4126 }, radiusKm: 20, hardwareHubs: [
          { name: "Marwari Road / Hamidia Rd / MP Nagar", short: "Hamidia / MP Ngr", lat: 23.2610, lng: 77.4025, desc: "Core Bhopal wholesale hardware & plywood market" }
        ]},
        { id: "jabalpur", name: "Jabalpur", center: { lat: 23.1815, lng: 79.9864 }, radiusKm: 18, hardwareHubs: [
          { name: "Bada Fuhara / Kotwali / Napier Town", short: "Bada Fuhara", lat: 23.1685, lng: 79.9410, desc: "Mahakoshal wholesale hardware & building supply hub" }
        ]},
        { id: "gwalior", name: "Gwalior", center: { lat: 26.2183, lng: 78.1828 }, radiusKm: 18, hardwareHubs: [
          { name: "Lashkar / Dal Bazar / City Centre", short: "Dal Bazar Hub", lat: 26.2015, lng: 78.1550, desc: "Core Gwalior wholesale hardware & locks hub" }
        ]}
      ]
    },
    "West Bengal": {
      bbox: { minLat: 21.45, maxLat: 27.25, minLng: 85.80, maxLng: 89.88 },
      cities: [
        { id: "kolkata", name: "Kolkata", center: { lat: 22.5726, lng: 88.3639 }, radiusKm: 28, hardwareHubs: [
          { name: "Burrabazar / Chandni Chowk / Canning St", short: "Burrabazar Hub", lat: 22.5765, lng: 88.3535, desc: "East India's #1 wholesale hardware, locks & fittings market" },
          { name: "EM Bypass / New Town / Salt Lake", short: "New Town / Bypass", lat: 22.5820, lng: 88.4580, desc: "High-rise residential & luxury interior corridor" }
        ]},
        { id: "howrah", name: "Howrah", center: { lat: 22.5958, lng: 88.2636 }, radiusKm: 18, hardwareHubs: [
          { name: "Howrah Maidan / Bellilious Rd", short: "Bellilious Rd", lat: 22.5880, lng: 88.3320, desc: "Major hardware manufacturing & wholesale trading belt" }
        ]},
        { id: "siliguri", name: "Siliguri", center: { lat: 26.7271, lng: 88.3953 }, radiusKm: 18, hardwareHubs: [
          { name: "Sevoke Road / Bidhan Market", short: "Sevoke Rd Hub", lat: 26.7320, lng: 88.4310, desc: "North Bengal & Northeast gateway hardware hub" }
        ]},
        { id: "asansol", name: "Asansol–Durgapur", center: { lat: 23.6739, lng: 86.9524 }, radiusKm: 24, hardwareHubs: [
          { name: "GT Road / Hutton Road Market", short: "GT Road Hub", lat: 23.6830, lng: 86.9760, desc: "Core industrial belt hardware & plywood market" }
        ]}
      ]
    },
    "Andhra Pradesh": {
      bbox: { minLat: 12.60, maxLat: 19.18, minLng: 76.75, maxLng: 84.82 },
      cities: [
        { id: "visakhapatnam", name: "Visakhapatnam", center: { lat: 17.6868, lng: 83.2185 }, radiusKm: 22, hardwareHubs: [{ name: "Poorna Market / Dabagardens", short: "Dabagardens Hub", lat: 17.7120, lng: 83.2980, desc: "Core Vizag wholesale hardware & fittings market" }] },
        { id: "vijayawada", name: "Vijayawada", center: { lat: 16.5062, lng: 80.6480 }, radiusKm: 20, hardwareHubs: [{ name: "One Town / Besant Rd / Autonagar", short: "One Town / Autonagar", lat: 16.5160, lng: 80.6180, desc: "Coastal AP wholesale hardware & plywood hub" }] },
        { id: "guntur", name: "Guntur", center: { lat: 16.3067, lng: 80.4365 }, radiusKm: 18, hardwareHubs: [{ name: "Brodipet / Old Guntur Market", short: "Brodipet Hub", lat: 16.3030, lng: 80.4420, desc: "Primary Guntur hardware & locks trade center" }] },
        { id: "tirupati", name: "Tirupati", center: { lat: 13.6288, lng: 79.4192 }, radiusKm: 18, hardwareHubs: [{ name: "Prakasam Rd / Gandhi Rd Hub", short: "Prakasam Rd", lat: 13.6310, lng: 79.4190, desc: "Rayalaseema hardware & fittings trade corridor" }] }
      ]
    },
    "Punjab": {
      bbox: { minLat: 29.52, maxLat: 32.55, minLng: 73.85, maxLng: 76.95 },
      cities: [
        { id: "ludhiana", name: "Ludhiana", center: { lat: 30.9010, lng: 75.8573 }, radiusKm: 22, hardwareHubs: [{ name: "Gill Road / Chaura Bazar / Ferozepur Rd", short: "Gill Rd / Chaura Bzr", lat: 30.8920, lng: 75.8560, desc: "Punjab's #1 wholesale hardware & tools market" }] },
        { id: "amritsar", name: "Amritsar", center: { lat: 31.6340, lng: 74.8723 }, radiusKm: 20, hardwareHubs: [{ name: "Hall Bazar / Majitha Rd Hub", short: "Hall Bazar", lat: 31.6280, lng: 74.8740, desc: "Core Amritsar hardware & plywood market" }] },
        { id: "jalandhar", name: "Jalandhar", center: { lat: 31.3260, lng: 75.5762 }, radiusKm: 18, hardwareHubs: [{ name: "Tanda Road / Nakodar Rd Hub", short: "Nakodar Rd Hub", lat: 31.3180, lng: 75.5720, desc: "Doaba wholesale hardware & fittings hub" }] },
        { id: "mohali", name: "Mohali & Chandigarh", center: { lat: 30.7333, lng: 76.7794 }, radiusKm: 22, hardwareHubs: [{ name: "Industrial Area Ph 1–2 / Sector 7–26", short: "Ind. Area / Sec 26", lat: 30.7080, lng: 76.7980, desc: "Tricity luxury interior, Digital Lock & hardware hub" }] }
      ]
    },
    "Haryana": {
      bbox: { minLat: 27.65, maxLat: 30.92, minLng: 74.45, maxLng: 77.62 },
      cities: [
        { id: "faridabad_hr", name: "Faridabad", center: { lat: 28.4089, lng: 77.3178 }, radiusKm: 20, hardwareHubs: [{ name: "NIT / Old Faridabad Market", short: "NIT Market", lat: 28.3960, lng: 77.3040, desc: "Wholesale hardware & plywood cluster" }] },
        { id: "gurugram_hr", name: "Gurugram", center: { lat: 28.4595, lng: 77.0266 }, radiusKm: 22, hardwareHubs: [{ name: "Sadar Bazar / MG Road", short: "MG Rd / Sadar", lat: 28.4630, lng: 77.0280, desc: "Premium & wholesale hardware hubs" }] },
        { id: "panipat", name: "Panipat", center: { lat: 29.3909, lng: 76.9635 }, radiusKm: 18, hardwareHubs: [{ name: "GT Road / Sanoli Rd Hardware Strip", short: "GT Rd Hub", lat: 29.3920, lng: 76.9710, desc: "Core Panipat hardware & interior fittings market" }] },
        { id: "karnal", name: "Karnal & Ambala", center: { lat: 29.6857, lng: 76.9905 }, radiusKm: 22, hardwareHubs: [{ name: "Kunjpura Rd / Old GT Rd", short: "Kunjpura Rd", lat: 29.6880, lng: 76.9930, desc: "North Haryana hardware trade hub" }] }
      ]
    },
    "Kerala": {
      bbox: { minLat: 8.28, maxLat: 12.82, minLng: 74.85, maxLng: 77.42 },
      cities: [
        { id: "kochi", name: "Kochi (Ernakulam)", center: { lat: 9.9312, lng: 76.2673 }, radiusKm: 24, hardwareHubs: [{ name: "Broadway / MG Rd / Edappally", short: "Broadway / Edappally", lat: 9.9780, lng: 76.2780, desc: "Kerala's #1 wholesale hardware & architectural fittings hub" }] },
        { id: "trivandrum", name: "Thiruvananthapuram", center: { lat: 8.5241, lng: 76.9366 }, radiusKm: 20, hardwareHubs: [{ name: "Chalai Bazar / Killipalam", short: "Chalai Bazar", lat: 8.4850, lng: 76.9480, desc: "South Kerala primary wholesale hardware hub" }] },
        { id: "kozhikode", name: "Kozhikode", center: { lat: 11.2588, lng: 75.7804 }, radiusKm: 20, hardwareHubs: [{ name: "SM Street / Kallai Timber & Hardware", short: "Kallai Hub", lat: 11.2420, lng: 75.7850, desc: "Malabar's iconic timber & architectural hardware hub" }] },
        { id: "thrissur", name: "Thrissur", center: { lat: 10.5276, lng: 76.2144 }, radiusKm: 18, hardwareHubs: [{ name: "Swaraj Round / MG Rd Hub", short: "Swaraj Round", lat: 10.5270, lng: 76.2140, desc: "Central Kerala hardware & fittings market" }] }
      ]
    },
    "Bihar": {
      bbox: { minLat: 24.28, maxLat: 27.52, minLng: 83.30, maxLng: 88.28 },
      cities: [
        { id: "patna", name: "Patna", center: { lat: 25.5941, lng: 85.1376 }, radiusKm: 22, hardwareHubs: [{ name: "Exhibition Rd / Kankarbagh / New Dakbungalow", short: "Exhibition Rd", lat: 25.6090, lng: 85.1415, desc: "Bihar's #1 wholesale hardware, locks & fittings market" }] },
        { id: "gaya", name: "Gaya", center: { lat: 24.7914, lng: 85.0002 }, radiusKm: 16, hardwareHubs: [{ name: "GB Road / Tekari Rd Market", short: "GB Road Hub", lat: 24.7950, lng: 85.0050, desc: "South Bihar wholesale hardware hub" }] },
        { id: "muzaffarpur", name: "Muzaffarpur", center: { lat: 26.1197, lng: 85.3910 }, radiusKm: 16, hardwareHubs: [{ name: "Motijheel / Saraiyaganj Hub", short: "Motijheel Hub", lat: 26.1220, lng: 85.3880, desc: "North Bihar hardware & plywood market" }] },
        { id: "bhagalpur", name: "Bhagalpur", center: { lat: 25.2425, lng: 86.9842 }, radiusKm: 16, hardwareHubs: [{ name: "Khalifabagh / Station Chowk", short: "Khalifabagh", lat: 25.2480, lng: 86.9820, desc: "East Bihar hardware trade hub" }] }
      ]
    },
    "Odisha": {
      bbox: { minLat: 17.78, maxLat: 22.58, minLng: 81.35, maxLng: 87.52 },
      cities: [
        { id: "bhubaneswar", name: "Bhubaneswar", center: { lat: 20.2961, lng: 85.8245 }, radiusKm: 22, hardwareHubs: [{ name: "Bapuji Nagar / Rasulgarh / Patia", short: "Bapuji Ngr / Patia", lat: 20.2580, lng: 85.8390, desc: "Odisha's premier hardware & interior showroom belt" }] },
        { id: "cuttack", name: "Cuttack", center: { lat: 20.4625, lng: 85.8830 }, radiusKm: 18, hardwareHubs: [{ name: "Malgodown / Badambadi / College Sq", short: "Malgodown Hub", lat: 20.4650, lng: 85.8940, desc: "Odisha's traditional wholesale hardware & locks hub" }] },
        { id: "rourkela", name: "Rourkela", center: { lat: 22.2604, lng: 84.8536 }, radiusKm: 16, hardwareHubs: [{ name: "Daily Market / Main Rd", short: "Main Rd Hub", lat: 22.2260, lng: 84.8640, desc: "West Odisha hardware & industrial supply hub" }] },
        { id: "berhampur", name: "Berhampur", center: { lat: 19.3150, lng: 84.7941 }, radiusKm: 16, hardwareHubs: [{ name: "Bada Bazar / Aska Rd", short: "Bada Bazar", lat: 19.3140, lng: 84.7910, desc: "South Odisha hardware trade hub" }] }
      ]
    },
    "Assam": {
      bbox: { minLat: 24.12, maxLat: 27.98, minLng: 89.68, maxLng: 96.02 },
      cities: [
        { id: "guwahati", name: "Guwahati", center: { lat: 26.1445, lng: 91.7362 }, radiusKm: 24, hardwareHubs: [{ name: "Fancy Bazar / AT Road / GS Road", short: "Fancy Bzr / AT Rd", lat: 26.1820, lng: 91.7410, desc: "Northeast India's #1 wholesale hardware & plywood hub" }] },
        { id: "silchar", name: "Silchar", center: { lat: 24.8333, lng: 92.7789 }, radiusKm: 16, hardwareHubs: [{ name: "Central Road / Janiganj", short: "Central Rd", lat: 24.8280, lng: 92.7960, desc: "Barak Valley hardware hub" }] },
        { id: "dibrugarh", name: "Dibrugarh", center: { lat: 27.4728, lng: 94.9120 }, radiusKm: 16, hardwareHubs: [{ name: "HS Road / New Market", short: "HS Road Hub", lat: 27.4790, lng: 94.9080, desc: "Upper Assam hardware trade center" }] },
        { id: "jorhat", name: "Jorhat", center: { lat: 26.7509, lng: 94.2037 }, radiusKm: 16, hardwareHubs: [{ name: "AT Road / Gar-Ali Market", short: "Gar-Ali Hub", lat: 26.7560, lng: 94.2120, desc: "Central Assam hardware market" }] }
      ]
    },
    "Jharkhand": {
      bbox: { minLat: 21.95, maxLat: 25.35, minLng: 83.32, maxLng: 87.95 },
      cities: [
        { id: "ranchi", name: "Ranchi", center: { lat: 23.3441, lng: 85.3096 }, radiusKm: 20, hardwareHubs: [{ name: "Upper Bazar / Main Rd / Harmu", short: "Upper Bazar", lat: 23.3720, lng: 85.3210, desc: "Jharkhand's #1 wholesale hardware & locks hub" }] },
        { id: "jamshedpur", name: "Jamshedpur", center: { lat: 22.8046, lng: 86.2029 }, radiusKm: 18, hardwareHubs: [{ name: "Sakchi / Bistupur / Jugsalai", short: "Sakchi / Jugsalai", lat: 22.7990, lng: 86.2010, desc: "Core industrial & residential hardware hub" }] },
        { id: "dhanbad", name: "Dhanbad", center: { lat: 23.7957, lng: 86.4304 }, radiusKm: 18, hardwareHubs: [{ name: "Bank More / Purana Bazar", short: "Bank More", lat: 23.7880, lng: 86.4180, desc: "Primary Dhanbad hardware & plywood hub" }] },
        { id: "bokaro", name: "Bokaro", center: { lat: 23.6693, lng: 86.1511 }, radiusKm: 16, hardwareHubs: [{ name: "Chas / City Centre Sector 4", short: "Chas / Sec 4", lat: 23.6360, lng: 86.1680, desc: "Bokaro hardware trade belt" }] }
      ]
    },
    "Chhattisgarh": {
      bbox: { minLat: 17.78, maxLat: 24.12, minLng: 80.24, maxLng: 84.42 },
      cities: [
        { id: "raipur", name: "Raipur", center: { lat: 21.2514, lng: 81.6296 }, radiusKm: 22, hardwareHubs: [{ name: "MG Road / Ramsagar Para / Timber Market", short: "Ramsagar / Timber", lat: 21.2460, lng: 81.6280, desc: "Chhattisgarh's #1 wholesale hardware & timber market" }] },
        { id: "bhilai", name: "Durg–Bhilai", center: { lat: 21.1938, lng: 81.3509 }, radiusKm: 18, hardwareHubs: [{ name: "Supela / Power House / Indira Market", short: "Supela Hub", lat: 21.2090, lng: 81.3480, desc: "Twin-city hardware & plywood supply hub" }] },
        { id: "bilaspur", name: "Bilaspur", center: { lat: 22.0797, lng: 82.1391 }, radiusKm: 16, hardwareHubs: [{ name: "Gol Bazar / Vyapar Vihar", short: "Vyapar Vihar", lat: 22.0740, lng: 82.1520, desc: "North CG wholesale hardware hub" }] },
        { id: "korba", name: "Korba", center: { lat: 22.3595, lng: 82.7501 }, radiusKm: 16, hardwareHubs: [{ name: "Transport Nagar / Power House Rd", short: "TP Nagar Hub", lat: 22.3540, lng: 82.7120, desc: "Industrial belt hardware supply hub" }] }
      ]
    },
    "Uttarakhand": {
      bbox: { minLat: 28.70, maxLat: 31.48, minLng: 77.55, maxLng: 81.05 },
      cities: [
        { id: "dehradun", name: "Dehradun", center: { lat: 30.3165, lng: 78.0322 }, radiusKm: 20, hardwareHubs: [{ name: "Saharanpur Rd / Paltan Bazar / GMS Rd", short: "Saharanpur / GMS Rd", lat: 30.3080, lng: 78.0210, desc: "Uttarakhand's #1 hardware & interior fittings hub" }] },
        { id: "haridwar", name: "Haridwar", center: { lat: 29.9457, lng: 78.1642 }, radiusKm: 16, hardwareHubs: [{ name: "Jwalapur / Ranipur More", short: "Ranipur More", lat: 29.9360, lng: 78.1320, desc: "Haridwar residential hardware hub" }] },
        { id: "haldwani", name: "Haldwani", center: { lat: 29.2183, lng: 79.5130 }, radiusKm: 16, hardwareHubs: [{ name: "Nainital Rd / Mangal Parao", short: "Mangal Parao", lat: 29.2160, lng: 79.5240, desc: "Kumaon gateway hardware & plywood hub" }] },
        { id: "roorkee", name: "Roorkee & Rudrapur", center: { lat: 29.8543, lng: 77.8880 }, radiusKm: 18, hardwareHubs: [{ name: "Civil Lines / Main Bazar", short: "Civil Lines", lat: 29.8640, lng: 77.8920, desc: "Regional hardware trade hub" }] }
      ]
    },
    "Himachal Pradesh": {
      bbox: { minLat: 30.35, maxLat: 33.25, minLng: 75.55, maxLng: 79.05 },
      cities: [
        { id: "shimla", name: "Shimla", center: { lat: 31.1048, lng: 77.1734 }, radiusKm: 18, hardwareHubs: [{ name: "Lower Bazar / Sanjauli / Dhalli", short: "Lower Bazar", lat: 31.1030, lng: 77.1710, desc: "Core Shimla hardware & building fittings market" }] },
        { id: "solan", name: "Solan & Baddi", center: { lat: 30.9045, lng: 77.0967 }, radiusKm: 20, hardwareHubs: [{ name: "Mall Rd / Bypass Hardware Strip", short: "Solan Bypass", lat: 30.9080, lng: 77.1010, desc: "Fast-growing Solan–Baddi hardware hub" }] },
        { id: "dharamshala", name: "Dharamshala / Kangra", center: { lat: 32.2190, lng: 76.3234 }, radiusKm: 20, hardwareHubs: [{ name: "Kotwali Bazar / Yol Rd", short: "Kotwali Bzr", lat: 32.2140, lng: 76.3180, desc: "Kangra Valley hardware hub" }] },
        { id: "mandi", name: "Mandi", center: { lat: 31.7087, lng: 76.9320 }, radiusKm: 16, hardwareHubs: [{ name: "Chauhatta Bazar / Seri Bazar", short: "Seri Bazar", lat: 31.7090, lng: 76.9320, desc: "Central HP hardware market" }] }
      ]
    },
    "Goa": {
      bbox: { minLat: 14.88, maxLat: 15.82, minLng: 73.65, maxLng: 74.36 },
      cities: [
        { id: "panaji", name: "Panaji & Porvorim", center: { lat: 15.4909, lng: 73.8278 }, radiusKm: 16, hardwareHubs: [{ name: "Porvorim / Santa Cruz / Panaji Market", short: "Porvorim Hub", lat: 15.5240, lng: 73.8290, desc: "North Goa premium villa hardware & Digital Lock hub" }] },
        { id: "margao", name: "Margao", center: { lat: 15.2832, lng: 73.9862 }, radiusKm: 16, hardwareHubs: [{ name: "Old Market / Fatorda Strip", short: "Fatorda Hub", lat: 15.2910, lng: 73.9680, desc: "South Goa wholesale hardware & plywood hub" }] },
        { id: "mapusa", name: "Mapusa", center: { lat: 15.5937, lng: 73.8142 }, radiusKm: 14, hardwareHubs: [{ name: "Mapusa Market / Karaswada", short: "Mapusa Hub", lat: 15.5910, lng: 73.8100, desc: "Coastal North Goa luxury villa supply hub" }] },
        { id: "vasco", name: "Vasco da Gama", center: { lat: 15.3982, lng: 73.8113 }, radiusKm: 14, hardwareHubs: [{ name: "Swatantra Path / Chicalim", short: "Vasco Hub", lat: 15.3970, lng: 73.8120, desc: "Port-city hardware & fittings cluster" }] }
      ]
    }
  };

  // Curated High-Detail Gujarat Metros (5 Priority Metros with Verified Real-World Road Junction Checkpoints — Option B, Zero Fake Lines)
  const MARKETING_METRO_CONFIG = [
    {
      rank: 1,
      id: "ahmedabad",
      name: "Ahmedabad",
      clusterIds: ["gj_west_ahm_north", "gj_east_ahm"],
      center: { lat: 23.0380, lng: 72.5750 },
      radiusKm: 26,
      zoom: 12,
      trafficNote: "Validate corridor vehicle counts via AMC traffic data & Live Google Maps Traffic.",
      hardwareHubs: [
        { name: "Dariyapur / Kalupur / Lokhand Bazar", short: "Dariyapur Hub", lat: 23.0355, lng: 72.5890, desc: "Ahmedabad's #1 wholesale hardware, locks & tools market" },
        { name: "Odhav / Soni ni Chali Timber & Ply Hub", short: "Odhav Ply Hub", lat: 23.0255, lng: 72.6650, desc: "High-volume East Ahmedabad plywood & architectural hardware hub" },
        { name: "South Bopal / Bodakdev / SG Hwy Strip", short: "Bopal / SG Hub", lat: 23.0240, lng: 72.4980, desc: "Premium retail & experience galleries for Digital Locks, AS & Home Lockers" }
      ],
      constructionZones: [
        { name: "Sindhu Bhavan – Science City – Vaishnodevi", lat: 23.0760, lng: 72.5120, focus: "Luxury residential & commercial towers (Digital Locks, Luxury AS & Home Lockers)" },
        { name: "Shela – South Bopal – Ghuma", lat: 23.0120, lng: 72.4720, focus: "High-density new residential apartments & villas (2026–29 handovers)" },
        { name: "Nikol – Nava Naroda – Vastral", lat: 23.0460, lng: 72.6620, focus: "Volume residential expansion (Furniture & Kitchen Fittings + Home Lockers)" }
      ],
      roadJunctions: [
        { code: "J1", name: "SG Highway — Iskcon / Rajpath Crossroads", lat: 23.0268, lng: 72.5076, target: "Premium Digital Locks, AS & Home Lockers" },
        { code: "J2", name: "SG Highway — Thaltej / Sindhu Bhavan Circle", lat: 23.0496, lng: 72.5162, target: "Affluent residential & interior architect spine" },
        { code: "J3", name: "SP Ring Road — South Bopal / Shela Junction", lat: 23.0176, lng: 72.4660, target: "New society handover corridor" },
        { code: "J4", name: "Odhav / Nikol Ring Road Circle (East)", lat: 23.0260, lng: 72.6652, target: "Volume furniture & kitchen trade route" }
      ],
      triNodes: [
        {
          id: "ahm_t1",
          code: "PAGE A1 • CORRIDOR TRI-NODE 1",
          title: "West Premium Spine: Sindhu Bhavan–Science City ↔ SG Highway Commute Corridor",
          center: { lat: 23.0580, lng: 72.5080 },
          zoom: 13,
          constructionBelt: { name: "C1: Sindhu Bhavan – Science City – Gota Belt", lat: 23.0760, lng: 72.5120, focus: "Affluent 3, 4 & 5 BHK apartments & commercial offices" },
          road: { name: "SG Highway & Sindhu Bhavan–Science City Corridor", why: "Highest concentration of premium homebuyers & interior architects" },
          junctions: [
            { code: "J1", name: "Thaltej Cross Rd (SG Hwy)", lat: 23.0504, lng: 72.5165 },
            { code: "J2", name: "Sindhu Bhavan–SBR Circle", lat: 23.0410, lng: 72.4955 },
            { code: "J3", name: "Science City / Sola Overbridge", lat: 23.0725, lng: 72.5256 }
          ],
          hardwareHub: { name: "H1: Bodakdev / Thaltej / SG Retail Galleries", short: "SG Retail Hub", lat: 23.0340, lng: 72.5060, desc: "Premium Digital Lock, Kitchen & Home Locker display showrooms" },
          bigSocieties: [
            { name: "Orchid Finsbury (Goyal & Co.)", bhk: "3 BHK", doors: 4224, poss: "2028-29", lat: 23.0475, lng: 72.4785 },
            { name: "Godrej Garden City – Celeste/Woodside", bhk: "2, 3, 4 BHK", doors: 4900, poss: "2028-29", lat: 23.1050, lng: 72.5440 },
            { name: "Godrej Parkland Estate (Jagatpur)", bhk: "3, 4 BHK", doors: 3150, poss: "2027", lat: 23.1020, lng: 72.5420 },
            { name: "Savvy Swaraaj (Jagatpur–Gota)", bhk: "2, 3 BHK", doors: 2520, poss: "2027", lat: 23.1010, lng: 72.5390 }
          ],
          activities: [
            "OOH Hoardings: Big Unipoles on SG Hwy & Society Gate Hoardings at Jagatpur/Science City",
            "Sign Boards & Exterior Displays: LED Glow Sign + ACP Boards + Live Digital Lock & Home Locker display outside premium galleries",
            "Sponsored Events: Architect & Interior Designer roundtables + Weekend Society Handover Experience Kiosks"
          ]
        },
        {
          id: "ahm_t2",
          code: "PAGE A2 • CORRIDOR TRI-NODE 2",
          title: "South-West Mega-Belt: Shela–South Bopal ↔ Club O7 Rd → SP Ring Rd → Karnavati Club Rd",
          center: { lat: 23.0160, lng: 72.4780 },
          zoom: 13,
          constructionBelt: { name: "C2: Shela – South Bopal – Ghuma Mega-Housing Belt", lat: 23.0100, lng: 72.4680, focus: "Fastest-handover residential cluster (2026–28)" },
          road: { name: "Club O7 Road → SP Ring Road West → Karnavati Club Rd", why: "Primary choke-point artery carrying daily traffic from Shela & South Bopal RERA clusters into the city" },
          junctions: [
            { code: "J1", name: "Bopal Cross Rd (SP Ring Rd)", lat: 23.0252, lng: 72.4658 },
            { code: "J2", name: "Shela / Club O7 Road Entry", lat: 23.0085, lng: 72.4675 },
            { code: "J3", name: "Ambli–Bopal Cross Road", lat: 23.0272, lng: 72.4955 }
          ],
          hardwareHub: { name: "H2: South Bopal & Ambli-Bopal Hardware Cluster", short: "South Bopal Hub", lat: 23.0235, lng: 72.4860, desc: "Growing neighborhood hardware & modular fitting cluster serving Shela" },
          bigSocieties: [
            { name: "The Planet (Venus Group — Shela)", bhk: "3 BHK", doors: 4936, poss: "2028", lat: 23.0086, lng: 72.4648 },
            { name: "Riviera Majestica (Goyal & Co. — Shela)", bhk: "4, 5 BHK", doors: 3740, poss: "2028-29", lat: 23.0098, lng: 72.4665 },
            { name: "Orchid Gold (Goyal & Co. — Shela)", bhk: "3 BHK", doors: 2840, poss: "2028-29", lat: 23.0112, lng: 72.4682 },
            { name: "Sun Sky Horizon (Sun Builders)", bhk: "3, 4 BHK", doors: 2880, poss: "2028-29", lat: 23.0180, lng: 72.4760 }
          ],
          activities: [
            "Van Display: Weekend Mobile Demo Van (Digital Locks + Home Lockers + Kitchen) inside Shela & South Bopal societies",
            "OOH & Flex on Frame: Society boundary hoardings & budget-friendly Flex-on-Frame at active construction gates",
            "Sign Boards: ACP & LED Glow Sign Boards on South Bopal retail hardware counters"
          ]
        },
        {
          id: "ahm_t3",
          code: "PAGE A3 • CORRIDOR TRI-NODE 3",
          title: "East Volume Belt: Nikol–Nava Naroda–Vastral ↔ Odhav–Nikol Ring Road",
          center: { lat: 23.0340, lng: 72.6280 },
          zoom: 13,
          constructionBelt: { name: "C3: Nikol – Nava Naroda – Vastral Volume Belt", lat: 23.0450, lng: 72.6620, focus: "High-volume 2 & 3 BHK furniture & kitchen fittings demand" },
          road: { name: "Odhav–Nikol Ring Rd & Kalupur–Dariyapur Trade Link", why: "Direct contractor purchase route from East sites to Odhav & Dariyapur wholesale hubs" },
          junctions: [
            { code: "J1", name: "Odhav Ring Road Circle", lat: 23.0258, lng: 72.6652 },
            { code: "J2", name: "Nikol–Naroda Cross Road", lat: 23.0505, lng: 72.6645 },
            { code: "J3", name: "Kalupur / Dariyapur Gate", lat: 23.0355, lng: 72.5920 }
          ],
          hardwareHub: { name: "H3: Dariyapur Wholesale Core & Odhav Timber/Ply Hub", short: "Dariyapur / Odhav", lat: 23.0355, lng: 72.5890, desc: "Primary wholesale hardware & plywood procurement hubs" },
          bigSocieties: [
            { name: "Vandematram City (Gota/East Belt)", bhk: "2, 3 BHK", doors: 2430, poss: "2026", lat: 23.0520, lng: 72.6580 },
            { name: "Shivalik Park Lane (Volume Cluster)", bhk: "1, 2 BHK", doors: 1640, poss: "2027", lat: 23.0410, lng: 72.6540 },
            { name: "East Nikol–Vastral RERA Cluster (15+ Sites)", bhk: "2, 3 BHK", doors: 6800, poss: "2026-28", lat: 23.0360, lng: 72.6630 }
          ],
          activities: [
            "Non-Hoarding Trade BTL (Dariyapur): LED Glow Sign Boards, ACP Facades, Pole Kiosks & Auto Wraps inside Dariyapur/Kalupur",
            "Flex on Frame & Small Exterior Displays: Budget-friendly Flex-on-Frame at Odhav ply shops & Nikol junctions",
            "Sponsored Events: GVLC Contractor & Carpenter Meets in Nikol/Odhav to push AS + Home Locker cross-sell"
          ]
        }
      ],
      nonHoardingZone: {
        area: "Dariyapur / Kalupur / Lokhand Bazar",
        formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Auto Wraps • Mobile Van Display",
        agencies: "Knitpac Corp / CASHurDRIVE / Shiv Publicity"
      },
      oohVendors: [
        { name: "Krishna Outdoor (300+ Own Sites)", corridors: "SG Hwy, Sindhu Bhavan, Satellite, East Ahmedabad", contact: "Rakesh / Kevin Gandhi • +91 98796 16411", rateRange: "Tentative Hoarding: ₹75K–₹1.6L/mo (SG Hwy/SBR) | ₹40K–₹75K/mo (East)" },
        { name: "Chitra OOH Pvt. Ltd.", corridors: "SG Hwy, 132 Ft Ring Rd, SP Ring Rd & Citywide", contact: "Ravi (+91 98796 11065) / Manas (+91 98796 11058)", rateRange: "Tentative Unipole/Billboard: ₹65K–₹1.5L/mo (size & lighting dependent)" },
        { name: "Arham Advertising", corridors: "Direct SG Highway Unipoles & Overhead Gantries", contact: "Direct Desk • +91 91676 23044", rateRange: "Tentative SG Hwy Gantry/Unipole: ₹90K–₹1.8L/mo" }
      ],
      pockets: [
        { name: "SG Highway", lat: 23.052, lng: 72.515, r: 5.5, opp: "Premium Digital Locks, AS & Home Lockers", cScore: 17, tScore: 15, hScore: 8, mScore: 10 },
        { name: "Sindhu Bhavan–Science City", lat: 23.065, lng: 72.505, r: 4.5, opp: "Premium residential & commercial developments", cScore: 19, tScore: 13, hScore: 7, mScore: 9 },
        { name: "Gota–Vaishnodevi", lat: 23.108, lng: 72.538, r: 5.5, opp: "Emerging residential demand", cScore: 18, tScore: 13, hScore: 8, mScore: 9 },
        { name: "Shela–South Bopal–Ghuma", lat: 23.015, lng: 72.470, r: 5.5, opp: "New residential construction", cScore: 20, tScore: 12, hScore: 8, mScore: 8 },
        { name: "Nikol–Nava Naroda–Vastral", lat: 23.042, lng: 72.664, r: 6.5, opp: "Volume furniture, kitchen & home lockers", cScore: 17, tScore: 12, hScore: 9, mScore: 8 },
        { name: "Dariyapur–Kalupur", lat: 23.035, lng: 72.589, r: 4.0, opp: "Trade-focused BTL & dealer activation", cScore: 8, tScore: 12, hScore: 10, mScore: 5 }
      ]
    },
    {
      rank: 2,
      id: "surat",
      name: "Surat",
      clusterIds: ["gj_south_2"],
      center: { lat: 21.1820, lng: 72.8220 },
      radiusKm: 22,
      zoom: 12,
      trafficNote: "Ref: Surat Municipal Traffic Study (24-hr counts across 39 arterial/sub-arterial roads) — older baseline, validate with fresh count.",
      hardwareHubs: [
        { name: "VIP Road / Vesu / Dumas Retail Strip", short: "VIP / Vesu Hub", lat: 21.1480, lng: 72.7800, desc: "Premium laminate, modular kitchen, Digital Lock & Home Locker galleries" },
        { name: "Ring Road / Delhi Gate / Begumpura", short: "Delhi Gate Hub", lat: 21.2010, lng: 72.8380, desc: "Core wholesale hardware, locks & power tools trade hub" },
        { name: "Varachha / Sarthana / Saroli Hardware Belt", short: "Varachha–Saroli", lat: 21.2240, lng: 72.8780, desc: "High-volume East Surat furniture & kitchen hardware cluster" }
      ],
      constructionZones: [
        { name: "Vesu – Althan – Dumas Road", lat: 21.1420, lng: 72.7700, focus: "Luxury 3, 4 & 5 BHK apartments — top Digital Lock & Home Locker market" },
        { name: "Khajod – DREAM City Corridor", lat: 21.1050, lng: 72.7980, focus: "Long-term commercial & diamond-hub residential expansion" },
        { name: "Varachha – Sarthana – Saroli", lat: 21.2250, lng: 72.8750, focus: "High-volume residential expansion — furniture & kitchen fittings" }
      ],
      roadJunctions: [
        { code: "J1", name: "VIP Road — Vesu / Althan Crossroads", lat: 21.1486, lng: 72.7932, target: "Premium Digital Locks & Home Lockers" },
        { code: "J2", name: "Dumas Road — Piplod / VR Mall Junction", lat: 21.1536, lng: 72.7652, target: "HNI residential & showroom spine" },
        { code: "J3", name: "Ring Road — Sahara Darwaja / Delhi Gate", lat: 21.1985, lng: 72.8398, target: "Hardware trade BTL & East connector" }
      ],
      triNodes: [
        {
          id: "srt_t1",
          code: "PAGE S1 • CORRIDOR TRI-NODE 1",
          title: "South-West Luxury Core: Vesu–Althan ↔ VIP Road Commute Corridor",
          center: { lat: 21.1450, lng: 72.7850 },
          zoom: 14,
          constructionBelt: { name: "C1: Vesu – Althan Ultra-Luxury Housing Belt", lat: 21.1420, lng: 72.7750, focus: "Surat's highest concentration of 4–5 BHK luxury towers (40,000+ doors)" },
          road: { name: "VIP Road (Althan Cross Rd → Vesu → Bharthana)", why: "Every Vesu/Althan homeowner & interior designer commutes daily along VIP Road" },
          junctions: [
            { code: "J1", name: "Althan Cross Rd (VIP Rd)", lat: 21.1532, lng: 72.8035 },
            { code: "J2", name: "Vesu Canal / VIP Road Circle", lat: 21.1445, lng: 72.7835 },
            { code: "J3", name: "Bharthana / Second VIP Junction", lat: 21.1398, lng: 72.7715 }
          ],
          hardwareHub: { name: "H1: VIP Road / Vesu / Althan Architectural Galleries", short: "VIP / Vesu Hub", lat: 21.1480, lng: 72.7860, desc: "Premium Digital Lock, Modular Kitchen & Home Locker retail hub" },
          bigSocieties: [
            { name: "Avadh Selenic (Vesu)", bhk: "3, 4, 5 BHK", doors: 9060, poss: "After 2030", lat: 21.1418, lng: 72.7709 },
            { name: "Avadh Ercole (Vesu)", bhk: "4 & 5 BHK", doors: 4081, poss: "2028-29", lat: 21.1402, lng: 72.7745 },
            { name: "Rajhans Maxton (Second VIP Rd, Vesu)", bhk: "3 BHK", doors: 4080, poss: "2028-29", lat: 21.1436, lng: 72.7812 },
            { name: "Aagam Heights & Raghuvir Sheron (Althan)", bhk: "2, 3, 4 BHK", doors: 6895, poss: "2027", lat: 21.1455, lng: 72.8025 }
          ],
          activities: [
            "OOH Hoardings: Prime VIP Road Unipoles + Society Gate Hoardings outside 2027 handover projects (Aagam Heights, Raghuvir Sheron)",
            "Sign Boards & Exterior Displays: LED Glow Sign + ACP Boards + Live Digital Lock & Home Locker display pedestals at Vesu galleries",
            "Sponsored Events: Luxury Builder & Architect Networking Meet for Avadh / Rajhans / Sangini project spec-in"
          ]
        },
        {
          id: "srt_t2",
          code: "PAGE S2 • CORRIDOR TRI-NODE 2",
          title: "West HNI & Expansion Belt: Piplod–Vesu–Khajod ↔ Dumas Road (Pre-Airport Stretch)",
          center: { lat: 21.1485, lng: 72.7710 },
          zoom: 13,
          constructionBelt: { name: "C2: Khajod – DREAM City & Dumas Expansion Belt", lat: 21.1120, lng: 72.7880, focus: "Long-term commercial & diamond-hub residential development near Surat Diamond Bourse" },
          road: { name: "Dumas Road & Khajod–DREAM City Arterial Link", why: "High-visibility arterial road connecting Piplod/Dumas luxury homes to DREAM City" },
          junctions: [
            { code: "J1", name: "Piplod / VR Mall (Dumas Rd)", lat: 21.1536, lng: 72.7652 },
            { code: "J2", name: "Magdalla / Rundh Junction (Dumas Rd)", lat: 21.1390, lng: 72.7545 },
            { code: "J3", name: "Khajod / Diamond Bourse Approach", lat: 21.1115, lng: 72.7905 }
          ],
          hardwareHub: { name: "H2: Piplod / Rundh / Dumas Road Interior Hub", short: "Piplod Hub", lat: 21.1560, lng: 72.7760, desc: "High-end furniture, modular kitchen & security hardware showrooms" },
          bigSocieties: [
            { name: "Avadh Habitat (Vesu / Piplod)", bhk: "3, 4 BHK", doors: 5148, poss: "After 2030", lat: 21.1485, lng: 72.7720 },
            { name: "Avadh Menorca (Vesu / Dumas Belt)", bhk: "5 BHK", doors: 3744, poss: "2028-29", lat: 21.1360, lng: 72.7680 },
            { name: "Rajhans Golf Link (Dumas Rd)", bhk: "5, 6, 7, 8 BHK", doors: 2880, poss: "2027", lat: 21.1380, lng: 72.7620 }
          ],
          activities: [
            "OOH Hoardings: Large-format Dumas Road & Airport Junction hoardings targeting HNI & NRI homebuyers",
            "Van Display: Mobile Godrej Home Living Experience Van parked at Rajhans Golf Link & DREAM City commercial gates",
            "Exhibitions: Godrej Home Living pavilion at CREDAI Surat GLAM Property Show & HALO Mega Expo"
          ]
        },
        {
          id: "srt_t3",
          code: "PAGE S3 • CORRIDOR TRI-NODE 3",
          title: "East Volume Belt: Varachha–Sarthana–Saroli ↔ Ring Rd–Varachha Corridor",
          center: { lat: 21.2080, lng: 72.8580 },
          zoom: 13,
          constructionBelt: { name: "C3: Varachha – Sarthana – Saroli Growth Belt", lat: 21.2240, lng: 72.8780, focus: "High-volume 2 & 3 BHK residential projects driving furniture & kitchen hardware" },
          road: { name: "Ring Road – Delhi Gate → Sahara Darwaja → Varachha", why: "Primary trade artery linking Delhi Gate wholesale market with East Surat contractors" },
          junctions: [
            { code: "J1", name: "Delhi Gate / Ring Rd Junction", lat: 21.2015, lng: 72.8385 },
            { code: "J2", name: "Hirabaug / Varachha Main Rd", lat: 21.2135, lng: 72.8610 },
            { code: "J3", name: "Sarthana Jakatnaka Circle", lat: 21.2285, lng: 72.8885 }
          ],
          hardwareHub: { name: "H3: Ring Road / Delhi Gate / Begumpura Wholesale Hub", short: "Delhi Gate Hub", lat: 21.2010, lng: 72.8380, desc: "Surat's main wholesale lock, hinge & architectural hardware market" },
          bigSocieties: [
            { name: "Swarg Residency (Katargam / North-East)", bhk: "1, 2 BHK", doors: 2916, poss: "2028-29", lat: 21.2350, lng: 72.8350 },
            { name: "Happy Nakshatra Galaxia", bhk: "2, 3 BHK", doors: 2160, poss: "2027", lat: 21.2180, lng: 72.8720 },
            { name: "Varachha–Saroli RERA Cluster (12+ Sites)", bhk: "2, 3 BHK", doors: 7400, poss: "2026-28", lat: 21.2150, lng: 72.8820 }
          ],
          activities: [
            "Sign Boards & Flex on Frame: LED Glow Sign & ACP Boards on Delhi Gate & Varachha dealers + Flex-on-Frame at Saroli sites",
            "Non-Hoarding Market BTL: Pole Kiosks & Auto-Rickshaw branding in congested Delhi Gate / Begumpura lanes",
            "Sponsored Events: GVLC Carpenter & Plywood Dealer Meets in Varachha–Saroli"
          ]
        }
      ],
      nonHoardingZone: {
        area: "Ring Road / Delhi Gate / Begumpura",
        formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Auto Wraps",
        agencies: "Shah Publicity / Absolute Media / Local BTL"
      },
      oohVendors: [
        { name: "Shah Publicity (Surat)", corridors: "VIP Road, Ring Road, Athwagate & Adajan", contact: "Direct Desk • +91 99250 45678 / +91 261-247-8910", rateRange: "Tentative Hoarding: ₹70K–₹1.5L/mo (VIP/Dumas Rd) | ₹45K–₹85K/mo (Ring Rd)" },
        { name: "Chitra OOH (Surat Desk)", corridors: "Ring Road, Delhi Gate & Citywide Unipoles", contact: "Surat Desk • +91 98796 11046 (surat@chitraooh.com)", rateRange: "Tentative Unipole/Billboard: ₹60K–₹1.4L/mo" },
        { name: "Absolute Media (Surat)", corridors: "Ring Road, Varachha & South Gujarat Flex/BTL", contact: "Direct Desk • +91 74055 25038", rateRange: "Tentative Flex/Frame & BTL: ₹18–₹32/sq.ft" }
      ],
      pockets: [
        { name: "Vesu–Althan", lat: 21.145, lng: 72.782, r: 5.0, opp: "Premium homebuyers, Digital Locks & Home Lockers", cScore: 19, tScore: 14, hScore: 9, mScore: 10 },
        { name: "Khajod–DREAM City", lat: 21.105, lng: 72.798, r: 6.0, opp: "Long-term commercial & residential development", cScore: 19, tScore: 11, hScore: 6, mScore: 8 },
        { name: "Dumas Road", lat: 21.142, lng: 72.755, r: 5.0, opp: "Premium audience & residential connectivity", cScore: 17, tScore: 14, hScore: 7, mScore: 10 },
        { name: "Varachha–Sarthana", lat: 21.225, lng: 72.878, r: 6.0, opp: "Furniture & kitchen fittings", cScore: 16, tScore: 13, hScore: 8, mScore: 8 },
        { name: "Saroli", lat: 21.192, lng: 72.888, r: 5.5, opp: "Emerging eastern development", cScore: 16, tScore: 11, hScore: 7, mScore: 8 },
        { name: "Ring Road–Delhi Gate", lat: 21.195, lng: 72.838, r: 4.5, opp: "Hardware trade & BTL", cScore: 9, tScore: 14, hScore: 10, mScore: 6 }
      ]
    },
    {
      rank: 3,
      id: "gandhinagar",
      name: "Gandhinagar & GIFT City",
      clusterIds: ["gj_west_ahm_north"],
      center: { lat: 23.1820, lng: 72.6420 },
      radiusKm: 18,
      zoom: 12,
      trafficNote: "Validate corridor vehicle counts via GUDA / GIFT City mobility data & Live Google Maps Traffic.",
      hardwareHubs: [
        { name: "Kudasan – Sargasan – Infocity Hardware Strip", short: "Kudasan / Sargasan", lat: 23.1840, lng: 72.6320, desc: "Primary South Gandhinagar plywood, laminate & architectural hardware hub" },
        { name: "Raysan – PDPU Road – GIFT Approach Hub", short: "Raysan / GIFT Hub", lat: 23.1620, lng: 72.6620, desc: "Emerging retail & contractor supply strip serving GIFT City & Randesan" },
        { name: "Sector 21 / Sector 24 Traditional Market", short: "Sector 21 Market", lat: 23.2260, lng: 72.6480, desc: "Core Gandhinagar established hardware & lock retail market" }
      ],
      constructionZones: [
        { name: "GIFT City & Raysan–Randesan Belt", lat: 23.1620, lng: 72.6840, focus: "High-rise luxury towers & corporate residences (Digital Locks + Home Lockers)" },
        { name: "Kudasan – Sargasan – SG Hwy North", lat: 23.1840, lng: 72.6280, focus: "Fast-moving 3 & 4 BHK apartments with 2026–27 handovers" },
        { name: "Shantigram – Adalaj Township Belt", lat: 23.1530, lng: 72.5480, focus: "Integrated mega-township (Adani Water Lily / Elysium / Amogha — 9,000+ doors)" }
      ],
      roadJunctions: [
        { code: "J1", name: "PDPU / Raysan Circle (GIFT Entry)", lat: 23.1582, lng: 72.6645, target: "GIFT City luxury towers & CXO audience" },
        { code: "J2", name: "Sargasan Cross Road (SG Hwy)", lat: 23.1912, lng: 72.6175, target: "Township & South Gandhinagar junction" },
        { code: "J3", name: "Kudasan / Infocity Circle", lat: 23.1875, lng: 72.6325, target: "High-scan interior fit-out belt" }
      ],
      triNodes: [
        {
          id: "gnr_t1",
          code: "PAGE G1 • CORRIDOR TRI-NODE 1",
          title: "GIFT City Luxury Corridor: GIFT City & Raysan ↔ Koba–PDPU–GIFT Road",
          center: { lat: 23.1630, lng: 72.6680 },
          zoom: 13,
          constructionBelt: { name: "C1: GIFT City & Raysan–Randesan Tower Belt", lat: 23.1620, lng: 72.6840, focus: "85 RERA projects across Gandhinagar & GIFT City (90,451 total doors)" },
          road: { name: "PDPU Road – Raysan – GIFT City Approach", why: "Captures CXO homebuyers, NRI investors & B2B project heads entering GIFT City" },
          junctions: [
            { code: "J1", name: "Raysan / PDPU Circle", lat: 23.1582, lng: 72.6645 },
            { code: "J2", name: "GIFT City Main Gate", lat: 23.1618, lng: 72.6820 },
            { code: "J3", name: "Koba Circle (Airport Link)", lat: 23.1495, lng: 72.6425 }
          ],
          hardwareHub: { name: "H1: Raysan – PDPU Road Architectural Supply Strip", short: "Raysan / PDPU Hub", lat: 23.1600, lng: 72.6580, desc: "Nearest hardware & modular interior supply hub to GIFT City" },
          bigSocieties: [
            { name: "Sobha Dream Heights (GIFT City)", bhk: "1, 2, 3 BHK", doors: 2370, poss: "2026", lat: 23.1618, lng: 72.6845 },
            { name: "Hiranandani & Brigade Towers (GIFT City)", bhk: "2, 3, 4 BHK", doors: 3360, poss: "2028-29", lat: 23.1635, lng: 72.6860 },
            { name: "Venus GIFT City Tower & Ozone Residences", bhk: "2, 3, 4 BHK", doors: 3220, poss: "2027-29", lat: 23.1605, lng: 72.6820 },
            { name: "Rajyash GIFT Tower & Solitaire", bhk: "2, 3 BHK", doors: 2290, poss: "2026-27", lat: 23.1590, lng: 72.6790 }
          ],
          activities: [
            "OOH Hoardings: High-impact Unipoles at Raysan/PDPU Circle + Society Gate Hoardings at Sobha Dream Heights (2026 handover)",
            "Exhibitions: Godrej Home Living B2B Pavilion at GATE 2027 (Helipad Exhibition Centre, Gandhinagar — Apr 22–24, 2027)",
            "Sponsored Events: B2B Spec-In presentations with national developers (Sobha, Hiranandani, Brigade, Venus)"
          ]
        },
        {
          id: "gnr_t2",
          code: "PAGE G2 • CORRIDOR TRI-NODE 2",
          title: "Shantigram & SG Hwy North: Shantigram–Adalaj ↔ SG Highway North Corridor",
          center: { lat: 23.1680, lng: 72.5820 },
          zoom: 13,
          constructionBelt: { name: "C2: Shantigram – Vaishnodevi – Adalaj Township Belt", lat: 23.1538, lng: 72.5480, focus: "Mega-townships with 9,170+ doors delivering in 2026–27" },
          road: { name: "SG Highway North (Vaishnodevi → Adalaj → Sargasan)", why: "Primary arterial spine linking Ahmedabad–Gandhinagar luxury townships" },
          junctions: [
            { code: "J1", name: "Vaishnodevi Circle (SG Hwy)", lat: 23.1368, lng: 72.5425 },
            { code: "J2", name: "Adalaj / Shantigram Entry", lat: 23.1642, lng: 72.5675 },
            { code: "J3", name: "Sargasan Cross Road", lat: 23.1912, lng: 72.6175 }
          ],
          hardwareHub: { name: "H2: Sargasan Cross Road Hardware & Ply Hub", short: "Sargasan Hub", lat: 23.1900, lng: 72.6180, desc: "Key plywood, veneer & architectural hardware cluster for Shantigram/Sargasan" },
          bigSocieties: [
            { name: "Adani Water Lily (Shantigram)", bhk: "3.5, 4 & 5 BHK", doors: 4950, poss: "2027", lat: 23.1538, lng: 72.5458 },
            { name: "Adani Amogha (Shantigram)", bhk: "3 BHK", doors: 2320, poss: "2027", lat: 23.1552, lng: 72.5468 },
            { name: "Adani Elysium (Shantigram)", bhk: "2 BHK", doors: 1900, poss: "2026", lat: 23.1520, lng: 72.5442 },
            { name: "Siddhraj Z Plus (Sargasan)", bhk: "4 BHK", doors: 1800, poss: "2027", lat: 23.1880, lng: 72.6160 }
          ],
          activities: [
            "Van Display & Society Activation: Live Home Locker + Digital Lock demo van inside Adani Elysium (2026) & Water Lily (2027)",
            "OOH Hoardings: SG Highway North & Sargasan Circle hoardings",
            "Sign Boards: LED Glow Sign & ACP Boards on Sargasan hardware outlets"
          ]
        },
        {
          id: "gnr_t3",
          code: "PAGE G3 • CORRIDOR TRI-NODE 3",
          title: "Central Residential Core: Kudasan–Infocity ↔ Kudasan–Sector 21 Spine",
          center: { lat: 23.2040, lng: 72.6380 },
          zoom: 13,
          constructionBelt: { name: "C3: Kudasan – Urjanagar – Infocity Residential Cluster", lat: 23.1860, lng: 72.6340, focus: "High-volume 2, 3 & 4 BHK apartments with active carpenter scanning" },
          road: { name: "Kudasan – Infocity – Sector 21 Central Spine", why: "Daily route connecting Kudasan residential sites with Sector 21 retail market" },
          junctions: [
            { code: "J1", name: "Kudasan Cross Road", lat: 23.1852, lng: 72.6328 },
            { code: "J2", name: "Gh-0 / Infocity Circle", lat: 23.1965, lng: 72.6335 },
            { code: "J3", name: "Sector 21 Market Circle", lat: 23.2260, lng: 72.6480 }
          ],
          hardwareHub: { name: "H3: Kudasan Retail Strip & Sector 21 Hardware Market", short: "Kudasan / Sec 21", lat: 23.2240, lng: 72.6470, desc: "Established retail hardware, locks & furniture fittings market" },
          bigSocieties: [
            { name: "Swagat City (Kudasan / Adalaj)", bhk: "2, 3 BHK", doors: 2100, poss: "2028-29", lat: 23.1820, lng: 72.6250 },
            { name: "Polaris Casarica (Kudasan)", bhk: "3, 4 BHK", doors: 1872, poss: "2027", lat: 23.1865, lng: 72.6360 },
            { name: "Dev Aashish The Gate X", bhk: "3, 4 BHK", doors: 1611, poss: "2028-29", lat: 23.1890, lng: 72.6380 }
          ],
          activities: [
            "Sign Boards & Flex on Frame: LED Glow Sign & ACP Boards at Kudasan/Sector 21 counters + Flex-on-Frame at project gates",
            "Small Exterior Displays: Outside Kudasan & Infocity premium hardware/plywood showrooms",
            "Sponsored Events: GVLC Contractor & Carpenter Meet in Kudasan"
          ]
        }
      ],
      nonHoardingZone: {
        area: "Sector 21 / Sector 24 Traditional Market",
        formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Van Display",
        agencies: "Krishna Outdoor / Chitra OOH / Local Gandhinagar BTL"
      },
      oohVendors: [
        { name: "Krishna Outdoor (Gandhinagar–SG Desk)", corridors: "SG Hwy North, Sargasan, Kudasan & Koba–GIFT Rd", contact: "Rakesh / Kevin Gandhi • +91 98796 16411", rateRange: "Tentative Hoarding: ₹55K–₹1.2L/mo (SG Hwy/Koba–GIFT) | ₹35K–₹65K/mo (Internal)" },
        { name: "Chitra OOH Pvt. Ltd.", corridors: "Koba Circle, Kudasan, Infocity & Helipad Expo Belt", contact: "Ravi (+91 98796 11065) / Manas (+91 98796 11058)", rateRange: "Tentative Unipole/Billboard: ₹50K–₹1.1L/mo" }
      ],
      pockets: [
        { name: "GIFT City–Raysan", lat: 23.162, lng: 72.684, r: 4.5, opp: "Luxury towers & corporate Digital Locks / Home Lockers", cScore: 20, tScore: 14, hScore: 8, mScore: 10 },
        { name: "Shantigram–Adalaj", lat: 23.154, lng: 72.548, r: 4.5, opp: "Mega-townships (2026–27 handovers) — Home Lockers & AS", cScore: 20, tScore: 14, hScore: 8, mScore: 9 },
        { name: "Kudasan–Sargasan", lat: 23.186, lng: 72.630, r: 4.5, opp: "High-scan 3 & 4 BHK interior fit-out belt", cScore: 18, tScore: 13, hScore: 9, mScore: 9 },
        { name: "Randesan–PDPU Road", lat: 23.175, lng: 72.658, r: 4.0, opp: "Emerging residential & builder spec-in", cScore: 17, tScore: 12, hScore: 8, mScore: 8 },
        { name: "Sector 21–Infocity Core", lat: 23.215, lng: 72.644, r: 4.0, opp: "Trade BTL, LED Glow Signs & retail pull", cScore: 11, tScore: 13, hScore: 10, mScore: 7 }
      ]
    },
    {
      rank: 4,
      id: "vadodara",
      name: "Vadodara",
      clusterIds: ["gj_central"],
      center: { lat: 22.3050, lng: 73.1800 },
      radiusKm: 20,
      zoom: 12,
      trafficNote: "Validate corridor vehicle counts via VMC road counts & Live Google Maps Traffic.",
      hardwareHubs: [
        { name: "Gotri / Vasna–Bhayli Main Road Galleries", short: "Vasna–Bhayli Hub", lat: 22.2920, lng: 73.1350, desc: "Premium modular kitchen, Digital Lock & Home Locker showroom corridor" },
        { name: "Kalali / Atladara / Old Padra Hub", short: "Atladara / OP Rd", lat: 22.2780, lng: 73.1550, desc: "Modern furniture hardware, plywood & modular dealer hub" },
        { name: "Nava Bazar / Lakkad Pitha / Mangal Bazar", short: "Nava Bazar Hub", lat: 22.3015, lng: 73.2110, desc: "Vadodara's #1 traditional wholesale hardware & locks market" }
      ],
      constructionZones: [
        { name: "Bhayli – Sevasi – Gotri Belt", lat: 22.2920, lng: 73.1220, focus: "Premium residential development — luxury bungalows & 4–5 BHK flats" },
        { name: "Kalali – Atladara – Bill Belt", lat: 22.2720, lng: 73.1540, focus: "Emerging residential demand — volume AS & Home Lockers" },
        { name: "Sama–Savli & Ajwa–Waghodia Belt", lat: 22.3380, lng: 73.2150, focus: "New residential, mixed-use & peripheral expansion" }
      ],
      roadJunctions: [
        { code: "J1", name: "Vasna–Bhayli Circle (Nilamber)", lat: 22.2952, lng: 73.1382, target: "Premium Digital Locks & Home Lockers" },
        { code: "J2", name: "Old Padra Rd — Akshar Chowk", lat: 22.2882, lng: 73.1640, target: "Atladara–Kalali growth corridor" },
        { code: "J3", name: "Sama–Savli Road / Amit Nagar", lat: 22.3265, lng: 73.2045, target: "North-East residential expansion" }
      ],
      triNodes: [
        {
          id: "brd_t1",
          code: "PAGE V1 • CORRIDOR TRI-NODE 1",
          title: "West Luxury Corridor: Bhayli–Sevasi ↔ Vasna–Bhayli Main Road",
          center: { lat: 22.2960, lng: 73.1340 },
          zoom: 14,
          constructionBelt: { name: "C1: Bhayli – Sevasi Luxury Residential Belt", lat: 22.2910, lng: 73.1220, focus: "Vadodara's highest-ticket 4 & 5 BHK apartments & villas" },
          road: { name: "Gotri – Vasna – Bhayli – Sevasi Main Road", why: "Main commute & showroom spine for Bhayli/Sevasi homebuyers" },
          junctions: [
            { code: "J1", name: "Nilamber / Vasna–Bhayli Circle", lat: 22.2952, lng: 73.1382 },
            { code: "J2", name: "Bhayli Main Road Crossing", lat: 22.2905, lng: 73.1245 },
            { code: "J3", name: "Gotri–Sevasi Canal Junction", lat: 22.3115, lng: 73.1390 }
          ],
          hardwareHub: { name: "H1: Vasna–Bhayli & Gotri Interior Hardware Hub", short: "Vasna–Bhayli Hub", lat: 22.2950, lng: 73.1380, desc: "Premium modular kitchen, Digital Lock & Home Locker showrooms" },
          bigSocieties: [
            { name: "Vihav CBD (Bhayli)", bhk: "4 & 5 BHK", doors: 4037, poss: "2028-29", lat: 22.2905, lng: 73.1245 },
            { name: "Courtyard Group Bhayli–Gotri Sites (12 Sites)", bhk: "3, 4 BHK", doors: 11813, poss: "2027-30", lat: 22.2940, lng: 73.1280 },
            { name: "Alembic Urban Forest (Gotri/Chhani Belt)", bhk: "2, 3 BHK", doors: 2040, poss: "2026", lat: 22.3180, lng: 73.1520 }
          ],
          activities: [
            "OOH Hoardings: Vasna–Bhayli Circle & Gotri Rd Unipoles + Society Hoardings at Alembic Urban Forest (2026 handover)",
            "Sign Boards & Exterior Displays: LED Glow Sign + ACP Boards + Live Digital Lock & Home Locker display units",
            "Sponsored Events: B2B Builder & Architect Spec-In Meet with Vihav, Courtyard & Alembic project teams"
          ]
        },
        {
          id: "brd_t2",
          code: "PAGE V2 • CORRIDOR TRI-NODE 2",
          title: "South-West Growth Corridor: Kalali–Atladara ↔ Old Padra–Atladara Road",
          center: { lat: 22.2800, lng: 73.1580 },
          zoom: 14,
          constructionBelt: { name: "C2: Kalali – Atladara – Bill Residential Belt", lat: 22.2710, lng: 73.1520, focus: "High-scan emerging 2 & 3 BHK residential cluster" },
          road: { name: "Old Padra Road – Atladara – Kalali Main Road", why: "Direct artery linking South-West construction sites to OP Rd & Atladara hardware dealers" },
          junctions: [
            { code: "J1", name: "Akshar Chowk (Old Padra Rd)", lat: 22.2882, lng: 73.1640 },
            { code: "J2", name: "Atladara / BAPS Crossing", lat: 22.2792, lng: 73.1562 },
            { code: "J3", name: "Kalali / Bill Road Junction", lat: 22.2665, lng: 73.1495 }
          ],
          hardwareHub: { name: "H2: Atladara / Old Padra Plywood & Hardware Hub", short: "Atladara / OP Hub", lat: 22.2820, lng: 73.1580, desc: "High-volume furniture fittings, plywood & lock dealer cluster" },
          bigSocieties: [
            { name: "Darshanam Splendora 3 (Atladara/Bill)", bhk: "3, 4, 5 BHK", doors: 2100, poss: "2028-29", lat: 22.2740, lng: 73.1510 },
            { name: "Pacifica Reflections (Kalali/Sevasi)", bhk: "2, 3 BHK", doors: 1860, poss: "2026", lat: 22.2780, lng: 73.1460 },
            { name: "Akshar Pavilion (Gotri/Atladara Belt)", bhk: "3 BHK", doors: 1520, poss: "2027", lat: 22.2850, lng: 73.1550 }
          ],
          activities: [
            "Van Display & Society Activation: Mobile Display Van at Pacifica Reflections (2026) & Akshar Pavilion (2027)",
            "Flex on Frame & Sign Boards: Flex-on-Frame at Atladara ply shops + LED Glow Sign & ACP Boards on OP Rd counters",
            "Sponsored Events: GVLC Contractor & Carpenter Meet in Atladara"
          ]
        },
        {
          id: "brd_t3",
          code: "PAGE V3 • CORRIDOR TRI-NODE 3",
          title: "North-East Expansion Belt: Sama–Savli & Harni ↔ Sama–Savli Commute Road",
          center: { lat: 22.3180, lng: 73.2120 },
          zoom: 13,
          constructionBelt: { name: "C3: Sama–Savli, Ajwa–Waghodia & 75m Ring Rd Belt", lat: 22.3380, lng: 73.2150, focus: "New residential, mixed-use & peripheral expansion" },
          road: { name: "Sama–Savli Road & Nava Bazar Approach", why: "Connects North-East residential sites with Nava Bazar & Lakkad Pitha wholesale hubs" },
          junctions: [
            { code: "J1", name: "Amit Nagar Circle (VIP Rd)", lat: 22.3235, lng: 73.2042 },
            { code: "J2", name: "Sama–Savli Road Crossing", lat: 22.3425, lng: 73.2118 },
            { code: "J3", name: "Nava Bazar / Nyay Mandir", lat: 22.3012, lng: 73.2085 }
          ],
          hardwareHub: { name: "H3: Nava Bazar & Lakkad Pitha Wholesale Hardware Hub", short: "Nava Bazar Hub", lat: 22.3015, lng: 73.2110, desc: "Vadodara's primary wholesale hardware, lock & timber market" },
          bigSocieties: [
            { name: "Alembic Kiros & Ved Vanam (North-East Belt)", bhk: "3, 4 BHK", doors: 3300, poss: "2027-29", lat: 22.3320, lng: 73.2060 },
            { name: "Cube Smart Homes (Waghodia/Ajwa Belt)", bhk: "2, 3 BHK", doors: 1440, poss: "2026", lat: 22.3080, lng: 73.2380 },
            { name: "Madhuvan Group Sites (9 Sites across Baroda)", bhk: "2, 3, 4 BHK", doors: 7212, poss: "2026-29", lat: 22.3260, lng: 73.2120 }
          ],
          activities: [
            "Non-Hoarding Wholesale BTL (Nava Bazar / Lakkad Pitha): LED Glow Sign Boards, ACP Facades, Pole Kiosks & Auto Wraps",
            "Flex on Frame: Budget-friendly Flex-on-Frame along Sama–Savli & Ajwa–Waghodia construction sites",
            "Exhibitions: Godrej Home Living stall at Vadodara Property & Interior Expos"
          ]
        }
      ],
      nonHoardingZone: {
        area: "Nava Bazar / Lakkad Pitha / Mangal Bazar",
        formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Auto Wraps • Van Display",
        agencies: "Sujal Advertisers / Untitled Adv. / Red Fox Creative"
      },
      oohVendors: [
        { name: "Sujal Advertisers Pvt. Ltd.", corridors: "Alkapuri, Old Padra Rd, Vasna–Bhayli & VIP Rd", contact: "Direct Desk • +91 98250 08000 / +91 98790 08000", rateRange: "Tentative Hoarding: ₹55K–₹1.2L/mo (Alkapuri/OP Rd/Bhayli) | ₹35K–₹65K/mo (Sama/Ajwa)" },
        { name: "Chitra OOH (Vadodara Desk)", corridors: "Nizampura, Chhani, Sama–Savli & Citywide", contact: "Vadodara Desk • +91 98796 11064 / +91 70690 76264", rateRange: "Tentative Unipole/Billboard: ₹50K–₹1.1L/mo" },
        { name: "Shubindia Ad Works", corridors: "Old Padra Rd, Alkapuri & Expressway Hoardings", contact: "Direct Desk • +91 60019 19600", rateRange: "Tentative Pole Kiosk/BTL: ₹1.5K–₹3.5K/kiosk/mo" }
      ],
      pockets: [
        { name: "Bhayli–Sevasi", lat: 22.292, lng: 73.122, r: 5.0, opp: "Premium residential development", cScore: 20, tScore: 13, hScore: 8, mScore: 9 },
        { name: "Gotri–Vasna Road", lat: 22.308, lng: 73.146, r: 4.5, opp: "Established premium housing", cScore: 16, tScore: 14, hScore: 8, mScore: 9 },
        { name: "Kalali–Atladara", lat: 22.272, lng: 73.154, r: 4.5, opp: "Emerging residential demand", cScore: 17, tScore: 12, hScore: 9, mScore: 8 },
        { name: "Sama–Savli Road", lat: 22.344, lng: 73.210, r: 5.0, opp: "New residential & mixed-use development", cScore: 18, tScore: 12, hScore: 7, mScore: 8 },
        { name: "Ajwa–Waghodia Road", lat: 22.312, lng: 73.242, r: 5.5, opp: "Peripheral expansion", cScore: 15, tScore: 11, hScore: 7, mScore: 7 },
        { name: "75-metre Ring Road", lat: 22.285, lng: 73.235, r: 5.5, opp: "Future corridor evaluation", cScore: 16, tScore: 10, hScore: 6, mScore: 9 }
      ]
    },
    {
      rank: 5,
      id: "rajkot",
      name: "Rajkot",
      clusterIds: ["gj_saurashtra_kutch"],
      center: { lat: 22.2900, lng: 70.7850 },
      radiusKm: 18,
      zoom: 12,
      trafficNote: "Validate corridor vehicle counts via RMC traffic counts & Live Google Maps Traffic.",
      hardwareHubs: [
        { name: "80 Feet Road / Mota Mava / Kalawad Galleries", short: "Mota Mava Hub", lat: 22.2700, lng: 70.7620, desc: "Modern plywood, laminate, Digital Lock & Home Locker showroom belt" },
        { name: "Raiya Road & 150 Ft Ring Rd Retail Strip", short: "Raiya / 150 Ft Hub", lat: 22.3040, lng: 70.7720, desc: "West Rajkot residential & retail hardware supply corridor" },
        { name: "Gundawadi / Para Bazar / Gondal Rd Hub", short: "Gundawadi Hub", lat: 22.2935, lng: 70.8080, desc: "Rajkot's #1 wholesale architectural hardware, hinges & locks market" }
      ],
      constructionZones: [
        { name: "Kalawad Road – Mota Mava Belt", lat: 22.2700, lng: 70.7520, focus: "Affluent 3 & 4 BHK apartments & villas (Digital Locks + Home Lockers)" },
        { name: "Raiya Road – Madhapar – 150 Ft Ring North", lat: 22.3140, lng: 70.7600, focus: "Emerging residential expansion — high interior fit-out potential" },
        { name: "Mavdi – Gondal Road – 150 Ft Ring South", lat: 22.2620, lng: 70.7880, focus: "Volume residential & commercial trade growth" }
      ],
      roadJunctions: [
        { code: "J1", name: "Indira Circle (150 Ft Ring Rd)", lat: 22.2912, lng: 70.7765, target: "High-priority arterial OOH spine" },
        { code: "J2", name: "Kotecha Chowk (Kalawad Rd)", lat: 22.2882, lng: 70.7832, target: "Premium homebuyer & showroom route" },
        { code: "J3", name: "Gondal Road Chowkdi", lat: 22.2635, lng: 70.7995, target: "Trade & South residential entry" }
      ],
      triNodes: [
        {
          id: "rjk_t1",
          code: "PAGE R1 • CORRIDOR TRI-NODE 1",
          title: "South-West Premium Corridor: Kalawad Rd–Mota Mava ↔ Kalawad Road",
          center: { lat: 22.2760, lng: 70.7640 },
          zoom: 14,
          constructionBelt: { name: "C1: Kalawad Road – Mota Mava Luxury Belt", lat: 22.2680, lng: 70.7500, focus: "Rajkot's premier 3 & 4 BHK luxury housing & commercial corridor" },
          road: { name: "Kalawad Road (Kotecha Chowk → Mota Mava)", why: "Highest-income residential & showroom corridor in Saurashtra" },
          junctions: [
            { code: "J1", name: "Kotecha Chowk (Kalawad Rd)", lat: 22.2882, lng: 70.7832 },
            { code: "J2", name: "Crystal Mall / Kalawad Rd", lat: 22.2795, lng: 70.7662 },
            { code: "J3", name: "Mota Mava Cross Road", lat: 22.2665, lng: 70.7510 }
          ],
          hardwareHub: { name: "H1: Mota Mava & 80 Ft Road Hardware Galleries", short: "Mota Mava Hub", lat: 22.2710, lng: 70.7620, desc: "Premium architectural hardware, Digital Lock & Home Locker display zone" },
          bigSocieties: [
            { name: "Shyamal Shashwat (Mota Mava)", bhk: "4 BHK", doors: 2160, poss: "2029", lat: 22.2665, lng: 70.7512 },
            { name: "Shyamal Satva (Kalawad/Mota Mava)", bhk: "2, 3 BHK", doors: 1680, poss: "2026", lat: 22.2720, lng: 70.7560 },
            { name: "Kasturi Meridian (Shreeji Developers)", bhk: "3, 4 BHK", doors: 1485, poss: "2028", lat: 22.2750, lng: 70.7600 }
          ],
          activities: [
            "OOH Hoardings: Kotecha Chowk & Kalawad Rd Unipoles + Society Hoardings at Shyamal Satva (2026 handover)",
            "Sign Boards & Exterior Displays: LED Glow Sign + ACP Boards + Live Digital Lock & Home Locker display units",
            "Sponsored Events: Rajkot Architect & Interior Designer Spec-In Forum"
          ]
        },
        {
          id: "rjk_t2",
          code: "PAGE R2 • CORRIDOR TRI-NODE 2",
          title: "West Arterial Expansion: Raiya Rd–Madhapar ↔ 150 Feet Ring Road",
          center: { lat: 22.3040, lng: 70.7700 },
          zoom: 13,
          constructionBelt: { name: "C2: Raiya Road – Madhapar – 150 Ft Ring North Belt", lat: 22.3120, lng: 70.7580, focus: "Emerging residential expansion with high AS & Digital upgrade potential" },
          road: { name: "150 Feet Ring Road (Madhapar → Raiya → Indira Circle)", why: "Rajkot's #1 high-traffic spine connecting all West & North housing belts" },
          junctions: [
            { code: "J1", name: "Indira Circle (150 Ft Ring Rd)", lat: 22.2912, lng: 70.7765 },
            { code: "J2", name: "Raiya Circle (150 Ft Ring Rd)", lat: 22.3045, lng: 70.7745 },
            { code: "J3", name: "Madhapar Chowkdi", lat: 22.3265, lng: 70.7685 }
          ],
          hardwareHub: { name: "H2: Raiya Road & 150 Ft Ring Rd Hardware Strip", short: "Raiya / 150 Ft Hub", lat: 22.3040, lng: 70.7720, desc: "High-footfall retail hardware & modular kitchen counters" },
          bigSocieties: [
            { name: "Sharnam Saffron (Raiya/Madhapar)", bhk: "2, 3 BHK", doors: 1944, poss: "2027", lat: 22.3120, lng: 70.7600 },
            { name: "Sharnam Heights (Raiya/Madhapar)", bhk: "2, 3 BHK", doors: 1932, poss: "2027", lat: 22.3100, lng: 70.7620 },
            { name: "Satyam River View", bhk: "2, 3 BHK", doors: 1632, poss: "2028", lat: 22.3180, lng: 70.7680 }
          ],
          activities: [
            "OOH Hoardings: Indira Circle, Raiya Circle & Madhapar Chowk large billboards on 150 Ft Ring Road",
            "Van Display & Flex on Frame: Mobile Display Van at Sharnam Saffron & Sharnam Heights (2027 handovers) + Flex-on-Frame",
            "Sign Boards: LED Glow Sign & ACP Boards along Raiya Road hardware counters"
          ]
        },
        {
          id: "rjk_t3",
          code: "PAGE R3 • CORRIDOR TRI-NODE 3",
          title: "South Growth & Trade Belt: Mavdi–Gondal Rd ↔ Tagore–Gondal Road",
          center: { lat: 22.2780, lng: 70.7960 },
          zoom: 13,
          constructionBelt: { name: "C3: Mavdi – Gondal Road Residential & Commercial Belt", lat: 22.2580, lng: 70.7850, focus: "High-volume residential & commercial projects (Shilpan Arista — 2,328 doors)" },
          road: { name: "Race Course Ring – Tagore Rd – Gondal Road", why: "Connects established Race Course premium homes with Gundawadi & Gondal Rd trade" },
          junctions: [
            { code: "J1", name: "Race Course / Kisanpara Chowk", lat: 22.2975, lng: 70.7895 },
            { code: "J2", name: "Tagore Rd / Bhakti Nagar Circle", lat: 22.2815, lng: 70.8025 },
            { code: "J3", name: "Gondal Road Chowkdi", lat: 22.2635, lng: 70.7995 }
          ],
          hardwareHub: { name: "H3: Gundawadi / Para Bazar Wholesale Hardware Hub", short: "Gundawadi Hub", lat: 22.2935, lng: 70.8080, desc: "Saurashtra's #1 wholesale architectural hardware, hinge & lock market" },
          bigSocieties: [
            { name: "Shilpan Arista (Mavdi Bypass Rd)", bhk: "3 BHK", doors: 2328, poss: "2030", lat: 22.2562, lng: 70.7795 },
            { name: "Shyamal Shrushti (Mavdi/Gondal Belt)", bhk: "3, 4 BHK", doors: 1476, poss: "2031", lat: 22.2620, lng: 70.7860 }
          ],
          activities: [
            "Non-Hoarding Wholesale BTL (Gundawadi / Para Bazar): LED Glow Sign Boards, ACP Facades, Pole Kiosks & Auto Wraps",
            "Exhibitions: Godrej Home Living B2B/Trade Pavilion at EngiExpo Rajkot 2027 (Nov 21–24, 2027) & CREDAI Rajkot Property Shows",
            "Sponsored Events: GVLC Contractor & Dealer Meet for Saurashtra trade network"
          ]
        }
      ],
      nonHoardingZone: {
        area: "Gundawadi / Para Bazar / Bhakti Nagar",
        formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Auto Wraps • Van Display",
        agencies: "Mahira Adv. / Global Publicity / Chitra OOH"
      },
      oohVendors: [
        { name: "Chitra OOH (Rajkot Desk)", corridors: "150 Ft Ring Rd, Kalawad Rd & Citywide Unipoles", contact: "Valjibhai Dhadhal • +91 90999 05895", rateRange: "Tentative Hoarding: ₹45K–₹1.0L/mo (150 Ft Ring/Kalawad Rd) | ₹28K–₹55K/mo (Gondal Rd)" },
        { name: "Mahira Advertising (Rajkot)", corridors: "150 Ft Ring Rd, Mavdi Plot & Gondal Rd", contact: "Jaydeep Makwana • +91 84016 71668", rateRange: "Tentative Billboard/BTL: ₹35K–₹80K/mo" },
        { name: "Global Publicity (Rajkot)", corridors: "Limda Chowk, Tagore Rd & 150 Ft Ring Rd", contact: "Direct Desk • +91 98797 97140", rateRange: "Tentative Unipole/Kiosk: ₹30K–₹75K/mo" }
      ],
      pockets: [
        { name: "150 Feet Ring Road", lat: 22.282, lng: 70.778, r: 4.5, opp: "High-priority road evaluation", cScore: 18, tScore: 15, hScore: 8, mScore: 10 },
        { name: "Kalawad Road", lat: 22.280, lng: 70.768, r: 4.0, opp: "Premium Digital Locks, AS & Home Lockers", cScore: 18, tScore: 14, hScore: 8, mScore: 9 },
        { name: "Mota Mava", lat: 22.264, lng: 70.748, r: 4.5, opp: "Residential expansion", cScore: 19, tScore: 12, hScore: 8, mScore: 8 },
        { name: "Raiya Road", lat: 22.310, lng: 70.760, r: 4.5, opp: "Emerging residential demand", cScore: 17, tScore: 13, hScore: 8, mScore: 8 },
        { name: "Race Course Road", lat: 22.300, lng: 70.788, r: 3.5, opp: "Established premium audience", cScore: 12, tScore: 13, hScore: 7, mScore: 9 },
        { name: "Gondal Road", lat: 22.266, lng: 70.802, r: 4.5, opp: "Trade & commercial opportunity", cScore: 13, tScore: 13, hScore: 10, mScore: 7 }
      ]
    }
  ];

  // Active Scope (State or Custom Branch) Persistence
  function loadCustomBranches() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_BRANCHES);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) { return []; }
  }

  function saveCustomBranches(list) {
    try { localStorage.setItem(STORAGE_KEY_CUSTOM_BRANCHES, JSON.stringify(list || [])); } catch (_) {}
  }

  function loadActiveMktScope() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MKT_SCOPE);
      if (raw) {
        const obj = JSON.parse(raw);
        if (obj && obj.id && Array.isArray(obj.states) && obj.states.length) return obj;
      }
    } catch (_) {}
    return { type: "state", id: "Gujarat", name: "Gujarat", states: ["Gujarat"], customCities: [] };
  }

  function saveActiveMktScope(scope) {
    try { localStorage.setItem(STORAGE_KEY_MKT_SCOPE, JSON.stringify(scope)); } catch (_) {}
  }

  // Strict State / Multi-State Custom Branch GPS Boundary Checker
  function isInsideStateBbox(lat, lng, stateName) { if(stateName==="Gujarat")return Field113.inside(lat,lng);
    const st = PAN_INDIA_STATES[stateName];
    if (!st || !st.bbox) return false;
    const b = st.bbox;
    if (lat < b.minLat || lat > b.maxLat || lng < b.minLng || lng > b.maxLng) return false;
    if (b.excludeNwRaj && lat > 24.55 && lng < 71.95) return false;
    return true;
  }

  function isInsideScopeGps(lat, lng, scope) {
    const la = Number(lat || 0), ln = Number(lng || 0);
    if (!la || !ln) return false;
    const states = (scope && Array.isArray(scope.states) && scope.states.length) ? scope.states : ["Gujarat"];
    return states.some((st) => st==="Gujarat"?Field113.inside(la,ln):isInsideStateBbox(la, ln, st));
  }

  function getScopeGpsStats(profile, scope) {
    const pins = Array.isArray(profile && profile.groupedPins) ? profile.groupedPins : [];
    if (pins.length) {
      let totalPinScans = 0, inScopeScans = 0, bestPin = null;
      for (let i = 0; i < pins.length; i++) {
        const pt = pins[i];
        const cnt = Number(pt.count || 1);
        totalPinScans += cnt;
        if (isInsideScopeGps(pt.lat, pt.lng, scope)) {
          inScopeScans += cnt;
          if (!bestPin || cnt > (Number(bestPin.count) || 0)) bestPin = pt;
        }
      }
      return { hasGps: true, inScopeRatio: totalPinScans > 0 ? (inScopeScans / totalPinScans) : 0, bestPin };
    }
    const lat = Number((profile && (profile.latestLat || profile.primaryLat)) || 0);
    const lng = Number((profile && (profile.latestLng || profile.primaryLng)) || 0);
    if (lat && lng) {
      const ok = isInsideScopeGps(lat, lng, scope);
      return { hasGps: true, inScopeRatio: ok ? 1 : 0, bestPin: ok ? { lat, lng, count: 1 } : null };
    }
    return { hasGps: false, inScopeRatio: 0, bestPin: null };
  }

  // Build Metro Configurations for Active State or Custom Branch (Population-First Top 4 Cities, or Curated Gujarat 5)
  function getMetrosForScope(scope, agenciesData) {
    const isPureGujarat = scope && scope.states.length === 1 && scope.states[0] === "Gujarat" && (!scope.customCities || !scope.customCities.length);
    let baseList = [];
    if (isPureGujarat) {
      baseList = MARKETING_METRO_CONFIG.map((c) => JSON.parse(JSON.stringify(c)));
    } else {
      const customCitySet = new Set((scope.customCities || []).map((c) => String(c).trim().toLowerCase()).filter(Boolean));
      const pool = [];
      (scope.states || ["Gujarat"]).forEach((stName) => {
        if (stName === "Gujarat") {
          MARKETING_METRO_CONFIG.forEach((gc) => pool.push(JSON.parse(JSON.stringify(gc))));
        } else {
          const stCfg = PAN_INDIA_STATES[stName];
          if (stCfg && Array.isArray(stCfg.cities)) {
            stCfg.cities.forEach((c) => pool.push(JSON.parse(JSON.stringify(c))));
          }
        }
      });
      if (customCitySet.size > 0) {
        const picked = pool.filter((c) => customCitySet.has(c.name.toLowerCase()) || customCitySet.has(c.id.toLowerCase()));
        baseList = (picked.length ? picked : pool).slice(0, 5);
      } else {
        baseList = pool.slice(0, 4); // Population-First Top 4 Cities
      }
      baseList.forEach((c, idx) => {
        c.rank = idx + 1;
        c.zoom = c.zoom || 12;
        c.radiusKm = c.radiusKm || 22;
        c.trafficNote = c.trafficNote || `Validate ${c.name} corridor volumes via local traffic counts & Live Google Maps Traffic.`;
        c.hardwareHubs = c.hardwareHubs || [];
        c.constructionZones = c.constructionZones || [];
        c.roadJunctions = c.roadJunctions || [{ code: "J1", name: `${c.name} City Centre Junction`, lat: c.center.lat, lng: c.center.lng, target: "Core arterial evaluation" }];
        c.nonHoardingZone = c.nonHoardingZone || {
          area: (c.hardwareHubs[0] && c.hardwareHubs[0].name) || `${c.name} Core Wholesale Market`,
          formats: "LED Glow Sign & ACP Boards • Flex on Frame • Pole Kiosks • Auto Wraps • Van Display",
          agencies: "Upload Local Agencies Excel or use 1-Click Maps Search below"
        };
        c.oohVendors = c.oohVendors || [];
        c.pockets = c.pockets || [];
        c.isAutoPanIndia = !Array.isArray(c.triNodes) || !c.triNodes.length;
      });
    }

    // Merge user-uploaded Local OOH Agencies & Hardware Hubs (Tab 6 template)
    if (agenciesData) {
      baseList.forEach((c) => {
        const cname = c.name.toLowerCase();
        if (Array.isArray(agenciesData.agencies)) {
          const matchedAg = agenciesData.agencies.filter((a) => {
            const ac = String(a.city || "").toLowerCase();
            return ac && (cname.includes(ac) || ac.includes(cname) || cname.split(/[\s–—-]+/)[0] === ac.split(/[\s–—-]+/)[0]);
          });
          if (matchedAg.length) c.oohVendors = [...matchedAg, ...(c.oohVendors || [])].slice(0, 5);
        }
        c.verifiedUploadedHubs = [];
        if (Array.isArray(agenciesData.hubs)) {
          const matchedHubs = agenciesData.hubs.filter((h) => {
            const hc = String(h.city || "").toLowerCase();
            return hc && (cname.includes(hc) || hc.includes(cname)) && h.lat && h.lng;
          });
          if (matchedHubs.length) c.verifiedUploadedHubs = matchedHubs.slice(0, 8);
        }
      });
    }
    return baseList;
  }

  // ============================================================================
  // V9.6: LIVE GUJRERA + GVLC COMBINED ROAD PIN-DENSITY ENGINE
  //   - Exact Point-to-Polyline Corridor Math (850m Buffer around every Major Artery)
  //   - Ranks ALL Candidate Roads per City by: RERA Pin Density (>100Cr/50-100Cr/Total) + GVLC Scans
  //   - Automatically Highlights Top 4 Ranked Commute Roads in Classic Navy Dashed + Gold Outline
  //   - RED High-Scan Area Heatmap + Tiered GujRERA Pins (🔴 >100Cr, 🟢 50-100Cr, 🔹 <50Cr)
  // ============================================================================

  // Expanded Clean 2-Point Candidate Commuter Arteries per City (Zero Airport Cuts, Zero U-Turns!)
  const VERIFIED_ROAD_PATHS = {
    "ahmedabad": [
      { id: "ahm_club07", shortLabel: "Club O7 Rd (Shela–SP Ring)", name: "Club O7 Road → SP Ring Rd → Karnavati Club Rd (Shela Choke-Point)",
        points: [[23.0055, 72.4590], [23.0255, 72.4975]] },
      { id: "ahm_r1", shortLabel: "SG Highway", name: "SG Highway (Prahladnagar → Thaltej → Vaishnodevi Circle)",
        points: [[23.0085, 72.5025], [23.1120, 72.5390]] },
      { id: "ahm_r2", shortLabel: "SP Ring Rd West", name: "SP Ring Road West (Shela → South Bopal → Shilaj)",
        points: [[22.9990, 72.4675], [23.0585, 72.4810]] },
      { id: "ahm_sbr", shortLabel: "Sindhu Bhavan Rd (SBR)", name: "Sindhu Bhavan Road (SG Highway → SP Ring Rd)",
        points: [[23.0405, 72.5125], [23.0440, 72.4730]] },
      { id: "ahm_scicity", shortLabel: "Science City Rd", name: "Science City Road (Sola Overbridge → SP Ring Rd)",
        points: [[23.0685, 72.5255], [23.0765, 72.4920]] },
      { id: "ahm_gota", shortLabel: "Gota–Jagatpur–Zundal Rd", name: "Gota → Jagatpur → Vaishnodevi → Zundal Spine",
        points: [[23.0920, 72.5335], [23.1320, 72.5680]] },
      { id: "ahm_r3", shortLabel: "SP Ring East (Odhav–Nikol)", name: "East SP Ring Road (Vastral → Odhav → Nikol → Naroda)",
        points: [[23.0050, 72.6620], [23.0680, 72.6610]] },
      { id: "ahm_132", shortLabel: "132 Ft Ring Road", name: "132 Feet Ring Road (Shivranjani → Naranpura → Motera)",
        points: [[23.0235, 72.5315], [23.0950, 72.5920]] }
    ],
    "ahm_t1": { shortLabel: "R1: SG Highway & SBR", points: [[23.0268, 72.5076], [23.0980, 72.5355]] },
    "ahm_t2": { shortLabel: "Club O7 Rd → SP Ring Rd", points: [[23.0055, 72.4590], [23.0255, 72.4975]] },
    "ahm_t3": { shortLabel: "SP Ring East (Odhav–Nikol)", points: [[23.0120, 72.6640], [23.0660, 72.6615]] },

    "surat": [
      { id: "srt_r1", shortLabel: "VIP Road (Althan–Vesu)", name: "VIP Road (Althan Cross Rd → Vesu → Bharthana)",
        points: [[21.1538, 72.8050], [21.1388, 72.7665]] },
      { id: "srt_r2", shortLabel: "Dumas Rd (Pre-Airport)", name: "Dumas Road High-Traffic Stretch (Piplod / VR Mall → Magdalla)",
        points: [[21.1635, 72.7825], [21.1390, 72.7545]] },
      { id: "srt_pal", shortLabel: "Gaurav Path (Pal–Adajan)", name: "Gaurav Path / Pal – Adajan – Hazira Corridor",
        points: [[21.1920, 72.7960], [21.1865, 72.7620]] },
      { id: "srt_canal", shortLabel: "Vesu–Althan Canal Rd", name: "New City Light – Althan – Vesu Canal Road",
        points: [[21.1665, 72.8020], [21.1355, 72.7755]] },
      { id: "srt_r3", shortLabel: "Ring Rd–Varachha Rd", name: "Delhi Gate → Varachha Main Rd → Sarthana",
        points: [[21.1985, 72.8390], [21.2290, 72.8880]] },
      { id: "srt_mota", shortLabel: "Mota Varachha–Utran Rd", name: "Utran → Mota Varachha → Sudama Chowk Road",
        points: [[21.2285, 72.8510], [21.2420, 72.8895]] }
    ],
    "srt_t1": { shortLabel: "R1: VIP Road (Althan–Vesu)", points: [[21.1538, 72.8050], [21.1388, 72.7665]] },
    "srt_t2": { shortLabel: "R2: Dumas Rd (Piplod–Magdalla)", points: [[21.1630, 72.7815], [21.1390, 72.7545]] },
    "srt_t3": { shortLabel: "R3: Delhi Gate–Varachha Rd", points: [[21.1985, 72.8390], [21.2290, 72.8880]] },

    "gandhinagar": [
      { id: "gnr_r1", shortLabel: "Koba–PDPU–GIFT Rd", name: "Koba Circle → Raysan → PDPU Rd → GIFT City Entry",
        points: [[23.1510, 72.6435], [23.1618, 72.6815]] },
      { id: "gnr_r2", shortLabel: "SG Hwy North", name: "SG Highway North (Vaishnodevi → Shantigram → Sargasan)",
        points: [[23.1375, 72.5430], [23.1912, 72.6175]] },
      { id: "gnr_r3", shortLabel: "Kudasan–Sec 21 Spine", name: "Kudasan Cross Rd → Infocity → Sector 21",
        points: [[23.1852, 72.6328], [23.2255, 72.6478]] },
      { id: "gnr_rand", shortLabel: "Randesan–Raysan Rd", name: "Kudasan → Randesan → PDPU Road Link",
        points: [[23.1865, 72.6345], [23.1610, 72.6650]] }
    ],
    "gnr_t1": { shortLabel: "R1: Koba–PDPU–GIFT Rd", points: [[23.1510, 72.6435], [23.1618, 72.6815]] },
    "gnr_t2": { shortLabel: "R2: SG Highway North", points: [[23.1375, 72.5430], [23.1912, 72.6175]] },
    "gnr_t3": { shortLabel: "R3: Kudasan–Sec 21 Spine", points: [[23.1852, 72.6328], [23.2255, 72.6478]] },

    "vadodara": [
      { id: "brd_r1", shortLabel: "Vasna–Bhayli Main Rd", name: "Gotri → Vasna–Bhayli Main Rd → Sevasi",
        points: [[22.3095, 73.1465], [22.2885, 73.1205]] },
      { id: "brd_r2", shortLabel: "Old Padra–Atladara Rd", name: "Old Padra Rd → Akshar Chowk → Atladara → Kalali",
        points: [[22.2975, 73.1715], [22.2665, 73.1495]] },
      { id: "brd_r3", shortLabel: "Sama–Savli Road", name: "Amit Nagar Circle → Sama–Savli Commute Arterial",
        points: [[22.3235, 73.2042], [22.3525, 73.2145]] },
      { id: "brd_gotri", shortLabel: "Gotri–New Alkapuri Rd", name: "Gotri Road → New Alkapuri → Sevasi Canal",
        points: [[22.3185, 73.1615], [22.3135, 73.1245]] },
      { id: "brd_wagh", shortLabel: "Waghodia–Ajwa Ring Rd", name: "Waghodia Chowkdi → Ajwa Cross Road",
        points: [[22.2965, 73.2395], [22.3285, 73.2375]] }
    ],
    "brd_t1": { shortLabel: "R1: Vasna–Bhayli Main Rd", points: [[22.3095, 73.1465], [22.2885, 73.1205]] },
    "brd_t2": { shortLabel: "R2: Old Padra–Atladara Rd", points: [[22.2975, 73.1715], [22.2665, 73.1495]] },
    "brd_t3": { shortLabel: "R3: Sama–Savli Road", points: [[22.3235, 73.2042], [22.3525, 73.2145]] },

    "rajkot": [
      { id: "rjk_r1", shortLabel: "150 Ft Ring Road", name: "150 Feet Ring Road (Madhapar → Raiya → Indira Circle → Mavdi)",
        points: [[22.3260, 70.7685], [22.2580, 70.7835]] },
      { id: "rjk_r2", shortLabel: "Kalawad Road", name: "Kalawad Road (Kotecha Chowk → Crystal Mall → Mota Mava)",
        points: [[22.2882, 70.7832], [22.2665, 70.7510]] },
      { id: "rjk_raiya", shortLabel: "Raiya Rd–Ghanteshwar", name: "Raiya Circle → Raiya Village → Ghanteshwar",
        points: [[22.3045, 70.7745], [22.3245, 70.7440]] },
      { id: "rjk_r3", shortLabel: "Tagore–Gondal Rd", name: "Bhakti Nagar / Tagore Rd → Gondal Chowkdi",
        points: [[22.2925, 70.8015], [22.2625, 70.7995]] }
    ],
    "rjk_t1": { shortLabel: "R2: Kalawad Road", points: [[22.2882, 70.7832], [22.2665, 70.7510]] },
    "rjk_t2": { shortLabel: "R1: 150 Feet Ring Road", points: [[22.3260, 70.7685], [22.2810, 70.7780]] },
    "rjk_t3": { shortLabel: "R3: Tagore–Gondal Rd", points: [[22.2925, 70.8015], [22.2625, 70.7995]] }
  };

  // Airport Runway Exclusion Zones
  const AIRPORT_NOISE_ZONES = [
    { lat: 23.0734, lng: 72.6266, rKm: 1.05 },
    { lat: 22.3324, lng: 73.2225, rKm: 0.95 },
    { lat: 21.1141, lng: 72.7418, rKm: 1.15 },
    { lat: 22.3092, lng: 70.7795, rKm: 0.80 }
  ];

  // Fast Point-to-Segment & Point-to-Polyline perpendicular distance (km) using local equirectangular approximation
  function distPointToSegKm(lat, lng, lat1, lng1, lat2, lng2) {
    const cosLat = Math.cos((lat * Math.PI) / 180);
    const kx = 111.32 * cosLat;
    const ky = 110.574;
    const px = (lng - lng1) * kx, py = (lat - lat1) * ky;
    const dx = (lng2 - lng1) * kx, dy = (lat2 - lat1) * ky;
    const lenSq = dx * dx + dy * dy;
    let t = lenSq > 1e-9 ? ((px * dx + py * dy) / lenSq) : 0;
    t = Math.max(0, Math.min(1, t));
    const cx = t * dx - px, cy = t * dy - py;
    return Math.sqrt(cx * cx + cy * cy);
  }

  function distPointToPolylineKm(lat, lng, pts) {
    if (!pts || pts.length < 2) return 9999;
    let best = 9999;
    // Stride through dense OSRM polylines cleanly (every 2nd vertex when >40 pts) for blazing speed on 17k pins
    const step = 1;
    for (let i = 0; i < pts.length - 1; i += step) {
      const nxt = Math.min(pts.length - 1, i + step);
      const d = distPointToSegKm(lat, lng, pts[i][0], pts[i][1], pts[nxt][0], pts[nxt][1]);
      if (d < best) best = d;
    }
    return best;
  }

  // Road-network paths are candidates, never independently verified road names.
  // Only successful, sanity-checked responses are cached. No endpoint chord is drawn.
  const osrmRouteCache = new Map();
  const ROAD_ALIASES = {
    ahm_r1:['sg highway','s g highway','sarkhej gandhinagar','nh 147','nh147'], ahm_r2:['sp ring','s p ring','sardar patel ring'], ahm_r3:['sp ring','s p ring','sardar patel ring'], ahm_132:['132 feet','132 ft','132 foot'], ahm_club07:['club o7','club 07','karnavati club','sp ring','sardar patel ring'], ahm_sbr:['sindhu bhavan','sindhu bhawan'], ahm_scicity:['science city'], ahm_gota:['gota','jagatpur','zundal','vaishnodevi'],
    srt_r1:['vip road','v i p road','althan','vesu'],srt_r2:['dumas','magdalla','piplod'],srt_pal:['gaurav path','pal','adajan','hazira'],srt_canal:['canal','althan','vesu'],srt_r3:['varachha','delhi gate','ring road','sarthana'],srt_mota:['mota varachha','utran','sudama'],gnr_r1:['koba','pdpu','pdeu','gift','raysan'],gnr_r2:['sg highway','s g highway','sarkhej gandhinagar','nh 147','nh147','sargasan'],gnr_r3:['kudasan','infocity','sector 21'],gnr_rand:['randesan','raysan','pdpu','pdeu'],brd_r1:['vasna','bhayli','gotri','sevasi'],brd_r2:['old padra','atladara','akshar','kalali'],brd_r3:['sama','savli'],brd_gotri:['gotri','alkapuri','sevasi'],brd_wagh:['waghodia','waghodiya','ajwa','ring road'],rjk_r1:['150 feet','150 ft','150 foot','ring road'],rjk_r2:['kalawad','kalavad'],rjk_raiya:['raiya','ghanteshwar'],rjk_r3:['tagore','gondal','bhakti nagar']
  };
  const TRI_ROAD_IDS={ahm_t1:'ahm_r1',ahm_t2:'ahm_club07',ahm_t3:'ahm_r3',srt_t1:'srt_r1',srt_t2:'srt_r2',srt_t3:'srt_r3',gnr_t1:'gnr_r1',gnr_t2:'gnr_r2',gnr_t3:'gnr_r3',brd_t1:'brd_r1',brd_t2:'brd_r2',brd_t3:'brd_r3',rjk_t1:'rjk_r2',rjk_t2:'rjk_r1',rjk_t3:'rjk_r3'};
  const roadKey = rd => rd.id+'|'+rd.points.map(p=>p.map(x=>Number(x).toFixed(5)).join(',')).join('|');
  const roadStatus = rd => rd?.verifiedGeometry ? 'User-validated geometry' : rd?.networkGeometry ? (rd.nameMatch>=0.55?'Network path; name evidence, not verified':'Network path; named corridor unconfirmed') : 'Alignment unavailable; endpoint references only';
  function validateNetworkRoute(data, rd) {
    if(data?.code!=='Ok'||!Array.isArray(data.routes)||!Array.isArray(data.waypoints)||data.waypoints.length!==rd.points.length)return null;
    if(data.waypoints.some((w,i)=>!Array.isArray(w.location)||!w.location.slice(0,2).every(Number.isFinite)||haversineKm(rd.points[i][0],rd.points[i][1],w.location[1],w.location[0])>0.35))return null;
    const direct=rd.points.slice(1).reduce((v,p,i)=>v+haversineKm(rd.points[i][0],rd.points[i][1],p[0],p[1]),0);
    const aliases=ROAD_ALIASES[rd.id]||[];
    const norm=x=>String(x||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
    const candidates=[];
    for(const r of data.routes){
      const c=r.geometry?.coordinates;
      if(!Array.isArray(c)||c.length<2||c.length>30000||!c.every(v=>Array.isArray(v)&&Number.isFinite(v[0])&&Number.isFinite(v[1])&&Math.abs(v[0])<=180&&Math.abs(v[1])<=90))continue;
      const pts=c.map(v=>[v[1],v[0]]);
      if(haversineKm(...rd.points[0],...pts[0])>0.4||haversineKm(...rd.points.at(-1),...pts.at(-1))>0.4)continue;
      const length=pts.slice(1).reduce((v,p,i)=>v+haversineKm(...pts[i],...p),0);
      if(!Number.isFinite(r.distance)||r.distance<=0||length<direct*.8||length>direct*2.2+0.3||Math.abs(length-r.distance/1000)>Math.max(.15,length*.12))continue;
      const steps=(r.legs||[]).flatMap(l=>l.steps||[]);let named=0,match=0;
      for(const st of steps){const d=Number(st.distance)||0;const n=norm(st.name+' '+(st.ref||''));if(st.name||st.ref)named+=d;if(aliases.some(a=>n.includes(norm(a))))match+=d;}
      const nameMatch=Math.min(1,match/Math.max(1,r.distance));
      // Reject clearly different named paths; sparse naming stays explicitly provisional.
      if(aliases.length && named/r.distance>=.65 && nameMatch<.15)continue;
      candidates.push({points:pts,nameMatch,source:'OSRM / OpenStreetMap contributors',fetchedAt:Date.now()});
    }
    return candidates.sort((a,b)=>b.nameMatch-a.nameMatch)[0]||null;
  }
  async function snapRoadViaOsrm(rd) {
    const key=roadKey(rd);if(osrmRouteCache.has(key)&&Date.now()-osrmRouteCache.get(key).fetchedAt<30*86400000)return osrmRouteCache.get(key);
    const ctrl=new AbortController(),tmr=setTimeout(()=>ctrl.abort(),8500);
    try{
      const coords=rd.points.map(p=>`${Number(p[1]).toFixed(5)},${Number(p[0]).toFixed(5)}`).join(';');
      const radiuses=rd.points.map(()=>350).join(';');
      const resp=await fetch(`https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson&steps=true&alternatives=true&continue_straight=true&radiuses=${radiuses}`,{signal:ctrl.signal,credentials:'omit'});
      if(!resp.ok&&resp.status!==400)throw Error('OSRM HTTP '+resp.status);
      const result=validateNetworkRoute(await resp.json(),rd);
      if(result)osrmRouteCache.set(key,result);
      return result;
    }catch(_){return {networkError:true};}finally{clearTimeout(tmr);}
  }

  // Rank ALL Candidate Roads per Metro by Combining RERA Pin Density (Live GujRERA + Excel) & GVLC Scans!
  function rankRoadsByPinDensityForMetro(m) {
    const roads = m.cfg._allCandidateRoads || [];
    if (!roads.length) { m.rankedRoads = []; return; }
    const BUFFER_KM = 0.85; // 850m commuter catchment around the road

    const allReraPts = [];
    (m.liveGujReraPins || []).forEach((p) => allReraPts.push({ lat: p[0], lng: p[1], tier: Number(p[9])>0 ? (Number(p[9])>=100?3:Number(p[9])>=50?2:1) : 0 }));
    (m.reraPins || []).forEach((r) => {
      if (r.lat && r.lng) allReraPts.push({ lat: r.lat, lng: r.lng, tier: 0 });
    });

    const stats = roads.map((rd) => {
      const pts = rd.points || [];
      let reraTotal = 0, reraRed = 0, reraGreen = 0, reraBlue = 0, reraUnknown = 0;
      for (let i = 0; i < allReraPts.length; i++) {
        const rp = allReraPts[i];
        if (distPointToPolylineKm(rp.lat, rp.lng, pts) <= BUFFER_KM) {
          reraTotal++;
          if (rp.tier === 3) reraRed++;
          else if (rp.tier === 2) reraGreen++;
          else if(rp.tier===1) reraBlue++; else reraUnknown++;
        }
      }
      let gvlcCarp = 0, gvlcScans = 0;
      (m.areaZones || []).forEach((az) => {
        if (distPointToPolylineKm(az.lat, az.lng, pts) <= BUFFER_KM + 0.35) {
          gvlcCarp += az.carpenters || 0;
          gvlcScans += az.scans || 0;
        }
      });
      const reraWeighted = reraUnknown + reraBlue + reraGreen * 2 + reraRed * 3.5;
      return {
        ...rd,
        reraTotal, reraRed, reraGreen, reraBlue, reraUnknown, reraWeighted,
        gvlcCarp, gvlcScans,
        combinedScore: 0,
        verdict: ""
      };
    });

    const maxReraW = Math.max(10, ...stats.map((s) => s.reraWeighted));
    const maxScans = Math.max(50, ...stats.map((s) => s.gvlcScans));
    const hasAnyRera = allReraPts.length > 0;

    stats.forEach((s) => {
      const rScore = hasAnyRera ? Math.round(Math.min(50, Math.sqrt(s.reraWeighted / maxReraW) * 50)) : 0;
      const gScore = Math.round(Math.min(50, Math.sqrt(s.gvlcScans / maxScans) * 50));
      s.combinedScore = Math.min(100, rScore + gScore);
      if (s.reraTotal >= 15 && s.gvlcScans >= 80) s.verdict = "RERA and GVLC activity overlap";
      else if (s.reraTotal >= 15 && s.gvlcScans < 80) s.verdict = "RERA location concentration";
      else if (s.gvlcScans >= 100) s.verdict = "GVLC scan concentration";
      else s.verdict = "Limited observed activity";
    });

    stats.sort((a, b) => (b.combinedScore - a.combinedScore) || (b.reraWeighted - a.reraWeighted) || (b.gvlcScans - a.gvlcScans));
    stats.forEach((s, idx) => { s.rank = idx + 1; });
    m.rankedRoads = stats;
    // Highlight Top 4 Ranked Roads on the City Overview Map!
    m.cfg._resolvedRoads = stats.slice(0, 4).map((s, idx) => ({
      ...s,
      shortLabel: `#${idx + 1} ${s.shortLabel}`
    }));
  }

  async function resolveAllRealRoadsForMetros(metros, snapViaNetwork = true) {
    const roadMaster=await GVLC11.roadMaster();
    let cached={};try{cached=(await MasterDB.getMeta('gvlc11_network_roads_v1'))?.rows||{};}catch(_){}
    const jobs=[];
    function prepare(r){
      const original=r.points.map(p=>[...p]);r.referencePoints=original;
      const v=roadMaster.get(GVLC11.norm(r.id||r.shortLabel))||roadMaster.get(GVLC11.norm(r.name||r.shortLabel));
      if(v){r.points=v.points;r.verifiedGeometry=true;r.geometrySource=v.source;return r;}
      r.verifiedGeometry=false;r.networkGeometry=false;
      const k=roadKey(r),c=osrmRouteCache.get(k)||cached[k];
      if(c&&Array.isArray(c.points)&&c.points.length>=2&&Date.now()-c.fetchedAt<30*86400000){apply(r,c);return r;}
      if(snapViaNetwork&&ROAD_ALIASES[r.id]&&original.length>=2)jobs.push({r,k});
      return r;
    }
    function apply(r,c){r.points=c.points;r.networkGeometry=true;r.geometrySource=c.source;r.nameMatch=c.nameMatch;r.geometryFetchedAt=c.fetchedAt;}
    for(const m of metros){const cfg=m.cfg;
      const cityRoads=VERIFIED_ROAD_PATHS[cfg.id]?VERIFIED_ROAD_PATHS[cfg.id].map(r=>({...r,points:r.points.map(p=>[...p])})):(cfg.triNodes||[]).map((tn,i)=>({id:`${cfg.id}_auto_r${i+1}`,shortLabel:`Candidate corridor #${i+1}`,name:`Candidate corridor #${i+1}`,points:[[tn.center.lat,tn.center.lng],[cfg.center.lat,cfg.center.lng]]})).filter(r=>haversineKm(...r.points[0],...r.points[1])>1.2);
      cfg._allCandidateRoads=cityRoads.map(prepare);
    }
    // Sequential requests; stop early on repeated failures. Cached paths work offline.
    let failures=0,changed=false;
    for(const {r,k} of jobs){if(failures>=3)break;const c=await snapRoadViaOsrm(r);if(c?.networkError){failures++;}else{failures=0;if(c){apply(r,c);cached[k]=c;changed=true;}}if(failures<3)await new Promise(resolve=>setTimeout(resolve,300));}
    if(changed)try{await MasterDB.putMeta('gvlc11_network_roads_v1',{rows:cached});}catch(_){}
    for(const m of metros){const cfg=m.cfg;
      for(const tn of cfg.triNodes||[]){
        const preset=VERIFIED_ROAD_PATHS[tn.id],basePts=preset?preset.points.map(p=>[...p]):[[tn.center.lat,tn.center.lng],[cfg.center.lat,cfg.center.lng]];
        const label=preset?.shortLabel||tn.road?.shortLabel||'Candidate corridor';
        const exact=roadMaster.get(GVLC11.norm(tn.id));
        const shared=cfg._allCandidateRoads.find(r=>r.id===TRI_ROAD_IDS[tn.id]);
        tn._resolvedRoad=exact?{id:tn.id,points:exact.points,referencePoints:basePts,shortLabel:label,verifiedGeometry:true,geometrySource:exact.source}:shared?{...shared,shortLabel:label}:{id:tn.id,points:basePts,referencePoints:basePts,shortLabel:label,verifiedGeometry:false};
      }
      rankRoadsByPinDensityForMetro(m);
    }
  }

  // Web Mercator projection helpers — 1:1 Pixel-Locked Coordinate Box
  function mercX(lng, zoom) {
    return ((lng + 180) / 360) * Math.pow(2, zoom) * 256;
  }
  function mercY(lat, zoom) {
    const rad = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * Math.pow(2, zoom) * 256;
  }

  // Classic Navy Blue Dashed + Gold Outline + Navy Pill Font
  function buildClassicNavyRoadSvg(pts, shortLabel, W, H, thick = false, provisional = false) {
    if (!pts || pts.length < 2) return "";
    const str = pts.map((p) => `${p.x},${p.y}`).join(" ");
    const inViewPts = pts.filter((p) => p.x >= 45 && p.x <= W - 45 && p.y >= 24 && p.y <= H - 24);
    const mid = inViewPts.length ? inViewPts[Math.floor(inViewPts.length / 2)] : null;
    const lbl = shortLabel || "Commute Road";
    const pillW = Math.min(W-16, Math.max(50, lbl.length * 5.4 + 16));
    const ink=provisional?"#9a3412":"#1e3a8a";
    const lx = Math.max(pillW / 2 + 8, Math.min(W - pillW / 2 - 8, (mid?.x??0)));
    const ly = Math.max(18, Math.min(H - 18, (mid?.y??0) - 12));
    return `
      <polyline points="${str}" fill="none" stroke="#ffffff" stroke-width="${thick ? 15 : 13}" stroke-linecap="round" stroke-linejoin="round" opacity="0.92" />
      <polyline points="${str}" fill="none" stroke="#f59e0b" stroke-width="${thick ? 11 : 9}" stroke-linecap="round" stroke-linejoin="round" opacity="0.96" />
      <polyline points="${str}" fill="none" stroke="${ink}" stroke-width="${thick ? 5.2 : 4.6}" stroke-linecap="round" stroke-linejoin="round" opacity="0.95" />
      <polyline points="${str}" fill="none" stroke="#ffffff" stroke-width="${thick ? 1.8 : 1.4}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10,6" opacity="0.85" />
      ${mid ? `<g transform="translate(${lx}, ${ly})">
        <rect x="${-pillW / 2}" y="-10" width="${pillW}" height="19.5" rx="9.8" fill="${ink}" stroke="#ffffff" stroke-width="1.5" />
        <text x="0" y="3.2" text-anchor="middle" fill="#ffffff" font-size="8.8" font-weight="800" font-family="Segoe UI, Arial">${escapeXml(lbl)}</text>
      </g>` : ""}
    `;
  }

  function roadOverlay(rd,toPx,W,H,thick=false){
    if(!rd)return '';
    if(rd.verifiedGeometry||rd.networkGeometry)return buildClassicNavyRoadSvg(rd.points.map(p=>toPx(...p)),rd.shortLabel,W,H,thick,!rd.verifiedGeometry);
    const refs=rd.referencePoints||rd.points||[];
    return refs.map((p,i)=>{const q=toPx(...p);if(q.x<8||q.x>W-8||q.y<8||q.y>H-8)return '';return `<g><circle cx="${q.x}" cy="${q.y}" r="5" fill="#fff" stroke="#9a3412" stroke-width="2"/><text x="${q.x+7}" y="${q.y-5}" font-size="8" fill="#9a3412" stroke="#fff" stroke-width="2" paint-order="stroke" font-weight="700">${escapeXml((rd.shortLabel||'').match(/^#\d+/)?.[0]||'R')}</text><title>${escapeXml(rd.shortLabel)} — endpoint reference ${i+1}; not a road path</title></g>`;}).join('');
  }

  // RED High-Contrast Area/Pin-Code Heatmap + High-Intensity Crimson Core Dots
  function buildRedAreaHeatmapSvg(areaZones, toPx, W, H, isZoomed) {
    if (!areaZones || !areaZones.length) return "";
    const maxWeight = Math.max(8, ...areaZones.map((z) => z.weight || 1));
    const peakCarp = Math.max(2, ...areaZones.map((z) => z.carpenters || 1));
    const minCarp = peakCarp >= 8 ? 3 : (peakCarp >= 4 ? 2 : 1);
    const minShare = 0.14;

    const qualified = areaZones.filter((z) => {
      if ((z.carpenters || 1) < minCarp) return false;
      if ((z.weight || 0) / maxWeight < minShare) return false;
      const nearAir = AIRPORT_NOISE_ZONES.some((a) => haversineKm(z.lat, z.lng, a.lat, a.lng) <= a.rKm);
      if (nearAir && (z.carpenters || 0) < 12) return false;
      return true;
    }).slice(0, isZoomed ? 28 : 42);

    return qualified.map((z, idx) => {
      const p = toPx(z.lat, z.lng);
      if (p.x < -45 || p.x > W + 45 || p.y < -45 || p.y > H + 45) return "";
      const norm = Math.min(1, Math.sqrt((z.weight || 1) / maxWeight));
      let gradId = "redModGrad";
      let r = isZoomed ? Math.round(24 + norm * 22) : Math.round(18 + norm * 18);
      let op = 0.54;
      let coreDot = "";
      let labelPill = "";

      if (norm >= 0.58) {
        gradId = "redPeakGrad";
        r = isZoomed ? Math.round(36 + norm * 28) : Math.round(26 + norm * 22);
        op = 0.86;
        coreDot = `<circle cx="${p.x}" cy="${p.y}" r="5.2" fill="#991b1b" stroke="#ffffff" stroke-width="1.5" opacity="0.96" />`;
        if (idx < 4 && p.x > 42 && p.x < W - 42 && p.y > 24 && p.y < H - 24) {
          labelPill = `<g transform="translate(${p.x}, ${p.y - 14})">
            <rect x="-32" y="-7.5" width="64" height="15" rx="7.5" fill="rgba(153,27,27,0.92)" stroke="#ffffff" stroke-width="1" />
            <text x="0" y="2.6" text-anchor="middle" fill="#ffffff" font-size="7.4" font-weight="800" font-family="Segoe UI, Arial">${z.carpenters} Carp. Zone</text>
          </g>`;
        }
      } else if (norm >= 0.34) {
        gradId = "redHighGrad";
        r = isZoomed ? Math.round(30 + norm * 22) : Math.round(22 + norm * 18);
        op = 0.72;
        coreDot = `<circle cx="${p.x}" cy="${p.y}" r="3.4" fill="#dc2626" stroke="#ffffff" stroke-width="1.0" opacity="0.90" />`;
      }
      return `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="url(#${gradId})" opacity="${op}" />${coreDot}${labelPill}`;
    }).join("");
  }

  // Render Captured Live GujRERA Pins cleanly (smart sampling/prioritization so even 17,891 pins render instantaneously!)
  function buildLiveGujReraPinsSvg(livePins, toPx, W, H, isZoomed) {
    if (!livePins || !livePins.length) return "";
    const inView = [];
    for (let i = 0; i < livePins.length; i++) {
      const p = livePins[i]; // [lat, lng, tier, name]
      const px = toPx(p[0], p[1]);
      if (px.x >= 5 && px.x <= W - 5 && px.y >= 5 && px.y <= H - 5) {
        inView.push({ x: px.x, y: px.y, tier: p[2] || 1 });
      }
    }
    if (!inView.length) return "";
    // Prioritize >100 Cr (tier 3) and 50-100 Cr (tier 2), and subsample dense <50 Cr (tier 1) if > 250 in view
    const t3 = inView.filter((x) => x.tier === 3).slice(0, 140);
    const t2 = inView.filter((x) => x.tier === 2).slice(0, 140);
    const t1Raw = inView.filter((x) => x.tier === 1);
    const stride = t1Raw.length > 220 ? Math.ceil(t1Raw.length / 220) : 1;
    const t1 = [];
    for (let i = 0; i < t1Raw.length; i += stride) t1.push(t1Raw[i]);

    const r1 = isZoomed ? 3.2 : 2.3;
    const r2 = isZoomed ? 4.8 : 3.5;
    const r3 = isZoomed ? 6.0 : 4.6;

    return t1.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="${r1}" fill="#0284c7" stroke="#ffffff" stroke-width="0.7" opacity="0.72" />`).join("") +
      t2.map((p) => `<polygon points="${p.x},${p.y - r2} ${p.x + r2},${p.y} ${p.x},${p.y + r2} ${p.x - r2},${p.y}" fill="#16a34a" stroke="#ffffff" stroke-width="0.9" opacity="0.92" />`).join("") +
      t3.map((p) => `<polygon points="${p.x},${p.y - r3} ${p.x + r3},${p.y} ${p.x},${p.y + r3} ${p.x - r3},${p.y}" fill="#7c2d12" stroke="#fde047" stroke-width="1.2" opacity="0.96" />`).join("");
  }

  // Verified Hardware Layer ONLY (Activates ONLY when Bizom or Tab 6 uploaded)
  function buildVerifiedBlueShopsSvg(uploadedHubs, bizomClusters, toPx, W, H, isZoomed) {
    let out = "";
    (bizomClusters || []).slice(0, 40).forEach((bc) => {
      const p = toPx(bc.lat, bc.lng);
      if (p.x < -25 || p.x > W + 25 || p.y < -25 || p.y > H + 25) return;
      const r = isZoomed ? Math.min(44, 18 + bc.count * 3) : Math.min(30, 12 + bc.count * 2);
      out += `<circle cx="${p.x}" cy="${p.y}" r="${r}" fill="url(#blueShopZone)" opacity="0.72" />
              <circle cx="${p.x}" cy="${p.y}" r="3.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1" />`;
    });
    (uploadedHubs || []).forEach((h, idx) => {
      if (!h || !h.lat || !h.lng) return;
      const p = toPx(h.lat, h.lng);
      if (p.x < 12 || p.x > W - 12 || p.y < 12 || p.y > H - 12) return;
      const tag = h.short || h.name.slice(0, 18);
      const tw = Math.max(52, tag.length * 4.8 + 12);
      const txOff = (p.x + 12 + tw > W - 4) ? -(11 + tw) : 11;
      out += `
        <circle cx="${p.x}" cy="${p.y}" r="${isZoomed ? 36 : 24}" fill="url(#blueShopZone)" opacity="0.76" />
        <g transform="translate(${p.x}, ${p.y})">
          <circle cx="0" cy="0" r="8.5" fill="#1d4ed8" stroke="#ffffff" stroke-width="1.8" />
          <text x="0" y="3" text-anchor="middle" fill="#ffffff" font-size="8" font-weight="800" font-family="Segoe UI, Arial">H${idx + 1}</text>
          <rect x="${txOff}" y="-8" width="${tw}" height="16" rx="4" fill="rgba(29,78,216,0.92)" stroke="#ffffff" stroke-width="0.9" />
          <text x="${txOff + tw / 2}" y="2.5" text-anchor="middle" fill="#ffffff" font-size="7.8" font-weight="800" font-family="Segoe UI, Arial">${escapeXml(tag)}</text>
        </g>
      `;
    });
    return out;
  }

  const SHARED_MAP_DEFS = `
    <defs>
      <radialGradient id="redPeakGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#991b1b" stop-opacity="0.88" />
        <stop offset="38%" stop-color="#dc2626" stop-opacity="0.62" />
        <stop offset="72%" stop-color="#ef4444" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#fca5a5" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="redHighGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#dc2626" stop-opacity="0.72" />
        <stop offset="55%" stop-color="#f97316" stop-opacity="0.34" />
        <stop offset="100%" stop-color="#fed7aa" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="redModGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ef4444" stop-opacity="0.52" />
        <stop offset="60%" stop-color="#fb923c" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#ffedd5" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="blueShopZone" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#1d4ed8" stop-opacity="0.56" />
        <stop offset="55%" stop-color="#3b82f6" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#bfdbfe" stop-opacity="0" />
      </radialGradient>
    </defs>
  `;

  function buildCityHeatmapHtml(cityCfg, areaZones, reraPins, bizomClusters, liveGujReraPins) {
    const W = 540, H = 445, zoom = cityCfg.zoom || 12;
    const cx = mercX(cityCfg.center.lng, zoom);
    const cy = mercY(cityCfg.center.lat, zoom);
    const originX = cx - W / 2;
    const originY = cy - H / 2;

    const minTx = Math.floor(originX / 256);
    const maxTx = Math.floor((originX + W) / 256);
    const minTy = Math.floor(originY / 256);
    const maxTy = Math.floor((originY + H) / 256);

    let tilesHtml = "";
    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let ty = minTy; ty <= maxTy; ty++) {
        const left = Math.round(tx * 256 - originX);
        const top = Math.round(ty * 256 - originY);
        tilesHtml += `<img src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${tx}" style="position:absolute; left:${left}px; top:${top}px; width:256px; height:256px; opacity:0.96; pointer-events:none; display:block;" />`;
      }
    }

    const toPx = (lat, lng) => ({
      x: Math.round((mercX(lng, zoom) - originX) * 10) / 10,
      y: Math.round((mercY(lat, zoom) - originY) * 10) / 10
    });

    const hasVerifiedShops = (bizomClusters && bizomClusters.length > 0) || (cityCfg.verifiedUploadedHubs && cityCfg.verifiedUploadedHubs.length > 0);
    const hasLiveGr = liveGujReraPins && liveGujReraPins.length > 0;
    const redZonesSvg = buildRedAreaHeatmapSvg(areaZones, toPx, W, H, false);
    const liveGrSvg = hasLiveGr ? buildLiveGujReraPinsSvg(liveGujReraPins, toPx, W, H, false) : "";
    const blueShopsSvg = hasVerifiedShops ? buildVerifiedBlueShopsSvg(cityCfg.verifiedUploadedHubs, bizomClusters, toPx, W, H, false) : "";
    const navyRoadsSvg = (cityCfg._resolvedRoads || []).map((rd) => {
      return roadOverlay(rd,toPx,W,H,false);
    }).join("");

    const reraSvg = (reraPins || []).slice(0, 45).map((rp) => {
      const p = toPx(rp.lat, rp.lng);
      if (p.x < 8 || p.x > W - 8 || p.y < 8 || p.y > H - 8) return "";
      return `<polygon points="${p.x},${p.y - 5} ${p.x + 5},${p.y} ${p.x},${p.y + 5} ${p.x - 5},${p.y}" fill="#0f766e" stroke="#ffffff" stroke-width="1.1" opacity="0.92" />`;
    }).join("");

    const constSvg = [].map((c, idx) => {
      const p = toPx(c.lat, c.lng);
      if (p.x < 12 || p.x > W - 12 || p.y < 12 || p.y > H - 12) return "";
      return `
        <g transform="translate(${p.x}, ${p.y})">
          <rect x="-10" y="-9" width="20" height="18" rx="4" fill="#0f766e" stroke="#ffffff" stroke-width="1.6" />
          <text x="0" y="3" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800" font-family="Segoe UI, Arial">C${idx + 1}</text>
        </g>
      `;
    }).join("");

    const gmapsTrafficUrl = `https://www.google.com/maps/@${cityCfg.center.lat},${cityCfg.center.lng},12z/data=!5m1!1e1`;

    return `
      <div class="map-lock-frame" style="border:1.5px solid #e5d5df; border-radius:10px; overflow:hidden; background:#eef2f6; margin:4px 0; width:543px; min-width:543px;">
        <div style="position:relative; width:${W}px; height:${H}px; overflow:hidden; background:#f3f4f6;">
          ${tilesHtml}
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute; left:0; top:0; width:${W}px; height:${H}px; display:block;">
            ${SHARED_MAP_DEFS}
            ${redZonesSvg}
            ${liveGrSvg}
            ${blueShopsSvg}
            ${reraSvg}
            ${navyRoadsSvg}
            ${constSvg}
          </svg>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:5px; padding:5px 9px; background:#fdf9fb; border-top:1px solid #ead1e1; font-size:8.1px; color:#374151;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#991b1b; border:1px solid #fff; vertical-align:middle;"></span> <strong>Red:</strong> GVLC Scans</span>
            <span><strong style="color:#1e3a8a;">▬ #1–#4</strong> Validated path • <strong style="color:#9a3412">▬</strong> Network candidate • ○ Endpoint only</span>
            ${hasLiveGr ? `<span><strong>RERA Pins:</strong> <span style="color:#7c2d12;">◆>100Cr</span> <span style="color:#16a34a;">◆50-100Cr</span> <span style="color:#0284c7;">●&lt;50Cr</span></span>` : `<span><strong style="color:#0f766e;">■ C / ◆</strong> RERA</span>`}
          </div>
          <a href="${gmapsTrafficUrl}" target="_blank" rel="noopener" style="color:#1e3a8a; font-weight:800; text-decoration:none;">🗺️ External map ↗</a><span>Basemap: Esri World Street Map and contributors (when loaded) • Network paths: OSRM / © OpenStreetMap contributors, when available</span>
        </div>
      </div>
    `;
  }

  function buildZoomedTriNodeMapHtml(cityCfg, triNode, areaZones, reraPins, bizomClusters, liveGujReraPins) {
    const W = 540, H = 455, zoom = triNode.zoom || 13;
    const cx = mercX(triNode.center.lng, zoom);
    const cy = mercY(triNode.center.lat, zoom);
    const originX = cx - W / 2;
    const originY = cy - H / 2;

    const minTx = Math.floor(originX / 256);
    const maxTx = Math.floor((originX + W) / 256);
    const minTy = Math.floor(originY / 256);
    const maxTy = Math.floor((originY + H) / 256);

    let tilesHtml = "";
    for (let tx = minTx; tx <= maxTx; tx++) {
      for (let ty = minTy; ty <= maxTy; ty++) {
        const left = Math.round(tx * 256 - originX);
        const top = Math.round(ty * 256 - originY);
        tilesHtml += `<img src="https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${tx}" style="position:absolute; left:${left}px; top:${top}px; width:256px; height:256px; opacity:0.97; pointer-events:none; display:block;" />`;
      }
    }

    const toPx = (lat, lng) => ({
      x: Math.round((mercX(lng, zoom) - originX) * 10) / 10,
      y: Math.round((mercY(lat, zoom) - originY) * 10) / 10
    });

    const hasVerifiedShops = (bizomClusters && bizomClusters.length > 0) || (cityCfg.verifiedUploadedHubs && cityCfg.verifiedUploadedHubs.length > 0);
    const hasLiveGr = liveGujReraPins && liveGujReraPins.length > 0;
    const redZonesSvg = buildRedAreaHeatmapSvg(areaZones, toPx, W, H, true);
    const liveGrSvg = hasLiveGr ? buildLiveGujReraPinsSvg(liveGujReraPins, toPx, W, H, true) : "";
    const blueShopsSvg = hasVerifiedShops ? buildVerifiedBlueShopsSvg(cityCfg.verifiedUploadedHubs, bizomClusters, toPx, W, H, true) : "";

    const navyRoadSvg=roadOverlay(triNode._resolvedRoad,toPx,W,H,true);

    const allSocs = [...(reraPins || [])];
    const seenSoc = new Set();
    const socSvg = allSocs.map((s) => {
      if (!s.lat || !s.lng) return "";
      const k = `${Number(s.lat).toFixed(3)},${Number(s.lng).toFixed(3)}`;
      if (seenSoc.has(k)) return "";
      seenSoc.add(k);
      const p = toPx(s.lat, s.lng);
      if (p.x < 10 || p.x > W - 10 || p.y < 10 || p.y > H - 10) return "";
      return `<polygon points="${p.x},${p.y - 5.5} ${p.x + 5.5},${p.y} ${p.x},${p.y + 5.5} ${p.x - 5.5},${p.y}" fill="#0f766e" stroke="#ffffff" stroke-width="1.3" />`;
    }).join("");

    let constSvg = "";
    if (triNode.constructionBelt && triNode.constructionBelt.lat && triNode.constructionBelt.lng) {
      const cp = toPx(triNode.constructionBelt.lat, triNode.constructionBelt.lng);
      if (cp.x >= -15 && cp.x <= W + 15 && cp.y >= -15 && cp.y <= H + 15) {
        const cxC = Math.max(16, Math.min(W - 118, cp.x));
        const cyC = Math.max(16, Math.min(H - 16, cp.y));
        constSvg = `
          <g transform="translate(${cxC}, ${cyC})">
            <rect x="-10" y="-9" width="20" height="18" rx="4" fill="#0f766e" stroke="#ffffff" stroke-width="1.7" />
            <text x="0" y="3" text-anchor="middle" fill="#ffffff" font-size="8.8" font-weight="800" font-family="Segoe UI, Arial">C</text>
            <rect x="12" y="-8.5" width="96" height="17" rx="4" fill="rgba(15,118,110,0.92)" stroke="#ffffff" stroke-width="0.9" />
            <text x="60" y="2.8" text-anchor="middle" fill="#ffffff" font-size="7.6" font-weight="800" font-family="Segoe UI, Arial">CONSTRUCTION BELT</text>
          </g>
        `;
      }
    }

    const gmapsTrafficUrl = `https://www.google.com/maps/@${triNode.center.lat},${triNode.center.lng},${zoom}z/data=!5m1!1e1`;

    return `
      <div class="map-lock-frame" style="border:1.5px solid #e5d5df; border-radius:10px; overflow:hidden; background:#eef2f6; margin:4px 0; width:543px; min-width:543px;">
        <div style="position:relative; width:${W}px; height:${H}px; overflow:hidden; background:#f3f4f6;">
          ${tilesHtml}
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="position:absolute; left:0; top:0; width:${W}px; height:${H}px; display:block;">
            ${SHARED_MAP_DEFS}
            ${redZonesSvg}
            ${liveGrSvg}
            ${blueShopsSvg}
            ${socSvg}
            ${navyRoadSvg}
            ${constSvg}
          </svg>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:5px; padding:5px 9px; background:#fdf9fb; border-top:1px solid #ead1e1; font-size:8.1px; color:#374151;">
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span><span style="display:inline-block; width:10px; height:10px; border-radius:50%; background:#991b1b; border:1px solid #fff; vertical-align:middle;"></span> <strong>Red:</strong> GVLC Scans</span>
            <span><strong style="color:#1e3a8a;">▬ R</strong> Validated • <strong style="color:#9a3412">▬</strong> Network candidate • ○ Endpoint only</span>
            ${hasLiveGr ? `<span><span style="color:#7c2d12;">◆>100Cr</span> <span style="color:#16a34a;">◆50-100Cr</span> <span style="color:#0284c7;">●&lt;50Cr</span></span>` : `<span><strong style="color:#0f766e;">■ C / ◆</strong> RERA</span>`}
          </div>
          <a href="${gmapsTrafficUrl}" target="_blank" rel="noopener" style="color:#1e3a8a; font-weight:800; text-decoration:none;">🗺️ External map (${zoom}x) ↗</a><span>Basemap: Esri and contributors • Network paths: OSRM / © OpenStreetMap contributors (when available)</span>
        </div>
      </div>
    `;
  }

  function buildAutoPanIndiaTriNodes(m) {
    const cfg = m.cfg;
    const candidates = [
      ...(m.areaZones || []).map((z) => ({ lat: z.lat, lng: z.lng, score: z.weight * 10, src: `High-Scan Locality (${z.carpenters} Carp.)` })),
      ...(m.reraPins || []).map((r) => ({ lat: r.lat, lng: r.lng, score: (r.doors || 500) / 50, src: "RERA Construction Belt" }))
    ].sort((a, b) => b.score - a.score);

    const chosen = [];
    for (let i = 0; i < candidates.length && chosen.length < 3; i++) {
      const c = candidates[i];
      if (!chosen.some((x) => haversineKm(x.lat, x.lng, c.lat, c.lng) < 3.2)) chosen.push(c);
    }
    const fallbackOffsets = [
      { dLat: 0.035, dLng: -0.035, lbl: "North-West Growth Pocket" },
      { dLat: -0.035, dLng: 0.035, lbl: "South-East Residential Belt" },
      { dLat: 0.000, dLng: 0.000, lbl: "Central High-Activity Core" }
    ];
    while (chosen.length < 3) {
      const fb = fallbackOffsets[chosen.length];
      chosen.push({ lat: cfg.center.lat + fb.dLat, lng: cfg.center.lng + fb.dLng, score: 0, src: fb.lbl });
    }

    const prefix = cfg.name.slice(0, 2).toUpperCase();
    return chosen.map((pt, idx) => {
      const nearSocs = (m.reraPins || [])
        .filter((rp) => haversineKm(rp.lat, rp.lng, pt.lat, pt.lng) <= 4.5)
        .sort((a, b) => (b.doors || 0) - (a.doors || 0))
        .slice(0, 4)
        .map((r) => ({ name: r.site || "Upcoming RERA Site", bhk: r.bhk || "3 BHK", doors: r.doors || 0, poss: r.poss || "2026-28", lat: r.lat, lng: r.lng }));

      return {
        id: `${cfg.id}_auto_${idx + 1}`,
        code: `PAGE ${prefix}${idx + 1} • DEMAND CORRIDOR #${idx + 1}`,
        title: `${cfg.name} Demand Zone #${idx + 1} (${pt.src}) ↔ Main Commute Artery`,
        center: { lat: Number(pt.lat.toFixed(4)), lng: Number(pt.lng.toFixed(4)) },
        zoom: 13,
        constructionBelt: { name: `C${idx + 1}: ${pt.src}`, lat: pt.lat, lng: pt.lng, focus: "Auto-detected locality concentration from live GVLC scans & RERA" },
        road: { name: `Primary Commute Road connecting ${pt.src} to ${cfg.name} Core`, shortLabel: `R${idx + 1}: Commute Rd`, why: "Real road snapped automatically along daily commuter flow" },
        junctions: [
          { code: "J1", name: `Demand Locality Approach`, lat: pt.lat, lng: pt.lng },
          { code: "J2", name: `Mid-Corridor Hoarding Point`, lat: (pt.lat + cfg.center.lat) / 2, lng: (pt.lng + cfg.center.lng) / 2 }
        ],
        bigSocieties: nearSocs,
        activities: [
          "Touchpoint 1 (Red Zone): Society Gate Hoardings, Hyperlocal Digital Ads, Van Display & Contractor Meets",
          "Touchpoint 2 (Navy Commute Road): Arterial Unipoles & Hoardings along residents' daily commute stretch",
          "Touchpoint 3 (Retail Counters): LED/ACP Facade Boards & Small Exterior Displays at verified Bizom/dealer counters"
        ]
      };
    });
  }


  async function computeMarketingBlueprint() {
    const activeScope = loadActiveMktScope();
    const reraData = await loadReraData();
    const bizomData = await loadBizomData();
    const openRetail = (await MasterDB.getMeta("gvlc11_open_retail"))?.rows || [];
    const agenciesData = await loadAgenciesData();
    const liveGujReraData = await loadLiveGujReraData();
    const zones = loadZones();
    const profiles = await MasterDB.getAllScanProfiles();const marketingMembers=await MasterDB.getAllMembers();if(profiles.some(p=>!p.rows113))throw Error("Re-import original Scan Sales Excel in v11.3 before Marketing export.");
    const scanInfo = await MasterDB.getScanProfilesInfo();
    const primaryData = await getPrimarySalesData();

    const isPureGujarat = activeScope.states.length === 1 && activeScope.states[0] === "Gujarat";
    const metroConfigs = getMetrosForScope(activeScope, agenciesData);

    const classifyMktSeg = (segName) => {
      const s = String(segName || "").toLowerCase();
      if (s.includes("digital")) return "digital";
      if (s.includes("kitchen")) return "kitchen";
      if (s.includes("furniture fitting") || s.includes("channel") || s.includes("hinge") || s.includes("drawer") || s.includes("arch")) return "furniture";
      if (s.includes("lock") || s.includes("rim") || s.includes("mortise") || s.includes("cylindrical") || s.includes("door")) return "locks";
      return "other";
    };

    const metros = metroConfigs.map((cfg) => ({
      cfg,
      activeCarpenters: 0,
      totalScans: 0,
      totalMrp: 0,
      furnitureMrp: 0, furnitureScans: 0,
      kitchenMrp: 0, kitchenScans: 0,
      digitalMrp: 0, digitalScans: 0,
      locksMrp: 0, locksScans: 0,
      areaGrid: new Map(),
      reraSites: 0, reraDoors: 0, rera2627Doors: 0, reraPremDoors: 0, reraTopBuilders: [], reraPins: [],
      liveGujReraPins: [], liveGujReraRed: 0, liveGujReraGreen: 0, rankedRoads: [],
      bizomCount: 0, bizomGrid: new Map(),
      pocketStats: (cfg.pockets || []).map((pk) => ({
        name: pk.name, lat: pk.lat, lng: pk.lng, r: pk.r,
        opp: pk.opp || "",
        cScore: pk.cScore || 14, tScore: pk.tScore || 12, hScore: pk.hScore || 8, mScore: pk.mScore || 8,
        carpenters: 0, scans: 0, recentScans: 0, totalMrp: 0,
        furnitureMrp: 0, kitchenMrp: 0, digitalMrp: 0, locksMrp: 0,
        oppScore: 0, scoreTier: "Tier 2"
      }))
    }));

    const clusterSummaries = [];
    if (isPureGujarat) {
      for (let i = 0; i < zones.length; i++) {
        const zData = await computeZoneAnalytics(zones[i].id,{profiles,members:marketingMembers});
        const digRow = zData.lobRows.find((r) => r.lob === "Digital") || { primL: 0, tertL: 0, penPct: 0 };
        const asRow = zData.lobRows.find((r) => r.lob === "AS") || { primL: 0, tertL: 0, penPct: 0 };
        const lockRow = zData.lobRows.find((r) => r.lob === "Lock") || { primL: 0, tertL: 0, penPct: 0 };
        const totalTertL = zData.totalBasicL || 0;
        const digShare = totalTertL > 0 ? Math.round((digRow.tertL / totalTertL) * 1000) / 10 : 0;
        const asShare = totalTertL > 0 ? Math.round((asRow.tertL / totalTertL) * 1000) / 10 : 0;

        let quadrant = "⏸️ Limited scan coverage", action = "Retail presence context", tone = "#6b7280";
        if (zData.totalScans >= 250 && (digShare < 8 || asShare < 35)) {
          quadrant = "🔥 Product mix opportunity";
          action = "Hoardings + Geo-Fenced Ads for Digital Locks & AS";
          tone = "#dc2626";
        } else if (digShare >= 8 && asShare >= 35) {
          quadrant = "🛡️ Higher premium mix";
          action = "Premium OOH Unipoles + Showroom Experience Branding";
          tone = "#0f766e";
        } else if (false && zData.primaryTotalL > 30 && zData.totalBasicL / Math.max(1, zData.primaryTotalL) < 0.15) { // Disabled until matching source periods can be verified
          quadrant = "⚠️ BTL Pull First (No OOH)";
          action = "LED/ACP Dealer Boards + In-Shop Displays + GVLC Meets";
          tone = "#d97706";
        }

        clusterSummaries.push({
          zoneName: zData.zone.name,
          primaryTotalL: zData.primaryTotalL,
          totalBasicL: zData.totalBasicL,
          asBasicL: asRow.tertL,
          lockBasicL: lockRow.tertL,
          digBasicL: digRow.tertL,
          digShare, asShare,
          topTowns: zData.cityBreakdown.slice(0, 3).map((c) => c.name),
          crossSellTowns: (zData.crossSellTowns || []).slice(0, 2).map((t) => t.name),
          quadrant, action, tone
        });
      }
    }

    let stateTotalMrp = 0, stateFurnMrp = 0, stateKitchMrp = 0, stateDigMrp = 0, stateLockMrp = 0, stateActive = 0;

    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      const scopeStats = getScopeGpsStats(p, activeScope);
      if (!scopeStats.hasGps || scopeStats.inScopeRatio <= 0) continue;

      const useExactGj = Boolean(isPureGujarat && p.gjExactTracked);
      const ratio = useExactGj ? 1 : scopeStats.inScopeRatio;
      if (useExactGj && (Number(p.gjTotalScans) || 0) <= 0) continue;

      const pMrp = useExactGj ? (Number(p.gjTotalSellingPrice) || 0) : ((Number(p.totalSellingPrice) || 0) * ratio);
      const pScans = useExactGj ? (Number(p.gjTotalScans) || 0) : Math.round((Number(p.totalScans) || 0) * ratio);
      const segs = (useExactGj && Array.isArray(p.gjSegmentBreakdown)) ? p.gjSegmentBreakdown : (Array.isArray(p.segmentBreakdown) ? p.segmentBreakdown : []);

      let fMrp = 0, fSc = 0, kMrp = 0, kSc = 0, dMrp = 0, dSc = 0, lMrp = 0, lSc = 0;
      segs.forEach((s) => {
        const cat = classifyMktSeg(s.segment || s.name);
        const sMrp = Number(s.mrp || 0) * (useExactGj ? 1 : ratio);
        const sCnt = Math.round(Number(s.scans || s.count || 0) * (useExactGj ? 1 : ratio));
        if (cat === "furniture") { fMrp += sMrp; fSc += sCnt; }
        else if (cat === "kitchen") { kMrp += sMrp; kSc += sCnt; }
        else if (cat === "digital") { dMrp += sMrp; dSc += sCnt; }
        else if (cat === "locks") { lMrp += sMrp; lSc += sCnt; }
      });

      stateActive++;
      stateTotalMrp += pMrp;
      stateFurnMrp += fMrp;
      stateKitchMrp += kMrp;
      stateDigMrp += dMrp;
      stateLockMrp += lMrp;

      const carpKey=p.membershipId||p.mobile||`c_${i}`;
      const pins=(p.groupedPins||[]).filter(pt=>isInsideScopeGps(pt.lat,pt.lng,activeScope)&&Number(pt.count)>0);
      const denom=pins.reduce((n,pt)=>n+Number(pt.count),0);
      const exact=pins.length>0&&pins.every(pt=>Number.isFinite(pt.mrp));
      const seenMetro=new Set(),seenPocket=new Set();
      for(const pt of pins){
        const lat=Number(pt.lat),lng=Number(pt.lng),w=Number(pt.count),fraction=denom?w/denom:0;
        let bestMetro=null,bestMDist=Infinity;
        for(const m of metros){const d=haversineKm(lat,lng,m.cfg.center.lat,m.cfg.center.lng);if(d<=m.cfg.radiusKm&&d<bestMDist){bestMetro=m;bestMDist=d;}}
        if(!bestMetro)continue;
        const localMrp=exact?pt.mrp:pMrp*fraction;
        const localCats={furniture:[0,0],kitchen:[0,0],digital:[0,0],locks:[0,0]};
        if(exact){for(const [seg,x] of Object.entries(pt.segments||{})){const c=classifyMktSeg(seg);if(localCats[c]){localCats[c][0]+=Number(x.mrp||0);localCats[c][1]+=Number(x.scans||0);}}}
        else{localCats.furniture=[fMrp*fraction,fSc*fraction];localCats.kitchen=[kMrp*fraction,kSc*fraction];localCats.digital=[dMrp*fraction,dSc*fraction];localCats.locks=[lMrp*fraction,lSc*fraction];}
        if(!seenMetro.has(bestMetro)){bestMetro.activeCarpenters++;seenMetro.add(bestMetro);}
        bestMetro.totalScans+=w;bestMetro.totalMrp+=localMrp;
        if(!exact)bestMetro.estimatedSiteMrp=(bestMetro.estimatedSiteMrp||0)+localMrp;
        for(const [cat,[value,count]] of Object.entries(localCats)){bestMetro[cat+"Mrp"]+=value;bestMetro[cat+"Scans"]+=count;}
        const aKey=`${(Math.round(lat*85)/85).toFixed(4)},${(Math.round(lng*85)/85).toFixed(4)}`;
        let cell=bestMetro.areaGrid.get(aKey);if(!cell){cell={sumLat:0,sumLng:0,weight:0,scans:0,carpSet:new Set()};bestMetro.areaGrid.set(aKey,cell);}
        cell.sumLat+=lat*w;cell.sumLng+=lng*w;cell.weight+=w;cell.scans+=w;cell.carpSet.add(carpKey);
        let pk=null,dist=Infinity;for(const x of bestMetro.pocketStats){const d=haversineKm(lat,lng,x.lat,x.lng);if(d<=x.r&&d<dist){dist=d;pk=x;}}
        if(pk){if(!seenPocket.has(pk)){pk.carpenters++;seenPocket.add(pk);}pk.scans+=w;pk.totalMrp+=localMrp;
          for(const [cat,[value]] of Object.entries(localCats))pk[cat+"Mrp"]+=value;
          // Only actual dated GPS scans contribute to local momentum. Legacy profile recency is not location-level evidence.
          if(exact&&Number(pt.datedScans)>0){pk.datedScans=(pk.datedScans||0)+pt.datedScans;pk.recentScans+=Number(pt.recentScans||0);}
        }
      }
    }

    metros.forEach((m) => {
      m.totalBasicL = Math.round(((m.totalMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;
      m.furnitureBasicL = Math.round(((m.furnitureMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;
      m.kitchenBasicL = Math.round(((m.kitchenMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;
      m.digitalBasicL = Math.round(((m.digitalMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;
      m.locksBasicL = Math.round(((m.locksMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100;

      m.areaZones = Array.from(m.areaGrid.values())
        .map((c) => ({ lat: c.sumLat / c.weight, lng: c.sumLng / c.weight, weight: c.weight, scans: c.scans, carpenters: c.carpSet.size }))
        .sort((a, b) => b.weight - a.weight);

      if (reraData && Array.isArray(reraData.projects)) {
        const cityAliases = m.cfg.id === "vadodara" ? ["vadodara", "baroda"]
          : (m.cfg.id === "gandhinagar" ? ["gandhinagar", "gift city"]
            : (m.cfg.id === "bengaluru" ? ["bengaluru", "bangalore"]
              : (m.cfg.id === "gurugram" || m.cfg.id === "gurugram_hr" ? ["gurugram", "gurgaon"]
                : [m.cfg.id, m.cfg.name.toLowerCase().split(/[\s–—-]+/)[0]])));
        const builderMap = new Map();
        reraData.projects.forEach((rp) => {
          const rc = String(rp.city || "").toLowerCase();
          const inCityByName = cityAliases.some((a) => a && rc.includes(a));
          const inCityByGps = (rp.lat && rp.lng && haversineKm(rp.lat, rp.lng, m.cfg.center.lat, m.cfg.center.lng) <= m.cfg.radiusKm);
          if (!inCityByName && !inCityByGps) return;
          m.reraSites++;
          m.reraDoors += (rp.doors || 0);
          if (rp.is2627) m.rera2627Doors += (rp.doors || 0);
          if (rp.isPrem) m.reraPremDoors += (rp.doors || 0);
          if (rp.group) builderMap.set(rp.group, (builderMap.get(rp.group) || 0) + (rp.doors || 0));
          if (rp.lat && rp.lng) {
            m.reraPins.push({ lat: rp.lat, lng: rp.lng, doors: rp.doors || 0, site: rp.site, bhk: rp.bhk, poss: rp.poss, is2627: rp.is2627 });
            m.pocketStats.forEach((pk) => {
              const dKm = haversineKm(rp.lat, rp.lng, pk.lat, pk.lng);
              if (dKm <= (pk.r || 5) + 1.5) pk.reraDoors = (pk.reraDoors || 0) + (rp.doors || 0) * (rp.is2627 ? 1.5 : 1.0);
            });
          }
        });
        m.reraTopBuilders = Array.from(builderMap.entries())
          .sort((a, b) => b[1] - a[1]).slice(0, 3)
          .map(([name, doors]) => `${name} (${doors.toLocaleString("en-IN")} doors)`);
      }

      if (liveGujReraData && Array.isArray(liveGujReraData.pins) && liveGujReraData.pins.length) {
        for (let gi = 0; gi < liveGujReraData.pins.length; gi++) {
          const gp = liveGujReraData.pins[gi];
          if (haversineKm(gp[0], gp[1], m.cfg.center.lat, m.cfg.center.lng) <= m.cfg.radiusKm) {
            m.liveGujReraPins.push(gp);
            if (gp[2] === 3) m.liveGujReraRed++;
            else if (gp[2] === 2) m.liveGujReraGreen++;
          }
        }
      }

            if (bizomData && Array.isArray(bizomData.retailers)) {
        bizomData.retailers.forEach((br) => {
          if (br.lat && br.lng && haversineKm(br.lat, br.lng, m.cfg.center.lat, m.cfg.center.lng) <= m.cfg.radiusKm) {
            m.bizomCount++;
            const bKey = `${(Math.round(br.lat * 100) / 100).toFixed(2)},${(Math.round(br.lng * 100) / 100).toFixed(2)}`;
            const bc = m.bizomGrid.get(bKey) || { sumLat: 0, sumLng: 0, count: 0 };
            bc.sumLat += br.lat; bc.sumLng += br.lng; bc.count++;
            m.bizomGrid.set(bKey, bc);
          }
        });
      }
      m.openRetailCount=0;
      for(const br of openRetail){if(haversineKm(br.lat,br.lng,m.cfg.center.lat,m.cfg.center.lng)>m.cfg.radiusKm)continue;m.openRetailCount++;const k=`${(Math.round(br.lat*100)/100).toFixed(2)},${(Math.round(br.lng*100)/100).toFixed(2)}`;const bc=m.bizomGrid.get(k)||{sumLat:0,sumLng:0,count:0};bc.sumLat+=br.lat;bc.sumLng+=br.lng;bc.count++;m.bizomGrid.set(k,bc);}
      m.bizomClusters = Array.from(m.bizomGrid.values())
        .map((c) => ({ lat: c.sumLat / c.count, lng: c.sumLng / c.count, count: c.count }))
        .sort((a, b) => b.count - a.count);

      if (m.cfg.isAutoPanIndia || !m.cfg.triNodes || !m.cfg.triNodes.length) {
        m.cfg.triNodes = buildAutoPanIndiaTriNodes(m);
        if (!m.pocketStats.length) {
          m.pocketStats = m.cfg.triNodes.map((tn, idx) => {
            const nearZones = (m.areaZones || []).filter((z) => haversineKm(z.lat, z.lng, tn.center.lat, tn.center.lng) <= 4.5);
            const nearScans = nearZones.reduce((a, b) => a + b.scans, 0);
            const nearCarp = nearZones.reduce((a, b) => a + b.carpenters, 0);
            const nearRera = m.reraPins.filter((r) => haversineKm(r.lat, r.lng, tn.center.lat, tn.center.lng) <= 4.5).reduce((a, b) => a + (b.doors || 0), 0);
            return {
              name: `${m.cfg.name} Demand Zone #${idx + 1}`,
              lat: tn.center.lat, lng: tn.center.lng, r: 4.5,
              opp: nearRera > 0 ? "RERA + High-Scan Area (OOH + Van + BTL)" : "Live High-Scan Demand Area",
              cScore: nearRera > 0 ? 18 : 14, tScore: 13, hScore: 8, mScore: 8,
              carpenters: nearCarp,
              scans: nearScans, recentScans: 0, datedScans: 0,
              totalMrp: m.totalScans > 0 ? Math.round((nearScans / m.totalScans) * m.totalMrp) : 0,
              furnitureMrp: m.totalScans > 0 ? Math.round((nearScans / m.totalScans) * m.furnitureMrp) : 0,
              kitchenMrp: m.totalScans > 0 ? Math.round((nearScans / m.totalScans) * m.kitchenMrp) : 0,
              digitalMrp: m.totalScans > 0 ? Math.round((nearScans / m.totalScans) * m.digitalMrp) : 0,
              locksMrp: m.totalScans > 0 ? Math.round((nearScans / m.totalScans) * m.locksMrp) : 0,
              reraDoors: nearRera
            };
          });
        }
      }

      const maxPkRera = Math.max(2000, ...m.pocketStats.map((pk) => pk.reraDoors || 0));
      const maxPkMrp = Math.max(100000, ...m.pocketStats.map((pk) => pk.totalMrp || 0));
      m.pocketStats.forEach((pk) => {
        const intensityPts = Math.round(Math.min(25, Math.sqrt((pk.totalMrp || 0) / maxPkMrp) * 25));
        const momRatio = pk.datedScans > 0 ? Math.min(1, (pk.recentScans || 0) / pk.datedScans) : 0;
        const momentumPts = Math.round(Math.min(10, momRatio * 10));
        const digShare = pk.totalMrp > 0 ? (pk.digitalMrp / pk.totalMrp) : 0;
        const premPts = pk.totalMrp > 0 ? (digShare < 0.12 ? 9 : 7) : 6;
        const liveCScore = (m.reraSites > 0 && pk.reraDoors > 0)
          ? Math.min(20, Math.max(8, Math.round(8 + (Math.sqrt(pk.reraDoors / maxPkRera) * 12))))
          : (pk.cScore || 14);
        const curatedPts = liveCScore + (pk.tScore || 12) + (pk.hScore || 8) + (pk.mScore || 8);
        pk.momentumAvailable=Boolean(pk.datedScans);
        pk.autoPts = intensityPts + momentumPts + premPts;
        pk.curatedPts = curatedPts;
        pk.oppScore = Math.min(100, pk.autoPts + curatedPts);
        pk.scoreTier = pk.oppScore >= 80 ? "Tier 1" : (pk.oppScore >= 60 ? "Tier 2" : "Tier 3");
      });
      m.pocketStats.sort((a, b) => b.oppScore - a.oppScore);
    });

    if (!isPureGujarat) {
      metros.forEach((m) => {
        const asBasicL = Math.round((m.furnitureBasicL + m.kitchenBasicL) * 100) / 100;
        const digShare = m.totalBasicL > 0 ? Math.round((m.digitalBasicL / m.totalBasicL) * 1000) / 10 : 0;
        const asShare = m.totalBasicL > 0 ? Math.round((asBasicL / m.totalBasicL) * 1000) / 10 : 0;
        let primL = 0;
        if (primaryData && primaryData.byCluster) {
          const cKey = Object.keys(primaryData.byCluster).find((k) => k.toLowerCase().includes(m.cfg.name.toLowerCase().split(/[\s–—-]+/)[0]));
          if (cKey) primL = Number(primaryData.byCluster[cKey].total || 0);
        }
        let quadrant = "⏸️ Build Distribution / Upload Scans", action = "Upload Scan Sales or expand dealer stocking", tone = "#6b7280";
        if (m.totalScans >= 100 && (digShare < 8 || asShare < 35)) {
          quadrant = "🔥 Product mix opportunity";
          action = "Hoardings + Geo-Fenced Ads for Digital Locks & AS";
          tone = "#dc2626";
        } else if (m.totalScans >= 100 && digShare >= 8 && asShare >= 35) {
          quadrant = "🛡️ Higher premium mix";
          action = "Premium Unipoles + Showroom Experience Branding";
          tone = "#0f766e";
        } else if (m.reraSites > 0) {
          quadrant = "🏗️ RERA First-Mover Belt";
          action = "B2B Builder Spec-In + Society Van Displays";
          tone = "#0f766e";
        }
        clusterSummaries.push({
          zoneName: `${m.cfg.name} Metro`,
          primaryTotalL: primL,
          totalBasicL: m.totalBasicL,
          asBasicL,
          lockBasicL: m.locksBasicL,
          digBasicL: m.digitalBasicL,
          digShare, asShare,
          topTowns: [m.cfg.name],
          crossSellTowns: [],
          quadrant, action, tone
        });
      });
    }

    const dateRange = (scanInfo && scanInfo.dateFrom && scanInfo.dateTo)
      ? `${scanInfo.dateFrom} to ${scanInfo.dateTo}`
      : (scanInfo && scanInfo.profileCount ? "Uploaded Scan Window" : "Scan Data Optional / Not Uploaded");

    return {
      activeScope,
      isPureGujarat,
      dateRange,
      scansLoaded: stateActive > 0,
      primaryLoaded: !!(primaryData && primaryData.rowCount > 0),
      stateActive,
      stateBasicL: Math.round(((stateTotalMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      stateFurnBasicL: Math.round(((stateFurnMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      stateKitchBasicL: Math.round(((stateKitchMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      stateDigBasicL: Math.round(((stateDigMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      stateLockBasicL: Math.round(((stateLockMrp * TERTIARY_MRP_TO_BASIC) / 100000) * 100) / 100,
      reraLoaded: !!(reraData && reraData.totalSites > 0),
      liveGujReraLoaded: !!(liveGujReraData && liveGujReraData.totalPins > 0),
      liveGujReraData,
      reraData,
      bizomLoaded: !!(bizomData && bizomData.totalRetailers > 0),
      bizomData,
      agenciesLoaded: !!(agenciesData && agenciesData.totalEntries > 0),
      clusterSummaries,
      metros
    };
  }

  async function exportMarketingBlueprintPdf() {
    const scope = loadActiveMktScope();
    if (typeof showToast === "function") showToast(`📢 Building field intelligence reference (${scope.name})...`);
    const win = window.open("", "_blank");
    if (!win) {
      if (typeof showToast === "function") showToast("Popup blocked — allow popups to generate Marketing PDF.");
      return;
    }
    win.document.write(`<html><body style="font-family:Segoe UI,Arial; padding:40px; text-align:center; color:#6d0048;"><h2>⏳ Building Godrej Home Living Marketing Blueprint (${escapeXml(scope.name)})...</h2><p style="color:#475569;">Plotting high-scan areas; resolving available road-network paths and evidence labels...</p></body></html>`);

    let mkt;try{mkt=await computeMarketingBlueprint();await resolveAllRealRoadsForMetros(mkt.metros);}catch(e){win.document.body.textContent=e.message;return;}

    const genDate = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
    const fmtL = (v) => `₹${(Number(v) || 0).toFixed(2)} L`;
    const scopeTitle = mkt.activeScope ? mkt.activeScope.name : "Gujarat";
    const totalPages = 3 + mkt.metros.reduce((acc, m) => acc + 1 + ((m.cfg.triNodes || []).length), 0);
    let pageCounter = 3;

    const clusterRowsHtml = mkt.clusterSummaries.map((c) => `
      <tr>
        <td><strong>${escapeXml(c.zoneName)}</strong><br/><span style="font-size:8px; color:#6b7280;">Top: ${escapeXml(c.topTowns.join(", ") || "—")}</span></td>
        
        <td style="text-align:right; font-weight:700; color:#810055;">${fmtL(c.totalBasicL)}</td>
        <td style="text-align:right;">${fmtL(c.asBasicL)} <span style="font-size:7.8px; color:#6b7280;">(${c.asShare}%)</span></td>
        <td style="text-align:right;">${fmtL(c.digBasicL)} <span style="font-size:7.8px; color:#6b7280;">(${c.digShare}%)</span></td>
        <td style="font-weight:800; color:${c.tone}; font-size:8.4px;">${escapeXml(c.quadrant)}</td>
        <td style="font-size:8.4px;">${escapeXml(c.action)}${c.crossSellTowns.length ? `<br/><span style="color:#991b1b; font-weight:700;">AS Upgrade: ${escapeXml(c.crossSellTowns.join(", "))}</span>` : ""}</td>
      </tr>
    `).join("");

    const metroPagesHtml = mkt.metros.map((m) => {
      const cfg = m.cfg;
      const cityOverviewMap = buildCityHeatmapHtml(cfg, m.areaZones, m.reraPins, m.bizomClusters, m.liveGujReraPins);
      pageCounter++;
      const overviewPageNum = pageCounter;

      const pocketRows = m.pocketStats.map((pk) => {
        const fkL = ((pk.furnitureMrp + pk.kitchenMrp) * TERTIARY_MRP_TO_BASIC) / 100000;
        const digL = (pk.digitalMrp * TERTIARY_MRP_TO_BASIC) / 100000;
        const badgeBg = "#475569";
        return `
          <tr>
            <td><strong>${escapeXml(pk.name)}</strong></td>
            <td style="text-align:center;"><span style="background:${badgeBg}; color:#fff; font-weight:800; padding:1px 6px; border-radius:99px; font-size:8px;">${pk.scans.toLocaleString("en-IN")}</span></td>
            <td style="text-align:right;">${pk.carpenters}</td>
            <td style="text-align:right; font-weight:700; color:#810055;">${fmtL(fkL)}</td>
            <td style="text-align:right; font-weight:700; color:#1d4ed8;">${fmtL(digL)}</td>
            <td style="font-size:7.9px; color:#1f2937;">Observed locality; activity format not assessed</td>
          </tr>
        `;
      }).join("");

      const oohSearchUrl = `https://www.google.com/maps/search/${encodeURIComponent(`outdoor hoarding advertising agency in ${cfg.name}`)}`;
      const vendorsHtmlLegacy = (cfg.oohVendors && cfg.oohVendors.length)
        ? cfg.oohVendors.map((v) => `
            <div style="font-size:8.1px; margin-bottom:3px; border-bottom:1px dashed #fde047; padding-bottom:2px;">
              <div style="display:flex; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                <span><strong style="color:#1e293b;">• ${escapeXml(v.name)}</strong> <span style="color:#4b5563;">(${escapeXml(v.corridors || "")})</span></span>
                <span style="font-weight:800; color:#810055;">📞 ${escapeXml(v.contact || "")}</span>
              </div>
              <div style="color:#0f766e; font-weight:700; font-size:7.7px; margin-top:1px;">🏷️ ${escapeXml(v.rateRange || "Verify live rate with agency")}</div>
            </div>
          `).join("")
        : `<div style="font-size:8.1px; color:#475569;">No local agencies uploaded for ${escapeXml(cfg.name)} yet. Upload Tab 6 in Data Tab, or <a href="${oohSearchUrl}" target="_blank" rel="noopener" style="color:#1d4ed8; font-weight:800;">🔍 Find Local OOH Agencies in ${escapeXml(cfg.name)} ↗</a></div>`;

      const vendorsHtml = `<div>Media inventory, availability, rates and permissions are not part of this data extract.</div>`;
      const hasVerifiedShops = (m.bizomCount > 0 || m.openRetailCount > 0) || (cfg.verifiedUploadedHubs && cfg.verifiedUploadedHubs.length > 0);

      const cityOverviewSlide = `
        <div class="page-break"></div>
        <div class="page">
          <div class="city-head">
            <div>
              <div style="font-size:8.4px; font-weight:700; color:#fde68a; letter-spacing:0.6px;">GODREJ HOME LIVING • ${escapeXml(scopeTitle.toUpperCase())} • PRIORITY METRO #${cfg.rank} • VERIFIED DEMAND &amp; COMMUTE MAP</div>
              <div style="font-size:15.5px; font-weight:800; color:#ffffff; margin-top:1px;">${escapeXml(cfg.name)} — Observed scan activity, road context &amp; registered projects</div>
            </div>
            <div style="text-align:right; color:#fdf2f8; font-size:9px;">
              <div><strong>${m.activeCarpenters.toLocaleString("en-IN")}</strong> Active Carpenters &nbsp;|&nbsp; <strong>${m.totalScans.toLocaleString("en-IN")}</strong> Scans (${fmtL(m.totalBasicL)} Basic)</div>
              <div style="color:#fde68a; font-size:8.3px; margin-top:1px;">Furn: ${fmtL(m.furnitureBasicL)} • Kitchen: ${fmtL(m.kitchenBasicL)} • Digital: ${fmtL(m.digitalBasicL)} • Locks: ${fmtL(m.locksBasicL)}</div>
            </div>
          </div>

          <div class="slide-grid">
            <div class="slide-left">
              ${cityOverviewMap}
              <div style="background:#f8fafc; border:1px solid #cbd5e1; border-radius:6px; padding:4px 8px; margin-top:4px; font-size:7.9px; color:#334155; width:543px;">
                <strong>Map evidence:</strong> <strong style="color:#991b1b;">Red</strong> = High-Scan Area Concentration (empty &amp; airport noise filtered out) • <strong style="color:#1e3a8a;">Navy Dashed</strong> = User-validated path • <strong style="color:#9a3412;">Orange dashed</strong> = network candidate (not verified) • ○ = endpoint reference only • <strong style="color:#0f766e;">Teal ◆</strong> = RERA Projects.
              </div>
            </div>

            <div class="slide-right">
              <div class="sec-title" style="margin-top:0;">🛣️ Corridor comparison — RERA &amp; GVLC observations</div>
              <table class="compact-tbl" style="margin-bottom:5px;">
                <thead>
                  <tr>
                    <th># &amp; Road Corridor</th>
                    <th style="text-align:center;">RERA Pins</th>
                    <th style="text-align:center;">>50Cr</th>
                    <th style="text-align:right;">GVLC</th>
                    <th style="text-align:center;">Score</th>
                    <th>Action Signal</th>
                  </tr>
                </thead>
                <tbody>
                  ${(m.rankedRoads || []).slice(0, 6).map((rd) => {
                    const bg = rd.combinedScore >= 70 ? "#dc2626" : (rd.combinedScore >= 45 ? "#d97706" : "#6b7280");
                    const hiVal = (rd.reraRed || 0) + (rd.reraGreen || 0);
                    return `<tr>
                      <td><strong>#${rd.rank} ${escapeXml(rd.shortLabel)}</strong>${rd.referencePoints?.length>=2?`<br/><a style="font-size:7px;color:#1e3a8a" href="https://www.google.com/maps/dir/?api=1&amp;origin=${rd.referencePoints[0].join(',')}&amp;destination=${rd.referencePoints.at(-1).join(',')}&amp;travelmode=driving" target="_blank" rel="noopener">Map reference ↗</a>`:""}</td>
                      <td style="text-align:center; font-weight:700; color:#0f766e;">${rd.reraTotal.toLocaleString("en-IN")}</td>
                      <td style="text-align:center; font-weight:700; color:#991b1b;">${hiVal > 0 ? `🔴${rd.reraRed} 🟢${rd.reraGreen}` : "—"}</td>
                      <td style="text-align:right;">${rd.gvlcCarp}c / ${rd.gvlcScans}</td>
                      <td style="text-align:center;"><span style="background:${bg}; color:#fff; font-weight:800; padding:1px 5px; border-radius:99px; font-size:7.6px;">${rd.combinedScore}</span></td>
                      <td style="font-size:7.4px; font-weight:700;">${escapeXml(rd.verdict + " · " + roadStatus(rd))}</td>
                    </tr>`;
                  }).join("")}
                </tbody>
              </table>
              <div class="sec-title" style="margin-top:0;">📍 Area-wise internal indicators (${escapeXml(cfg.name)})</div>
              <table class="compact-tbl">
                <thead>
                  <tr>
                    <th>Locality / Corridor</th>
                    <th style="text-align:center;">Scans</th>
                    <th style="text-align:right;">Carp.</th>
                    <th style="text-align:right;">AS (F+K)</th>
                    <th style="text-align:right;">Digital</th>
                    <th>Godrej Home Living Opportunity</th>
                  </tr>
                </thead>
                <tbody>${pocketRows}</tbody>
              </table>

              <div style="background:#f0fdfa; border:1px solid #99f6e4; border-left:3.5px solid #0f766e; border-radius:5px; padding:5px 7px; margin-top:5px; font-size:8.1px;">
                <div style="font-weight:800; color:#115e59;">🏗️ Imported RERA project context (Layer 2 — ${escapeXml(cfg.name)})</div>
                ${m.reraSites > 0
                  ? `<div style="color:#134e4a; margin-top:1px;"><strong>${m.reraSites} Upcoming Sites</strong> • <strong>${m.reraDoors.toLocaleString("en-IN")} Total Doors</strong> (${m.rera2627Doors.toLocaleString("en-IN")} delivering in 2026–27)</div>
                     <div style="color:#0f766e; margin-top:1px;"><strong>Top B2B Builders:</strong> ${escapeXml(m.reraTopBuilders.join(" • ") || "See RERA Sheet")}</div>`
                  : `<div style="color:#475569; margin-top:1px;">Optional Layer 2 — Upload geocoded RERA Excel in Data Tab to populate ${escapeXml(cfg.name)} project attributes.</div>`
                }
              </div>

              <div style="background:#eff6ff; border:1px solid #bfdbfe; border-left:3.5px solid #1d4ed8; border-radius:5px; padding:4px 7px; margin-top:5px; font-size:8px;">
                <div style="font-weight:800; color:#1e3a8a;">🏪 Retail Counter Layer (Zero Guesswork Policy)</div>
                <div style="color:#374151; margin-top:1px;">${hasVerifiedShops
                  ? `<strong>✅ Active:</strong> ${m.bizomCount} uploaded Bizom records; ${m.openRetailCount||0} open-market listings (Godrej association unknown); ${(cfg.verifiedUploadedHubs || []).length} uploaded hubs. Blue clusters may overlap across sources.`
                  : `Unverified hardware hubs are hidden by default. No retail coordinates imported; open-market GeoJSON or company-authorized retail coordinates are optional.`}</div>
              </div>

              <div style="background:#fefce8; border:1px solid #fde047; border-left:3.5px solid #ca8a04; border-radius:5px; padding:5px 7px; margin-top:5px;">
                <div style="font-size:8.3px; font-weight:800; color:#854d0e; margin-bottom:2px;">Media Inventory &amp; Availability (${escapeXml(cfg.name)})</div>
                ${vendorsHtml}
              </div>
            </div>
          </div>

          <div class="footer">
            <span>Godrej Home Living • Observed Site-to-Shop Blueprint (v11.3.1) &nbsp;|&nbsp; <strong style="color:#4d0033;">Developed by Akshay Shringi</strong></span>
            <span>${escapeXml(cfg.name)} City Overview • Page ${overviewPageNum} of ${totalPages}</span>
          </div>
        </div>
      `;

      const triSlidesHtml = (cfg.triNodes || []).map((tn) => {
        pageCounter++;
        const tnPageNum = pageCounter;
        const zoomedMapHtml = buildZoomedTriNodeMapHtml(cfg, tn, m.areaZones, m.reraPins, m.bizomClusters, m.liveGujReraPins);
        const rd = tn.road || {};
        const junctions = Array.isArray(tn.junctions) && tn.junctions.length
          ? tn.junctions
          : [{ code: "J1", name: `${cfg.name} Road Junction`, lat: tn.center.lat, lng: tn.center.lng }];

        const juncButtonsHtml = junctions.map((j) => {
          const svUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${j.lat},${j.lng}`;
          return `<a href="${svUrl}" target="_blank" rel="noopener" style="display:inline-block; background:#1e3a8a; color:#ffffff; padding:2px 7px; border-radius:99px; font-size:7.7px; font-weight:700; text-decoration:none; margin:2px 4px 2px 0;">👁️ ${escapeXml(j.code)}: ${escapeXml(j.name)} ↗</a>`;
        }).join("");

        const liveNearbyRera = (m.reraPins || []).filter((rp) => haversineKm(rp.lat, rp.lng, tn.center.lat, tn.center.lng) <= 4.0)
          .sort((a, b) => (b.doors || 0) - (a.doors || 0)).slice(0, 4);

        const near = (m.liveGujReraPins||[]).filter(p=>p[5]&&p[10]&&haversineKm(p[0],p[1],tn.center.lat,tn.center.lng)<=4).map(p=>({p,date:GVLCOpportunity.date(p[10])})).filter(x=>x.date&&x.date>=GVLCOpportunity.today()).sort((a,b)=>a.date.localeCompare(b.date));
        const socList = near.slice(0,7).map(({p,date})=>`<tr><td>${escapeXml(p[3]||'')}</td><td>${escapeXml(p[6]||'')}</td><td>${escapeXml(p[11]||'Not available')}</td><td>${escapeXml(date)}</td><td><a href="https://www.google.com/maps/search/?api=1&query=${Number(p[0])},${Number(p[1])}">Location</a></td></tr>`).join('')||'<tr><td colspan="5">No dated upcoming matched RERA records in this area.</td></tr>';
        const actsHtml = `<div><b>Construction context:</b> site visibility and specification interactions; <b>active scan / move-in context:</b> society awareness, demos and influencer engagement; <b>retail hub context:</b> signage and product displays. These are examples, not assignments. Location, site stage, permissions, media availability and timing are not assessed.</div>`;

        return `
          <div class="page-break"></div>
          <div class="page">
            <div class="city-head" style="background:linear-gradient(135deg,#1e3a8a 0%,#6d0048 100%);">
              <div>
                <div style="font-size:8.3px; font-weight:700; color:#fde68a; letter-spacing:0.6px;">${escapeXml(cfg.name.toUpperCase())} • ${escapeXml(tn.code)} • LOCAL MARKET CONTEXT</div>
                <div style="font-size:13.8px; font-weight:800; color:#ffffff; margin-top:1px;">${escapeXml(tn.title)}</div>
              </div>
              <div style="text-align:right; color:#fde68a; font-size:8.3px; font-weight:700;">
                🔴 High-scan areas • ▬ Road evidence (see map legend) • ◆ RERA
              </div>
            </div>

            <div class="slide-grid">
              <div class="slide-left">
                ${zoomedMapHtml}<div style="font-size:8px;color:#475569">${escapeXml(roadStatus(tn._resolvedRoad))}</div>
              </div>

              <div class="slide-right">
                <div style="display:grid; grid-template-columns:1fr; gap:4px; margin-bottom:5px;">
                  <div style="background:#fef2f2; border:1px solid #fecaca; border-left:4px solid #dc2626; border-radius:5px; padding:4px 7px; font-size:8.1px;">
                    <strong style="color:#991b1b;">🔴 Touchpoint 1 — Observed scan / project context:</strong> <strong>${escapeXml(tn.constructionBelt.name)}</strong> — Location reference only; actual site stage not established
                  </div>
                  <div style="background:#eff6ff; border:1px solid #bfdbfe; border-left:4px solid #1e3a8a; border-radius:5px; padding:4px 7px; font-size:8.1px;">
                    <strong style="color:#1e3a8a;">🛣️ Touchpoint 2 — Road corridor reference:</strong> <strong>${escapeXml(rd.name || "Commute Road")}</strong>
                    <div style="margin-top:2px;">${juncButtonsHtml}</div>
                  </div>
                  <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #0f766e; border-radius:5px; padding:4px 7px; font-size:8.1px;">
                    <strong style="color:#0f766e;">🏪 Touchpoint 3 — Retail location context:</strong> ${hasVerifiedShops
                      ? `Uploaded retail coordinates plotted in blue.`
                      : `No verified retailer GPS records available for this belt.`}
                  </div>
                </div>

                <div class="sec-title" style="margin:4px 0 3px;">🏢 Nearby dated RERA records (within 4 km)</div>
                <table class="compact-tbl">
                  <thead>
                    <tr>
                      <th>Society / Project Name</th>
                      <th>Promoter</th>
                      <th>Recorded units</th>
                      <th style="text-align:center;">Scheduled completion</th>
                      <th>Map</th>
                    </tr>
                  </thead>
                  <tbody>${socList}</tbody>
                </table>
                ${liveNearbyRera.length ? `<div style="font-size:7.6px; color:#0f766e; margin-top:2px;"><strong>+ Uploaded RERA Sites within 4 km:</strong> ${escapeXml(liveNearbyRera.map((r) => `${r.site} (${r.doors} reported doors)`).join(" • "))}</div>` : ""}

                <div style="background:#fefce8; border:1px solid #fde047; border-left:3.5px solid #ca8a04; border-radius:5px; padding:5px 7px; margin-top:6px;">
                  <div style="font-size:8.4px; font-weight:800; color:#854d0e; margin-bottom:2px;">🎯 Recommended 7-Format Marketing Activities for This Corridor</div>
                  ${actsHtml}
                </div>
              </div>
            </div>

            <div class="footer">
              <span>Godrej Home Living • Corridor Intelligence (v11.3.1) &nbsp;|&nbsp; <strong style="color:#4d0033;">Developed by Akshay Shringi</strong></span>
              <span>${escapeXml(cfg.name)} Zoomed View • Page ${tnPageNum} of ${totalPages}</span>
            </div>
          </div>
        `;
      }).join("");

      return cityOverviewSlide + triSlidesHtml;
    }).join("");

    const stInfo = PAN_INDIA_STATES[mkt.activeScope.states[0]];
    const expoListHtmlLegacy = (stInfo && Array.isArray(stInfo.exhibitions) && stInfo.exhibitions.length)
      ? stInfo.exhibitions.map((ex) => `<div>• ${escapeXml(ex)}</div>`).join("")
      : `<div>• <strong>ACE TECH / ACE REFLECT India (B2B Arch &amp; Hardware):</strong> Regional editions across Mumbai, Delhi, Bengaluru, Hyderabad &amp; Ahmedabad</div>
         <div>• <strong>CREDAI State Property Shows (B2C + B2B):</strong> Annual state &amp; metro property expos across ${escapeXml(scopeTitle)}</div>`;

    const expoListHtml = `<div>Event dates are not independently verified in this dataset; no event schedule is asserted.</div>`;
    const dataBadges = [
      mkt.scansLoaded ? "✅ GVLC GPS Scans (Red)" : "⚪ Scans (Optional)",
      mkt.primaryLoaded ? "✅ Primary BS/DS" : "⚪ Primary (Optional)",
      mkt.liveGujReraLoaded ? `📡 Live GujRERA (${mkt.liveGujReraData.totalPins.toLocaleString("en-IN")} pins)` : (mkt.reraLoaded ? "✅ RERA Excel (Teal)" : "⚪ RERA (Optional)"),
      mkt.bizomLoaded ? "✅ Bizom Shops (Blue)" : "⚪ Bizom (Upload to enable Blue layer)",
      mkt.agenciesLoaded ? "✅ Local Agencies" : "⚪ Agencies (Default/Maps)"
    ].join(" • ");

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Godrej Home Living — ${escapeXml(scopeTitle)} Site-to-Shop Marketing Blueprint (v11.3.1)</title>
  <style>
    @page { size: A4 landscape; margin: 7mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { font-family: "Segoe UI", Arial, sans-serif; color: #1f2937; margin: 0; padding: 0; background: #fff; min-width: 1080px; }
    .no-print { background:#4d0033; color:#fff; padding:9px 16px; display:flex; justify-content:space-between; align-items:center; font-size:12px; position:sticky; top:0; left:0; z-index:99; }
    .no-print button { background:#16a34a; color:#fff; border:none; padding:7px 14px; border-radius:6px; font-weight:700; cursor:pointer; font-size:12px; }
    @media print { html, body { min-width: auto; } .no-print { display: none !important; } .page-break { page-break-before: always; break-before: page; } }
    .page { width: 1060px; margin: 0 auto; padding: 3px 2px; overflow:hidden; }
    .slide-grid { display: grid; grid-template-columns: 546px minmax(0,1fr); gap: 10px; align-items: start; }
    .compact-tbl { font-size: 7.9px; }
    .compact-tbl th, .compact-tbl td { padding: 2.8px 4px; }
    .hero { background: linear-gradient(135deg, #4d0033 0%, #810055 60%, #a31973 100%); color: #fff; padding: 8px 14px; border-radius: 9px; margin-bottom: 5px; }
    .hero h1 { margin: 0; font-size: 15px; }
    .hero p { margin: 2px 0 0; font-size: 9px; color: #fdf2f8; }
    .city-head { background: linear-gradient(135deg, #4d0033 0%, #810055 100%); padding: 7px 12px; border-radius: 8px; margin-bottom: 5px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 6px; }
    .p2p-strip { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); align-items: stretch; gap: 6px; margin-bottom: 6px; break-inside: avoid; }
    .p2p-card { min-width:0; overflow-wrap:break-word; border-radius:7px; padding:7px 9px; font-size:8.2px; line-height:1.3; break-inside:avoid; min-height:64px; }
    .p2p-arrow { display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 900; color: #6d0048; }
    .kpi-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 5px; }
    .kpi { border: 1px solid #e5d5df; background: #fdf9fb; border-radius: 7px; padding: 4px 8px; }
    .kpi .lbl { font-size: 7.8px; text-transform: uppercase; color: #6b7280; font-weight: 700; }
    .kpi .val { font-size: 13px; font-weight: 800; color: #810055; margin-top: 1px; }
    .kpi .sub { font-size: 7.6px; color: #4b5563; margin-top: 1px; }
    .sec-title { font-size: 9.5px; font-weight: 800; color: #810055; border-bottom: 1.5px solid #ead1e1; padding-bottom: 2px; margin: 4px 0 3px; text-transform: uppercase; }
    table { width: 100%; border-collapse: collapse; font-size: 8.5px; }
    th { background: #4d0033; color: #fff; text-align: left; padding: 3.5px 5px; font-weight: 700; }
    td { padding: 2.8px 5px; border-bottom: 1px solid #ede2e9; vertical-align: top; }
    tr:nth-child(even) td { background: #fdf9fb; }
    .footer { margin-top: 4px; padding-top: 3px; border-top: 1px solid #e5d5df; font-size: 7.7px; color: #6b7280; display: flex; justify-content: space-between; }
  </style>
</head>
<body>
  <div class="no-print">
    <span>📢 <strong>Godrej Home Living — ${escapeXml(scopeTitle)} Premium Marketing Intelligence Blueprint (${totalPages} Landscape Pages)</strong> — Select <strong>Landscape</strong> &amp; <strong>Save as PDF</strong></span>
    <button id="mktPrintBtn" type="button">🖨️ Save / Print PDF</button>
  </div>

  <!-- PAGE 1: EXECUTIVE SUMMARY + SITE-TO-SHOP PATH-TO-PURCHASE MODEL -->
  <div class="page">
    <div class="hero">
      <h1>Godrej Home Living — ${escapeXml(scopeTitle)} Site-to-Shop Marketing &amp; OOH Blueprint</h1>
      <p>Scan window <strong>${escapeXml(mkt.dateRange)}</strong> &nbsp;|&nbsp; Active GPS Scope: <strong>${escapeXml(mkt.activeScope.states.join(" + "))}</strong> &nbsp;|&nbsp; Generated: ${escapeXml(genDate)}</p>
    </div>

    <p style="font-size:9px;color:#334155;margin:4px 0;"><strong>Purpose:</strong> Shared as supplementary field intelligence for consideration by Marketing, Retail and Key Accounts. Priorities, activities, timing, media selection and budgets remain with the respective teams.</p><p style="font-size:9px;color:#92400e;margin:4px 0;"><strong>Data caveat:</strong> GPS indicates scan location only. Basic estimate = 51% of scan value. Segment groups are indicative. Gujarat boundary © DataMeet / ECI via geoBoundaries (CC BY 2.5 IN). RERA pins do not prove construction, possession or a lead.</p>
    <div class="p2p-strip">
      <div class="p2p-card" style="background:#f0fdfa;border-left:5px solid #0f766e"><strong>01 • Emerging construction</strong><br/>Registered projects and dated pipeline context. Illustrative references: site visibility, builder interaction and specification awareness.</div>
      <div class="p2p-card" style="background:#fef2f2;border-left:5px solid #dc2626"><strong>02 • Active interior / move-in context</strong><br/>Observed GVLC scan concentration. Possession is not inferred. Illustrative references: product demos, society awareness and influencer engagement.</div>
      <div class="p2p-card" style="background:#eff6ff;border-left:5px solid #1e3a8a"><strong>03 • Hardware retail hubs</strong><br/>Uploaded retail locations or hub references, where available. Illustrative references: retail signage, displays and trade engagement.</div>
    </div><div style="font-size:8px;color:#475569;margin:3px 0">Path-to-purchase hypothesis (adapted from Akshay Shringi’s Site-to-Shop Strategy, pp. 1–4): zones may overlap or occur at multiple centres; no actual purchase route, traffic, media site or conversion is inferred. Roads are contextual links, not measured journeys. Formats are examples only.</div>
    <div class="kpi-grid">
      <div class="kpi">
        <div class="lbl">Reported ${escapeXml(scopeTitle)} Scan Base</div>
        <div class="val">${mkt.scansLoaded ? `${mkt.stateActive.toLocaleString("en-IN")} Carpenters` : "Scan File Optional"}</div>
        <div class="sub">${mkt.scansLoaded ? `Tertiary Basic: ${fmtL(mkt.stateBasicL)} (×0.51 • Locks + AS)` : "Upload 6-Mo Scan Sales for Layer 1"}</div>
      </div>
      <div class="kpi">
        <div class="lbl">Furniture + Kitchen (AS)</div>
        <div class="val">${fmtL(mkt.stateFurnBasicL + mkt.stateKitchBasicL)}</div>
        <div class="sub">Furniture: ${fmtL(mkt.stateFurnBasicL)} • Kitchen: ${fmtL(mkt.stateKitchBasicL)}</div>
      </div>
      <div class="kpi">
        <div class="lbl">Digital Locks (GVLC)</div>
        <div class="val">${fmtL(mkt.stateDigBasicL)}</div>
        <div class="sub">Home locker demand is not measured in this dataset</div>
      </div>
      <div class="kpi">
        <div class="lbl">RERA coverage (Layer 2)</div>
        <div class="val">${mkt.reraLoaded ? `${mkt.reraData.totalDoors.toLocaleString("en-IN")} Doors` : (mkt.liveGujReraLoaded ? `${mkt.liveGujReraData.totalPins.toLocaleString("en-IN")} mapped pins` : "Not uploaded")}</div>
        <div class="sub">${mkt.reraLoaded ? `${mkt.reraData.totalSites} Sites (${mkt.reraData.immediate2627Doors.toLocaleString("en-IN")} in 2026–27)` : "Live pins and dated identity coverage differ"}</div>
      </div>
    </div>

    <div style="display:grid; grid-template-columns: minmax(0,54fr) minmax(0,46fr); gap: 9px; align-items: start;">
      <div>
        <div class="sec-title" style="margin-top:0;">1. ${escapeXml(scopeTitle)} Tertiary Scan &amp; Internal sales comparison</div>
        <table>
          <thead>
            <tr>
              <th>Cluster / Metro</th>
              
              <th style="text-align:right;">Scan Basic</th>
              <th style="text-align:right;">AS (F+K)</th>
              <th style="text-align:right;">Digital</th>
              <th>Quadrant</th>
              <th>Recommended Action</th>
            </tr>
          </thead>
          <tbody>${clusterRowsHtml}</tbody>
        </table>

        <div style="background:#f8fafc; border:1px solid #cbd5e1; border-left:4px solid #1e3a8a; border-radius:6px; padding:4px 8px; margin-top:4px; font-size:7.8px; color:#1e293b;">
          <strong>🧠 Scoring note:</strong> Road index: 50% relative RERA weighted location count + 50% relative GVLC scan activity. This is a relative internal data index, not traffic, ROI or media reach. Counts can overlap between corridors; endpoint-only corridors use approximate catchments; network candidates may include connecting roads. Road network: OSRM / OpenStreetMap contributors, when available. The original proposed 45/20/35 model requires media and field evidence not present here.
          <div style="margin-top:2px; color:#0f766e;"><strong>Active Datasets:</strong> ${dataBadges}</div>
        </div>
      </div>

      <div>
        <div class="sec-title" style="margin-top:0;">2. Illustrative Media &amp; Engagement Formats</div>
        <table class="compact-tbl">
          <thead>
            <tr>
              <th>Marketing Format</th>
              <th>Format examples</th>
              <th>Data availability</th>
            </tr>
          </thead>
          <tbody>
            <tr><td><strong>1. OOH / Hoardings</strong></td><td>Big Unipoles (40×20), Small Hoardings, Society Gate Hoardings</td><td>Not assessed</td></tr>
            <tr><td><strong>2. Sign Boards</strong></td><td>LED Glow Sign Boards &amp; ACP Boards on Dealer Facades</td><td>Not assessed</td></tr>
            <tr><td><strong>3. Flex on Frame</strong></td><td>Illustrative branding at construction sites &amp; trade hubs</td><td>Not assessed</td></tr>
            <tr><td><strong>4. Small Exterior Displays</strong></td><td>Pedestal/wall demo units outside premium showrooms &amp; hubs</td><td>Not assessed</td></tr>
            <tr><td><strong>5. Van Display</strong></td><td>Mobile Demo Van (Digital Locks + Home Lockers + AS) at societies</td><td>Not assessed</td></tr>
            <tr><td><strong>6. Exhibitions (B2B/B2C)</strong></td><td>Property Expos (B2C) &amp; Architecture/Building Trade Expos (B2B)</td><td>Not assessed</td></tr>
            <tr><td><strong>7. Sponsored Events</strong></td><td>Builder/Architect Meets, Society Handover Fests, GVLC Meets</td><td>Not assessed</td></tr>
          </tbody>
        </table>

        <div style="background:#fdf2f8; border:1px solid #f5d0fe; border-left:3.5px solid #810055; border-radius:5px; padding:4px 7px; margin-top:4px; font-size:7.7px; color:#1f2937;">
          <div style="font-weight:800; color:#810055; margin-bottom:2px;">📅 Event information (B2B &amp; B2C — ${escapeXml(scopeTitle)})</div>
          ${expoListHtml}
        </div>
      </div>
    </div>

    <div class="footer">
      <span>Godrej Home Living • Site-to-Shop Marketing Blueprint (v11.3.1) &nbsp;|&nbsp; <strong style="color:#4d0033;">Developed by Akshay Shringi</strong></span>
      <span>Executive Summary • Page 1 of ${totalPages}</span>
    </div>
  </div>

  <div class="page-break"></div><div class="page"><div class="hero"><h1>Registered Project Completion Outlook</h1><p>Observed RERA schedules by month • not actual possession or an activity calendar</p></div><p>Shared as reference information; campaign dates and decisions remain with the respective teams.</p>${mkt.metros.map(m=>{const counts={}; const seen=new Set(); for(const p of m.liveGujReraPins||[]){const id=p[5];const d=GVLCOpportunity.date(p[10]);if(!id||seen.has(id)||!d||d<GVLCOpportunity.today())continue;seen.add(id);const k=d.slice(0,7);counts[k]=(counts[k]||0)+1;}return `<div class="sec-title">${escapeXml(m.cfg.name)} — ${seen.size} dated future records / ${(m.liveGujReraPins||[]).length} mapped pins</div><div>${Object.keys(counts).sort().slice(0,24).map(k=>`<span style="display:inline-block;margin:3px;padding:4px 8px;background:#fdf2f8;border:1px solid #ead1e1;border-radius:4px">${k}: <b>${counts[k]}</b></span>`).join('')||'No dated matched records'}</div>`;}).join('')}<div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page 2 of ${totalPages}</div></div>
  <div class="page-break"></div><div class="page"><div class="hero"><h1>Site-to-Shop: Field Observation Framework</h1><p>Conceptual context • not a verified travel model</p></div>
  <div style="font-size:10px;margin:10px 0;color:#334155">Adapted from the four-page Site-to-Shop Path-to-Purchase Marketing Strategy (v8.9 discussion brief), shared by Akshay Shringi. The three touchpoints describe possible market contexts; their locations and relationship can differ by city.</div>
  <svg viewBox="0 0 1050 225" width="100%" xmlns="http://www.w3.org/2000/svg"><rect x="10" y="12" width="1030" height="200" rx="12" fill="#f6f3f5"/><g font-family="Arial" font-size="18" fill="#334155"><rect x="32" y="40" width="285" height="105" rx="10" fill="#dcebe4"/><rect x="382" y="40" width="285" height="105" rx="10" fill="#fbe3dc"/><rect x="732" y="40" width="285" height="105" rx="10" fill="#e9e0ed"/><text x="174" y="72" text-anchor="middle" font-weight="bold">Construction belts</text><text x="174" y="101" text-anchor="middle">Registered project pipeline</text><text x="524" y="72" text-anchor="middle" font-weight="bold">Active scan clusters</text><text x="524" y="101" text-anchor="middle">Interior / move-in hypothesis</text><text x="874" y="72" text-anchor="middle" font-weight="bold">Hardware hubs</text><text x="874" y="101" text-anchor="middle">Wholesale / neighborhood</text><path d="M317 95 H382 M667 95 H732" stroke="#64748b" stroke-width="4" stroke-dasharray="6 6"/><path d="M174 145 V168 H874 V145" stroke="#1e3a8a" stroke-width="3" stroke-dasharray="6 5" fill="none"/><text x="524" y="194" text-anchor="middle" font-size="15">Candidate connecting roads • actual travel direction and traffic not measured</text></g></svg>
  <table><thead><tr><th>Market context</th><th>Available evidence</th><th>Illustrative formats for discussion</th><th>Not established by this data</th></tr></thead><tbody><tr><td>Emerging construction belts</td><td>RERA locations and registered schedules</td><td>Site signage, builder interaction, specification awareness</td><td>Actual construction stage or purchase decision</td></tr><tr><td>Active scan / interior context</td><td>GVLC scan activity and product mix</td><td>Society awareness, demos, influencer interactions</td><td>Occupancy, current installation, ROI</td></tr><tr><td>Route A / Route B</td><td>Candidate corridors and available road geometry</td><td>OOH, unipoles, transit formats</td><td>Commuter routes, traffic and media availability</td></tr><tr><td>Core and neighborhood hardware hubs</td><td>Imported retail locations, where available</td><td>Dealer signage, trade displays, product experience</td><td>Actual sales or Godrej affiliation of open listings</td></tr></tbody></table>
  <p style="font-size:9px;color:#475569">Observed pre/post scan change can be compared over matched periods and geography; causal campaign impact would require additional evaluation. Media selection, timing, feasibility, budgets and decisions remain with the respective functions.</p><div class="footer">GVLC Field Intelligence Engine v11.3.1 • Developed by Akshay Shringi • Page 3 of ${totalPages}</div></div>
  ${metroPagesHtml}
</body>
</html>`;

    win.document.open();
    win.document.write(GVLC11.neutralReport(html));
    win.document.close();
    const pBtn = win.document.getElementById("mktPrintBtn");
    if (pBtn) pBtn.addEventListener("click", () => win.print());
  }


  // Render Micro-Market Dashboard & Pan-India Configurator inside v7ListModal
  let activeZoneId = "gj_central";
  let showConfig = false;

  // V10.6: Clean Stage-1 Road Pin-Density Ranker & 3-Sheet KAM/B2C Excel Export
  async function openRoadPinRankerView() {
    const bodyEl = document.getElementById("v7ListModalBody");
    const titleEl = document.getElementById("v7ListModalTitle");
    if (!bodyEl) return;
    titleEl.textContent = "🛣️ Road Pin Ranker & KAM/B2C Excel";
    bodyEl.innerHTML = `<div style="padding:14px; text-align:center; font-size:12px;">⏳ Computing indicative 850m corridor catchments...</div>`;

    const buf = await peekBrowserGujReraCapture();
    const saved = await loadLiveGujReraData();
    const mkt = await computeMarketingBlueprint();
    await resolveAllRealRoadsForMetros(mkt.metros, false);

    const citiesHtml = mkt.metros.map((m) => {
      const rows = (m.rankedRoads || []).map((rd) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:5px 0; border-bottom:1px solid #f3e8ef; font-size:11px; gap:6px;">
          <div style="flex:1;">
            <strong>#${rd.rank} ${escapeXml(rd.shortLabel)}</strong>
            <div style="font-size:10px; color:#6b7280;">${escapeXml(rd.verdict)} • ${escapeXml(roadStatus(rd))}</div>
          </div>
          <div style="text-align:right; white-space:nowrap;">
            <div><strong style="color:#0f766e;">${rd.reraTotal}</strong> RERA <span style="font-size:9.5px;">(🔴${rd.reraRed} 🟢${rd.reraGreen})</span></div>
            <div style="font-size:10px; color:#810055;">${rd.gvlcCarp} Carp • ${rd.gvlcScans} Scans • <strong>${rd.combinedScore}/100</strong></div>
          </div>
        </div>
      `).join("") || `<div class="muted-note">No candidate roads configured for ${escapeXml(m.cfg.name)}.</div>`;

      return `
        <div class="v7-hub-card" style="margin-bottom:8px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <strong style="color:#810055; font-size:12px;">🏙️ ${escapeXml(m.cfg.name)}</strong>
            <span style="font-size:10.5px; color:#0f766e; font-weight:700;">📡 ${m.liveGujReraPins.length.toLocaleString("en-IN")} RERA • ${m.activeCarpenters} Carp.</span>
          </div>
          ${rows}
        </div>
      `;
    }).join("");

    bodyEl.innerHTML = `
      <div class="v7-hub-card" style="margin-bottom:8px; background:#eff6ff; border-color:#93c5fd;">
        <div style="font-weight:800; color:#1e3a8a; font-size:11.5px; margin-bottom:4px;">📡 Live GujRERA Sync &amp; KAM/B2C Excel + Review</div>
        <div style="font-size:11px; color:#334155; margin-bottom:6px;">
          Saved: <strong>${(saved?.totalPins || 0).toLocaleString("en-IN")} unique RERA sites</strong>
          <br/>IDs: <strong>${(saved?.pins||[]).filter(GVLCIntegrity.id).length.toLocaleString("en-IN")}</strong> • Reg + promoter + date: <strong>${(saved?.pins||[]).filter(p=>p[5]&&p[6]&&p[10]).length.toLocaleString("en-IN")}</strong>
          ${buf?.pendingDetails?.length ? `<br/>Details awaiting GPS/ID merge: <strong>${buf.pendingDetails.length}</strong>` : ""}
          ${buf && buf.totalPins ? `<br/>Capture buffer: <strong style="color:#15803d;">+${buf.totalPins.toLocaleString("en-IN")} available to sync (repeat safe)!</strong>` : ""}
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" id="v96RrOpenMap" class="btn btn-secondary btn-xs">🌐 Open GujRERA</button>
          <button type="button" id="v96RrSyncNow" class="btn btn-primary btn-xs" style="background:#1e3a8a;">📥 Sync Sites</button>
          <button type="button" id="v108Enrich" class="btn btn-secondary btn-xs">🔎 Enrich known IDs</button>
          <button type="button" id="v1081Directory" class="btn btn-primary btn-xs">📋 Find IDs + details</button><button type="button" id="v11DistrictBatch" class="btn btn-secondary btn-xs">📋 District directory batch</button>
          <button type="button" id="v1081Diagnostic" class="btn btn-secondary btn-xs">🧪 RERA diagnostics</button>
          <button type="button" id="v1083Rules" class="btn btn-primary btn-xs">⚙️ KAM/B2C Rules</button>
          <button type="button" id="v108Health" class="btn btn-secondary btn-xs">🩺 Data health</button>
          <button type="button" id="v98RrExportXlsx" class="btn btn-whatsapp btn-xs">📊 KAM/B2C Excel</button>
          <button type="button" id="v96RrClear" class="btn btn-secondary btn-xs" style="color:#dc2626;">🗑️ Clear</button>
          <button type="button" id="v96RrBack" class="btn btn-secondary btn-xs">← Back</button>
        </div>
      </div>
      ${citiesHtml}
    `;

    document.getElementById("v96RrOpenMap").onclick = () => window.open("https://gujrera.gujarat.gov.in/#/map-public/public-page-map", "_blank", "noopener");
    document.getElementById("v96RrSyncNow").onclick = async () => {
      if(directEnrichRunning){alert("Stop enrichment before syncing.");return;}
      const res = await importBrowserGujReraCapture();
      if (!res || !res.totalPins) {
        if (typeof showToast === "function") showToast("Open GujRERA Map, select District & click Filter first!");
        return;
      }
      if (typeof showToast === "function") showToast(`✅ Synced ${res.totalPins.toLocaleString("en-IN")} unique RERA sites!`);
      openRoadPinRankerView();
    };
    document.getElementById("v96RrClear").onclick = async () => {
      if(directEnrichRunning){alert("Stop enrichment before clearing.");return;}
      await clearLiveGujReraData();
      if (typeof showToast === "function") showToast("Cleared live GujRERA pins.");
      openRoadPinRankerView();
    };
    document.getElementById("v1083Rules").onclick=()=>GVLCOpportunity.configure();
    document.getElementById("v108Health").onclick=async()=>{
      const x=await loadLiveGujReraData(); const p=x?.pins||[];const scans=await MasterDB.getAllScanProfiles();const members=await MasterDB.getAllMembers();
      const lines=[`Accounts: ${members.length}`,`Scan profiles: ${scans.length}`,`Missing scan city: ${scans.filter(v=>!GVLCIntegrity.clean(v.city)).length}`,`Located RERA records: ${p.length}`,`Numeric ID coverage: ${p.filter(GVLCIntegrity.id).length}/${p.length}`,`Registration + promoter: ${p.filter(v=>v[5]&&v[6]).length}`,`Pending location: ${(x?.pendingDetails||[]).length}`,`Scan-to-basic factor 0.51 is an estimate; verify report periods before use.`,`Historical location totals may use estimated allocation; reimport original raw scans for site-level data.`];
      alert(lines.join("\n"));
    };
    document.getElementById("v1081Diagnostic").onclick=async()=>{
      const current=await loadLiveGujReraData();const cap=await peekBrowserGujReraCapture();
      const local=await chrome.storage.local.get(["gvlc_rera_directory_diagnostic","gvlc_rera_manual_diagnostic"]);
      const diag={version:"11.3.1",savedPins:current?.pins?.length||0,savedIds:(current?.pins||[]).filter(GVLCIntegrity.id).length,bufferPins:cap?.pins?.length||0,bufferIds:cap?.withIdCount||0,method:cap?.method||current?.method||"",directory:local.gvlc_rera_directory_diagnostic||null,manualCapture:local.gvlc_rera_manual_diagnostic||null};
      const url=URL.createObjectURL(new Blob([JSON.stringify(diag,null,2)],{type:"application/json"}));const a=document.createElement("a");a.href=url;a.download="GVLC_RERA_Diagnostics.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
    };
    // Save directory identities before detail requests; details are independently checkpointed.
    const saveReraBatch=async(rows,evidence,attempts={})=>{
      const latest=await loadLiveGujReraData();if(!latest?.pins?.length)throw Error("Saved map data unavailable; nothing overwritten.");
      const merged=GVLCIntegrity.merge([...(latest.pins||[]),...(latest.pendingDetails||[])],rows);
      // Merge keeps existing non-empty values. Replace only a date when the same ID has a later official date.
      const incoming=new Map(rows.filter(GVLCIntegrity.id).map(p=>[GVLCIntegrity.id(p),p]));
      for(const p of merged.pins){const q=incoming.get(GVLCIntegrity.id(p));if(q&&GVLCReraDirectory.parseUnitSummary(q[11]).units&&(evidence[GVLCIntegrity.id(p)]?.fieldAuditVersion===3||!GVLCReraDirectory.parseUnitSummary(p[11]).units))p[11]=q[11];if(q&&q[10]&&/^\d{4}-\d{2}-\d{2}$/.test(q[10])&&(!p[10]||(/^\d{4}-\d{2}-\d{2}$/.test(p[10])&&q[10]>p[10])))p[10]=q[10];}
      const prevEvidence={...(latest.directoryEvidence||{})};for(const [id,v] of Object.entries(evidence)){const old=prevEvidence[id]||{};const next={...old};for(const [k,x] of Object.entries(v))if(x!==''&&x!==undefined)next[k]=x;if(old.detailSaved&&!v.detailSaved){next.detailSaved=true;next.method=old.method;next.detailIdentity=old.detailIdentity;for(const k of ["totalUnits","bookedUnits","unbookedUnits","rawUnits","unitConflict","fieldAuditVersion","unitsFound"])if(k in old)next[k]=old[k];}if(v.fieldAuditVersion===3&&(v.totalUnits||v.rawUnits||v.unitConflict)){for(const k of ["bookedUnits","unbookedUnits"])next[k]=v.unitConflict?"":(v[k]??"");}prevEvidence[id]=next;}
      await saveLiveGujReraData({...latest,...merged,totalPins:merged.pins.length,withIdCount:merged.pins.filter(GVLCIntegrity.id).length,enrichedCount:merged.pins.filter(p=>p[5]&&p[6]&&p[10]).length,redCount:merged.pins.filter(p=>p[9]>=100).length,greenCount:merged.pins.filter(p=>p[9]>=50&&p[9]<100).length,blueCount:merged.pins.filter(p=>p[9]>0&&p[9]<50).length,cityCounts:computeGujReraMetroBreakdown(merged.pins),directoryEvidence:prevEvidence,directoryAttempts:{...(latest.directoryAttempts||{}),...attempts}});
      return merged.pins;
    };
    const getReraJSON=async(url)=>{const r=await fetch(url,{credentials:"omit",signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error(`HTTP ${r.status}`);try{return await r.json();}catch(_){throw Error("Response is not JSON");}};
    const runReraDetails=async(btn,eligible,limit,diag)=>{
      const base="https://gujrera.gujarat.gov.in";const persist=()=>chrome.storage.local.set({gvlc_rera_directory_diagnostic:diag});
      for(const {p,e:entry} of eligible.slice(0,limit)){
        if(directEnrichStopFlag)break;diag.attempted++;btn.textContent=`Stop (${diag.attempted}/${Math.min(limit,eligible.length)})`;
        try{let d=null,sourceEndpoint="",issues=[];
          for(const endpoint of ["/project_reg/public/getproject-details/","/project_reg/map/project-attr/"]){
            try{const raw=await getReraJSON(`${base}${endpoint}${entry.id}`);
              const node=raw?.data?.projectDetail??raw?.data?.projectDetails??raw?.data?.projectAttr??raw?.data;
              if(diag.detailSchemas.length<20)diag.detailSchemas.push({id:entry.id,endpoint,outer:Object.keys(raw||{}),data:Object.keys(raw?.data||{}),projectDetail:Array.isArray(node)?Object.keys(node[0]||{}):Object.keys(node||{})});
              const audit=GVLCReraDirectory.unitAudit(raw);let auditEntry=null;if(diag.unitFieldSamples.length<20){auditEntry={id:entry.id,endpoint,sourceFields:audit};diag.unitFieldSamples.push(auditEntry);}const parsed=GVLCReraDirectory.detail(raw,entry);if(auditEntry)auditEntry.parsed={...GVLCReraDirectory.unitFields(parsed.fields),blocks:parsed.fields.blocks,conflict:!!parsed.fields.unitConflict};if(!d){d=parsed;sourceEndpoint=endpoint;}else{const combined={...d.fields};for(const k of ['units','booked','unbooked','blocks']){const incoming=parsed.fields[k];if(incoming===''||incoming===undefined)continue;if(!combined[k])combined[k]=incoming;else if(k!=='blocks'&&combined[k]!==incoming){combined.unitConflict=true;issues.push(`Conflicting ${k} across endpoints`);combined[k]='';}}if(parsed.fields.rawUnits)combined.rawUnits=parsed.fields.rawUnits;if(parsed.fields.unitConflict)combined.unitConflict=true;if(combined.unitConflict){combined.booked='';combined.unbooked='';}if(combined.units&&((combined.booked!==''&&combined.booked!==undefined&&+combined.booked>+combined.units)||(combined.unbooked!==''&&combined.unbooked!==undefined&&+combined.unbooked>+combined.units)||(combined.booked!==''&&combined.booked!==undefined&&combined.unbooked!==''&&combined.unbooked!==undefined&&+combined.booked+ +combined.unbooked!==+combined.units))){combined.booked='';combined.unbooked='';combined.unitConflict=true;}d={...d,fields:combined};sourceEndpoint+=' + '+endpoint;}if(d.fields.units&&d.fields.blocks&&d.fields.booked!==''&&d.fields.unbooked!=='')break;
            }catch(err){issues.push(`${endpoint}: ${err.message}`);}
          }
          if(!d)throw Error(issues.join(" | "));
          const row=GVLCReraDirectory.row(p,entry,d.fields);
          const ev=GVLCReraDirectory.evidence(entry,d.fields,{method:"official_directory_detail_name_district",district:p[4],detailSaved:true,detailIdentity:d.identity,sourceEndpoint,fieldAuditVersion:3,unitsFound:!!d.fields.units,blocksFound:!!row[13]});
          const persisted=await saveReraBatch([row],{[entry.id]:ev},{[entry.id]:(entry.attempts||0)+1});diag.updated++;const actual=persisted.find(x=>GVLCIntegrity.id(x)===entry.id);if(GVLCReraDirectory.parseUnitSummary(actual?.[11]).units)diag.unitsSaved++;if(actual?.[13])diag.blocksSaved++;if(ev.unitConflict)diag.unitConflicts++;if(issues.length&&diag.endpointWarnings.length<20)diag.endpointWarnings.push({id:entry.id,issues});
          if(diag.samples.length<3)diag.samples.push({id:entry.id,identity:d.identity,hasReg:!!row[5],hasPromoter:!!row[6],hasDate:!!row[10],hasUnits:!!GVLCReraDirectory.parseUnitSummary(actual?.[11]).units,hasBlocks:!!actual?.[13],unitConflict:!!ev.unitConflict,hasExplicitCost:!!row[9]});
        }catch(err){diag.failed++;if(diag.errors.length<15)diag.errors.push({id:entry.id,error:String(err.message)});await saveReraBatch([],{}, {[entry.id]:(entry.attempts||0)+1});}
        await persist();if(diag.failed>=3&&diag.updated===0){diag.stoppedReason="Three unsuccessful detail requests; directory IDs remain saved.";break;}await new Promise(r=>setTimeout(r,900));
      }await persist();
    };
    const makeDiag=(district)=>({district,startedAt:new Date().toISOString(),directoryRows:0,matched:0,ambiguous:0,unmatched:0,identitySaved:0,attempted:0,updated:0,failed:0,schemas:[],detailSchemas:[],unitFieldSamples:[],endpointWarnings:[],unitsSaved:0,blocksSaved:0,unitConflicts:0,errors:[],samples:[]});
    document.getElementById("v11DistrictBatch").onclick=async(e)=>{
      const btn=e.currentTarget;if(directEnrichRunning){directEnrichStopFlag=true;btn.textContent="Stopping after current request…";return;}
      const defaults=["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Bhavnagar","Anand","Bharuch","Jamnagar","Junagadh","Navsari","Mehsana","Morbi"];
      const raw=prompt("Company-authorized public directory sync only. Enter official district names, comma separated. Existing completed checkpoints are skipped; failed districts can be retried.",defaults.join(", "));if(raw===null)return;
      const districts=[...new Set(raw.split(",").map(x=>x.trim()).filter(x=>/^[a-zA-Z ]{2,50}$/.test(x)))];if(!districts.length)return;
      if(!confirm("Fetch directory records for "+districts.length+" districts, sequentially. No access restrictions will be bypassed. Stop at any time."))return;
      directEnrichRunning=true;directEnrichStopFlag=false;
      const checkpoint=(await MasterDB.getMeta("gvlc11_district_checkpoint"))?.districts||{};
      try{for(const district of districts){if(directEnrichStopFlag)break;const k=GVLC11.norm(district);if(checkpoint[k]?.complete)continue;btn.textContent="Stop — "+district;try{const saved=await loadLiveGujReraData();if(!saved?.pins?.length)throw Error("Sync map pins first.");const list=await getReraJSON(`https://gujrera.gujarat.gov.in/dashboard/get-district-wise-projectlist/0/0/all/${encodeURIComponent(district)}/all`);const dir=GVLCReraDirectory.directory(list);if(!dir.rows.length)throw Error("No recognized directory records");const matches=GVLCReraDirectory.match(saved.pins,dir.rows,district),rows=[],evidence={};for(const {p,e:entry} of matches.pairs){rows.push(GVLCReraDirectory.row(p,entry));evidence[entry.id]=GVLCReraDirectory.evidence(entry,{}, {method:"official_directory_name_district",district});}await saveReraBatch(rows,evidence);checkpoint[k]={complete:true,matched:matches.pairs.length,ambiguous:matches.ambiguous,unmatched:matches.missing,directoryRows:dir.rows.length,at:new Date().toISOString()};}catch(err){checkpoint[k]={complete:false,error:String(err.message),at:new Date().toISOString()};await MasterDB.putMeta("gvlc11_district_checkpoint",{districts:checkpoint});break;}await MasterDB.putMeta("gvlc11_district_checkpoint",{districts:checkpoint});await new Promise(r=>setTimeout(r,1800));}alert(Object.entries(checkpoint).map(([d,v])=>d+": "+(v.complete?v.matched+" matched; "+v.ambiguous+" ambiguous":v.error)).join("\n")||"No completed district");}finally{directEnrichRunning=false;btn.textContent="District directory batch";openRoadPinRankerView();}
    };
    document.getElementById("v1081Directory").onclick=async(e)=>{
      const btn=e.currentTarget;if(directEnrichRunning){directEnrichStopFlag=true;btn.textContent="Stopping…";return;}
      const districts=["Ahmedabad","Surat","Vadodara","Rajkot","Gandhinagar","Bhavnagar","Anand","Bharuch","Jamnagar","Junagadh","Navsari","Mehsana","Morbi"];
      const chosen=prompt("Choose official district:\n"+districts.join(", "),"Ahmedabad");if(chosen===null)return;const district=districts.find(d=>d.toLowerCase()===chosen.trim().toLowerCase());if(!district){alert("Select a listed district.");return;}
      const count=prompt("Save all unambiguous directory matches first. Number of additional detail requests (0–100):","10");if(count===null)return;const limit=Number(count);if(!Number.isInteger(limit)||limit<0||limit>100){alert("Enter 0 to 100.");return;}
      const diag=makeDiag(district);directEnrichRunning=true;directEnrichStopFlag=false;btn.textContent="Stop — loading directory…";
      try{const saved=await loadLiveGujReraData();if(!saved?.pins?.length)throw Error("Sync map pins first.");const list=await getReraJSON(`https://gujrera.gujarat.gov.in/dashboard/get-district-wise-projectlist/0/0/all/${encodeURIComponent(district)}/all`);
        const directory=GVLCReraDirectory.directory(list);diag.directoryRows=directory.rows.length;diag.schemas=directory.schemas;diag.directoryConflicts=directory.conflicts;if(!directory.rows.length)throw Error("No recognized directory records.");
        const matches=GVLCReraDirectory.match(saved.pins,directory.rows,district);diag.matched=matches.pairs.length;diag.ambiguous=matches.ambiguous;diag.unmatched=matches.missing;
        if(directEnrichStopFlag)return;const rows=[],evidence={};for(const {p,e:entry} of matches.pairs){rows.push(GVLCReraDirectory.row(p,entry));evidence[entry.id]=GVLCReraDirectory.evidence(entry,{}, {method:"official_directory_name_district",district});}
        const persisted=await saveReraBatch(rows,evidence);const ids=new Set(persisted.map(GVLCIntegrity.id).filter(Boolean));diag.identitySaved=matches.pairs.filter(({e})=>ids.has(e.id)).length;diag.directoryComplete=rows.filter(p=>p[5]&&p[6]&&p[10]).length;
        await chrome.storage.local.set({gvlc_rera_directory_diagnostic:diag});
        const attempts=saved.directoryAttempts||{};const eligible=matches.pairs.filter(({p,e})=>ids.has(e.id)&&(!saved.directoryEvidence?.[e.id]?.detailSaved||((saved.directoryEvidence?.[e.id]?.fieldAuditVersion||0)<3&&(!GVLCReraDirectory.parseUnitSummary(p[11]).units||!p[13])))).map(({p,e})=>({p,e:{...e,attempts:attempts[e.id]||0}})).sort((a,b)=>a.e.attempts-b.e.attempts);
        if(limit&&!directEnrichStopFlag)await runReraDetails(btn,eligible,limit,diag);
        alert(`Directory records: ${diag.directoryRows}\nUnique matches: ${diag.matched}\nDirectory IDs saved: ${diag.identitySaved}\nDirectory reg + promoter + date: ${diag.directoryComplete}\nDetails saved: ${diag.updated}/${diag.attempted}\nFailed: ${diag.failed}\nAmbiguous: ${diag.ambiguous}; unmatched: ${diag.unmatched}\nGPS match provisional. ${diag.stoppedReason||""}`);
      }catch(err){diag.errors.push(String(err.message));await chrome.storage.local.set({gvlc_rera_directory_diagnostic:diag});alert(`Directory: ${err.message}\nPreviously saved records retained.`);}finally{directEnrichRunning=false;btn.textContent="📋 Find IDs + details";openRoadPinRankerView();}
    };
    document.getElementById("v108Enrich").onclick=async(e)=>{
      const btn=e.currentTarget;if(directEnrichRunning){directEnrichStopFlag=true;btn.textContent="Stopping…";return;}const saved=await loadLiveGujReraData();
      const eligible=(saved?.pins||[]).filter(p=>GVLCIntegrity.id(p)&&(!saved.directoryEvidence?.[p[12]]?.detailSaved||((saved.directoryEvidence?.[p[12]]?.fieldAuditVersion||0)<3&&(!GVLCReraDirectory.parseUnitSummary(p[11]).units||!p[13])))).map(p=>({p,e:{id:GVLCIntegrity.id(p),name:p[3],reg:p[5],promoter:p[6],address:p[7],type:p[8],district:p[4],end:p[10],units:p[11],cost:p[9],blocks:p[13],attempts:saved.directoryAttempts?.[p[12]]||0}})).sort((a,b)=>Number(saved.directoryEvidence?.[b.e.id]?.fieldAuditVersion===2)-Number(saved.directoryEvidence?.[a.e.id]?.fieldAuditVersion===2)||Number(!!saved.directoryEvidence?.[b.e.id]?.detailSaved)-Number(!!saved.directoryEvidence?.[a.e.id]?.detailSaved)||a.e.attempts-b.e.attempts);
      if(!eligible.length){alert((saved?.pins||[]).some(GVLCIntegrity.id)?"All known IDs have a detail response or field-audit attempt. Missing fields may still require source verification.":"No known IDs. Run Find IDs + details first.");return;}
      const mode=prompt("Batch scope: enter RETEST to recheck incomplete previous records, or UPCOMING for future residential/mixed projects.","RETEST");if(mode===null)return;if(!/^(RETEST|UPCOMING)$/i.test(mode.trim())){alert("Enter RETEST or UPCOMING.");return;}if(/^UPCOMING$/i.test(mode.trim())){const today=GVLCOpportunity.today();for(let i=eligible.length-1;i>=0;i--){const p=eligible[i].p;const date=GVLCOpportunity.date(p[10]);if(!date||date<today||!/residential|mixed/i.test(p[8]||""))eligible.splice(i,1);}if(!eligible.length){alert("No upcoming residential/mixed projects requiring enrichment.");return;}}const count=prompt(`Pending known IDs / incomplete prior responses: ${eligible.length}. Prior successful but incomplete responses first. Detail batch size (1–100):`,"10");if(count===null)return;const limit=Number(count);if(!Number.isInteger(limit)||limit<1||limit>100){alert("Enter 1 to 100.");return;}
      const diag=makeDiag("Known IDs");directEnrichRunning=true;directEnrichStopFlag=false;try{await runReraDetails(btn,eligible,limit,diag);alert(`Detail responses saved: ${diag.updated}/${diag.attempted}; failed: ${diag.failed}. ${diag.stoppedReason||""} Existing IDs retained.
Projects with saved total units in this batch: ${diag.unitsSaved}/${diag.updated}. Projects with saved blocks: ${diag.blocksSaved}/${diag.updated}.
Inconsistent source booking splits: ${diag.unitConflicts}; withheld from booking columns.
Download RERA diagnostics for source field samples; review Data_Coverage.`);}catch(err){alert(err.message);}finally{directEnrichRunning=false;btn.textContent="🔎 Enrich known IDs";openRoadPinRankerView();}
    };
    document.getElementById("v98RrExportXlsx").onclick = () => {
      exportKamB2bB2cExcel(false).catch(err=>{if(typeof showToast==="function")showToast("Export failed: "+err.message);else alert(err.message);});
    };
    document.getElementById("v96RrBack").onclick = () => openMicroMarketModal();
  }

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

    titleEl.textContent = "🗺️ Micro-Market Intelligence (v11.3.1)";
    summaryEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
        <select id="v8ZoneSelect" style="flex:1; min-width:170px; padding:6px 8px; border-radius:7px; border:1px solid #d1d5db; font-weight:700; color:#810055;">
          <option value="__ALL__" ${activeZoneId === "__ALL__" ? "selected" : ""}>🇮🇳 All Configured Clusters (${zones.length})</option>
          ${zones.map((z) => `<option value="${escapeXml(z.id)}" ${activeZoneId === z.id ? "selected" : ""}>📍 ${escapeXml(z.name)}</option>`).join("")}
        </select>
        <button type="button" id="v8ToggleCfgBtn" class="btn btn-secondary btn-xs">${showConfig ? "📊 Analytics" : "⚙️ Pan-India / Branch"}</button>
      </div>
      <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; background:#eff6ff; border:1px solid #bfdbfe; border-radius:7px; padding:5px 7px; font-size:11px;">
        <span style="font-weight:800; color:#1e3a8a;">🇮🇳 Marketing PDF Scope:</span>
        <select id="v92MktScopeSelect" style="flex:1; min-width:140px; padding:3px 6px; border-radius:6px; border:1px solid #93c5fd; font-weight:700; color:#1e3a8a; font-size:11px;"></select>
      </div>
    `;

    if (showConfig) {
      actionBtn.classList.add("hidden");
      const states = Object.keys(INDIA_STATE_DISTRICTS).sort();
      bodyEl.innerHTML = `
        <div class="v7-hub-card" style="margin-bottom:8px; background:#eff6ff; border-color:#bfdbfe;">
          <div class="small-label" style="color:#1e3a8a;">🏢 Create Custom Branch (Pan-India Marketing Scope)</div>
          <div style="font-size:11px; color:#475569; margin-bottom:5px;">Combine 1 or more states into a custom branch (e.g. Chandigarh = Punjab + Haryana + HP). GPS heatmap filters strictly to selected state(s).</div>
          <input type="text" id="v92BranchNameInput" placeholder="Branch Name (e.g. Chandigarh Branch / Pune Branch)" style="width:100%; padding:5px 7px; border-radius:6px; border:1px solid #93c5fd; margin-bottom:5px; font-size:12px;" />
          <div id="v92BranchStateChips" style="display:flex; flex-wrap:wrap; gap:4px; max-height:90px; overflow-y:auto; padding:5px; background:#fff; border:1px solid #dbeafe; border-radius:6px; margin-bottom:5px;">
            ${Object.keys(PAN_INDIA_STATES).sort().map((st) => `<label style="display:inline-flex; align-items:center; gap:3px; font-size:10.5px; background:#f8fafc; border:1px solid #cbd5e1; padding:2px 6px; border-radius:99px; cursor:pointer;"><input type="checkbox" class="v92-br-st-chk" value="${escapeXml(st)}" style="width:13px; height:13px;" />${escapeXml(st)}</label>`).join("")}
          </div>
          <input type="text" id="v92BranchCitiesInput" placeholder="Optional: Override Top 4 Cities (comma-separated, else auto Top 4)" style="width:100%; padding:5px 7px; border-radius:6px; border:1px solid #93c5fd; margin-bottom:5px; font-size:11px;" />
          <div class="input-actions" style="margin-top:0;">
            <button type="button" id="v92SaveBranchBtn" class="btn btn-primary btn-xs" style="background:#1d4ed8;">💾 Save Custom Branch</button>
          </div>
          ${loadCustomBranches().length ? `<div style="margin-top:6px; font-size:11px;"><strong>Saved Branches:</strong> ${loadCustomBranches().map((b) => `<span style="display:inline-flex; align-items:center; gap:4px; background:#fff; border:1px solid #93c5fd; padding:2px 6px; border-radius:99px; margin:2px;">${escapeXml(b.name)} (${escapeXml(b.states.join("+"))}) <button type="button" class="v92-del-br" data-bid="${escapeXml(b.id)}" style="border:none; background:none; color:#dc2626; cursor:pointer; font-weight:800;">✕</button></span>`).join("")}</div>` : ""}
        </div>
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
      actionBtn.onclick = () => data.totalScans?exportExecutivePdf(data):alert("No eligible scans. Import Scan Sales in Data and select a covered territory.");

      bodyEl.innerHTML = `
        <div style="margin-bottom:8px;">${getLandmarkSvg(data.zone.landmark, data.zone.name)}</div><p style="font-size:12px;color:#174460">${escapeXml(data.dateRange)} · ${data.primaryTotalL?"Matched Scan / BS "+(100*data.totalBasicL/data.primaryTotalL).toFixed(2)+"%":"Comparison off — check Data Health"} · Basic = 51%. Original segments retained. Partial LOB excludes unclassified segments.</p>
        <div style="display:grid; grid-template-columns:repeat(2, 1fr); gap:6px; margin-bottom:8px;">
          <div class="v7-hub-card" style="margin:0; padding:8px;"><div class="muted-note">Primary Billed (BS) · ${data.primaryTotalL?"matched":"comparison off"}</div><div style="font-size:16px; font-weight:800; color:#810055;">${data.primaryTotalL > 0 ? `₹${data.primaryTotalL.toFixed(1)} L` : "Not Uploaded"}</div></div>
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
        <div style="display:flex; gap:6px; margin-bottom:8px; flex-wrap:wrap;">
          <button type="button" id="v8WaCardBtn" ${data.totalScans ? "" : "disabled"} class="btn btn-whatsapp btn-sm" style="flex:1; min-width:140px;">📸 WhatsApp Card (PNG)</button>
          <button type="button" id="v8MktPdfBtn" class="btn btn-primary btn-sm" style="flex:1; min-width:150px; background:#1d4ed8; border-color:#1d4ed8;">📢 Marketing &amp; OOH PDF</button>
          <button type="button" id="v96RoadRankBtn" class="btn btn-secondary btn-sm" style="flex:1; min-width:145px; border:1px solid #1e3a8a; color:#1e3a8a; font-weight:700;">🛣️ Road Pin Ranker</button>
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
    const mktBtn = document.getElementById("v8MktPdfBtn");
    if (mktBtn) mktBtn.onclick = async () => exportMarketingBlueprintPdf();
    const rrBtn = document.getElementById("v96RoadRankBtn");
    if (rrBtn) rrBtn.onclick = async () => openRoadPinRankerView();
    document.getElementById("v8ZoneSelect").onchange = (e) => {
      activeZoneId = e.target.value;
      openMicroMarketModal();
    };
    // Populate & wire Pan-India State / Custom Branch Selector
    const scopeSel = document.getElementById("v92MktScopeSelect");
    if (scopeSel) {
      const curScope = loadActiveMktScope();
      const customBrs = loadCustomBranches();
      const stKeys = Object.keys(PAN_INDIA_STATES).sort();
      let optsHtml = `<optgroup label="🇮🇳 Indian States (Top 4 Populous Cities)">` +
        stKeys.map((st) => `<option value="state::${escapeXml(st)}" ${(curScope.type === "state" && curScope.id === st) ? "selected" : ""}>${escapeXml(st)}${st === "Gujarat" ? " (5 Priority Metros)" : ""}</option>`).join("") +
        `</optgroup>`;
      if (customBrs.length) {
        optsHtml += `<optgroup label="🏢 Custom Branches">` +
          customBrs.map((b) => `<option value="branch::${escapeXml(b.id)}" ${(curScope.type === "branch" && curScope.id === b.id) ? "selected" : ""}>🏢 ${escapeXml(b.name)} (${escapeXml(b.states.join("+"))})</option>`).join("") +
          `</optgroup>`;
      }
      scopeSel.innerHTML = optsHtml;
      scopeSel.onchange = (e) => {
        const val = e.target.value;
        if (val.startsWith("state::")) {
          const st = val.slice(7);
          saveActiveMktScope({ type: "state", id: st, name: st, states: [st], customCities: [] });
          if (typeof showToast === "function") showToast(`Marketing Scope set to ${st} (GPS filtered to ${st})!`);
        } else if (val.startsWith("branch::")) {
          const bid = val.slice(8);
          const hit = loadCustomBranches().find((b) => b.id === bid);
          if (hit) {
            saveActiveMktScope({ type: "branch", id: hit.id, name: hit.name, states: hit.states, customCities: hit.customCities || [] });
            if (typeof showToast === "function") showToast(`Marketing Scope set to Custom Branch: ${hit.name}!`);
          }
        }
      };
    }

    const saveBrBtn = document.getElementById("v92SaveBranchBtn");
    if (saveBrBtn) {
      saveBrBtn.onclick = () => {
        const bName = (document.getElementById("v92BranchNameInput").value || "").trim();
        const checkedSt = Array.from(document.querySelectorAll(".v92-br-st-chk:checked")).map((c) => c.value);
        const citiesRaw = (document.getElementById("v92BranchCitiesInput").value || "").split(",").map((s) => s.trim()).filter(Boolean);
        if (!bName || !checkedSt.length) {
          if (typeof showToast === "function") showToast("Enter a Branch Name and select at least 1 State.");
          return;
        }
        const cur = loadCustomBranches();
        const newBr = { id: "br_" + Date.now(), name: bName, states: checkedSt, customCities: citiesRaw };
        cur.push(newBr);
        saveCustomBranches(cur);
        saveActiveMktScope({ type: "branch", id: newBr.id, name: newBr.name, states: newBr.states, customCities: newBr.customCities });
        if (typeof showToast === "function") showToast(`✅ Saved & activated Custom Branch "${bName}"!`);
        openMicroMarketModal();
      };
    }
    bodyEl.querySelectorAll(".v92-del-br").forEach((b) => {
      b.onclick = () => {
        const next = loadCustomBranches().filter((x) => x.id !== b.dataset.bid);
        saveCustomBranches(next);
        const cur = loadActiveMktScope();
        if (cur.type === "branch" && cur.id === b.dataset.bid) {
          saveActiveMktScope({ type: "state", id: "Gujarat", name: "Gujarat", states: ["Gujarat"], customCities: [] });
        }
        openMicroMarketModal();
      };
    });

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
    computeZoneAnalytics,computeMarketingBlueprint,exportExecutivePdf,loadZones,
    matchesClusterAndTowns,
    getZoneHub,
    assignZone,
    openMicroMarketModal,
    exportMarketingBlueprintPdf,
    parseAndSavePrimaryFile,
    parseAndSaveReraFile,
    loadReraData,
    parseAndSaveBizomFile,
    loadBizomData,
    saveReraData,
    saveBizomData,
    parseAndSaveAgenciesFile,
    loadAgenciesData,
    saveAgenciesData,
    loadLiveGujReraData,
    saveLiveGujReraData,
    peekBrowserGujReraCapture,
    importBrowserGujReraCapture,
    clearLiveGujReraData,
    computeGujReraMetroBreakdown,
    exportKamB2bB2cExcel,
    getPrimarySalesData,
    savePrimarySalesData,
    ARCH_SOLUTIONS_RE
  };
})();
