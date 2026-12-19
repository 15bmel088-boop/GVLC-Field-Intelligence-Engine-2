// GVLC Co-Pilot v7.0 — Intelligence, 360° Profile, Redemption, Personal Meet & QR P2P Sync Engine
// 100% Zero-CDN, Chrome Extension MV3 & iOS/Android PWA Compatible.

const GVLCv7 = (() => {
  // Cached lookups refreshed after any upload or sync
  let bankVerifiedCache = { ids: new Set(), mobiles: new Set() };
  let personalMeetsCache = { byId: new Map(), byMobile: new Map(), totalRows: 0 };
  let activeProfileMapState = null;

  // =========================================================================
  // 1. 4-PILLAR VERIFICATION & 3-TIER BANK PRIORITY LOGIC
  // =========================================================================
  function resolveBankStatus(member, redemptionsList = null) {
    const gid = String((member && (member.gvlcId || member.membershipId)) || "").trim().toUpperCase();
    const mob = XLSXParser.normalizePhone((member && member.mobile) || "");

    // Historical successful transfer evidence; explicit DSR status takes priority.
    return Field113.bank(gid);
  }

  function classifySimpleYesNo(val) {
    const s = String(val || "").trim().toLowerCase();
    if (!s || s === "-" || s === "na" || s === "n/a") return { text: "N/A", tone: "muted" };
    if (GVLC11.status(val)==="Verified") return { text: "Yes", tone: "ok" };
    return { text: "No", tone: "bad" };
  }

  function classifyKycPill(val) {
    const raw = String(val || "").trim();
    const s = raw.toLowerCase();
    if (!s || s === "-" || s === "na" || s === "no" || s.includes("not submit")) return { text: raw || "Unknown", tone: "muted" };
    if (s.includes("reject") || s.includes("fail")) return { text: raw, tone: "bad" };
    if ((s.includes("verif") || s.includes("approv") || s === "yes") && !s.includes("not") && !s.includes("pending")) return { text: raw, tone: "ok" };
    return { text: raw || "Pending", tone: "warn" };
  }

  function buildFourPillarHtml(member, redemptionsList = null, interactive = false) {
    const cc = classifySimpleYesNo(member?.ccVerified);
    const bde = classifySimpleYesNo(member?.bdeVerified);
    const bank = resolveBankStatus(member, redemptionsList);
    const kyc = classifyKycPill(member?.kycStatus);
    const bankClickable = interactive && bank.actionScript;

    return `
      <div class="v7-pillars-row">
        <span class="v7-pill tone-${cc.tone}" title="Call Centre Verification">📞 CC: <strong>${escapeHtml(cc.text)}</strong></span>
        <span class="v7-pill tone-${bde.tone}" title="BDE Verification">👤 BDE: <strong>${escapeHtml(bde.text)}</strong></span>
        <span class="v7-pill tone-${bank.tone} ${bankClickable ? "v7-pill-clickable" : ""}"
              ${bankClickable ? `data-bank-script="${bank.actionScript}" title="Tap to load matching Bank script"` : `title="${escapeHtml(bank.label)}"`}>
          🏦 Bank: <strong>${escapeHtml(bank.source === "none" ? "Data N/A" : bank.label)}</strong>${bankClickable ? " ↗" : ""}
        </span>
        <span class="v7-pill tone-${kyc.tone}" title="e-KYC Status">🪪 eKYC: <strong>${escapeHtml(kyc.text)}</strong></span>
      </div>
    `;
  }

  // =========================================================================
  // 2. PERSONAL MEET REPORT PARSER & MERGED VISIT ATTRIBUTION
  // =========================================================================
  function parsePersonalMeetRows(sheetResults) {
    const records = [];
    const seen = new Set();

    for (const sheet of sheetResults) {
      const headers = sheet.headers || [];
      const findCol = (patterns) => {
        for (const p of patterns) {
          const hit = headers.find((h) => p.test(String(h || "").trim().toLowerCase()));
          if (hit) return hit;
        }
        return "";
      };

      const colDate = findCol([/date\s*of\s*personal\s*meet/, /meet.*date/, /visit.*date/, /\bdate\b/]);
      const colId = findCol([/membership\s*id/, /gvlc\s*id/, /member\s*id/, /\bid\b/]);
      const colMob = findCol([/member\s*mobile/, /mobile/, /phone/, /contact/]);
      const colSub = findCol([/submitted\s*by/, /visited\s*by/, /officer/, /bde/, /employee/]);
      const colRole = findCol([/^\s*role\s*$/, /designation/]);
      const colPurpose = findCol([/purpose/, /objective/]);
      const colTopic = findCol([/topic/, /discussed/]);
      const colRemarks = findCol([/remark/, /note/, /comment/]);
      const colBranch = findCol([/branch/]);

      for (let i = 0; i < (sheet.rows || []).length; i++) {
        const r = sheet.rows[i];
        const gvlcId = colId ? String(r[colId] || "").trim().toUpperCase() : "";
        const mobile = colMob ? XLSXParser.normalizePhone(r[colMob]) : "";
        if (!gvlcId && !mobile) continue;

        const rawDate = colDate ? r[colDate] : "";
        const dateMs = XLSXParser.parseDateMs(rawDate);
        const dateStr = dateMs !== null ? XLSXParser.formatMsToDateStr(dateMs) : XLSXParser.formatExcelDate(rawDate);
        const submittedBy = colSub ? String(r[colSub] || "").trim() : "";
        const role = colRole ? String(r[colRole] || "").trim() : "";

        const dedupKey = `${gvlcId || mobile}::${dateMs || dateStr}::${submittedBy.toLowerCase()}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);

        records.push({
          id: dedupKey,
          gvlcId,
          mobile,
          dateMs,
          dateStr: dateStr || "-",
          submittedBy: submittedBy || "Team Member",
          role,
          purpose: colPurpose ? String(r[colPurpose] || "").trim() : "",
          topic: colTopic ? String(r[colTopic] || "").trim() : "",
          remarks: colRemarks ? String(r[colRemarks] || "").trim() : "",
          branch: colBranch ? String(r[colBranch] || "").trim() : "",
          sheetName: sheet.sheetName || ""
        });
      }
    }
    return records;
  }

  function getMergedVisitInfo(gvlcId, mobile, manualVisitsCache) {
    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");

    // Manual tick
    const visitKey = MasterDB.makeVisitKey(cleanId, cleanMob);
    let manualRec = visitKey && manualVisitsCache ? manualVisitsCache.byKey.get(visitKey) : null;
    if (!manualRec && cleanMob && manualVisitsCache) manualRec = manualVisitsCache.byMobile.get(cleanMob);

    // Uploaded Personal Meet Report
    let pmEntry = cleanId ? personalMeetsCache.byId.get(cleanId) : null;
    if (!pmEntry && cleanMob) pmEntry = personalMeetsCache.byMobile.get(cleanMob);

    const manualMs = manualRec && Number.isFinite(manualRec.metAtMs) ? manualRec.metAtMs : null;
    const pmMs = pmEntry && Number.isFinite(pmEntry.lastMeetMs) ? pmEntry.lastMeetMs : null;

    if (manualMs === null && pmMs === null) {
      return { isMet: false, isDueRevisit: false, daysAgo: 0, record: null, submittedBy: "", count90d: 0, history: [] };
    }

    let bestMs, bestDateStr, submittedBy, source;
    if (pmMs !== null && (manualMs === null || pmMs >= manualMs)) {
      bestMs = pmMs;
      bestDateStr = pmEntry.lastMeetStr || XLSXParser.formatMsToDateStr(pmMs);
      submittedBy = pmEntry.submittedBy || "Team";
      source = "report";
    } else {
      bestMs = manualMs;
      bestDateStr = manualRec.metDateStr;
      submittedBy = manualRec.submittedBy || "Manual Tick";
      source = "manual";
    }

    const daysAgo = Math.max(0, Math.floor((Date.now() - bestMs) / (24 * 60 * 60 * 1000)));
    const due = GVLC11.monthShift(new Date(bestMs).toISOString().slice(0,10),3);
    const isDueRevisit = GVLCOpportunity.today() >= due;
    const count90d = (pmEntry ? pmEntry.count90d : 0) + (manualMs !== null && !isDueRevisit && source === "manual" ? 1 : 0);

    return {
      isMet: true, nextEligible:due,
      isDueRevisit,
      daysAgo,
      submittedBy,
      source,
      count90d,
      history: pmEntry ? pmEntry.history : [],
      record: {
        id: manualRec ? manualRec.id : visitKey,
        metAtMs: bestMs,
        metDateStr: bestDateStr,
        submittedBy
      }
    };
  }

  // =========================================================================
  // 3. REDEMPTION REPORT PARSER + STUCK REDEMPTIONS ALERT (>7 DAYS)
  // =========================================================================
  function parseRedemptionRows(parsed) {
    const headers = parsed.headers || [];
    const findCol = (patterns) => {
      for (const p of patterns) {
        const hit = headers.find((h) => p.test(String(h || "").trim().toLowerCase()));
        if (hit) return hit;
      }
      return "";
    };

    const colRef = findCol([/reference\s*number/, /ref.*no/, /order.*id/]);
    const colStatus = findCol([/redemption\s*status/, /\bstatus\b/]);
    const colDate = findCol([/^\s*date\s*$/, /redemption\s*date/, /order\s*date/, /\bdate\b/]);
    const colQty = findCol([/quantity/, /\bqty\b/]);
    const colPts = findCol([/points_?paid/, /points/]);
    const colVal = findCol([/^\s*value\s*$/, /amount/, /rupees/]);
    const colProd = findCol([/product_?name/, /product/, /reward/, /item/]);
    const colId = findCol([/membership\s*id/, /gvlc\s*id/, /member\s*id/]);
    const colName = findCol([/member_?name/, /carpenter/, /\bname\b/]);
    const colMob = findCol([/mobile/, /phone/]);
    const colBranch = findCol([/branch/]);
    const colBde = findCol([/mapped_?bde/, /bde/]);
    const colAppBde = findCol([/approved\s*bde/]);
    const colAppBh = findCol([/approved\s*bh/]);

    const out = [];
    for (let i = 0; i < (parsed.rows || []).length; i++) {
      const r = parsed.rows[i];
      const gvlcId = colId ? String(r[colId] || "").trim().toUpperCase() : "";
      const mobile = colMob ? XLSXParser.normalizePhone(r[colMob]) : "";
      if (!gvlcId && !mobile) continue;

      const refNo = colRef ? String(r[colRef] || "").trim() : `ROW-${i + 1}`;
      const productName = colProd ? String(r[colProd] || "").trim() : "";
      const status = colStatus ? String(r[colStatus] || "").trim() : "";
      const rawDate = colDate ? r[colDate] : "";
      const dateMs = XLSXParser.parseDateMs(rawDate);
      const dateStr = dateMs !== null ? XLSXParser.formatMsToDateStr(dateMs) : XLSXParser.formatExcelDate(rawDate);
      const isBankTransfer = /bank\s*transfer/i.test(productName);

      out.push({
        refKey: `${refNo}::${i}`,
        refNo,
        gvlcId,
        memberName: colName ? String(r[colName] || "").trim() : "",
        mobile,
        dateMs,
        dateStr: dateStr || "-",
        productName,
        status,
        qty: colQty ? Number(r[colQty]) || 1 : 1,
        pointsPaid: colPts ? XLSXParser.parsePointsNumber(r[colPts]) : 0,
        value: colVal ? XLSXParser.parsePointsNumber(r[colVal]) : 0,
        branch: colBranch ? String(r[colBranch] || "").trim() : "",
        mappedBde: colBde ? String(r[colBde] || "").trim() : "",
        approvedBde: colAppBde ? String(r[colAppBde] || "").trim() : "",
        approvedBh: colAppBh ? String(r[colAppBh] || "").trim() : "",
        isBankTransfer
      });
    }
    return out;
  }

  function renderRedemptionBadge(status) {
    const s = String(status || "").toLowerCase();
    if (s.includes("deliver") || s.includes("credit") || s.includes("success")) {
      return `<span class="v7-pill tone-ok">✅ ${escapeHtml(status)}</span>`;
    }
    if (s.includes("pending")) {
      return `<span class="v7-pill tone-warn">⏳ ${escapeHtml(status)}</span>`;
    }
    if (s.includes("cancel") || s.includes("reject") || s.includes("fail")) {
      return `<span class="v7-pill tone-bad">❌ ${escapeHtml(status)}</span>`;
    }
    return `<span class="v7-pill tone-muted">${escapeHtml(status || "Unknown")}</span>`;
  }

  function buildRedemptionListHtml(redemptions, cap = 25) {
    if (!redemptions || !redemptions.length) {
      return `<div class="muted-note" style="padding:6px 0;">No redemption entries found in uploaded Redemption Report.</div>`;
    }
    return redemptions.slice(0, cap).map((r) => `
      <div class="v7-red-row">
        <div class="v7-red-top">
          <strong>${r.isBankTransfer ? "🏦 " : "🎁 "}${escapeHtml(r.productName || "Redemption")}</strong>
          ${renderRedemptionBadge(r.status)}
        </div>
        <div class="v7-red-meta">
          <span>📅 ${escapeHtml(r.dateStr)}</span> •
          <span>💰 ₹${Math.round(r.value || 0).toLocaleString("en-IN")} (${Math.round(r.pointsPaid || 0).toLocaleString("en-IN")} pts)</span> •
          <span>Ref: ${escapeHtml(r.refNo)}</span>
        </div>
      </div>
    `).join("") + (redemptions.length > cap ? `<div class="muted-note">Showing latest ${cap} of ${redemptions.length} redemptions.</div>` : "");
  }

  async function openStuckRedemptionsModal(minDays = 7) {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const all = await MasterDB.getAllRedemptions();
    // V7.1: Cross-link with Penny Drop Pending list by GVLC ID or Mobile
    const pennyMeta = await MasterDB.getPennyDropList();
    const pennyItems = (pennyMeta && Array.isArray(pennyMeta.items)) ? pennyMeta.items : [];
    const pennyById = new Map();
    const pennyByMob = new Map();
    pennyItems.forEach((p) => {
      const pid = String(p.gvlcId || "").trim().toUpperCase();
      const pmob = XLSXParser.normalizePhone(p.mobile || "");
      if (pid) pennyById.set(pid, p);
      if (pmob) pennyByMob.set(pmob, p);
    });

    const nowMs = Date.now();
    const pending = all
      .filter((r) => /pending/i.test(r.status || ""))
      .map((r) => {
        const days = r.dateMs ? Math.max(0, Math.floor((nowMs - r.dateMs) / 86400000)) : 0;
        const gid = String(r.gvlcId || "").trim().toUpperCase();
        const mob = XLSXParser.normalizePhone(r.mobile || "");
        const pennyHit = (gid && pennyById.get(gid)) || (mob && pennyByMob.get(mob)) || null;
        return { ...r, daysPending: days, pennyHit };
      })
      .filter((r) => r.daysPending >= minDays)
      .sort((a, b) => (Boolean(b.pennyHit) - Boolean(a.pennyHit)) || (b.daysPending - a.daysPending));

    const pennyMatchCount = pending.filter((r) => r.pennyHit).length;

    titleEl.textContent = `⏳ Stuck Redemptions (Pending ≥ ${minDays} Days)`;
    summaryEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
        <span>Found <strong>${pending.length}</strong> stuck${pennyMatchCount ? ` • <strong style="color:#b45309;">💰 ${pennyMatchCount} Penny Drop Pending</strong>` : ""}</span>
        <div style="display:flex; gap:5px;">
          <button type="button" class="pill-btn ${minDays === 7 ? "active" : ""}" id="stuckFilter7">≥ 7d</button>
          <button type="button" class="pill-btn ${minDays === 14 ? "active" : ""}" id="stuckFilter14">≥ 14d</button>
          <button type="button" class="pill-btn ${minDays === 0 ? "active" : ""}" id="stuckFilter0">All Pending</button>
        </div>
      </div>
    `;

    actionBtn.classList.remove("hidden");
    actionBtn.textContent = "📋 Copy Bulk Escalation";
    actionBtn.onclick = () => {
      if (!pending.length) { showToast("No stuck redemptions to copy."); return; }
      const nonPenny = pending.filter((r) => !r.pennyHit);
      const listToCopy = nonPenny.length ? nonPenny : pending;
      const lines = [
        `Kindly expedite the following ${listToCopy.length} pending GVLC redemption(s)${pennyMatchCount && nonPenny.length ? ` (excluded ${pennyMatchCount} awaiting carpenter ₹1 Penny Drop confirmation)` : ""}:`,
        ...listToCopy.map((r, i) => `${i + 1}. ${r.gvlcId} (${r.memberName || "-"}) | ${r.productName} ₹${Math.round(r.value)} | Ref: ${r.refNo} | ${r.status} since ${r.dateStr} (${r.daysPending}d)`)
      ];
      copyText(lines.join("\n"));
    };

    if (!pending.length) {
      bodyEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:18px;">✅ Zero pending redemptions older than ${minDays} days!</div>`;
    } else {
      bodyEl.innerHTML = pending.map((r) => {
        const isPenny = Boolean(r.pennyHit);
        const pennyDate = (r.pennyHit && r.pennyHit.date) ? r.pennyHit.date : r.dateStr;
        const customWaMsg = isPenny
          ? `नमस्कार ${r.memberName || ""} जी (${r.gvlcId}),\n\nआपकी GVLC बैंक ट्रांसफर रिक्वेस्ट (${r.productName} ₹${Math.round(r.value)}, Ref: ${r.refNo}) के लिए ₹1 का Penny Drop Verification दिनांक ${pennyDate} को हो चुका है, लेकिन आपकी तरफ से Confirmation अभी Pending है।\n\nकृपया ₹1 प्राप्त होने का Screenshot या Confirmation WhatsApp पर भेज दें। 📲 आपकी Confirmation मिलने के बाद शेष राशि 7 कार्यदिवस में आपके खाते में जमा हो जाएगी।\n\nधन्यवाद 🙏\nGodrej Vishesh Labh Club (GVLC)`
          : `नमस्कार ${r.memberName || ""} जी (${r.gvlcId}), आपकी GVLC रिडेम्प्शन रिक्वेस्ट (${r.productName} ₹${Math.round(r.value)}, Ref: ${r.refNo}) अभी ${r.status} स्टेज में है। हमने इसे जल्दी क्लियर करवाने के लिए कंपनी में शेयर कर दिया है। धन्यवाद।`;
        return `
        <div class="v7-red-row" style="padding:10px; background:${isPenny ? "#fffbeb" : "#fff"}; border:1px solid ${isPenny ? "#f59e0b" : "#ead1e1"}; border-left:4px solid ${isPenny ? "#d97706" : "#810055"}; border-radius:9px; margin-bottom:8px;">
          <div class="v7-red-top">
            <div>
              <strong>${escapeHtml(r.memberName || "Carpenter")}</strong> • <span style="color:#810055; font-weight:700;">${escapeHtml(r.gvlcId)}</span>
            </div>
            <div style="display:flex; gap:4px; flex-wrap:wrap;">
              ${isPenny ? `<span class="v7-pill tone-warn">💰 Penny Drop Pending (${escapeHtml(pennyDate)})</span>` : ""}
              <span class="v7-pill tone-bad">${r.daysPending}d Pending</span>
            </div>
          </div>
          <div class="v7-red-meta" style="margin:4px 0;">
            ${r.isBankTransfer ? "🏦" : "🎁"} <strong>${escapeHtml(r.productName)}</strong> • ₹${Math.round(r.value).toLocaleString("en-IN")} • ${escapeHtml(r.status)} • Req: ${escapeHtml(r.dateStr)} • Ref: ${escapeHtml(r.refNo)}
          </div>
          <div class="reply-actions" style="margin-top:6px;">
            <button type="button" class="btn ${isPenny ? "btn-plum-soft" : "btn-whatsapp"} btn-xs v7-stuck-wa" data-mob="${escapeHtml(r.mobile || (r.pennyHit && r.pennyHit.mobile) || "")}" data-msg="${escapeHtml(customWaMsg)}">${isPenny ? "💰 Ask Penny Drop Confirm" : "💬 Update Carpenter"}</button>
            <button type="button" class="btn btn-primary btn-xs v7-stuck-prof" data-id="${escapeHtml(r.gvlcId)}" data-mob="${escapeHtml(r.mobile)}">👤 360° Profile</button>
          </div>
        </div>
      `;
      }).join("");

      bodyEl.querySelectorAll(".v7-stuck-wa").forEach((b) => {
        b.addEventListener("click", () => openNativeWhatsApp(b.dataset.mob, b.dataset.msg));
      });
      bodyEl.querySelectorAll(".v7-stuck-prof").forEach((b) => {
        b.addEventListener("click", () => {
          modal.classList.add("hidden");
          openCarpenterProfile(b.dataset.id, b.dataset.mob);
        });
      });
    }

    modal.classList.remove("hidden");
    document.getElementById("stuckFilter7").onclick = () => openStuckRedemptionsModal(7);
    document.getElementById("stuckFilter14").onclick = () => openStuckRedemptionsModal(14);
    document.getElementById("stuckFilter0").onclick = () => openStuckRedemptionsModal(0);
  }

  // =========================================================================
  // 4. AT-RISK HIGH-VALUE CARPENTER RADAR MODAL
  // =========================================================================
  async function openAtRiskModal() {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const profiles = await MasterDB.getAllScanProfiles();
    const atRisk = profiles
      .filter((p) => p.isAtRisk)
      .sort((a, b) => (b.totalSellingPrice || 0) - (a.totalSellingPrice || 0));

    titleEl.textContent = "⚠️ At-Risk High-Value Carpenters (Silent >45d)";
    summaryEl.innerHTML = `<strong>${atRisk.length}</strong> high-value carpenter(s) active in last 6 months with 0 scans in the last 45 days.`;
    actionBtn.classList.add("hidden");

    if (!atRisk.length) {
      bodyEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:18px;">No At-Risk high-value carpenters detected yet. Upload your Scan Sales Report in 📍 Locator first.</div>`;
    } else {
      bodyEl.innerHTML = atRisk.slice(0, 120).map((p) => `
        <div class="v7-red-row" style="padding:10px; background:#fff; border:1px solid #fcd34d; border-left:4px solid #f59e0b; border-radius:9px; margin-bottom:8px;">
          <div class="v7-red-top">
            <div><strong>${escapeHtml(p.carpenterName || "Member")}</strong> • <span style="color:#810055;">${escapeHtml(p.membershipId)}</span></div>
            <span class="v7-pill tone-warn">${escapeHtml(p.memberType || "High-Value")}</span>
          </div>
          <div class="v7-red-meta" style="margin:4px 0;">
            💰 MRP: <strong>₹${Math.round(p.totalSellingPrice).toLocaleString("en-IN")}</strong> • Last Scan: <strong>${escapeHtml(p.lastScanDateStr)}</strong> • ${escapeHtml(p.city || p.branchName || "-")}
          </div>
          <div class="reply-actions" style="margin-top:6px;">
            <button type="button" class="btn btn-whatsapp btn-xs v7-ar-wa" data-mob="${escapeHtml(p.mobile)}">💬 WhatsApp</button>
            ${p.mobile ? `<a class="btn btn-call btn-xs" href="tel:+91${escapeHtml(p.mobile)}" style="text-decoration:none; flex:0 0 38px; padding:0;">📞</a>` : ""}
            <button type="button" class="btn btn-primary btn-xs v7-ar-prof" data-id="${escapeHtml(p.membershipId)}" data-mob="${escapeHtml(p.mobile)}">👤 360° Profile</button>
          </div>
        </div>
      `).join("");

      bodyEl.querySelectorAll(".v7-ar-wa").forEach((b) => {
        b.addEventListener("click", () => openNativeWhatsApp(b.dataset.mob, ""));
      });
      bodyEl.querySelectorAll(".v7-ar-prof").forEach((b) => {
        b.addEventListener("click", () => {
          modal.classList.add("hidden");
          openCarpenterProfile(b.dataset.id, b.dataset.mob);
        });
      });
    }
    modal.classList.remove("hidden");
  }


  // =========================================================================
  // 4B. V7.2: FIRST-REDEMPTION RESCUE ENGINE (0 Redemptions, >= 2,500 Pts)
  // Auto-diagnoses exact blocker: e-KYC -> CC/BDE -> Bank -> Personal Meet (90d) -> Ready to Redeem
  // =========================================================================
  let rescueState = {
    minPoints: 2500,     // 2500 | 5000
    activity: "all",     // all | stopped | active
    blocker: "all",      // all | ekyc | ccbde | bank | pmeet | ready
    city: "",
    bde: ""
  };

  function isNoVal(v) {
    const s = String(v || "").trim().toLowerCase();
    return s === "no" || s === "n" || s === "false" || s === "pending";
  }

  function isKycVerified(v) {
    const s = String(v || "").trim().toLowerCase();
    return ((s.includes("verif") || s.includes("approv") || s === "yes" || s === "y" || s === "done" || s === "completed") &&
      !s.includes("not") && !s.includes("pending") && !s.includes("unverif") && !s.includes("reject"));
  }

  function isKycRejected(v) {
    const s = String(v || "").trim().toLowerCase();
    return s.includes("reject") || s.includes("fail") || s.includes("decline") || s.includes("disapprov");
  }

  async function computeFirstRedemptionRescue(minPoints = 2500) {
    const profiles = await MasterDB.getAllScanProfiles();
    const members = await MasterDB.getAllMembers();
    const redemptions = await MasterDB.getAllRedemptions();
    const manualVisits = await MasterDB.getAllVisitsMap();

    const expiryBalance = GVLC11.balanceIndex((await MasterDB.getPointExpiryList())?.items||[]);
    const redeemedIds = new Set();
    const redeemedMobs = new Set();
    redemptions.filter(r=>/^(delivered|completed|success(?:ful)?)$/i.test(String(r.status||"").trim())).forEach((r) => {
      if (r.gvlcId) redeemedIds.add(String(r.gvlcId).trim().toUpperCase());
      if (r.mobile) redeemedMobs.add(XLSXParser.normalizePhone(r.mobile));
    });

    const dsrById = new Map();
    const dsrByMob = new Map();
    members.forEach((m) => {
      if (m.gvlcId) dsrById.set(String(m.gvlcId).trim().toUpperCase(), m);
      if (m.mobile) dsrByMob.set(XLSXParser.normalizePhone(m.mobile), m);
    });

    const scanInfo = await MasterDB.getScanProfilesInfo();
    const refNowMs = (scanInfo && scanInfo.latestScanDateMs) ? scanInfo.latestScanDateMs : Date.now();
    const silent30Cutoff = refNowMs - 30 * 86400000;

    const list = [];
    const seen = new Set();

    // Primary pool: Scan Profiles (gives lastScanDateMs, BDE, city, MRP)
    for (let i = 0; i < profiles.length; i++) {
      const p = profiles[i];
      const gid = String(p.membershipId || "").trim().toUpperCase();
      const mob = XLSXParser.normalizePhone(p.mobile || "");
      const dedupKey = gid ? `ID::${gid}` : `M::${mob}`;
      if (!gid && !mob) continue;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);

      // Exclude anyone who has already redeemed (Personal Meet & 1st-redemption hurdles are cleared)
      if ((gid && redeemedIds.has(gid)) || (mob && redeemedMobs.has(mob))) continue;

      const dsr = (gid && dsrById.get(gid)) || (mob && dsrByMob.get(mob)) || null;
      const totalPts = GVLC11.balanceFor(expiryBalance,gid,mob);
      if(totalPts===null) continue;
      if (totalPts < minPoints) continue;

      const finalMob = mob || (dsr && dsr.mobile) || "";
      const finalName = p.carpenterName || (dsr && dsr.name) || "Carpenter";
      const city = (dsr && dsr.city) || p.city || p.branchName || "";
      const bde = p.mappedBde || "";
      const daysSilent = p.lastScanDateMs ? Math.max(0, Math.floor((refNowMs - p.lastScanDateMs) / 86400000)) : 999;
      const isStopped = !p.lastScanDateMs || p.lastScanDateMs < silent30Cutoff;

      // Diagnose Primary Blocker in strict funnel order
      const kycRaw = dsr ? dsr.kycStatus : "";
      const ccRaw = dsr ? dsr.ccVerified : "";
      const bdeRaw = dsr ? dsr.bdeVerified : "";
      const bankInfo = resolveBankStatus(dsr || { gvlcId: gid, mobile: finalMob }, []);
      const visitInfo = getMergedVisitInfo(gid, finalMob, manualVisits);

      let blockerCode = "ready";
      let blockerLabel = "Ready to Redeem (Guide Needed)";
      let blockerTone = "ok";
      let actionScript = "redemption_scheme";
      let actionLabel = "💬 Send /redeem Guide";

      if (dsr && !isKycVerified(kycRaw)) {
        blockerCode = "ekyc";
        if (isKycRejected(kycRaw)) {
          blockerLabel = "e-KYC Rejected";
          blockerTone = "bad";
          actionScript = "kyc_rejected";
          actionLabel = "💬 Send /kycrej Guide";
        } else if (/pending|submit|review/i.test(String(kycRaw || ""))) {
          blockerLabel = "e-KYC Pending";
          blockerTone = "warn";
          actionScript = "kyc";
          actionLabel = "💬 Send /kyc Update";
        } else {
          blockerLabel = "e-KYC Not Submitted";
          blockerTone = "bad";
          actionScript = "kyc_steps";
          actionLabel = "💬 Send /kycsteps Guide";
        }
      } else if (dsr && (isNoVal(ccRaw) || isNoVal(bdeRaw))) {
        blockerCode = "ccbde";
        blockerTone = "bad";
        if (isNoVal(ccRaw) && isNoVal(bdeRaw)) {
          blockerLabel = "CC & BDE Verif Pending";
          actionScript = "cc_and_bde_verification";
          actionLabel = "💬 Send /ccbde Reply";
        } else if (isNoVal(ccRaw)) {
          blockerLabel = "CC Verification Pending";
          actionScript = "cc_verification";
          actionLabel = "💬 Send /cc Reply";
        } else {
          blockerLabel = "BDE Verification Pending";
          actionScript = "bde_verification";
          actionLabel = "💬 Send /bde Cleared";
        }
      } else if (totalPts >= 5000 && bankInfo.tone !== "ok") {
        blockerCode = "bank";
        blockerTone = bankInfo.tone === "bad" ? "bad" : "warn";
        blockerLabel = `Bank ${bankInfo.shortLabel}`;
        actionScript = bankInfo.actionScript || "bank_verification";
        actionLabel = actionScript === "bank_rejection" ? "💬 Send /bankrej Guide" : "💬 Send /bank Update";
      } else if (!visitInfo.isMet || visitInfo.isDueRevisit) {
        blockerCode = "pmeet";
        blockerTone = "warn";
        blockerLabel = "No Personal Meet in 3-month window";
        actionScript = "personal_meet";
        actionLabel = "💬 Send /personalmeet";
      }

      list.push({
        membershipId: gid,
        mobile: finalMob,
        carpenterName: finalName,
        memberType: (dsr && dsr.memberType) || p.memberType || "NA",
        city,
        bde,
        totalPts,
        totalMrp: Math.round(p.totalSellingPrice || 0),
        lastScanDateStr: p.lastScanDateStr || "NA",
        daysSilent,
        isStopped,
        eligLabel: totalPts >= 5000 ? "₹1,000+ Bank / Voucher" : "₹500+ Amazon Voucher",
        blockerCode,
        blockerLabel,
        blockerTone,
        actionScript,
        actionLabel
      });
    }

    list.sort((a, b) => b.totalPts - a.totalPts);
    return list;
  }

  function exportRescueCsv(rows) {
    if (!rows.length) { showToast("No records to export."); return; }
    const esc = (v) => {
      const s = String(v === null || v === undefined ? "" : v);
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const headers = [
      "GVLC ID", "Carpenter Name", "Mobile", "Tier", "City", "Mapped BDE",
      "Reported current points", "Eligibility", "Last Scan Date", "Days Silent", "Activity", "Primary Blocker", "Report creator"
    ];
    const lines = [headers.map(esc).join(",")];
    rows.forEach((r) => {
      lines.push([
        r.membershipId, r.carpenterName, r.mobile, r.memberType, r.city, r.bde,
        r.totalPts, r.eligLabel, r.lastScanDateStr, r.daysSilent,
        r.isStopped ? "Stopped (>30d)" : "Active (<=30d)", r.blockerLabel, "Developed by Akshay Shringi"
      ].map(esc).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `GVLC_First_Redemption_Rescue_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 500);
    showToast(`Exported ${rows.length} rescue rows (CSV)!`);
  }

  async function openNeverRedeemedModal() {
    const modal = document.getElementById("v7ListModal");
    const titleEl = document.getElementById("v7ListModalTitle");
    const summaryEl = document.getElementById("v7ListModalSummary");
    const bodyEl = document.getElementById("v7ListModalBody");
    const actionBtn = document.getElementById("v7ListModalActionBtn");
    if (!modal) return;

    const allBase = await computeFirstRedemptionRescue(rescueState.minPoints);

    // Collect distinct Cities & Mapped BDEs for dropdowns
    const cities = Array.from(new Set(allBase.map((x) => x.city).filter(Boolean))).sort();
    const bdes = Array.from(new Set(allBase.map((x) => x.bde).filter(Boolean))).sort();

    // Filter by activity, city, bde first so blocker pill counts stay accurate
    const preBlocker = allBase.filter((x) => {
      if (rescueState.activity === "stopped" && !x.isStopped) return false;
      if (rescueState.activity === "active" && x.isStopped) return false;
      if (rescueState.city && x.city !== rescueState.city) return false;
      if (rescueState.bde && x.bde !== rescueState.bde) return false;
      return true;
    });

    const cnts = {
      all: preBlocker.length,
      ekyc: preBlocker.filter((x) => x.blockerCode === "ekyc").length,
      ccbde: preBlocker.filter((x) => x.blockerCode === "ccbde").length,
      bank: preBlocker.filter((x) => x.blockerCode === "bank").length,
      pmeet: preBlocker.filter((x) => x.blockerCode === "pmeet").length,
      ready: preBlocker.filter((x) => x.blockerCode === "ready").length
    };

    const visible = rescueState.blocker === "all"
      ? preBlocker
      : preBlocker.filter((x) => x.blockerCode === rescueState.blocker);

    titleEl.textContent = "🎯 First-Redemption Rescue Queue (0 Redemptions)";
    summaryEl.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
        <span>Showing <strong>${visible.length}</strong> carpenter(s) • Highest Points First</span>
        <div style="display:flex; gap:4px;">
          <button type="button" class="pill-btn ${rescueState.minPoints === 2500 ? "active" : ""}" id="resPts2500">≥ 2,500 Pts</button>
          <button type="button" class="pill-btn ${rescueState.minPoints === 5000 ? "active" : ""}" id="resPts5000">≥ 5,000 Pts</button>
        </div>
      </div>
      <div class="quick-pills" style="margin-bottom:6px;">
        <button type="button" class="pill-btn res-act-btn ${rescueState.activity === "all" ? "active" : ""}" data-act="all">All (${allBase.length})</button>
        <button type="button" class="pill-btn res-act-btn ${rescueState.activity === "stopped" ? "active" : ""}" data-act="stopped">💤 Stopped &gt;30d</button>
        <button type="button" class="pill-btn res-act-btn ${rescueState.activity === "active" ? "active" : ""}" data-act="active">⚡ Active Scanning</button>
      </div>
      <div class="map-grid" style="margin-bottom:6px;">
        <label>City
          <select id="resCitySel">
            <option value="">All Cities (${cities.length})</option>
            ${cities.map((c) => `<option value="${escapeHtml(c)}" ${rescueState.city === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
          </select>
        </label>
        <label>Mapped BDE
          <select id="resBdeSel">
            <option value="">All BDEs (${bdes.length})</option>
            ${bdes.map((b) => `<option value="${escapeHtml(b)}" ${rescueState.bde === b ? "selected" : ""}>${escapeHtml(b)}</option>`).join("")}
          </select>
        </label>
      </div>
      <div class="quick-pills" style="margin-bottom:0;">
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "all" ? "active" : ""}" data-blk="all">All (${cnts.all})</button>
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "ekyc" ? "active" : ""}" data-blk="ekyc">🪪 eKYC (${cnts.ekyc})</button>
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "ccbde" ? "active" : ""}" data-blk="ccbde">🔐 CC/BDE (${cnts.ccbde})</button>
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "bank" ? "active" : ""}" data-blk="bank">🏦 Bank (${cnts.bank})</button>
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "pmeet" ? "active" : ""}" data-blk="pmeet">🤝 Meet 3 mo (${cnts.pmeet})</button>
        <button type="button" class="pill-btn res-blk-btn ${rescueState.blocker === "ready" ? "active" : ""}" data-blk="ready">✅ Ready (${cnts.ready})</button>
      </div>
    `;

    actionBtn.classList.remove("hidden");
    actionBtn.textContent = `📥 Export CSV (${visible.length})`;
    actionBtn.onclick = () => exportRescueCsv(visible);

    if (!visible.length) {
      bodyEl.innerHTML = `<div class="muted-note" style="text-align:center; padding:18px;">No carpenters match these filters. Ensure DSR, Scan Sales &amp; Redemption Reports are loaded.</div>`;
    } else {
      bodyEl.innerHTML = visible.slice(0, 120).map((p) => {
        const lang = typeof replyLanguage !== "undefined" ? replyLanguage : "hi";
        const msg = (typeof getScriptBody === "function")
          ? getScriptBody(p.actionScript, lang, p.carpenterName, { gvlcId: p.membershipId, appendStandardFooter: true, includeHelplineNote: true })
          : `नमस्कार ${p.carpenterName} जी, आपके GVLC खाते में ${p.totalPts} पॉइंट्स हैं।`;
        return `
        <div class="v7-red-row" style="padding:10px; background:#fff; border:1px solid #ead1e1; border-left:4px solid ${p.blockerTone === "bad" ? "#dc2626" : p.blockerTone === "warn" ? "#d97706" : "#16a34a"}; border-radius:9px; margin-bottom:8px;">
          <div class="v7-red-top">
            <div><strong>${escapeHtml(p.carpenterName)}</strong> • <span style="color:#810055; font-weight:700;">${escapeHtml(p.membershipId)}</span></div>
            <span class="v7-pill tone-${p.blockerTone}">${escapeHtml(p.blockerLabel)}</span>
          </div>
          <div class="v7-red-meta" style="margin:4px 0;">
            ⭐ <strong>${p.totalPts.toLocaleString("en-IN")} Pts</strong> (${escapeHtml(p.eligLabel)}) • ${p.isStopped ? `💤 Silent ${p.daysSilent}d` : `⚡ Active (${p.lastScanDateStr})`} • ${escapeHtml(p.city || "-")} ${p.bde ? `• BDE: ${escapeHtml(p.bde)}` : ""}
          </div>
          <div class="reply-actions" style="margin-top:6px;">
            <button type="button" class="btn btn-whatsapp btn-xs v7-nr-wa" data-mob="${escapeHtml(p.mobile)}" data-msg="${escapeHtml(msg)}">${escapeHtml(p.actionLabel)}</button>
            ${p.mobile ? `<a class="btn btn-call btn-xs" href="tel:+91${escapeHtml(p.mobile)}" style="text-decoration:none; flex:0 0 38px; padding:0;">📞</a>` : ""}
            <button type="button" class="btn btn-primary btn-xs v7-nr-prof" data-id="${escapeHtml(p.membershipId)}" data-mob="${escapeHtml(p.mobile)}">👤 360°</button>
          </div>
        </div>
      `;
      }).join("") + (visible.length > 120 ? `<div class="muted-note" style="text-align:center; padding:6px;">Showing top 120 by points. Use Export CSV for all ${visible.length}.</div>` : "");

      bodyEl.querySelectorAll(".v7-nr-wa").forEach((b) => {
        b.addEventListener("click", () => openNativeWhatsApp(b.dataset.mob, b.dataset.msg, { trackSafeSend: true, source: "first_redemption_rescue" }));
      });
      bodyEl.querySelectorAll(".v7-nr-prof").forEach((b) => {
        b.addEventListener("click", () => {
          modal.classList.add("hidden");
          openCarpenterProfile(b.dataset.id, b.dataset.mob);
        });
      });
    }

    modal.classList.remove("hidden");

    document.getElementById("resPts2500").onclick = () => { rescueState.minPoints = 2500; openNeverRedeemedModal(); };
    document.getElementById("resPts5000").onclick = () => { rescueState.minPoints = 5000; openNeverRedeemedModal(); };
    summaryEl.querySelectorAll(".res-act-btn").forEach((b) => {
      b.onclick = () => { rescueState.activity = b.dataset.act; openNeverRedeemedModal(); };
    });
    summaryEl.querySelectorAll(".res-blk-btn").forEach((b) => {
      b.onclick = () => { rescueState.blocker = b.dataset.blk; openNeverRedeemedModal(); };
    });
    document.getElementById("resCitySel").onchange = (e) => { rescueState.city = e.target.value; openNeverRedeemedModal(); };
    document.getElementById("resBdeSel").onchange = (e) => { rescueState.bde = e.target.value; openNeverRedeemedModal(); };
  }

  // =========================================================================
  // 5. 360° CARPENTER PROFILE & AUTHENTICITY AUDIT + LAZY INDIVIDUAL SCAN MAP
  // =========================================================================
  async function openCarpenterProfile(gvlcId, mobile) {
    const modal = document.getElementById("v7ProfileModal");
    const bodyEl = document.getElementById("v7ProfileBody");
    const titleEl = document.getElementById("v7ProfileTitle");
    if (!modal || !bodyEl) return;

    titleEl.textContent = "👤 360° Carpenter Profile";
    bodyEl.innerHTML = `<div class="muted-note" style="padding:18px; text-align:center;">⏳ Loading 360° profile...</div>`;
    modal.classList.remove("hidden");

    const cleanId = String(gvlcId || "").trim().toUpperCase();
    const cleanMob = XLSXParser.normalizePhone(mobile || "");

    let member = null;
    if (cleanId) member = await MasterDB.findByGvlcId(cleanId);
    const mobileMember = cleanMob ? await MasterDB.findByMobile(cleanMob) : null;
    if(member && mobileMember && String(member.gvlcId).toUpperCase()!==String(mobileMember.gvlcId).toUpperCase()){bodyEl.textContent="Member ID and mobile resolve to different accounts. Review identity.";return;}
    if(!member && !cleanId)member=mobileMember;
    if(!member && cleanId && mobileMember){bodyEl.textContent="GVLC ID not matched; verify identity.";return;}

    const finalId = (member && member.gvlcId) || cleanId;
    const finalMob = (member && member.mobile) || cleanMob;

    const scanProf = await MasterDB.getScanProfileByIdOrMobile(finalId, finalMob);
    const redemptions = await MasterDB.getRedemptionsByGvlcId(finalId, finalMob);
    const manualVisits = await MasterDB.getAllVisitsMap();
    const visitInfo = getMergedVisitInfo(finalId, finalMob, manualVisits);

    const displayName = (member && member.name) || (scanProf && scanProf.carpenterName) || "GVLC Carpenter";
    titleEl.textContent = `👤 ${displayName} (${finalId || finalMob || "Profile"})`;

    // Verification 4-Pillar Bar
    const pillarsHtml = buildFourPillarHtml(member || { gvlcId: finalId, mobile: finalMob }, redemptions, false);

    // Authenticity & At-Risk Audit Box
    let auditHtml = "";
    if (scanProf) {
      const flagPills = [];
      if (scanProf.isSuspicious) {
        (scanProf.authFlags || []).forEach((fl) => {
          flagPills.push(`<div class="v7-audit-alert bad">⚠️ <strong>Review signal:</strong> ${escapeHtml(fl)}</div>`);
        });
      } else if (scanProf.gpsScanCount > 0) {
        flagPills.push(`<div class="v7-audit-alert ok">✅ <strong>No legacy anomaly flag</strong> (${scanProf.groupedPins.length} distinct GPS spot(s) • Max single-spot: ${scanProf.singleSpotPct}% • Max same-day jump: ${scanProf.maxSameDayJumpKm} km)</div>`);
      }
      if (scanProf.isAtRisk) {
        flagPills.push(`<div class="v7-audit-alert warn">⚠️ <strong>At-Risk High-Value Carpenter:</strong> Silent &gt;45 days (Last scan: ${escapeHtml(scanProf.lastScanDateStr)})</div>`);
      }
      auditHtml = flagPills.join("");
    }

    // Lifecycle Grid
    const enrollStr = (member && member.enrollmentDateStr) || "-";
    const firstLoginStr = (member && member.firstLoginDateStr) || "-";
    const firstScanStr = (scanProf && scanProf.firstScanDateStr) || (member && member.firstScanDateStr) || "-";
    const lastScanStr = (scanProf && scanProf.lastScanDateStr) || "-";
    const tierStr = (member && member.memberType) || (scanProf && scanProf.memberType) || "NA";
    const cityStr = (member && member.city) || (scanProf && scanProf.city) || "-";
    const bdeStr = (scanProf && scanProf.mappedBde) || "-";
    const lastMeetLabel = visitInfo.isMet
      ? `${visitInfo.record.metDateStr} (by ${visitInfo.submittedBy})`
      : "Not Met Yet";

    // Segment & Product Breakdown
    let segHtml = `<div class="muted-note">No scan sales data linked for this carpenter yet.</div>`;
    if (scanProf && scanProf.segmentBreakdown && scanProf.segmentBreakdown.length) {
      segHtml = `
        <div class="v7-seg-table-wrap">
          <table class="v7-seg-table">
            <thead><tr><th>Segment</th><th>Scans</th><th>MRP (₹)</th><th>Top SKUs</th></tr></thead>
            <tbody>
              ${scanProf.segmentBreakdown.map((s) => `
                <tr>
                  <td><strong>${escapeHtml(s.segment)}</strong></td>
                  <td>${s.scans.toLocaleString("en-IN")}</td>
                  <td>₹${Math.round(s.mrp).toLocaleString("en-IN")}</td>
                  <td style="font-size:11px; color:#543848;">${(s.topSkus || []).map((k) => `${escapeHtml(k.code)} (${k.count})`).join(", ") || "-"}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      `;
    }

    // Personal Meet History
    const meetHistoryHtml = (visitInfo.history && visitInfo.history.length)
      ? visitInfo.history.slice(0, 12).map((h) => `
          <div class="v7-red-row">
            <div class="v7-red-top">
              <strong>📅 ${escapeHtml(h.dateStr)}</strong>
              <span class="v7-pill tone-ok">👤 ${escapeHtml(h.submittedBy)}${h.role ? ` (${escapeHtml(h.role)})` : ""}</span>
            </div>
            <div class="v7-red-meta">${escapeHtml(h.purpose || h.topic || h.remarks || "Personal Meeting")}</div>
          </div>
        `).join("")
      : `<div class="muted-note">No uploaded Personal Meet records for this carpenter.</div>`;

    const hasPins = Boolean(scanProf && scanProf.groupedPins && scanProf.groupedPins.length > 0);

    bodyEl.innerHTML = `
      <div class="v7-prof-header-actions">
        <div style="font-size:12.5px; color:#4a3542;">
          <strong>ID:</strong> ${escapeHtml(finalId || "N/A")} &nbsp;|&nbsp; <strong>Mobile:</strong> ${escapeHtml(finalMob || "N/A")} &nbsp;|&nbsp; <strong>Tier:</strong> ${escapeHtml(tierStr)}
        </div>
        <div style="display:flex; gap:6px; margin-top:6px;">
          ${finalMob ? `<button type="button" class="btn btn-whatsapp btn-xs" id="v7ProfWaBtn">💬 WhatsApp</button>` : ""}
          ${finalMob ? `<a class="btn btn-call btn-xs" href="tel:+91${escapeHtml(finalMob)}" style="text-decoration:none;">📞 Call</a>` : ""}
          ${hasPins ? `<button type="button" class="btn btn-plum-soft btn-xs" id="v7ProfLoadMapBtn">🗺️ Load Scan History Map (${scanProf.groupedPins.length} Pins)</button>` : ""}
        </div>
      </div>

      ${pillarsHtml}
      ${auditHtml}

      <div id="v7ProfScanMapBox" class="v7-prof-map-box hidden"></div>

      <div class="v7-section-title">📅 Lifecycle &amp; Field Summary</div>
      <div class="v7-lifecycle-grid">
        <div><span>Enrollment</span><strong>${escapeHtml(enrollStr)}</strong></div>
        <div><span>First Login</span><strong>${escapeHtml(firstLoginStr)}</strong></div>
        <div><span>First Scan</span><strong>${escapeHtml(firstScanStr)}</strong></div>
        <div><span>Latest Scan</span><strong>${escapeHtml(lastScanStr)}</strong></div>
        <div><span>City / BDE</span><strong>${escapeHtml(cityStr)} / ${escapeHtml(bdeStr)}</strong></div>
        <div><span>Next eligible ${visitInfo.nextEligible||"—"} · Last meet</span><strong>${escapeHtml(lastMeetLabel)}</strong></div>
      </div>

      ${scanProf ? `
      <div class="loc-stats" style="margin:8px 0;">
        <div><div class="loc-stat-val">${scanProf.totalScans.toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Total Scans</div></div>
        <div><div class="loc-stat-val">₹${Math.round(scanProf.totalSellingPrice).toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Total MRP</div></div>
        <div><div class="loc-stat-val">${Math.round(scanProf.totalPointsAwarded).toLocaleString("en-IN")}</div><div class="loc-stat-lbl">Scan Points</div></div>
      </div>` : ""}

      <div class="v7-section-title">📦 Segment &amp; Product Breakdown</div>
      ${segHtml}

      <div class="v7-section-title">🏦 Redemption History (${redemptions.length})</div>
      ${buildRedemptionListHtml(redemptions, 25)}

      <div class="v7-section-title">🤝 Personal Meet History (${visitInfo.history.length})</div>
      ${meetHistoryHtml}
    `;

    await GVLC11UI.appendProfile(bodyEl, finalId, finalMob, member, scanProf, redemptions, visitInfo);
    const waBtn = document.getElementById("v7ProfWaBtn");
    if (waBtn) waBtn.onclick = () => openNativeWhatsApp(finalMob, "");

    const mapBtn = document.getElementById("v7ProfLoadMapBtn");
    if (mapBtn && hasPins) {
      mapBtn.onclick = () => {
        const box = document.getElementById("v7ProfScanMapBox");
        if (!box.classList.contains("hidden")) {
          box.classList.add("hidden");
          mapBtn.textContent = `🗺️ Load Scan History Map (${scanProf.groupedPins.length} Pins)`;
          return;
        }
        box.classList.remove("hidden");
        mapBtn.textContent = "🗺️ Hide Scan Map";
        renderIndividualScanMap(box, scanProf.groupedPins);
      };
    }
  }

  // Lazy-loaded zero-dependency individual carpenter GPS scan history map
  function renderIndividualScanMap(container, pins) {
    if (!pins || !pins.length) return;
    let minLat = 90, maxLat = -90, minLng = 180, maxLng = -180;
    pins.forEach((p) => {
      if (p.lat < minLat) minLat = p.lat;
      if (p.lat > maxLat) maxLat = p.lat;
      if (p.lng < minLng) minLng = p.lng;
      if (p.lng > maxLng) maxLng = p.lng;
    });
    const cLat = (minLat + maxLat) / 2;
    const cLng = (minLng + maxLng) / 2;
    const spanKm = Math.max(1, GVLCLocator.haversineKm(minLat, minLng, maxLat, maxLng));
    const zoom = spanKm > 150 ? 7 : spanKm > 60 ? 9 : spanKm > 20 ? 11 : spanKm > 5 ? 12 : 14;

    container.innerHTML = `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:6px 9px; background:#faf6f8; border-bottom:1px solid #ead1e1; font-size:11.5px; font-weight:700; color:#810055;">
        <span>📍 Historical GPS Scan Pins (${pins.length} spots • Span ~${Math.round(spanKm)} km)</span>
        <a href="https://maps.google.com/?q=${pins[0].lat},${pins[0].lng}" target="_blank" rel="noopener" style="color:#1d4ed8; text-decoration:none;">Open Latest ↗</a>
      </div>
      <div id="v7MiniMapStage" style="position:relative; width:100%; height:260px; overflow:hidden; background:#eef2f6;"></div>
      <div id="v7MiniMapPinInfo" style="padding:6px 9px; font-size:11.5px; background:#fff; border-top:1px solid #ead1e1; color:#3b2a34;">
        Tap any numbered pin to inspect scan count &amp; latest date at that location.
      </div>
    `;

    const stage = document.getElementById("v7MiniMapStage");
    const infoEl = document.getElementById("v7MiniMapPinInfo");
    const w = stage.clientWidth || 340;
    const h = 260;
    const TILE = 256;

    const toPx = (lat, lng, z) => {
      const scale = TILE * Math.pow(2, z);
      const sin = Math.sin((Math.max(-85, Math.min(85, lat)) * Math.PI) / 180);
      return {
        x: ((lng + 180) / 360) * scale,
        y: (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * scale
      };
    };

    const centerPx = toPx(cLat, cLng, zoom);
    const left = centerPx.x - w / 2;
    const top = centerPx.y - h / 2;
    const maxTile = Math.pow(2, zoom);

    // Load CARTO light tiles (clean & MV3 friendly)
    for (let tx = Math.floor(left / TILE) - 1; tx <= Math.floor((left + w) / TILE) + 1; tx++) {
      for (let ty = Math.floor(top / TILE) - 1; ty <= Math.floor((top + h) / TILE) + 1; ty++) {
        if (ty < 0 || ty >= maxTile) continue;
        const wx = ((tx % maxTile) + maxTile) % maxTile;
        const img = document.createElement("img");
        img.referrerPolicy = "strict-origin-when-cross-origin";
          img.src = `https://tile.openstreetmap.org/${zoom}/${wx}/${ty}.png`;
        img.referrerPolicy = "strict-origin-when-cross-origin";
        img.style.cssText = `position:absolute; width:256px; height:256px; left:${Math.round(tx * TILE - left)}px; top:${Math.round(ty * TILE - top)}px; pointer-events:none;`;
        stage.appendChild(img);
      }
    }

    // Plot grouped pins with scan counts
    pins.forEach((p, idx) => {
      const pt = toPx(p.lat, p.lng, zoom);
      const sx = pt.x - left;
      const sy = pt.y - top;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "v7-mini-pin" + (idx === 0 ? " latest" : "");
      btn.style.left = `${sx.toFixed(1)}px`;
      btn.style.top = `${sy.toFixed(1)}px`;
      btn.textContent = p.count > 99 ? "99+" : String(p.count);
      btn.title = `${p.count} scan(s) • Latest: ${p.lastDateStr}`;
      btn.onclick = () => {
        infoEl.innerHTML = `<strong>📍 Spot #${idx + 1}:</strong> ${p.count} scan(s) • Latest: <strong>${escapeHtml(p.lastDateStr || "-")}</strong> • GPS: <code>${p.lat}, ${p.lng}</code> <a href="https://maps.google.com/?q=${p.lat},${p.lng}" target="_blank" rel="noopener" style="margin-left:6px; color:#810055; font-weight:700;">Maps ↗</a>`;
      };
      stage.appendChild(btn);
    });
  }

  // =========================================================================
  // 6. PURE-JS QR CODE RENDERER (Zero External CDN — 100% MV3 Compliant)
  // Generates crisp Version 2 (25x25) QR Code for short sync codes ("GVLC-XXXXXX")
  // =========================================================================
  function drawSimpleQRCode(canvas, text) {
    // Minimal Reed-Solomon + Byte-mode QR Version 2-L (up to 32 ASCII bytes)
    const dataBytes = Array.from(new TextEncoder().encode(text));
    const version = 2;
    const size = 25;
    const totalCodewords = 44;
    const dataCodewords = 34;
    const ecCodewords = 10;

    // Encode byte mode bitstream
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    pushBits(4, 4); // Byte mode
    pushBits(dataBytes.length, 8);
    dataBytes.forEach((b) => pushBits(b, 8));
    pushBits(0, Math.min(4, dataCodewords * 8 - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);
    const bytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i + j];
      bytes.push(b);
    }
    const pads = [0xec, 0x11];
    let pi = 0;
    while (bytes.length < dataCodewords) bytes.push(pads[pi++ % 2]);

    // GF(256) Reed-Solomon for 10 EC codewords
    const exp = new Uint8Array(512);
    const log = new Uint8Array(256);
    let x = 1;
    for (let i = 0; i < 255; i++) {
      exp[i] = x;
      log[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
    const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

    let gen = [1];
    for (let i = 0; i < ecCodewords; i++) {
      const next = new Array(gen.length + 1).fill(0);
      for (let j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], exp[i]);
      }
      gen = next;
    }

    const msg = bytes.concat(new Array(ecCodewords).fill(0));
    for (let i = 0; i < dataCodewords; i++) {
      const coef = msg[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
    const allBytes = bytes.concat(msg.slice(dataCodewords));

    // Build 25x25 matrix
    const mat = Array.from({ length: size }, () => new Array(size).fill(null));
    const setMod = (r, c, v) => { if (r >= 0 && r < size && c >= 0 && c < size) mat[r][c] = v ? 1 : 0; };
    const drawFinder = (r0, c0) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inB = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const dark = inB && (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
          setMod(r0 + r, c0 + c, dark);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Alignment pattern at (18,18) for Version 2
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        setMod(18 + r, 18 + c, Math.max(Math.abs(r), Math.abs(c)) !== 1);
      }
    }
    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setMod(6, i, i % 2 === 0);
      setMod(i, 6, i % 2 === 0);
    }
    // Dark module & reserve format info
    setMod(size - 8, 8, 1);
    for (let i = 0; i < 9; i++) {
      if (mat[8][i] === null) mat[8][i] = 0;
      if (mat[i][8] === null) mat[i][8] = 0;
    }
    for (let i = size - 8; i < size; i++) {
      if (mat[8][i] === null) mat[8][i] = 0;
      if (mat[i][8] === null) mat[i][8] = 0;
    }

    // Place data bits with mask 0 ((r + c) % 2 === 0)
    const allBits = [];
    allBytes.forEach((b) => { for (let i = 7; i >= 0; i--) allBits.push((b >>> i) & 1); });
    let bi = 0;
    let up = true;
    for (let col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (let k = 0; k < size; k++) {
        const row = up ? size - 1 - k : k;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (mat[row][c] === null) {
            const bit = bi < allBits.length ? allBits[bi++] : 0;
            mat[row][c] = bit ^ ((row + c) % 2 === 0 ? 1 : 0);
          }
        }
      }
      up = !up;
    }

    // Format info for EC Level L (01) + Mask 0 (000) -> 0x77c4
    const fmt = 0x77c4;
    const fBits = [];
    for (let i = 14; i >= 0; i--) fBits.push((fmt >>> i) & 1);
    const coords1 = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    const coords2 = [[size-1,8],[size-2,8],[size-3,8],[size-4,8],[size-5,8],[size-6,8],[size-7,8],[8,size-8],[8,size-7],[8,size-6],[8,size-5],[8,size-4],[8,size-3],[8,size-2],[8,size-1]];
    for (let i = 0; i < 15; i++) {
      mat[coords1[i][0]][coords1[i][1]] = fBits[i];
      mat[coords2[i][0]][coords2[i][1]] = fBits[i];
    }

    // Render to canvas
    const scale = 6;
    const quiet = 3;
    const dim = (size + quiet * 2) * scale;
    canvas.width = dim;
    canvas.height = dim;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, dim, dim);
    ctx.fillStyle = "#1f141b";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (mat[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  // =========================================================================
  // 7. QR CODE PEER-TO-PEER SYNC (NATIVE WEBRTC + PEERJS SIGNALING)
  //    + 1-TAP COMPRESSED SNAPSHOT (.gvlc.gz) FALLBACK
  // =========================================================================
  const CHUNK_SIZE = 500;
  let activeSyncWs = null;
  let activeSyncPc = null;

  function stopActiveSync() {
    try { if (activeSyncPc) activeSyncPc.close(); } catch (e) {}
    try { if (activeSyncWs) activeSyncWs.close(); } catch (e) {}
    activeSyncPc = null;
    activeSyncWs = null;
  }

  async function buildFullSyncSnapshot(fullFile=false) {
    const members = await MasterDB.getAllMembers();
    const scanProfiles = await MasterDB.getAllScanProfiles();
    const personalMeets = await MasterDB.getAllPersonalMeets();
    const redemptions = await MasterDB.getAllRedemptions();
    const pennyDropMeta = await MasterDB.getPennyDropList();
    const pointExpiryMeta = await MasterDB.getPointExpiryList();
    const primarySalesMeta = (typeof V8MicroMarkets !== "undefined") ? await V8MicroMarkets.getPrimarySalesData() : null;
    const reraMeta = (typeof V8MicroMarkets !== "undefined") ? await V8MicroMarkets.loadReraData() : null;
    const bizomMeta = (typeof V8MicroMarkets !== "undefined") ? await V8MicroMarkets.loadBizomData() : null;
    const agenciesMeta = (typeof V8MicroMarkets !== "undefined") ? await V8MicroMarkets.loadAgenciesData() : null;
    const liveGujReraMeta = (typeof V8MicroMarkets !== "undefined") ? await V8MicroMarkets.loadLiveGujReraData() : null;
    const meta = {
      masterInfo: await MasterDB.getMasterInfo(),
      scanInfo: await MasterDB.getScanProfilesInfo(),
      pmSlots: await MasterDB.getPersonalMeetSlotsMeta(),
      redInfo: await MasterDB.getRedemptionsInfo(),
      pennyDropMeta,
      pointExpiryMeta,
      primarySalesMeta,
      reraMeta,
      bizomMeta,
      agenciesMeta,
      liveGujReraMeta
    };
    const snap={version:"8.9",exportedAt:Date.now(),meta,members,scanProfiles,personalMeets,redemptions};
    if(fullFile){
      const stores=await MasterDB.exportStores();
      // Serialize Blob attachments explicitly, since JSON.stringify(Blob) loses bytes.
      for(const row of stores.media_assets||[]){if(row.blob instanceof Blob){const bytes=new Uint8Array(await row.blob.arrayBuffer());let str="";for(let i=0;i<bytes.length;i+=32768)str+=String.fromCharCode(...bytes.subarray(i,i+32768));row.blob={gvlcBase64:btoa(str),type:row.blob.type};}}
      const settings={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith("gvlc_"))settings[k]=localStorage.getItem(k);}
      snap.version="10.8";snap.stores=stores;snap.settings=settings;
      // Keep legacy arrays for previous-reader compatibility; new reader uses consistent store snapshot.
      snap.members=stores.members;snap.scanProfiles=stores.scan_profiles;snap.personalMeets=stores.personal_meets;snap.redemptions=stores.redemptions;
    }return snap;
  }

  async function applyFullSyncSnapshot(snap, onProgress) {
    if(!snap||typeof snap!=="object"||!["members","scanProfiles","personalMeets","redemptions"].every(k=>Array.isArray(snap[k])))throw Error("Invalid GVLC snapshot — required datasets missing");
    let stores={members:snap.members,scan_profiles:snap.scanProfiles,personal_meets:snap.personalMeets,redemptions:snap.redemptions};
    const patch=[];const meta=snap.meta||{};
    if(snap.stores){
      const expected=["meta","members","scan_profiles","personal_meets","redemptions","visit_history","engagement_meets","enroll_queue","media_assets"];
      if(!expected.every(k=>Array.isArray(snap.stores[k])))throw Error("Incomplete v10.8 store backup");
      stores=snap.stores;
      for(const row of stores.media_assets){if(row.blob?.gvlcBase64!==undefined){const bytes=Uint8Array.from(atob(row.blob.gvlcBase64),c=>c.charCodeAt(0));row.blob=new Blob([bytes],{type:row.blob.type||"application/octet-stream"});}else if(row.blob&&!(row.blob instanceof Blob))throw Error("Invalid media asset");}
    }else{
      const pairs={masterInfo:"master_info",scanInfo:"scan_profiles_info",redInfo:"redemptions_info",pennyDropMeta:"penny_drop_list",pointExpiryMeta:"point_expiry_list",primarySalesMeta:"primary_sales_v82",reraMeta:"rera_projects_v90",bizomMeta:"bizom_retailers_v90",agenciesMeta:"local_agencies_hubs_v92",liveGujReraMeta:"gujrera_live_pins_v96"};
      for(const [k,key] of Object.entries(pairs))if(meta[k]&&typeof meta[k]==="object")patch.push({...meta[k],key});
      if(meta.pmSlots)patch.push({key:"personal_meet_slots",slots:meta.pmSlots});
    }
    const fixMeta=(key,fn)=>{const row=(stores.meta||patch).find(x=>x.key===key);if(row)fn(row);};
    fixMeta("master_info",x=>x.count=stores.members.length);
    fixMeta("scan_profiles_info",x=>x.profileCount=stores.scan_profiles.length);
    fixMeta("redemptions_info",x=>{x.count=stores.redemptions.length;x.bankCount=stores.redemptions.filter(r=>r.isBankTransfer).length;});
    fixMeta("personal_meet_slots",x=>{for(const [k,v] of Object.entries(x.slots||{}))v.count=stores.personal_meets.filter(r=>r.slotKey===k).length;});
    fixMeta("gujrera_live_pins_v96",x=>{const m=x.value||x;if(Array.isArray(m.pins)){m.totalPins=m.pins.length;m.withIdCount=m.pins.filter(GVLCIntegrity.id).length;m.enrichedCount=m.pins.filter(p=>p[5]||p[6]).length;}});
    const total=Object.values(stores).reduce((n,rows)=>n+rows.length,0);if(onProgress)onProgress(0,total,"Validating and committing atomic restore");
    await MasterDB.restoreStores(stores,patch);
    if(snap.settings){try{for(const [key,v] of Object.entries(snap.settings))if(key.startsWith("gvlc_")&&typeof v==="string")localStorage.setItem(key,v);}catch(e){console.warn("DB restored; settings restore incomplete",e);}}
    if(onProgress)onProgress(total,total,"Restore committed");
    await refreshAllCachesAndUI();
  }

  // Export compressed .gvlc.gz file (guaranteed offline fallback!)
  async function exportCompressedSyncFile(statusEl) {
    statusEl.textContent = "⏳ Packing database, settings and media into compressed sync file...";
    const snap = await buildFullSyncSnapshot(true);
    const jsonBytes = new TextEncoder().encode(JSON.stringify(snap));
    let blob;
    let ext = ".gvlc.json";
    if (typeof CompressionStream !== "undefined") {
      const cs = new CompressionStream("gzip");
      const writer = cs.writable.getWriter();
      writer.write(jsonBytes);
      writer.close();
      const gzBuf = await new Response(cs.readable).arrayBuffer();
      blob = new Blob([gzBuf], { type: "application/gzip" });
      ext = ".gvlc.gz";
    } else {
      blob = new Blob([jsonBytes], { type: "application/json" });
    }
    const dateTag = new Date().toISOString().slice(0, 10);
    const fileName = `GVLC_Sync_Snapshot_${dateTag}${ext}`;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 600);
    const mb = (blob.size / (1024 * 1024)).toFixed(2);
    statusEl.textContent = `✅ Exported ${fileName} (${mb} MB) — contains ${snap.members.length} DSR, ${snap.scanProfiles.length} Scan Profiles, ${snap.personalMeets.length} Meets, ${snap.redemptions.length} Redemptions.`;
    showToast(`Exported ${fileName} (${mb} MB)!`);
  }

  async function importCompressedSyncFile(file, statusEl, progBarEl) {
    if (!file) return;
    statusEl.textContent = `⏳ Reading ${file.name}...`;
    try {
      let jsonText = "";
      if (file.name.toLowerCase().endsWith(".gz")) {
        const buf = await file.arrayBuffer();
        const ds = new DecompressionStream("gzip");
        const writer = ds.writable.getWriter();
        writer.write(new Uint8Array(buf));
        writer.close();
        const out = await new Response(ds.readable).arrayBuffer();
        jsonText = new TextDecoder("utf-8").decode(out);
      } else {
        jsonText = await file.text();
      }
      const snap = JSON.parse(jsonText);
      await applyFullSyncSnapshot(snap, (done, total, label) => {
        const pct = total ? Math.round((done / total) * 100) : 100;
        if (progBarEl) progBarEl.style.width = `${pct}%`;
        statusEl.textContent = `⏳ ${label} (${done.toLocaleString("en-IN")} / ${total.toLocaleString("en-IN")} • ${pct}%)`;
      });
      if (progBarEl) progBarEl.style.width = "100%";
      statusEl.textContent = `✅ Sync complete! Snapshot restored on this device.`;
      showToast("Snapshot restored!");
      return true;
    } catch (err) {
      statusEl.textContent = `❌ Import failed: ${err.message}`;
      return false;
    }
  }

  // Native WebRTC DataChannel P2P Sync (Desktop Sender)
  // QR snapshot transfer: explicit replacement, authenticated by pairing code; no silent merge.
  function qrSession(id,statusEl,onMessage){
    const token=Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,"0")).join("");
    const ws=new WebSocket(`wss://0.peerjs.com/peerjs?key=peerjs&id=${encodeURIComponent(id)}&token=${token}`);activeSyncWs=ws;
    let opened=false,heartbeat=null,timeout=setTimeout(()=>{if(activeSyncWs===ws){statusEl.textContent="Signaling timeout — relay blocked or offline. No data changed.";stopActiveSync();}},18000);
    ws.onopen=()=>{heartbeat=setInterval(()=>{if(ws.readyState===1)ws.send(JSON.stringify({type:"HEARTBEAT"}));},5000);};
    ws.onmessage=async e=>{try{const m=JSON.parse(e.data);if(m.type==="OPEN"){opened=true;clearTimeout(timeout);}await onMessage(m,ws);}catch(err){statusEl.textContent="Pairing error: "+err.message;stopActiveSync();}};
    ws.onerror=()=>{statusEl.textContent="Signaling unavailable — company network may block relay. Use approved file transfer.";};
    ws.onclose=()=>{clearTimeout(timeout);clearInterval(heartbeat);if(activeSyncWs===ws&&!opened)statusEl.textContent="Signaling closed before registration.";};return ws;
  }
  function qrPc(ws,remote,conn,statusEl){const pc=new RTCPeerConnection({iceServers:[{urls:"stun:stun.l.google.com:19302"}]});activeSyncPc=pc;const early=[];
    pc.onicecandidate=e=>{if(e.candidate&&ws.readyState===1)ws.send(JSON.stringify({type:"CANDIDATE",dst:remote,payload:{candidate:e.candidate,type:"data",connectionId:conn}}));};
    const t=setTimeout(()=>{if(activeSyncPc===pc&&pc.connectionState!=="connected"){statusEl.textContent="Peer connection timed out (ICE / network). No data changed. Use approved backup.";stopActiveSync();}},35000);
    pc.onconnectionstatechange=()=>{if(pc.connectionState==="connected"||pc.connectionState==="closed")clearTimeout(t);if(pc.connectionState==="failed"){statusEl.textContent="WebRTC connection failed. No data changed.";stopActiveSync();}};
    return {pc,async candidate(c){if(!pc.remoteDescription)early.push(c);else await pc.addIceCandidate(c);},async remote(sdp){await pc.setRemoteDescription(sdp);for(const c of early.splice(0))await pc.addIceCandidate(c);}};
  }
  async function startQrP2PSender(qrCanvas,codeDisplayEl,statusEl,progBarEl){
    if(!confirm("Use external signaling and direct WebRTC only if approved by company IT. Continue?"))return;
    stopActiveSync();const code="GVLC-"+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,"0")).join("").toUpperCase();drawSimpleQRCode(qrCanvas,code);qrCanvas.classList.remove("hidden");codeDisplayEl.textContent="Sync Code: "+code;statusEl.textContent="Preparing full local snapshot…";
    let bytes;try{const snap=await buildFullSyncSnapshot(true);bytes=new TextEncoder().encode(JSON.stringify(snap));}catch(e){statusEl.textContent="Snapshot failed: "+e.message;return;}
    statusEl.textContent="Registering pairing code with signaling relay…";let peer=null,remote='',conn='',queued=[];
    qrSession(code,statusEl,async(m,ws)=>{if(m.type==="OPEN"){statusEl.textContent="Ready — scan QR on receiving device. Confirm the transfer on both devices.";return;}if(m.type==="OFFER"&&m.payload?.sdp&&!peer){remote=m.src;conn=m.payload.connectionId;if(!confirm("Allow this paired device to receive the full confidential GVLC snapshot?")){stopActiveSync();statusEl.textContent="Pairing declined.";return;}peer=qrPc(ws,remote,conn,statusEl);peer.pc.ondatachannel=e=>{const dc=e.channel;dc.onopen=()=>{dc.send(JSON.stringify({type:"START",size:bytes.length}));statusEl.textContent="Peer connected — awaiting receiver approval.";};dc.onmessage=async ev=>{let msg;try{msg=JSON.parse(ev.data);}catch(_){return;}if(msg.type==="READY"){try{for(let i=0;i<bytes.length;i+=16384){while(dc.bufferedAmount>524288){if(dc.readyState!=="open")throw Error("Connection closed");await new Promise(r=>setTimeout(r,30));}dc.send(bytes.slice(i,i+16384));if(progBarEl)progBarEl.style.width=Math.min(99,i/bytes.length*100)+"%";}dc.send(JSON.stringify({type:"DONE"}));statusEl.textContent="Transfer sent; awaiting atomic restore confirmation…";}catch(e){statusEl.textContent=e.message;stopActiveSync();}}else if(msg.type==="COMMITTED"){statusEl.textContent="Receiver confirmed snapshot restored.";if(progBarEl)progBarEl.style.width="100%";stopActiveSync();}else if(msg.type==="DECLINED"){statusEl.textContent="Receiver declined restore.";stopActiveSync();}};};await peer.remote(m.payload.sdp);for(const x of queued.filter(x=>x.src===remote&&x.payload.connectionId===conn))await peer.candidate(x.payload.candidate);queued=[];await peer.pc.setLocalDescription(await peer.pc.createAnswer());ws.send(JSON.stringify({type:"ANSWER",dst:remote,payload:{sdp:peer.pc.localDescription,type:"data",connectionId:conn}}));}else if(m.type==="CANDIDATE"&&m.payload?.candidate){if(peer&&m.src===remote&&m.payload.connectionId===conn)await peer.candidate(m.payload.candidate);else if(queued.length<100)queued.push(m);}else if(["ERROR","ID-TAKEN","EXPIRE"].includes(m.type)){statusEl.textContent="Signaling: "+m.type;stopActiveSync();}});
  }
  async function connectQrP2PReceiver(desktopCode,statusEl,progBarEl){
    if(!confirm("Use external signaling only if approved by company IT. This is a full snapshot replacement, not merge. Continue?"))return;
    const target=String(desktopCode||"").trim().toUpperCase();if(!/^GVLC-[A-Z0-9]+$/.test(target)){statusEl.textContent="Enter pairing code.";return;}stopActiveSync();statusEl.textContent="Registering receiver…";const my="MOB-"+Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>x.toString(16).padStart(2,"0")).join("");const conn="dc_"+Date.now();let peer;
    qrSession(my,statusEl,async(m,ws)=>{if(m.type==="OPEN"){peer=qrPc(ws,target,conn,statusEl);const dc=peer.pc.createDataChannel("gvlc-sync",{ordered:true});dc.binaryType="arraybuffer";let buf=null,offset=0;dc.onmessage=async ev=>{try{if(typeof ev.data!=="string"){if(!buf||offset+ev.data.byteLength>buf.length)throw Error("Unexpected data");buf.set(new Uint8Array(ev.data),offset);offset+=ev.data.byteLength;if(progBarEl)progBarEl.style.width=Math.min(99,offset/buf.length*100)+"%";return;}const msg=JSON.parse(ev.data);if(msg.type==="START"){if(!Number.isInteger(msg.size)||msg.size<=0||msg.size>150*1024*1024)throw Error("Snapshot too large or invalid");if(!confirm("Replace this device's GVLC database with the sender snapshot? Export a backup first if you have unsynced work.")){dc.send(JSON.stringify({type:"DECLINED"}));statusEl.textContent="Restore declined.";return;}buf=new Uint8Array(msg.size);offset=0;dc.send(JSON.stringify({type:"READY"}));statusEl.textContent="Receiving snapshot…";}else if(msg.type==="DONE"){if(!buf||offset!==buf.length)throw Error("Incomplete transfer; original data retained");const snap=JSON.parse(new TextDecoder().decode(buf));await applyFullSyncSnapshot(snap);dc.send(JSON.stringify({type:"COMMITTED"}));if(progBarEl)progBarEl.style.width="100%";statusEl.textContent="Snapshot restored and confirmed.";setTimeout(stopActiveSync,1500);}}catch(e){statusEl.textContent="Restore failed: "+e.message;stopActiveSync();}};await peer.pc.setLocalDescription(await peer.pc.createOffer());ws.send(JSON.stringify({type:"OFFER",dst:target,payload:{sdp:peer.pc.localDescription,type:"data",connectionId:conn}}));statusEl.textContent="Waiting for sender approval / peer connection…";}else if(m.src===target&&m.payload?.connectionId===conn&&peer){if(m.type==="ANSWER")await peer.remote(m.payload.sdp);else if(m.type==="CANDIDATE")await peer.candidate(m.payload.candidate);}else if(["ERROR","ID-TAKEN","EXPIRE","LEAVE"].includes(m.type)){statusEl.textContent="Signaling: "+m.type+" — no data changed.";stopActiveSync();}});
  }

  // Optional Camera QR Scanner using native BarcodeDetector when available
  async function startCameraQrScan(videoEl, onCodeFound, statusEl) {
    if (!("BarcodeDetector" in window)) {
      statusEl.textContent = "ℹ️ Tip: Point your iPhone Camera app at the Desktop QR code to read the code, or type the short GVLC-XXXX code directly above!";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      videoEl.srcObject = stream;
      videoEl.classList.remove("hidden");
      await videoEl.play();
      const detector = new BarcodeDetector({ formats: ["qr_code"] });
      const scanLoop = async () => {
        if (videoEl.classList.contains("hidden")) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        try {
          const codes = await detector.detect(videoEl);
          if (codes && codes.length) {
            stream.getTracks().forEach((t) => t.stop());
            videoEl.classList.add("hidden");
            onCodeFound(codes[0].rawValue);
            return;
          }
        } catch (e) {}
        requestAnimationFrame(scanLoop);
      };
      requestAnimationFrame(scanLoop);
    } catch (e) {
      statusEl.textContent = "⚠️ Camera access unavailable — type the 6-char GVLC-XXXX code directly above.";
    }
  }

  // =========================================================================
  // 8. CACHE REFRESH & SYNC HUB UI WIRING
  // =========================================================================
  async function refreshCaches() {
    await Field113.refresh(); bankVerifiedCache = await MasterDB.getBankVerifiedSet();
    personalMeetsCache = await MasterDB.getAllPersonalMeetsSummary();
    await renderSyncHubStatus();
  }

  async function refreshAllCachesAndUI() {
    await refreshCaches();
    if (typeof window.onV7DataReloaded === "function") {
      await window.onV7DataReloaded();
    }
  }

  async function renderSyncHubStatus() {
    // Personal Meet Slots UI
    const pmSlots = await MasterDB.getPersonalMeetSlotsMeta();
    const pmStatusEl = document.getElementById("v7PmStatusBox");
    const pmSlotsEl = document.getElementById("v7PmSlotsList");
    if (pmStatusEl && pmSlotsEl) {
      const keys = Object.keys(pmSlots);
      pmStatusEl.textContent = personalMeetsCache.totalRows
        ? `✅ ${personalMeetsCache.totalRows.toLocaleString("en-IN")} Personal Meet rows merged (${personalMeetsCache.byId.size} unique carpenters)`
        : "No Personal Meet Report uploaded yet (supports multi-sheet workbook or 3 monthly slots).";
      pmSlotsEl.innerHTML = ["slot_1", "slot_2", "slot_3"].map((sk, idx) => {
        const info = pmSlots[sk];
        return `
          <div class="v7-slot-row">
            <div>
              <strong>Slot ${idx + 1}:</strong> ${info ? `${escapeHtml(info.fileName)} (${info.count} rows)` : `<span style="color:#6b5b65;">Empty</span>`}
            </div>
            <div style="display:flex; gap:4px;">
              <label for="v7PmInput_${sk}" class="btn btn-secondary btn-xs" style="margin:0;">📁 Upload</label>
              <input type="file" id="v7PmInput_${sk}" data-slot="${sk}" accept=".xlsx,.csv" class="hidden v7-pm-slot-input" />
              ${info ? `<button type="button" class="btn btn-danger btn-xs v7-pm-del-btn" data-slot="${sk}">✕</button>` : ""}
            </div>
          </div>
        `;
      }).join("");

      pmSlotsEl.querySelectorAll(".v7-pm-slot-input").forEach((inp) => {
        inp.addEventListener("change", async (e) => {
          const f = e.target.files[0];
          inp.value = "";
          if (!f) return;
          pmStatusEl.textContent = `⏳ Reading ${f.name}...`;
          try {
            const sheets = await XLSXParser.parseAllSheets(f);
            const recs = parsePersonalMeetRows(sheets);
            await MasterDB.savePersonalMeetSlot(inp.dataset.slot, recs, f.name);
            await refreshAllCachesAndUI();
            showToast(`Saved ${recs.length} Personal Meet rows to ${inp.dataset.slot.replace("_", " ")}!`);
          } catch (err) {
            pmStatusEl.textContent = `❌ Error: ${err.message}`;
          }
        });
      });

      pmSlotsEl.querySelectorAll(".v7-pm-del-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          await MasterDB.deletePersonalMeetSlot(btn.dataset.slot);
          await refreshAllCachesAndUI();
          showToast("Cleared Personal Meet slot.");
        });
      });
    }

    // Redemption Status & Stuck Alert Count
    const redInfo = await MasterDB.getRedemptionsInfo();
    const redStatusEl = document.getElementById("v7RedStatusBox");
    const stuckBtn = document.getElementById("v7OpenStuckBtn");
    if (redStatusEl) {
      if (redInfo && redInfo.count) {
        redStatusEl.textContent = `✅ ${redInfo.count.toLocaleString("en-IN")} redemptions loaded (${redInfo.bankCount.toLocaleString("en-IN")} Bank Transfers • ${bankVerifiedCache.ids.size} IDs with delivered transfers)`;
      } else {
        redStatusEl.textContent = "No Redemption Report uploaded yet.";
      }
    }
    if (stuckBtn) {
      const allRed = await MasterDB.getAllRedemptions();
      const cutoff7 = Date.now() - 7 * 86400000;
      const stuck7 = allRed.filter((r) => /pending/i.test(r.status || "") && r.dateMs && r.dateMs <= cutoff7).length;
      stuckBtn.textContent = `⏳ Stuck Redemptions (>7d): ${stuck7}`;
      stuckBtn.classList.toggle("btn-danger", stuck7 > 0);
      stuckBtn.classList.toggle("btn-secondary", stuck7 === 0);
    }

    // At-Risk Radar Count
    const scanInfo = await MasterDB.getScanProfilesInfo();
    const atRiskBtn = document.getElementById("v7OpenAtRiskBtn");
    if (atRiskBtn) {
      const ar = (scanInfo && scanInfo.atRiskCount) || 0;
      atRiskBtn.textContent = `⚠️ At-Risk High-Value (>45d): ${ar}`;
    }
    const wmEl = document.getElementById("v8FreshnessWatermark");
    if (wmEl) {
      const expMeta = await MasterDB.getPointExpiryList();
      const expCnt = (expMeta && Array.isArray(expMeta.items)) ? expMeta.items.length : 0;
      const dateSpan = (scanInfo && scanInfo.earliestScanDateStr && scanInfo.latestScanDateStr)
        ? `${scanInfo.earliestScanDateStr} → ${scanInfo.latestScanDateStr}`
        : ((scanInfo && scanInfo.latestScanDateStr) ? `Up to ${scanInfo.latestScanDateStr}` : "No Scan Sales loaded");
      wmEl.innerHTML = `📅 <strong>Scan Data:</strong> ${escapeHtml(dateSpan)} • ⏳ <strong>Expiry:</strong> ${expCnt.toLocaleString("en-IN")} accts`;
    }
    // V8.1: Update Unified 6-Report Checklist Checkboxes
    const masterInfo = await MasterDB.getMasterInfo();
    const pennyMeta = await MasterDB.getPennyDropList();
    const expMeta2 = await MasterDB.getPointExpiryList();
    const pmSlots2 = await MasterDB.getPersonalMeetSlotsMeta();
    const redInfo2 = await MasterDB.getRedemptionsInfo();

    const flags = {
      v8ChkDsr: Boolean(masterInfo && masterInfo.count > 0),
      v8ChkSales: Boolean(scanInfo && scanInfo.profileCount > 0),
      v8ChkPm: Boolean(pmSlots2 && Object.values(pmSlots2).some((s) => s && ((s.rowCount || s.count || 0) > 0))),
      v8ChkRed: Boolean(redInfo2 && redInfo2.count > 0),
      v8ChkExp: Boolean(expMeta2 && Array.isArray(expMeta2.items) && expMeta2.items.length > 0),
      v8ChkPenny: Boolean(pennyMeta && Array.isArray(pennyMeta.items) && pennyMeta.items.length > 0),
      v8ChkPrimary: Boolean(typeof V8MicroMarkets !== "undefined" && (await V8MicroMarkets.getPrimarySalesData())?.rowCount > 0),
      v9ChkRera: Boolean(typeof V8MicroMarkets !== "undefined" && (await V8MicroMarkets.loadReraData())?.totalSites > 0),
      v9ChkBizom: Boolean(typeof V8MicroMarkets !== "undefined" && (await V8MicroMarkets.loadBizomData())?.totalRetailers > 0),
      v92ChkAgencies: Boolean(typeof V8MicroMarkets !== "undefined" && (await V8MicroMarkets.loadAgenciesData())?.totalEntries > 0),
      v96ChkGujRera: Boolean(typeof V8MicroMarkets !== "undefined" && (await V8MicroMarkets.loadLiveGujReraData())?.totalPins > 0)
    };
    let coreCnt = 0;
    const coreIds = new Set(["v8ChkDsr", "v8ChkSales", "v8ChkPm", "v8ChkRed", "v8ChkExp", "v8ChkPenny", "v8ChkPrimary"]);
    Object.entries(flags).forEach(([id, ok]) => {
      const el = document.getElementById(id);
      if (el) el.checked = ok;
      if (ok && coreIds.has(id)) coreCnt++;
    });
    const chkSum = document.getElementById("v8ChecklistSummary");
    if (chkSum) {
      const reraTag = flags.v9ChkRera ? " • ✅ RERA B2B" : "";
      const bizomTag = flags.v9ChkBizom ? " • ✅ Bizom" : "";
      const agTag = flags.v92ChkAgencies ? " • ✅ Agencies" : "";
      const grTag = flags.v96ChkGujRera ? " • 📡 GujRERA Live" : "";
      const grStEl = document.getElementById("v96GujReraStatus");
      if (grStEl && typeof V8MicroMarkets !== "undefined") {
        const savedGr = await V8MicroMarkets.loadLiveGujReraData();
        const bufGr = await V8MicroMarkets.peekBrowserGujReraCapture();
        const parts = [];
        if (savedGr && savedGr.totalPins > 0) {
          const cc = savedGr.cityCounts || V8MicroMarkets.computeGujReraMetroBreakdown(savedGr.pins || []);
          parts.push(`✅ Saved: <strong>${savedGr.totalPins.toLocaleString("en-IN")} sites</strong> • Enriched: <strong>${(savedGr.enrichedCount || 0).toLocaleString("en-IN")}</strong> (🔴${savedGr.redCount || 0} • 🟢${savedGr.greenCount || 0})`);
          parts.push(`🏙️ Ahm: <strong>${(cc.Ahmedabad || 0).toLocaleString("en-IN")}</strong> • Srt: <strong>${(cc.Surat || 0).toLocaleString("en-IN")}</strong> • Gnr: <strong>${(cc.Gandhinagar || 0).toLocaleString("en-IN")}</strong> • Brd: <strong>${(cc.Vadodara || 0).toLocaleString("en-IN")}</strong> • Rjk: <strong>${(cc.Rajkot || 0).toLocaleString("en-IN")}</strong>`);
        }
        if (bufGr && bufGr.totalPins > 0) {
          parts.push(`📡 New on Map Tab: <strong style="color:#15803d;">+${bufGr.totalPins.toLocaleString("en-IN")} pins</strong> (${bufGr.updatedAt || "Live"}) — Tap 📥 Sync Pins!`);
        }
        if (parts.length) grStEl.innerHTML = parts.join("<br/>");
      }
      chkSum.innerHTML = `<strong>${coreCnt} / 7</strong> core reports loaded${reraTag}${bizomTag}${agTag}${grTag}`;
    }

    const nrBtn = document.getElementById("v7OpenNeverRedeemedBtn");
    if (nrBtn) {
      const nrList = await computeFirstRedemptionRescue(2500);
      nrBtn.textContent = `🎯 First-Redemption Rescue (≥2.5k Pts): ${nrList.length}`;
    }
  }

  function initUI() {
    // Sync Hub Toggle
    const syncToggleBtn = document.getElementById("syncHubToggleBtn");
    const syncPanel = document.getElementById("syncHubPanel");
    if (syncToggleBtn && syncPanel) {
      syncToggleBtn.addEventListener("click", () => {
        const mp = document.getElementById("masterPanel");
        const sp = document.getElementById("settingsPanel");
        if (mp) mp.classList.add("hidden");
        if (sp) sp.classList.add("hidden");
        syncPanel.classList.toggle("hidden");
        if (!syncPanel.classList.contains("hidden")) renderSyncHubStatus();
      });
    }

    // Multi-sheet 1-tap Personal Meet Upload (auto-populates Slot 1/2/3 from tabs!)
    const pmMultiInput = document.getElementById("v7PmMultiInput");
    if (pmMultiInput) {
      pmMultiInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        pmMultiInput.value = "";
        if (!file) return;
        const pmStatusEl = document.getElementById("v7PmStatusBox");
        if (pmStatusEl) pmStatusEl.textContent = `⏳ Reading all tabs in ${file.name}...`;
        try {
          const sheets = await XLSXParser.parseAllSheets(file);
          let totalSaved = 0;
          for (let i = 0; i < Math.min(3, sheets.length); i++) {
            const recs = parsePersonalMeetRows([sheets[i]]);
            await MasterDB.savePersonalMeetSlot(`slot_${i + 1}`, recs, `${sheets[i].sheetName} (${file.name})`);
            totalSaved += recs.length;
          }
          if (sheets.length > 3) {
            const extraRecs = parsePersonalMeetRows(sheets.slice(3));
            const existing3 = await MasterDB.getAllPersonalMeets();
            const s3 = existing3.filter((r) => r.slotKey === "slot_3").concat(extraRecs);
            await MasterDB.savePersonalMeetSlot("slot_3", s3, `Merged Tabs (${file.name})`);
            totalSaved += extraRecs.length;
          }
          await refreshAllCachesAndUI();
          showToast(`Auto-merged ${sheets.length} tab(s) (${totalSaved} Personal Meets)!`);
        } catch (err) {
          if (pmStatusEl) pmStatusEl.textContent = `❌ Error: ${err.message}`;
        }
      });
    }

    // Redemption Report Upload
    const redInput = document.getElementById("v7RedemptionFileInput");
    if (redInput) {
      redInput.addEventListener("change", async (e) => {
        const file = e.target.files[0];
        redInput.value = "";
        if (!file) return;
        const redStatusEl = document.getElementById("v7RedStatusBox");
        if (redStatusEl) redStatusEl.textContent = `⏳ Reading ${file.name}...`;
        try {
          const parsed = await XLSXParser.parseFile(file);
          const recs = parseRedemptionRows(parsed);
          await MasterDB.saveRedemptions(recs, file.name);
          await refreshAllCachesAndUI();
          showToast(`Imported ${recs.length.toLocaleString("en-IN")} redemptions!`);
        } catch (err) {
          if (redStatusEl) redStatusEl.textContent = `❌ Error: ${err.message}`;
        }
      });
    }

    // Stuck Redemptions & At-Risk Radar Buttons
    const stuckBtn = document.getElementById("v7OpenStuckBtn");
    if (stuckBtn) stuckBtn.addEventListener("click", () => openStuckRedemptionsModal(7));
    const atRiskBtn = document.getElementById("v7OpenAtRiskBtn");
    if (atRiskBtn) atRiskBtn.addEventListener("click", openAtRiskModal);
    const nrBtn = document.getElementById("v7OpenNeverRedeemedBtn");
    if (nrBtn) nrBtn.addEventListener("click", () => openNeverRedeemedModal());
    const mmBtn = document.getElementById("v8OpenMicroMarketsBtn");
    if (mmBtn) mmBtn.addEventListener("click", () => { if (typeof V8MicroMarkets !== "undefined") V8MicroMarkets.openMicroMarketModal(); });
    const mmTopBtn = document.getElementById("v8TopMicroMarketsBtn");
    if (mmTopBtn) mmTopBtn.addEventListener("click", () => { if (typeof V8MicroMarkets !== "undefined") V8MicroMarkets.openMicroMarketModal(); });
    const primInput = document.getElementById("v8PrimaryFileInput");
    if (primInput) {
      primInput.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        primInput.value = "";
        try {
          showToast(`⏳ Reading Primary Sales (${f.name})...`);
          const res = await V8MicroMarkets.parseAndSavePrimaryFile(f);
          showToast(`✅ Primary Sales loaded: ₹${res.totalBsLakhs.toLocaleString("en-IN")} L across ${Object.keys(res.byCluster).length} clusters!`);
          await renderSyncHubStatus();
        } catch (err) {
          showToast(`Primary Upload Error: ${err.message}`);
        }
      });
    }

    const reraInput = document.getElementById("v9ReraFileInput");
    if (reraInput) {
      reraInput.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        reraInput.value = "";
        try {
          showToast(`⏳ Reading RERA B2B Projects (${f.name})...`);
          const res = await V8MicroMarkets.parseAndSaveReraFile(f);
          showToast(`✅ RERA B2B loaded: ${res.totalSites.toLocaleString("en-IN")} sites • ${res.totalDoors.toLocaleString("en-IN")} upcoming doors!`);
          await renderSyncHubStatus();
        } catch (err) {
          showToast(`RERA Upload Error: ${err.message}`);
        }
      });
    }

    const bizomInput = document.getElementById("v9BizomFileInput");
    if (bizomInput) {
      bizomInput.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        bizomInput.value = "";
        try {
          showToast(`⏳ Reading Bizom Retailers (${f.name})...`);
          const res = await V8MicroMarkets.parseAndSaveBizomFile(f);
          showToast(`✅ Bizom Retailers loaded: ${res.totalRetailers.toLocaleString("en-IN")} geo-tagged counters!`);
          await renderSyncHubStatus();
        } catch (err) {
          showToast(`Bizom Upload Error: ${err.message}`);
        }
      });
    }

    const agInput = document.getElementById("v92AgenciesFileInput");
    if (agInput) {
      agInput.addEventListener("change", async (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        agInput.value = "";
        try {
          showToast(`⏳ Reading Local Agencies & Hubs (${f.name})...`);
          const res = await V8MicroMarkets.parseAndSaveAgenciesFile(f);
          showToast(`✅ Loaded ${res.agencyCount} OOH agencies & ${res.hubCount} hardware hubs!`);
          await renderSyncHubStatus();
        } catch (err) {
          showToast(`Agencies Upload Error: ${err.message}`);
        }
      });
    }

    const openGrBtn = document.getElementById("v96OpenGujReraBtn");
    if (openGrBtn) {
      openGrBtn.addEventListener("click", () => {
        window.open("https://gujrera.gujarat.gov.in/#/map-public/public-page-map", "_blank", "noopener");
        showToast("Opened GujRERA Map! Select District → Click Filter → Return & tap 📥 Sync Pins.");
      });
    }
    const impGrBtn = document.getElementById("v96ImportGujReraBtn");
    if (impGrBtn) {
      impGrBtn.addEventListener("click", async () => {
        try {
          const res = await V8MicroMarkets.importBrowserGujReraCapture();
          if (!res || !res.totalPins) {
            showToast("No captured pins yet — open GujRERA Map, select District & click Filter first!");
            return;
          }
          showToast(`📡 Synced ${res.totalPins.toLocaleString("en-IN")} GujRERA pins (🔴 ${res.redCount} >100Cr • 🟢 ${res.greenCount} 50-100Cr)!`);
          await renderSyncHubStatus();
        } catch (err) {
          showToast(`GujRERA Sync Error: ${err.message}`);
        }
      });
    }
    const expKamBtn = document.getElementById("v98ExportKamXlsxBtn");
    if (expKamBtn) {
      expKamBtn.addEventListener("click", () => {
        if (typeof V8MicroMarkets !== "undefined") V8MicroMarkets.exportKamB2bB2cExcel();
      });
    }

    // QR P2P Sync Buttons
    const startSendBtn = document.getElementById("v7QrSendBtn");
    const connectRecvBtn = document.getElementById("v7QrConnectBtn");
    const scanCamBtn = document.getElementById("v7QrCamScanBtn");
    const codeInput = document.getElementById("v7QrCodeInput");
    const qrCanvas = document.getElementById("v7QrCanvas");
    const qrCodeDisplay = document.getElementById("v7QrCodeDisplay");
    const syncStatusEl = document.getElementById("v7SyncStatusText");
    const syncProgBar = document.getElementById("v7SyncProgFill");
    const qrVideo = document.getElementById("v7QrVideo");

    if (startSendBtn) {
      startSendBtn.addEventListener("click", () => {
        startQrP2PSender(qrCanvas, qrCodeDisplay, syncStatusEl, syncProgBar);
      });
    }
    if (connectRecvBtn) {
      connectRecvBtn.addEventListener("click", () => {
        connectQrP2PReceiver(codeInput.value, syncStatusEl, syncProgBar);
      });
    }
    if (scanCamBtn) {
      scanCamBtn.addEventListener("click", () => {
        startCameraQrScan(qrVideo, (scannedCode) => {
          codeInput.value = scannedCode;
          connectQrP2PReceiver(scannedCode, syncStatusEl, syncProgBar);
        }, syncStatusEl);
      });
    }

    // Compressed Snapshot Export/Import Fallback
    const expGzBtn = document.getElementById("v7ExportGzBtn");
    const impGzInput = document.getElementById("v7ImportGzInput");
    if (expGzBtn) expGzBtn.addEventListener("click", () => exportCompressedSyncFile(syncStatusEl).catch(e=>{syncStatusEl.textContent="Export failed: "+e.message;}));
    if (impGzInput) {
      impGzInput.addEventListener("change", (e) => {
        const f = e.target.files[0];
        impGzInput.value = "";
        if (f) importCompressedSyncFile(f, syncStatusEl, syncProgBar);
      });
    }

    // =========================================================================
    // V9.4: SMART MULTI-FILE DRAG & DROP AUTO-DETECTOR (PROCESSES ALL REPORTS)
    // =========================================================================
    async function detectSingleFileType(file) {
      const fname = String(file.name || "").toLowerCase();
      if (fname.endsWith(".gz") || fname.endsWith(".json")) {
        return { kind: "snapshot", priority: 0, label: "Full Sync Snapshot (.gvlc.gz)", file };
      }

      // Inspect sheet names & headers (handles multi-sheet workbooks like RERA & Personal Meet)
      const sheets = await XLSXParser.parseAllSheets(file);
      if (!sheets || !sheets.length) {
        return { kind: "unknown", priority: 99, label: "Empty / Unreadable file", file };
      }

      const sheetNamesLow = sheets.map((s) => String(s.sheetName || "").trim().toLowerCase());
      const firstSheet = sheets[0];
      const allHeadersLow = [];
      sheets.forEach((s) => (s.headers || []).forEach((h) => allHeadersLow.push(String(h || "").trim().toLowerCase())));
      const h1 = (firstSheet.headers || []).map((h) => String(h || "").trim().toLowerCase());
      const hasH = (arr, kws) => kws.some((k) => arr.some((h) => h.includes(k)));

      // 1. Primary Sales (Micro-Market BS / DS)
      const hasMmCol = hasH(h1, ["micromarket", "micro market"]);
      const hasBsCol = h1.some((h) => /\bbs\b/i.test(h) && !/\bds\b/i.test(h));
      if (hasMmCol && hasBsCol) {
        return { kind: "primary", priority: 3, label: "Primary Sales (Micro-Market BS/DS)", file, sheets };
      }

      // 2. Local OOH Agencies & Hardware Hubs
      if (sheetNamesLow.some((sn) => sn.includes("agencies") || sn.includes("6_local_agencies")) ||
          (hasH(allHeadersLow, ["entry type"]) && hasH(allHeadersLow, ["corridor", "tentative rate"]))) {
        return { kind: "agencies", priority: 9, label: "Local OOH Agencies & Hardware Hubs", file, sheets };
      }

      // 3. RERA B2B Projects
      if (sheetNamesLow.some((sn) => sn === "deets_geocoded" || sn === "deets" || sn.includes("rera")) ||
          (hasH(allHeadersLow, ["site name", "project name", "group name"]) && hasH(allHeadersLow, ["total door", "possession", "posession", "bhk"]))) {
        return { kind: "rera", priority: 4, label: "RERA B2B Builder Projects", file, sheets };
      }

      // 4. Redemption Report
      if (hasH(h1, ["redemption status", "points_paid", "approved bde", "approved bh"]) ||
          (hasH(h1, ["reference number"]) && hasH(h1, ["product_name", "product name"]))) {
        return { kind: "redemption", priority: 6, label: "Redemption Report", file, sheets };
      }

      // 5. Personal Meet Report (calendar dates)
      if (hasH(allHeadersLow, ["date of personal meet", "personal meet"]) ||
          (hasH(allHeadersLow, ["submitted by"]) && hasH(allHeadersLow, ["purpose", "topic", "member mobile", "membership id"]))) {
        return { kind: "personal_meet", priority: 5, label: "Personal Meet Report (actual dates)", file, sheets };
      }

      // 6. 6-Month Scan Sales Report (GPS Lat/Long)
      const hasLat = hasH(h1, ["lattitude", "latitude"]);
      const hasLng = hasH(h1, ["longitude"]);
      if (hasLat && hasLng && hasH(h1, ["product segment", "selling price", "points awarded", "product code", "transaction date", "membership id"])) {
        return { kind: "scan_sales", priority: 2, label: "Scan Sales Report (GPS)", file, sheets };
      }

      // 7. Point Expiry Report
      if (hasH(h1, ["expir"]) || fname.includes("expir")) {
        return { kind: "expiry", priority: 7, label: "Point Expiry Report", file, sheets };
      }

      // 8. Detailed Sales Report (DSR Master)
      if (hasH(h1, ["verified by call", "verified by bde", "kyc status", "ekyc", "e-kyc", "enrollment date", "first login", "bank verification"])) {
        return { kind: "dsr", priority: 1, label: "Detailed Sales Report (DSR)", file, sheets };
      }

      // 9. Penny Drop / PI Pending Report
      if (hasH(h1, ["penny", "drop date", "transfer date"]) || fname.includes("penny") || /\bpi\b/.test(fname)) {
        return { kind: "penny", priority: 8, label: "Penny Drop / PI Report", file, sheets };
      }

      // 10. Bizom Geo-Tagged Retailers
      if (hasLat && hasLng && hasH(h1, ["outlet", "retailer", "shop", "dealer", "beat"])) {
        return { kind: "bizom", priority: 10, label: "Bizom Retailers (GPS)", file, sheets };
      }

      return { kind: "unknown", priority: 99, label: "Unrecognized Format", file, sheets };
    }

    async function processSmartMultiFiles(fileList) {
      const files = Array.from(fileList || []).filter(Boolean);
      if (!files.length) return;
      const progEl = document.getElementById("v94DropProgress");
      const logEl = document.getElementById("v94DropLog");
      const syncStatusEl = document.getElementById("v7SyncStatusText");
      const syncProgBar = document.getElementById("v7SyncProgFill");

      progEl.classList.remove("hidden");
      logEl.classList.remove("hidden");
      logEl.innerHTML = "";
      progEl.textContent = `⏳ Inspecting ${files.length} file(s)...`;

      const detected = [];
      for (let i = 0; i < files.length; i++) {
        try {
          progEl.textContent = `🔍 Detecting file ${i + 1}/${files.length}: ${files[i].name}...`;
          const info = await detectSingleFileType(files[i]);
          detected.push(info);
        } catch (err) {
          detected.push({ kind: "error", priority: 99, label: err.message, file: files[i] });
        }
      }

      // Sort by dependency priority (DSR -> Scan Sales -> Primary/RERA/Meets/Redemptions -> Expiry/Penny -> Agencies/Bizom)
      detected.sort((a, b) => a.priority - b.priority);

      const addLogRow = (cls, fname, detail) => {
        const div = document.createElement("div");
        div.className = `v94-drop-row ${cls}`;
        div.innerHTML = `<span style="font-weight:700; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:52%;">${escapeHtml(fname)}</span><span style="color:#374151; text-align:right;">${escapeHtml(detail)}</span>`;
        logEl.appendChild(div);
      };

      let okCount = 0;
      for (let i = 0; i < detected.length; i++) {
        const item = detected[i];
        progEl.textContent = `⚙️ Loading ${i + 1}/${detected.length}: ${item.label} (${item.file.name})...`;
        if (syncProgBar) syncProgBar.style.width = `${Math.round(((i + 0.5) / detected.length) * 100)}%`;

        try {
          if (item.kind === "snapshot") {
            if(!await importCompressedSyncFile(item.file, syncStatusEl, syncProgBar))throw Error("Snapshot restore failed; see sync status");
            addLogRow("ok", item.file.name, "✅ Full Snapshot Restored");
            okCount++;
          } else if (item.kind === "dsr") {
            const parsed = item.sheets[0];
            const col = XLSXParser.detectColumns(parsed.headers);
            if (!col.mobile) throw new Error("Mobile column missing in DSR");
            const records = [];
            for (const row of parsed.rows) {
              const mobile = XLSXParser.normalizePhone(row[col.mobile]);
              /* MasterDB quarantines incomplete and shared phones. */
              const rawEnroll = col.enrollmentDate ? row[col.enrollmentDate] : "";
              const enrollMs = XLSXParser.parseDateMs(rawEnroll);
              const enrollStr = enrollMs !== null ? XLSXParser.formatMsToDateStr(enrollMs) : XLSXParser.formatExcelDate(rawEnroll);
              const rawFirstScan = col.firstScanDate ? row[col.firstScanDate] : "";
              const firstScanMs = XLSXParser.parseDateMs(rawFirstScan);
              const firstScanStr = firstScanMs !== null ? XLSXParser.formatMsToDateStr(firstScanMs) : XLSXParser.formatExcelDate(rawFirstScan);
              const rawFirstLogin = col.firstLoginDate ? row[col.firstLoginDate] : "";
              const firstLoginMs = XLSXParser.parseDateMs(rawFirstLogin);
              const firstLoginStr = firstLoginMs !== null ? XLSXParser.formatMsToDateStr(firstLoginMs) : XLSXParser.formatExcelDate(rawFirstLogin);
              records.push({
                mobile,
                gvlcId: col.gvlcId ? String(row[col.gvlcId] || "").trim() : "",
                name: col.name ? String(row[col.name] || "").trim() : "",
                memberType: col.memberType ? String(row[col.memberType] || "").trim() : "",
                ccVerified: col.ccVerified ? String(row[col.ccVerified] || "").trim().toUpperCase() : "",
                bdeVerified: col.bdeVerified ? String(row[col.bdeVerified] || "").trim().toUpperCase() : "",
                kycStatus: col.kycStatus ? String(row[col.kycStatus] || "").trim() : "",
                city: col.city ? String(row[col.city] || "").trim() : "",
                enrollmentDateMs: enrollMs,
                enrollmentDateStr: enrollStr,
                firstScanDateMs: firstScanMs,
                firstScanDateStr: firstScanStr,
                pointsEarned: col.pointsEarned ? XLSXParser.parsePointsNumber(row[col.pointsEarned]) : 0,
                bankStatus: col.bankStatus ? String(row[col.bankStatus] || "").trim() : "",
                firstLoginDateMs: firstLoginMs,
                firstLoginDateStr: firstLoginStr
              });
            }
            const meta = await MasterDB.saveMasterRecords(records, item.file.name);
            addLogRow("ok", item.file.name, `✅ DSR (${meta.count.toLocaleString("en-IN")} accounts, ${meta.review.length} for review)`);
            okCount++;
          } else if (item.kind === "scan_sales") {
            const parsed = item.sheets[0];
            const colMap = GVLCLocator.detectSalesColumns(parsed.headers);
            const masterLookup = await MasterDB.getAllMembersLookup();
            const agg = GVLCLocator.aggregateScanProfiles(parsed.rows, colMap, masterLookup);
            await MasterDB.saveScanProfiles(agg.profiles, {
              rawRowCount: agg.rawRowCount,
              fileName: item.file.name,
              latestScanDateMs: agg.latestScanDateMs,
      dateFrom: agg.dateFrom, dateTo: agg.dateTo,
              atRiskCount: agg.atRiskCount,
              suspiciousCount: agg.suspiciousCount
            });
            addLogRow("ok", item.file.name, `✅ Scan Sales (${agg.profiles.length.toLocaleString("en-IN")} profiles)`);
            okCount++;
          } else if (item.kind === "primary") {
            const res = await V8MicroMarkets.parseAndSavePrimaryFile(item.file);
            addLogRow("ok", item.file.name, `✅ Primary BS (₹${res.totalBsLakhs.toLocaleString("en-IN")} L)`);
            okCount++;
          } else if (item.kind === "rera") {
            const res = await V8MicroMarkets.parseAndSaveReraFile(item.file);
            addLogRow("ok", item.file.name, `✅ RERA B2B (${res.totalSites} sites / ${res.totalDoors.toLocaleString("en-IN")} doors)`);
            okCount++;
          } else if (item.kind === "personal_meet") {
            const sheets = item.sheets;
            let totalSaved = 0;
            for (let s = 0; s < Math.min(3, sheets.length); s++) {
              const recs = parsePersonalMeetRows([sheets[s]]);
              await MasterDB.savePersonalMeetSlot(`slot_${s + 1}`, recs, `${sheets[s].sheetName} (${item.file.name})`);
              totalSaved += recs.length;
            }
            if (sheets.length > 3) {
              const extraRecs = parsePersonalMeetRows(sheets.slice(3));
              const existing3 = await MasterDB.getAllPersonalMeets();
              const s3 = existing3.filter((r) => r.slotKey === "slot_3").concat(extraRecs);
              await MasterDB.savePersonalMeetSlot("slot_3", s3, `Merged Tabs (${item.file.name})`);
              totalSaved += extraRecs.length;
            }
            addLogRow("ok", item.file.name, `✅ Personal Meets (${totalSaved.toLocaleString("en-IN")} rows)`);
            okCount++;
          } else if (item.kind === "redemption") {
            const recs = parseRedemptionRows(item.sheets[0]);
            await MasterDB.saveRedemptions(recs, item.file.name);
            addLogRow("ok", item.file.name, `✅ Redemptions (${recs.length.toLocaleString("en-IN")} rows)`);
            okCount++;
          } else if (item.kind === "expiry") {
            const parsed = item.sheets[0];
            const col = XLSXParser.detectColumns(parsed.headers);
            const masterLookup = await MasterDB.getAllMembersLookup();
            const outItems = [];
            for (const row of parsed.rows) {
              const gvlcId = col.gvlcId ? String(row[col.gvlcId] || "").trim() : "";
              const name = col.name ? String(row[col.name] || "").trim() : "";
              let mobile = col.mobile ? XLSXParser.normalizePhone(row[col.mobile]) : "";
              let memberType = col.memberType ? String(row[col.memberType] || "").trim() : "";
              const currentPoints = col.currentPoints ? String(row[col.currentPoints] || "").trim() : "";
              const expiringPoints = col.expiringPoints ? String(row[col.expiringPoints] || "").trim() : "";
              const hit = (gvlcId && masterLookup.byId.get(gvlcId.toUpperCase())) || (mobile && masterLookup.byMobile.get(mobile)) || null;
              if (hit) {
                if (!mobile && hit.mobile) mobile = hit.mobile;
                if (!memberType && hit.memberType) memberType = hit.memberType;
              }
              if (!gvlcId && !name && !mobile) continue;
              outItems.push({ name, gvlcId, mobile, memberType, currentPoints, expiringPoints });
            }
            await MasterDB.savePointExpiryList(outItems, item.file.name);
            addLogRow("ok", item.file.name, `✅ Point Expiry (${outItems.length.toLocaleString("en-IN")} accts)`);
            okCount++;
          } else if (item.kind === "penny") {
            const parsed = item.sheets[0];
            const col = XLSXParser.detectColumns(parsed.headers);
            const masterLookup = await MasterDB.getAllMembersLookup();
            const outItems = [];
            for (const row of parsed.rows) {
              let mobile = col.mobile ? XLSXParser.normalizePhone(row[col.mobile]) : "";
              const gvlcId = col.gvlcId ? String(row[col.gvlcId] || "").trim() : "";
              const name = col.name ? String(row[col.name] || "").trim() : "";
              const date = col.pennyDate ? XLSXParser.formatExcelDate(row[col.pennyDate]) : "";
              if (!mobile && gvlcId) {
                const hit = masterLookup.byId.get(gvlcId.toUpperCase());
                if (hit && hit.mobile) mobile = hit.mobile;
              }
              if (!mobile && !name && !gvlcId) continue;
              outItems.push({ name, mobile, gvlcId, date });
            }
            await MasterDB.savePennyDropList(outItems, item.file.name);
            addLogRow("ok", item.file.name, `✅ Penny Drop (${outItems.length.toLocaleString("en-IN")} accts)`);
            okCount++;
          } else if (item.kind === "agencies") {
            const res = await V8MicroMarkets.parseAndSaveAgenciesFile(item.file);
            addLogRow("ok", item.file.name, `✅ Agencies/Hubs (${res.agencyCount} ag, ${res.hubCount} hubs)`);
            okCount++;
          } else if (item.kind === "bizom") {
            const res = await V8MicroMarkets.parseAndSaveBizomFile(item.file);
            addLogRow("ok", item.file.name, `✅ Bizom Retailers (${res.totalRetailers})`);
            okCount++;
          } else {
            addLogRow("warn", item.file.name, `⚠️ Could not auto-detect — use manual upload row below`);
          }
        } catch (err) {
          addLogRow("err", item.file.name, `❌ ${err.message}`);
        }
      }

      if (syncProgBar) syncProgBar.style.width = "100%";
      await refreshAllCachesAndUI();
      document.getElementById("recheck")?.click();
      progEl.textContent = `✅ Done! Auto-loaded ${okCount} / ${detected.length} file(s). Tip: Click "⬇️ Export .gvlc.gz" below to save everything into 1 single backup file.`;
      showToast(`Smart Drop: Loaded ${okCount}/${detected.length} report(s)!`);
    }

    const dropZone = document.getElementById("v94MultiDropZone");
    const dropInput = document.getElementById("v94MultiDropInput");
    if (dropZone && dropInput) {
      ["dragenter", "dragover"].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          e.stopPropagation();
          dropZone.classList.add("is-dragover");
        });
      });
      ["dragleave", "drop"].forEach((evt) => {
        dropZone.addEventListener(evt, (e) => {
          e.preventDefault();
          e.stopPropagation();
          dropZone.classList.remove("is-dragover");
        });
      });
      dropZone.addEventListener("drop", (e) => {
        const files = e.dataTransfer && e.dataTransfer.files;
        if (files && files.length) processSmartMultiFiles(files);
      });
      dropInput.addEventListener("change", (e) => {
        const files = e.target.files;
        if (files && files.length) processSmartMultiFiles(files);
        dropInput.value = "";
      });
    }

    // Close modals
    const closeProf = document.getElementById("v7ProfileCloseBtn");
    if (closeProf) closeProf.addEventListener("click", () => document.getElementById("v7ProfileModal").classList.add("hidden"));
    const closeList = document.getElementById("v7ListModalCloseBtn");
    if (closeList) closeList.addEventListener("click", () => document.getElementById("v7ListModal").classList.add("hidden"));
  }

  return {
    initUI,
    refreshCaches,
    resolveBankStatus,
    buildFourPillarHtml,
    buildRedemptionListHtml,
    getMergedVisitInfo,
    openCarpenterProfile,
    openStuckRedemptionsModal,
    openAtRiskModal,
    openNeverRedeemedModal
  };
})();
