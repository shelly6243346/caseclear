(function () {
  var KEY = "caseclear.demo.v1";
  var state = loadState();
  var memory = { previewLang: {}, resetAsk: false, pipelineId: "", draftId: "", paste: "", newId: "", query: "" };
  var lastRoute = "";

  function loadState() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return CC.seed();
      var data = JSON.parse(raw);
      if (!data || data.version !== 1 || !data.practice || !Array.isArray(data.patients)) return CC.seed();
      return data;
    } catch (err) {
      return CC.seed();
    }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { /* keep memory */ }
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function usd(cents) { return CC.formatMoney(cents || 0, "en"); }

  function parseRoute() {
    var parts = (location.hash || "#/dashboard").replace(/^#\/?/, "").split("/").filter(Boolean);
    return { name: parts[0] || "dashboard", id: parts[1] || "" };
  }

  function patientById(id) {
    for (var i = 0; i < state.patients.length; i++) {
      if (state.patients[i].id === id) return state.patients[i];
    }
    return null;
  }

  function currentPatient() {
    var route = parseRoute();
    if (route.name === "patients" || route.name === "estimate") return patientById(route.id);
    if (route.name === "pipeline") return patientById(memory.pipelineId);
    return null;
  }

  function fullName(patient) {
    return ((patient.first || "") + " " + (patient.last || "")).trim();
  }

  function stageLabel(id) {
    for (var i = 0; i < CC.STAGES.length; i++) {
      if (CC.STAGES[i].id === id) return CC.STAGES[i].label;
    }
    return id;
  }

  function dentistName(id) {
    var list = state.practice.dentists || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i].name;
    }
    return "Unassigned";
  }

  function feeSum(patient) {
    return (patient.procedures || []).reduce(function (sum, line) {
      return sum + (Number(line.fee) || 0);
    }, 0);
  }

  function isOpen(patient) {
    return patient.stage !== "scheduled" && patient.stage !== "completed";
  }

  function daysUntil(from, to) {
    var a = Date.parse(from + "T00:00:00Z");
    var b = Date.parse(to + "T00:00:00Z");
    if (!isFinite(a) || !isFinite(b)) return 0;
    return Math.round((b - a) / 86400000);
  }

  function logo(size) {
    return '<svg class="logo-mark" width="' + size + '" height="' + size + '" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#14382c"/><path d="M9 8.5h9.2c1.3 0 2.3 1 2.3 2.3v3.6L16.8 23.5H9c-.8 0-1.5-.7-1.5-1.5v-12c0-.8.7-1.5 1.5-1.5z" fill="#f4f0e6"/><path d="M18.2 14.4h2.3L16.8 23.5v-6.4c0-1.5.6-2.2 1.4-2.7z" fill="#d9c7a1"/><path d="M11.2 17.6l1.7 1.7 3.4-3.8" fill="none" stroke="#14382c" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function defaultSecondary() {
    return {
      payer: "Summit Dental (sample secondary)",
      annualMax: 150000,
      remainingMax: 150000,
      deductible: 0,
      deductibleMet: 0,
      pct: { preventive: 100, basic: 80, major: 80, ortho: 50 },
      orthoLifetime: 150000,
      orthoUsed: 0
    };
  }

  function blankBenefits() {
    return {
      payer: "Cascadia PPO (sample plan)",
      annualMax: 150000,
      remainingMax: 150000,
      deductible: 5000,
      deductibleMet: 0,
      pct: { preventive: 100, basic: 80, major: 50, ortho: 50 },
      orthoLifetime: 150000,
      orthoUsed: 0,
      waitingMonths: { preventive: 0, basic: 0, major: 0, ortho: 0 },
      frequencyUsed: {},
      planYearEnd: state.demoToday.slice(0, 4) + "-12-31",
      useSecondary: false,
      cob: "nondup",
      secondary: null
    };
  }

  function fieldVal(form, name) {
    var el = form.elements[name];
    return el ? String(el.value || "") : "";
  }

  function dollars(form, name) {
    var value = parseFloat(fieldVal(form, name).replace(/[^0-9.]/g, ""));
    if (!isFinite(value) || value < 0) return 0;
    return Math.round(value * 100);
  }

  function percent(form, name) {
    var value = parseFloat(fieldVal(form, name));
    if (!isFinite(value) || value < 0) return 0;
    return Math.min(100, value);
  }

  function whole(form, name) {
    var value = parseInt(fieldVal(form, name), 10);
    if (!isFinite(value) || value < 0) return 0;
    return value;
  }

  function readBenefits(form, benefits) {
    benefits.payer = fieldVal(form, "payer").trim() || benefits.payer;
    benefits.annualMax = dollars(form, "annualMax");
    benefits.remainingMax = dollars(form, "remainingMax");
    benefits.deductible = dollars(form, "deductible");
    benefits.deductibleMet = dollars(form, "deductibleMet");
    benefits.pct = {
      preventive: percent(form, "pct_preventive"),
      basic: percent(form, "pct_basic"),
      major: percent(form, "pct_major"),
      ortho: percent(form, "pct_ortho")
    };
    benefits.orthoLifetime = dollars(form, "orthoLifetime");
    benefits.orthoUsed = dollars(form, "orthoUsed");
    benefits.waitingMonths = {
      preventive: whole(form, "wait_preventive"),
      basic: whole(form, "wait_basic"),
      major: whole(form, "wait_major"),
      ortho: whole(form, "wait_ortho")
    };
    benefits.frequencyUsed = Object.assign({}, benefits.frequencyUsed);
    ["D1110", "D0274", "D0120", "D0210"].forEach(function (code) {
      benefits.frequencyUsed[code] = whole(form, "freq_" + code);
    });
    benefits.planYearEnd = fieldVal(form, "planYearEnd") || benefits.planYearEnd;
    benefits.useSecondary = !!(form.elements.useSecondary && form.elements.useSecondary.checked);
    benefits.cob = fieldVal(form, "cob") || "nondup";
    if (benefits.useSecondary) {
      if (!benefits.secondary) benefits.secondary = defaultSecondary();
      var sec = benefits.secondary;
      sec.payer = fieldVal(form, "sec_payer").trim() || sec.payer;
      sec.annualMax = dollars(form, "sec_annualMax");
      sec.remainingMax = dollars(form, "sec_remainingMax");
      sec.deductible = dollars(form, "sec_deductible");
      sec.deductibleMet = dollars(form, "sec_deductibleMet");
      sec.pct = {
        preventive: percent(form, "sec_pct_preventive"),
        basic: percent(form, "sec_pct_basic"),
        major: percent(form, "sec_pct_major"),
        ortho: percent(form, "sec_pct_ortho")
      };
      sec.orthoLifetime = dollars(form, "sec_orthoLifetime");
      sec.orthoUsed = dollars(form, "sec_orthoUsed");
    }
  }

  function moneyField(name, cents) {
    return '<input name="' + name + '" inputmode="decimal" value="' + ((Number(cents) || 0) / 100).toFixed(2) + '" aria-label="' + esc(name) + '">';
  }

  function numField(name, value) {
    return '<input name="' + name + '" inputmode="numeric" value="' + esc(value || 0) + '" aria-label="' + esc(name) + '">';
  }

  function benefitsForm(benefits, extra) {
    var b = benefits;
    var sec = b.secondary || defaultSecondary();
    var pct = b.pct || {};
    var wait = b.waitingMonths || {};
    var freq = b.frequencyUsed || {};
    var sp = sec.pct || {};
    var html = extra || "";
    html += '<div class="fields"><label class="field">Primary plan' +
      '<input name="payer" value="' + esc(b.payer || "") + '"></label>' +
      '<label class="field">Plan year ends<input type="date" name="planYearEnd" value="' + esc(b.planYearEnd || "") + '"></label>' +
      '<label class="field">Annual maximum<input ' + moneyField("annualMax", b.annualMax).replace("<input ", "") + '</label>' +
      '<label class="field">Remaining maximum<input ' + moneyField("remainingMax", b.remainingMax).replace("<input ", "") + '</label></div>';
    html += '<div class="fields"><label class="field">Deductible<input ' + moneyField("deductible", b.deductible).replace("<input ", "") + '</label>' +
      '<label class="field">Deductible met<input ' + moneyField("deductibleMet", b.deductibleMet).replace("<input ", "") + '</label>' +
      '<label class="field">Ortho lifetime max<input ' + moneyField("orthoLifetime", b.orthoLifetime).replace("<input ", "") + '</label>' +
      '<label class="field">Ortho already used<input ' + moneyField("orthoUsed", b.orthoUsed).replace("<input ", "") + '</label></div>';
    html += '<p class="fine">Coverage percent by category. Preventive is not charged the deductible in this demo. Ortho uses the lifetime maximum, not the annual maximum.</p>';
    html += '<div class="fields">';
    ["preventive", "basic", "major", "ortho"].forEach(function (cat) {
      html += '<label class="field">' + cat + ' %<input name="pct_' + cat + '" inputmode="decimal" value="' + esc(pct[cat] != null ? pct[cat] : 0) + '"></label>';
    });
    html += '</div><p class="fine">Waiting period still remaining, in months, as of the demo clock.</p><div class="fields">';
    ["preventive", "basic", "major", "ortho"].forEach(function (cat) {
      html += '<label class="field">' + cat + ' wait<input name="wait_' + cat + '" inputmode="numeric" value="' + esc(wait[cat] || 0) + '"></label>';
    });
    html += '</div><p class="fine">Frequency already used in this benefit year. Limits live in the rules engine (cleanings 2, bitewings 1, periodic exams 2, full-mouth series 1 in this demo).</p><div class="fields">';
    html += '<label class="field">Cleanings used (D1110)<input ' + numField("freq_D1110", freq.D1110 || 0).replace("<input ", "") + '</label>';
    html += '<label class="field">Bitewings used (D0274)<input ' + numField("freq_D0274", freq.D0274 || 0).replace("<input ", "") + '</label>';
    html += '<label class="field">Exams used (D0120)<input ' + numField("freq_D0120", freq.D0120 || 0).replace("<input ", "") + '</label>';
    html += '<label class="field">Full series used (D0210)<input ' + numField("freq_D0210", freq.D0210 || 0).replace("<input ", "") + '</label>';
    html += '</div>';
    html += '<label class="check"><input type="checkbox" name="useSecondary"' + (b.useSecondary ? " checked" : "") + '> Apply a secondary plan (coordination of benefits)</label>';
    if (b.useSecondary) {
      html += '<div class="fields three"><label class="field">Secondary plan<input name="sec_payer" value="' + esc(sec.payer || "") + '"></label>' +
        '<label class="field">Method<select name="cob" id="cob-method"><option value="nondup"' + (b.cob !== "traditional" ? " selected" : "") + '>Non-duplication</option><option value="traditional"' + (b.cob === "traditional" ? " selected" : "") + '>Traditional</option></select></label></div>';
      html += '<div class="fields"><label class="field">Secondary annual max<input ' + moneyField("sec_annualMax", sec.annualMax).replace("<input ", "") + '</label>' +
        '<label class="field">Secondary remaining<input ' + moneyField("sec_remainingMax", sec.remainingMax).replace("<input ", "") + '</label>' +
        '<label class="field">Secondary deductible<input ' + moneyField("sec_deductible", sec.deductible).replace("<input ", "") + '</label>' +
        '<label class="field">Secondary deductible met<input ' + moneyField("sec_deductibleMet", sec.deductibleMet).replace("<input ", "") + '</label></div>';
      html += '<div class="fields">';
      ["preventive", "basic", "major", "ortho"].forEach(function (cat) {
        html += '<label class="field">Secondary ' + cat + ' %<input name="sec_pct_' + cat + '" inputmode="decimal" value="' + esc(sp[cat] != null ? sp[cat] : 0) + '"></label>';
      });
      html += '</div><div class="fields two"><label class="field">Secondary ortho lifetime<input ' + moneyField("sec_orthoLifetime", sec.orthoLifetime).replace("<input ", "") + '</label>' +
        '<label class="field">Secondary ortho used<input ' + moneyField("sec_orthoUsed", sec.orthoUsed).replace("<input ", "") + '</label></div>';
    } else {
      html += '<input type="hidden" name="cob" value="' + esc(b.cob || "nondup") + '">';
    }
    return html;
  }

  function reasonSentence(line) {
    return CC.t("en", "reason_" + line.reason, {
      saved: usd(line.reasonSaved),
      months: line.months || 0,
      after: line.afterCdt ? CC.procName(line.afterCdt, "en") : "the prior step",
      date: CC.formatDate(line.waitingDate || line.date, "en")
    });
  }

  function resultsHTML(patient) {
    var est = CC.estimate(patient, state.demoToday);
    var html = '<div class="card" id="plan-results"><header><h2>Phased estimate</h2><span class="pill">Rules-based demo engine</span></header>';
    html += '<p class="fine">Illustrative math for this fictional chart. Not a predetermination.</p>';
    if (!est.lines.length) {
      html += '<p>Add at least one procedure to build a phased plan.</p></div>';
      return html;
    }
    var klass = est.savings > 0 ? "callout" : "callout calm";
    html += '<div class="' + klass + '" id="savings-note">';
    if (est.savings > 0) {
      html += "Phasing lowers the illustrated patient portion by <strong>" + esc(usd(est.savings)) + "</strong> compared with billing every line in the earliest year the demo allows. Urgent lines stay put.";
    } else if (est.savings < 0) {
      html += "On these entries, phasing changes the illustrated patient portion by <strong>" + esc(usd(est.savings)) + "</strong>.";
    } else {
      html += "Phasing does not change the illustrated patient portion. If the care fits this benefit year, the useful next step is to schedule it.";
    }
    html += '</div>';
    html += '<p id="compare-line">Earliest-year illustration: patient <strong id="naive-total">' + esc(usd(est.naive.patient)) + '</strong>. Phased illustration: patient <strong id="patient-total">' + esc(usd(est.totals.patient)) + '</strong>. Primary <span id="primary-total">' + esc(usd(est.totals.primary)) + "</span>";
    if (est.totals.secondary) html += ". Secondary <span id=\"secondary-total\">" + esc(usd(est.totals.secondary)) + "</span>";
    html += ".</p>";
    if (patient.benefits.remainingMax > patient.benefits.annualMax) {
      html += '<p class="error">Remaining maximum is higher than the annual maximum. Check the benefit form.</p>';
    }
    est.warnings.forEach(function (warning) {
      html += '<p class="error">' + esc(warning) + "</p>";
    });
    html += '<div class="phases">';
    est.phases.forEach(function (phase, index) {
      var title = phase.start <= state.demoToday && state.demoToday <= phase.end
        ? "This benefit year"
        : "Benefit year ending " + CC.formatDate(phase.end, "en");
      html += '<section class="phase"><header><h3>Phase ' + (index + 1) + " · " + esc(title) + '</h3><b class="money">' + esc(usd(phase.patient)) + '</b></header>';
      html += '<p class="when">' + esc(CC.formatDate(phase.start, "en")) + " – " + esc(CC.formatDate(phase.end, "en")) + " · office " + esc(usd(phase.fee)) + " · plan " + esc(usd(phase.primary + phase.secondary)) + "</p>";
      html += "<table><thead><tr><th>Procedure</th><th>Why this phase</th><th class='num'>Fee</th><th class='num'>Primary</th><th class='num'>Secondary</th><th class='num'>Patient</th></tr></thead><tbody>";
      phase.lines.forEach(function (line) {
        var where = line.tooth ? " · " + esc(line.tooth) : "";
        html += "<tr><td><strong>" + esc(line.cdt) + "</strong> " + esc(CC.procName(line.cdt, "en")) + where + "<br><span class='pill " + esc(line.urgency) + "'>" + esc(line.urgency) + "</span></td>";
        html += "<td>" + esc(reasonSentence(line)) + "</td>";
        html += "<td class='num'>" + esc(usd(line.fee)) + "</td><td class='num'>" + esc(usd(line.primary)) + "</td><td class='num'>" + esc(usd(line.secondary)) + "</td><td class='num'>" + esc(usd(line.patient)) + "</td></tr>";
      });
      html += "</tbody></table></section>";
    });
    html += "</div><details><summary>How this illustration is calculated</summary><ul class='assumptions'>";
    est.assumptions.forEach(function (item) { html += "<li>" + esc(item) + "</li>"; });
    html += "</ul></details></div>";
    return html;
  }

  function refreshResults() {
    var patient = currentPatient();
    var box = document.getElementById("plan-results");
    if (!patient || !box) return;
    box.outerHTML = resultsHTML(patient);
  }

  function cdtList() {
    var html = '<datalist id="cdt-list">';
    CC.catalogList.forEach(function (row) {
      html += '<option value="' + row.cdt + '">' + esc(row.en) + "</option>";
    });
    return html + "</datalist>";
  }

  function procPanel(patient) {
    var html = '<div class="panel" id="proc-panel"><header><h2>Treatment</h2><button type="button" class="btn small secondary" data-action="add-proc">Add line</button></header>';
    html += cdtList();
    html += '<div class="proc-line fine" aria-hidden="true"><span>CDT</span><span>Tooth</span><span>Fee</span><span>Urgency</span><span>Category</span><span></span></div>';
    patient.procedures.forEach(function (proc) {
      html += '<div class="proc-line"><input data-proc-id="' + esc(proc.id) + '" data-field="cdt" list="cdt-list" value="' + esc(proc.cdt) + '" aria-label="CDT code">';
      html += '<input data-proc-id="' + esc(proc.id) + '" data-field="tooth" value="' + esc(proc.tooth || "") + '" aria-label="Tooth">';
      html += '<input data-proc-id="' + esc(proc.id) + '" data-field="fee" inputmode="decimal" value="' + ((proc.fee || 0) / 100).toFixed(2) + '" aria-label="Fee">';
      html += '<select data-proc-id="' + esc(proc.id) + '" data-field="urgency" aria-label="Urgency">';
      ["urgent", "soon", "elective"].forEach(function (level) {
        html += '<option value="' + level + '"' + (proc.urgency === level ? " selected" : "") + ">" + level + "</option>";
      });
      html += '</select><select data-proc-id="' + esc(proc.id) + '" data-field="category" aria-label="Category">';
      html += '<option value="">Plan default</option>';
      CC.categories.forEach(function (cat) {
        html += '<option value="' + cat + '"' + (proc.category === cat ? " selected" : "") + ">" + cat + "</option>";
      });
      html += '</select><button type="button" class="btn small danger" data-action="remove-proc" data-id="' + esc(proc.id) + '" aria-label="Remove ' + esc(proc.cdt) + '">×</button></div>';
      if (proc.afterId) {
        html += '<p class="fine proc-after">Clinical gap after ' + esc(proc.afterId) + ': <input data-proc-id="' + esc(proc.id) + '" data-field="minMonthsAfter" inputmode="numeric" value="' + esc(proc.minMonthsAfter || 0) + '" style="max-width:72px;display:inline-block" aria-label="Months after linked procedure"> months. <button type="button" class="btn small secondary" data-action="clear-after" data-id="' + esc(proc.id) + '">Clear link</button></p>';
      }
    });
    html += '<p class="fine">Or paste lines. A code such as <span class="money">D2740 #14 crown $1350 soon</span> is enough. Implant crowns and abutments after a D6010 wait 4 months in this demo.</p>';
    html += '<textarea id="chart-paste" placeholder="D3330 #30 Root canal $1180 urgent"></textarea>';
    html += '<div class="actions" style="margin-top:8px"><button type="button" class="btn small" data-action="append-paste">Add these lines</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="rct" id="btn-sample-rct">Sample root canal</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="implant">Sample implant</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="perio">Sample deep cleaning</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="ortho">Sample ortho</button></div>';
    html += '<p id="paste-msg" class="fine"></p></div>';
    return html;
  }

  function shell(active, body, title) {
    var links = [
      ["dashboard", "Dashboard"],
      ["patients", "Patients"],
      ["new", "New estimate"],
      ["pipeline", "Pipeline"],
      ["settings", "Settings"]
    ];
    var nav = links.map(function (link) {
      var cls = link[0] === active ? " class=\"active\"" : "";
      return '<a href="#/' + link[0] + '"' + cls + ">" + link[1] + "</a>";
    }).join("");
    var reset = memory.resetAsk
      ? '<div class="dialog" id="reset-dialog"><p class="sample-chip">Restore every fictional chart? Waitlist entries on the marketing page are kept.</p><div class="actions"><button type="button" class="btn small" id="btn-reset-confirm">Yes, restore sample data</button><button type="button" class="btn small secondary" id="btn-reset-cancel">Cancel</button></div></div>'
      : '<button type="button" class="btn small secondary" id="btn-reset">Reset demo</button>';
    return '<div class="app-shell"><aside class="side"><a class="brand" href="#/dashboard">' + logo(32) + '<span><strong>Case<span>Clear</span></strong><small>Treatment-plan desk</small></span></a><nav>' + nav + '</nav><div class="side-foot"><p class="sample-chip">Fictional sample practice. Not medical or insurance advice.</p><p class="engine-chip">Rules-based demo engine. No model call. No messages are sent.</p>' + reset + '<div class="side-links"><a href="../index.html">Marketing site</a><a href="../privacy.html">Privacy</a></div></div></aside><div class="workspace"><header class="topbar"><p><strong>' + esc(state.practice.name) + '</strong> · Sample data · Demo clock ' + esc(CC.formatDate(state.demoToday, "en")) + '</p><p>' + esc(title || "") + '</p></header><main class="main" id="main">' + body + "</main></div></div>";
  }

  function countdown() {
    var end = state.demoToday.slice(0, 4) + "-12-31";
    state.patients.forEach(function (patient) {
      if (patient.benefits && patient.benefits.planYearEnd) end = patient.benefits.planYearEnd;
    });
    return { end: end, days: daysUntil(state.demoToday, end) };
  }

  function metrics() {
    var open = state.patients.filter(isOpen);
    var gross = open.reduce(function (sum, patient) { return sum + feeSum(patient); }, 0);
    var considered = state.patients.filter(function (patient) { return patient.stage !== "diagnosed"; });
    var won = considered.filter(function (patient) {
      return patient.stage === "accepted" || patient.stage === "scheduled" || patient.stage === "completed";
    });
    var expiring = open.filter(function (patient) {
      return patient.procedures.length && (patient.benefits.remainingMax > 0 || (patient.benefits.orthoLifetime - patient.benefits.orthoUsed) > 0);
    });
    var drafts = 0;
    state.patients.forEach(function (patient) {
      patient.followups.forEach(function (draft) { if (draft.status === "draft") drafts += 1; });
    });
    var best = null;
    open.forEach(function (patient) {
      var est = CC.estimate(patient, state.demoToday);
      if (!best || est.savings > best.savings) best = { patient: patient, est: est };
    });
    return {
      gross: gross,
      rate: considered.length ? won.length / considered.length : 0,
      won: won.length,
      considered: considered.length,
      expiring: expiring,
      drafts: drafts,
      best: best
    };
  }

  function renderDashboard() {
    var clock = countdown();
    var data = metrics();
    var daysText = clock.days >= 0
      ? clock.days + " days left in the sample benefit year"
      : "The sample benefit year has already ended on this demo clock";
    var html = '<div class="page-head"><div><p class="kicker">Dashboard</p><h1 id="days-left">' + esc(daysText) + '</h1><p class="lede">Unscheduled treatment is the work already diagnosed and not yet on the book. Figures use the fictional Harbor &amp; Pine charts stored in this browser.</p></div></div>';
    html += '<section class="stats">';
    html += '<article class="stat"><span>Unscheduled treatment</span><b id="metric-unscheduled">' + esc(usd(data.gross)) + '</b><em>Office fees, not patient portion</em></article>';
    html += '<article class="stat"><span>Acceptance rate</span><b id="metric-acceptance">' + Math.round(data.rate * 100) + '%</b><em>' + data.won + " of " + data.considered + " estimates past diagnosed</em></article>";
    html += '<article class="stat"><span>Benefits expiring ' + esc(CC.formatDate(clock.end, "en").replace(/, \d{4}$/, "")) + '</span><b id="metric-expiring">' + data.expiring.length + '</b><em>Open charts with benefits left</em></article>';
    html += '<article class="stat"><span>Drafts waiting</span><b id="metric-drafts">' + data.drafts + '</b><em>A person still has to approve</em></article>';
    html += "</section>";
    html += '<div class="split"><section class="card"><header><h2>Benefits expiring</h2><a href="#/pipeline">Pipeline</a></header>';
    if (!data.expiring.length) {
      html += "<p>No open sample charts have unused benefits.</p>";
    } else {
      html += "<table><thead><tr><th>Patient</th><th>Stage</th><th class='num'>Annual left</th><th class='num'>Unscheduled</th></tr></thead><tbody>";
      data.expiring.sort(function (a, b) { return b.benefits.remainingMax - a.benefits.remainingMax; });
      data.expiring.forEach(function (patient) {
        var ortho = patient.procedures.some(function (line) { return CC.categoryOf(line) === "ortho"; });
        html += "<tr><td><a class='rowlink' href='#/patients/" + esc(patient.id) + "'>" + esc(fullName(patient)) + "</a>";
        if (ortho) html += "<br><span class='fine'>Ortho uses a lifetime maximum</span>";
        html += "</td><td><span class='pill " + esc(patient.stage) + "'>" + esc(stageLabel(patient.stage)) + "</span></td>";
        html += "<td class='num'>" + esc(usd(patient.benefits.remainingMax)) + "</td><td class='num'>" + esc(usd(feeSum(patient))) + "</td></tr>";
      });
      html += "</tbody></table>";
    }
    html += '</section>';
    if (data.best) {
      var est = data.best.est;
      var patient = data.best.patient;
      html += '<aside class="card highlight" id="phasing-highlight"><p class="kicker" style="color:#f4e2bf">Benefit-smart phasing</p><h2>' + esc(fullName(patient)) + "</h2>";
      if (est.savings > 0) {
        html += "<p>The rules engine keeps urgent care in this benefit year and moves other lines only when the sample math says the patient would pay less later.</p>";
        html += "<p>Illustrated patient portion <strong>" + esc(usd(est.totals.patient)) + "</strong>, which is <strong>" + esc(usd(est.savings)) + "</strong> less than billing the same lines in the earliest year.</p>";
      } else {
        html += "<p>On this chart, phasing does not lower the estimate. The useful move is to schedule what fits.</p>";
      }
      html += '<p><a href="#/patients/' + esc(patient.id) + '">Open the phased plan</a></p></aside>';
    }
    html += "</div>";
    html += '<p class="fine">Acceptance counts accepted, scheduled, and completed charts divided by every chart that has left Diagnosed. Diagnosed-only charts are not in the rate yet. Estimates are illustrative.</p>';
    return shell("dashboard", html, "Rules-based demo engine");
  }

  function patientRows(query) {
    var q = String(query || "").trim().toLowerCase();
    var list = state.patients.filter(function (patient) {
      if (!q) return true;
      return (fullName(patient) + " " + patient.email + " " + patient.stage).toLowerCase().indexOf(q) !== -1;
    });
    if (!list.length) return '<tr><td colspan="6">No sample patients match that search.</td></tr>';
    return list.map(function (patient) {
      return "<tr><td><a class='rowlink' href='#/patients/" + esc(patient.id) + "'>" + esc(fullName(patient)) + "</a><br><span class='fine'>" + esc(patient.language.toUpperCase()) + " · " + esc(dentistName(patient.dentistId)) + "</span></td>" +
        "<td><span class='pill " + esc(patient.stage) + "'>" + esc(stageLabel(patient.stage)) + "</span></td>" +
        "<td class='num'>" + esc(usd(patient.benefits.remainingMax)) + "</td>" +
        "<td class='num'>" + esc(usd(isOpen(patient) ? feeSum(patient) : 0)) + "</td>" +
        "<td>" + esc(patient.stageUpdated || "") + "</td>" +
        "<td><a href='#/estimate/" + esc(patient.id) + "'>Estimate</a></td></tr>";
    }).join("");
  }

  function renderPatients() {
    var html = '<div class="page-head"><div><p class="kicker">Patients</p><h1>Sample charts</h1><p class="lede">Eight fictional people. Reset puts them back. Do not type real patient information into this demo.</p></div><a class="btn" href="#/new">New estimate</a></div>';
    html += '<div class="card"><header><h2>Charts in this browser</h2><input id="patient-search" class="search" type="search" value="' + esc(memory.query) + '" placeholder="Search sample patients" aria-label="Search sample patients"></header>';
    html += "<table><thead><tr><th>Patient</th><th>Stage</th><th class='num'>Annual left</th><th class='num'>Open fees</th><th>Updated</th><th></th></tr></thead><tbody id='patient-rows'>";
    html += patientRows(memory.query);
    html += "</tbody></table></div>";
    return shell("patients", html, "Fictional patients");
  }

  function renderPatient(id) {
    var patient = patientById(id);
    if (!patient) return shell("patients", "<h1>That chart is not in this browser.</h1><p><a href='#/patients'>Back to patients</a></p>", "");
    var options = CC.STAGES.map(function (stage) {
      return '<option value="' + stage.id + '"' + (patient.stage === stage.id ? " selected" : "") + ">" + stage.label + "</option>";
    }).join("");
    var html = '<div class="page-head"><div><p class="kicker">' + esc(patient.id) + " · sample chart</p><h1>" + esc(fullName(patient)) + "</h1>";
    html += '<p class="lede">' + esc(patient.phone) + " · " + esc(patient.email) + " · " + esc(dentistName(patient.dentistId));
    if (patient.guardian) html += " · Guardian " + esc(patient.guardian);
    html += "</p></div>";
    html += '<label class="field">Stage<select id="stage-select">' + options + "</select></label></div>";
    html += '<div class="actions">';
    html += '<a class="btn" id="btn-preview" href="#/estimate/' + esc(patient.id) + '">Preview patient page</a>';
    if (patient.stage === "diagnosed") html += '<button type="button" class="btn secondary" data-action="mark-sent">Mark estimate sent</button>';
    html += '<button type="button" class="btn secondary" data-action="draft" data-channel="text">Draft a text</button>';
    html += '<button type="button" class="btn secondary" data-action="draft" data-channel="email">Draft an email</button>';
    html += "</div>";
    html += '<div class="grid-2" style="margin-top:14px"><form id="benefit-form" class="panel"><h2>Benefits</h2><p class="fine">Sample breakdown. Changing a number recalculates the phases. It does not call a payer.</p>' + benefitsForm(patient.benefits) + "</form>";
    html += procPanel(patient) + "</div>";
    html += resultsHTML(patient);
    html += '<div class="panel"><h2>Follow-up</h2><p class="fine">' + patient.followups.length + ' draft' + (patient.followups.length === 1 ? "" : "s") + ' on this chart. Approval happens on the pipeline, and nothing is sent.</p><a href="#/pipeline">Open the pipeline</a></div>';
    return shell("patients", html, fullName(patient));
  }

  function renderNew() {
    var selected = memory.newId || "__new__";
    var existing = patientById(selected);
    var benefits = existing ? existing.benefits : blankBenefits();
    var html = '<div class="page-head"><div><p class="kicker">New estimate</p><h1>Bring in a treatment plan</h1><p class="lede">Paste CDT codes or start from a sample. The rules engine phases the lines against the benefit breakdown below.</p></div></div>';
    html += '<form id="benefit-form" class="panel"><div class="fields three"><label class="field">Chart<select id="patient-select" name="who">';
    html += '<option value="__new__"' + (selected === "__new__" ? " selected" : "") + ">New fictional patient</option>";
    state.patients.forEach(function (patient) {
      html += '<option value="' + esc(patient.id) + '"' + (selected === patient.id ? " selected" : "") + ">" + esc(fullName(patient)) + "</option>";
    });
    html += "</select></label>";
    if (!existing) {
      html += '<label class="field">Name<input id="new-name" name="newName" placeholder="Jordan Lee" required></label>';
      html += '<label class="field">Language<select id="new-language" name="newLanguage"><option value="en">English</option><option value="es">Spanish</option><option value="zh">Chinese</option></select></label>';
      html += '</div><div class="fields two"><label class="field">Phone<input id="new-phone" name="newPhone" placeholder="(503) 555-0100"></label><label class="field">Email<input id="new-email" name="newEmail" type="email" placeholder="jordan.lee@example.com"></label></div>';
    } else {
      html += "</div>";
      if (existing.procedures.length) {
        html += '<label class="check"><input type="checkbox" id="replace-ok"> Replace the procedures already on ' + esc(fullName(existing)) + "'s chart</label>";
      }
    }
    html += "<h2>Benefits</h2>" + benefitsForm(benefits);
    html += '<h2>Procedures</h2><p class="fine">One procedure per line. Include a CDT code. A dollar amount overrides the sample fee. Words urgent, soon, and elective set priority.</p>';
    html += '<textarea id="paste-plan" placeholder="D3330 #30 Root canal, molar $1180 urgent">' + esc(memory.paste) + "</textarea>";
    html += '<div class="actions" style="margin-top:8px">';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="rct" id="btn-sample-rct">Root canal and crown</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="implant">Single implant</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="perio">Four quadrants of deep cleaning</button>';
    html += '<button type="button" class="btn small secondary" data-action="sample" data-sample="ortho">Orthodontics</button>';
    html += "</div>";
    html += '<div id="parsed-preview">' + pastePreviewHTML(memory.paste) + "</div>";
    html += '<p id="build-error" class="error" hidden></p>';
    html += '<div class="actions" style="margin-top:12px"><button type="button" class="btn" id="btn-build" data-action="build-plan">Save and build phased plan</button></div>';
    html += "</form>";
    return shell("new", html, "Import a plan");
  }

  function pastePreviewHTML(text) {
    if (!String(text || "").trim()) return '<p class="fine">Nothing pasted yet.</p>';
    var parsed = CC.parsePlan(text);
    if (!parsed.procedures.length) return '<p class="error">No CDT codes found. Each line needs a code such as D2740.</p>';
    var html = "<table><thead><tr><th>Code</th><th>Name</th><th>Tooth</th><th>Urgency</th><th class='num'>Fee</th></tr></thead><tbody>";
    parsed.procedures.forEach(function (proc) {
      html += "<tr><td>" + esc(proc.cdt) + "</td><td>" + esc(CC.procName(proc.cdt, "en")) + "</td><td>" + esc(proc.tooth || "—") + "</td><td>" + esc(proc.urgency) + "</td><td class='num'>" + esc(usd(proc.fee)) + "</td></tr>";
    });
    html += "</tbody></table>";
    if (parsed.skipped.length) html += '<p class="fine">Skipped: ' + esc(parsed.skipped.join("; ")) + "</p>";
    return html;
  }

  function renderPipeline() {
    var html = '<div class="page-head"><div><p class="kicker">Pipeline</p><h1>Unscheduled treatment</h1><p class="lede">Move a chart as the conversation changes. Drafts stay in the browser until a person approves them. Approval still does not send anything.</p></div></div>';
    var openId = memory.pipelineId;
    var patient = patientById(openId);
    html += followPanel(patient);
    html += '<div class="board">';
    CC.STAGES.forEach(function (stage) {
      var cards = state.patients.filter(function (item) { return item.stage === stage.id; });
      var sum = cards.reduce(function (total, item) { return total + feeSum(item); }, 0);
      html += '<section class="column" id="col-' + stage.id + '" data-stage="' + stage.id + '"><h3>' + stage.label + ' <span class="count">' + cards.length + " · " + esc(usd(sum)) + "</span></h3>";
      cards.forEach(function (item) {
        var selected = item.id === openId ? " selected" : "";
        html += '<div class="pcard' + selected + '" id="card-' + esc(item.id) + '" data-open="' + esc(item.id) + '" data-drag="' + esc(item.id) + '" draggable="true" role="button" tabindex="0">';
        html += "<b>" + esc(fullName(item)) + "</b><span>" + esc(usd(feeSum(item))) + " · " + esc(item.language.toUpperCase()) + " · " + item.followups.filter(function (d) { return d.status === "draft"; }).length + " draft waiting</span>";
        html += '<select class="move" data-move="' + esc(item.id) + '" aria-label="Move ' + esc(fullName(item)) + '">';
        CC.STAGES.forEach(function (option) {
          html += '<option value="' + option.id + '"' + (item.stage === option.id ? " selected" : "") + ">" + option.label + "</option>";
        });
        html += "</select></div>";
      });
      html += "</section>";
    });
    html += "</div>";
    return shell("pipeline", html, "Human approval required");
  }

  function followPanel(patient) {
    if (!patient) return '<div class="panel" id="follow-panel"><p>Select a chart to review or approve a draft.</p></div>';
    var draft = null;
    patient.followups.forEach(function (item) { if (item.id === memory.draftId) draft = item; });
    if (!draft) draft = patient.followups[0] || null;
    var html = '<div class="panel" id="follow-panel"><header><h2>' + esc(fullName(patient)) + "</h2><a href='#/patients/" + esc(patient.id) + "'>Open chart</a></header>";
    html += '<div class="actions"><button type="button" class="btn small" data-action="draft" data-channel="text">Draft a text</button><button type="button" class="btn small secondary" data-action="draft" data-channel="email">Draft an email</button></div>';
    if (!draft) {
      html += '<p class="fine">No draft yet. The buttons above write one from the current estimate, in ' + esc(patient.language) + ".</p></div>";
      return html;
    }
    memory.draftId = draft.id;
    html += '<p><span class="pill ' + esc(draft.status) + '" id="draft-status">' + esc(draft.status) + "</span> · " + esc(draft.channel) + "</p>";
    if (draft.channel === "email") html += "<p><strong>Subject.</strong> " + esc(draft.subject || "") + "</p>";
    html += '<label class="field">Patient draft (' + esc(patient.language) + ')<textarea id="follow-body">' + esc(draft.body || "") + "</textarea></label>";
    if (draft.bodyEn) html += '<p class="fine"><strong>English, for the person approving.</strong><br>' + esc(draft.bodyEn).replace(/\n/g, "<br>") + "</p>";
    html += '<div class="actions"><label class="field">Staff initials<input id="approve-initials" maxlength="4" placeholder="EV" style="max-width:120px"></label>';
    html += '<button type="button" class="btn" id="btn-approve" data-action="approve">Approve draft</button></div>';
    html += '<p id="approve-note" class="ok" hidden></p>';
    html += '<p class="fine">Approving records initials in this browser. CaseClear does not text or email patients in this demo.</p></div>';
    return html;
  }

  function monthSpan(start, end) {
    var a = String(start).split("-").map(Number);
    var b = String(end).split("-").map(Number);
    if (a.length < 3 || b.length < 3) return 1;
    var months = (b[0] - a[0]) * 12 + (b[1] - a[1]);
    if (b[2] > a[2]) months += 1;
    return Math.max(1, months);
  }

  function monthlyPayment(principal, apr, months) {
    if (!months || principal <= 0) return 0;
    if (!apr) return Math.round(principal / months);
    var rate = apr / 100 / 12;
    var payment = (principal / 100) * rate / (1 - Math.pow(1 + rate, -months));
    return Math.round(payment * 100);
  }

  function renderEstimate(id) {
    var patient = patientById(id);
    if (!patient) {
      return '<div class="sheet-wrap"><p class="sheet">That estimate is not in this browser. <a href="#/patients">Back</a></p></div>';
    }
    var lang = memory.previewLang[patient.id] || patient.language || "en";
    var est = CC.estimate(patient, state.demoToday);
    var htmlLang = lang === "zh" ? "zh-Hans" : lang;
    var pressed = function (code) { return lang === code ? "true" : "false"; };
    var html = '<div class="sheet-wrap"><div class="staffbar no-print"><a href="#/patients/' + esc(patient.id) + '">Back to chart</a>';
    html += "<span>Staff preview. The sheet below is what the patient would see. Nothing is sent.</span>";
    html += '<div class="langs"><button type="button" class="btn small secondary" id="lang-en" data-action="lang" data-lang="en" aria-pressed="' + pressed("en") + '">English</button>';
    html += '<button type="button" class="btn small secondary" id="lang-es" data-action="lang" data-lang="es" aria-pressed="' + pressed("es") + '">Español</button>';
    html += '<button type="button" class="btn small secondary" id="lang-zh" data-action="lang" data-lang="zh" aria-pressed="' + pressed("zh") + '">中文</button>';
    html += '<button type="button" class="btn small secondary" data-action="print">' + esc(CC.t(lang, "print")) + "</button></div></div>";
    html += '<article class="sheet" id="estimate-doc" lang="' + htmlLang + '">';
    html += '<div class="sheet-top"><div>' + logo(36) + '<div class="wordmark">Case<span>Clear</span></div><strong>' + esc(state.practice.name) + "</strong><br><span class='fine'>" + esc(state.practice.address) + ", " + esc(state.practice.city) + "<br>" + esc(state.practice.phone) + "</span></div>";
    html += "<div><p class='kicker'>" + esc(CC.t(lang, "estimateTitle")) + "</p><p>" + esc(CC.t(lang, "preparedFor", { name: fullName(patient) })) + "<br>" + esc(CC.formatDate(state.demoToday, lang)) + "</p>";
    html += "<p class='fine'>" + esc(CC.t(lang, "yourDentist")) + ": " + esc(dentistName(patient.dentistId)) + "</p></div></div>";
    html += '<p class="banner">' + esc(CC.t(lang, "sampleBanner")) + " " + esc(CC.t(lang, "usdNote")) + "</p>";
    html += '<p class="disclaimer">' + esc(CC.t(lang, "disclaimer")) + "</p>";
    if (patient.guardian) html += "<p>" + esc(CC.t(lang, "guardianLine", { name: patient.guardian })) + "</p>";
    var note = patient.clinicalNote && (patient.clinicalNote[lang] || patient.clinicalNote.en);
    if (note) {
      html += "<h2>" + esc(CC.t(lang, "dentistNoteTitle")) + "</h2><p>" + esc(note) + "</p><p class='fine'>" + esc(CC.t(lang, "sampleNoteLabel")) + "</p>";
    }
    if (!est.phases.length) {
      html += "<p>" + esc(CC.t(lang, "noProcedures")) + "</p>";
    }
    est.phases.forEach(function (phase, index) {
      var title = phase.start <= state.demoToday && state.demoToday <= phase.end
        ? CC.t(lang, "thisBenefitYear")
        : CC.t(lang, "benefitYearEnding", { date: CC.formatDate(phase.end, lang) });
      html += '<section class="est-phase"><h2>' + esc(CC.t(lang, "phaseWord", { n: index + 1 })) + " · " + esc(title) + "</h2>";
      html += "<p class='fine'>" + esc(CC.t(lang, "dateSpan", { start: CC.formatDate(phase.start, lang), end: CC.formatDate(phase.end, lang) })) + "</p>";
      phase.lines.forEach(function (line) {
        html += '<div class="est-line"><h3>' + esc(CC.procName(line.cdt, lang)) + "</h3>";
        html += "<p>" + esc(placePhrase(line, lang)) + " <span class='pill " + esc(line.urgency) + "'>" + esc(CC.t(lang, line.urgency === "elective" ? "elective" : line.urgency)) + "</span></p>";
        var plain = CC.procPlain(line.cdt, lang);
        if (plain) html += "<p>" + esc(plain) + "</p>";
        html += "<p>" + esc(CC.t(lang, "reason_" + line.reason, {
          saved: CC.formatMoney(line.reasonSaved, lang),
          months: line.months || 0,
          after: line.afterCdt ? CC.procName(line.afterCdt, lang) : "",
          date: CC.formatDate(line.waitingDate || line.date, lang)
        })) + "</p>";
        html += '<div class="amounts"><div><span>' + esc(CC.t(lang, "officeFee")) + "</span><b>" + esc(CC.formatMoney(line.fee, lang)) + "</b></div>";
        html += "<div><span>" + esc(CC.t(lang, "planPays")) + "</span><b>" + esc(CC.formatMoney(line.primary, lang)) + "</b></div>";
        html += "<div><span>" + esc(CC.t(lang, "youPay")) + "</span><b>" + esc(CC.formatMoney(line.patient, lang)) + "</b></div></div>";
        if (line.secondary) {
          html += "<p class='fine'>" + esc(CC.t(lang, "secondaryPays")) + ": " + esc(CC.formatMoney(line.secondary, lang)) + "</p>";
        }
        html += "<details><summary>" + esc(CC.t(lang, "showMath")) + "</summary><p>";
        if (line.deductible) html += esc(CC.t(lang, "mathDed", { amount: CC.formatMoney(line.deductible, lang) })) + " ";
        html += esc(CC.t(lang, "mathPct", { category: CC.t(lang, "cat_" + line.category), pct: (patient.benefits.pct && patient.benefits.pct[line.category]) || 0 })) + " ";
        html += esc(CC.t(lang, "mathPrimary", { amount: CC.formatMoney(line.primary, lang) })) + " ";
        if (patient.benefits.useSecondary) {
          html += esc(CC.t(lang, "mathSecondary", {
            method: CC.t(lang, patient.benefits.cob === "traditional" ? "method_traditional" : "method_nondup"),
            amount: CC.formatMoney(line.secondary, lang)
          })) + " ";
        }
        html += esc(CC.t(lang, "mathYou", { amount: CC.formatMoney(line.patient, lang) }));
        html += "</p></details></div>";
      });
      html += '<p><strong>' + esc(CC.t(lang, "youPay")) + " · " + esc(CC.t(lang, "phaseWord", { n: index + 1 })) + ":</strong> " + esc(CC.formatMoney(phase.patient, lang)) + "</p></section>";
    });
    if (est.phases.length) {
      html += '<div class="totals-row"><div><span>' + esc(CC.t(lang, "youPayTotal")) + "</span><strong>" + esc(CC.formatMoney(est.totals.patient, lang)) + "</strong></div><div><span>" + esc(CC.t(lang, "planPaysTotal")) + "</span><strong>" + esc(CC.formatMoney(est.totals.primary + est.totals.secondary, lang)) + "</strong></div></div>";
      html += "<h2>" + esc(CC.t(lang, "whyTitle")) + "</h2><p>" + esc(est.savings > 0
        ? CC.t(lang, "savingsCopy", { saved: CC.formatMoney(est.savings, lang) })
        : CC.t(lang, "noSavingsCopy")) + "</p>";
      html += "<p class='fine'>" + esc(CC.t(lang, "urgentFoot")) + "</p>";
      html += "<h2>" + esc(CC.t(lang, "financingTitle")) + "</h2><p class='disclaimer'>" + esc(CC.t(lang, "financingNote")) + "</p><div class='amounts'>";
      (state.practice.financing || []).forEach(function (plan) {
        var pay = monthlyPayment(est.totals.patient, plan.apr, plan.months);
        var detail = plan.apr ? CC.t(lang, "forMonths", { months: plan.months, apr: plan.apr }) : CC.t(lang, "forMonthsZero", { months: plan.months });
        html += "<div><span>" + esc(plan.name) + "</span><b>" + esc(CC.t(lang, "perMonth", { amount: CC.formatMoney(pay, lang) })) + "</b><span>" + esc(detail) + "</span></div>";
      });
      html += "</div>";
      var member = state.practice.membership;
      if (member) {
        var end = state.demoToday;
        est.phases.forEach(function (phase) { if (phase.end > end) end = phase.end; });
        var months = monthSpan(state.demoToday, end);
        var discounted = Math.round(est.totals.fee * (100 - Number(member.discountPct || 0)) / 100);
        var dues = (Number(member.monthly) || 0) * months;
        var memberTotal = discounted + dues;
        var verdict = "similarCost";
        if (est.totals.patient + 2500 < memberTotal) verdict = "lowerInsurance";
        else if (memberTotal + 2500 < est.totals.patient) verdict = "lowerMembership";
        html += "<h2>" + esc(CC.t(lang, "membershipTitle")) + "</h2>";
        html += "<p>" + esc(CC.t(lang, "membershipNote", {
          name: member.name,
          monthly: CC.formatMoney(member.monthly, lang),
          discount: member.discountPct,
          months: months
        })) + "</p>";
        html += '<div class="amounts"><div><span>' + esc(CC.t(lang, "insuredEstimate")) + "</span><b>" + esc(CC.formatMoney(est.totals.patient, lang)) + "</b></div>";
        html += "<div><span>" + esc(CC.t(lang, "membershipEstimate")) + "</span><b>" + esc(CC.formatMoney(memberTotal, lang)) + "</b></div></div>";
        html += "<p>" + esc(CC.t(lang, verdict)) + "</p>";
      }
    }
    html += '<section class="sign"><h2>' + esc(CC.t(lang, "acceptTitle")) + "</h2>";
    if (patient.signature && patient.signature.name) {
      html += '<p class="ok" id="accept-note">' + esc(CC.t(lang, "acceptedThanks")) + " " + esc(CC.t(lang, "signedBy", {
        name: patient.signature.name,
        date: CC.formatDate(String(patient.signature.at || "").slice(0, 10), lang)
      })) + "</p>";
      html += '<button type="button" class="btn secondary no-print" id="btn-void" data-action="void">' + esc(CC.t(lang, "voidAccept")) + "</button>";
    } else {
      html += "<p>" + esc(CC.t(lang, "acceptBody")) + "</p>";
      html += '<form id="accept-form"><label class="field">' + esc(CC.t(lang, "signLabel")) + '<input id="sign-name" name="signName" autocomplete="name"></label>';
      html += '<label class="check"><input type="checkbox" id="sign-check"> ' + esc(CC.t(lang, "signCheck")) + "</label>";
      html += '<p id="accept-note" class="error" hidden></p>';
      html += '<button type="submit" class="btn" id="btn-accept">' + esc(CC.t(lang, "acceptButton")) + "</button></form>";
    }
    html += "</section><p class='disclaimer'>" + esc(CC.t(lang, "notABill")) + " " + esc(CC.t(lang, "disclaimer")) + "</p>";
    html += "</article></div>";
    return html;
  }

  function placePhrase(line, lang) {
    if (!line.tooth) return "";
    if (line.tooth === "UR" || line.tooth === "UL" || line.tooth === "LR" || line.tooth === "LL") {
      return CC.t(lang, "quad" + line.tooth);
    }
    return CC.t(lang, "toothPhrase", { tooth: line.tooth });
  }

  function renderSettings() {
    var practice = state.practice;
    var member = practice.membership || { name: "", monthly: 0, discountPct: 0 };
    var plans = practice.financing || [];
    var html = '<div class="page-head"><div><p class="kicker">Settings</p><h1>Sample practice</h1><p class="lede">Edits stay in this browser. They change the illustration, not a live office.</p></div></div>';
    html += '<form id="settings-form" class="panel"><div class="fields"><label class="field">Practice name<input name="name" value="' + esc(practice.name) + '"></label>';
    html += '<label class="field">City<input name="city" value="' + esc(practice.city) + '"></label>';
    html += '<label class="field">Phone<input name="phone" value="' + esc(practice.phone) + '"></label>';
    html += '<label class="field">Email<input name="email" value="' + esc(practice.email || "") + '"></label></div>';
    html += '<label class="field">Address<input name="address" value="' + esc(practice.address || "") + '"></label>';
    html += '<div class="fields three"><label class="field">Demo clock<input type="date" name="demoToday" value="' + esc(state.demoToday) + '"></label>';
    html += '<label class="field">Membership name<input name="memberName" value="' + esc(member.name || "") + '"></label>';
    html += '<label class="field">Membership monthly $<input name="memberMonthly" value="' + ((member.monthly || 0) / 100).toFixed(2) + '"></label></div>';
    html += '<label class="field">Membership discount %<input name="memberDiscount" value="' + esc(member.discountPct || 0) + '"></label>';
    html += "<h2>Example financing</h2><p class='fine'>Shown on the patient page as examples. Not a credit offer.</p>";
    plans.forEach(function (plan, index) {
      html += '<div class="fields three"><label class="field">Name<input name="finName' + index + '" value="' + esc(plan.name) + '"></label>';
      html += '<label class="field">Months<input name="finMonths' + index + '" value="' + esc(plan.months) + '"></label>';
      html += '<label class="field">APR %<input name="finApr' + index + '" value="' + esc(plan.apr) + '"></label></div>';
    });
    html += "<h2>Dentists on the sample roster</h2>";
    (practice.dentists || []).forEach(function (doc, index) {
      html += '<label class="field">Dentist ' + (index + 1) + '<input name="dentist' + index + '" value="' + esc(doc.name) + '"></label>';
    });
    html += '<p id="settings-note" class="ok" hidden></p>';
    html += '<div class="actions"><button type="submit" class="btn" id="btn-save-settings">Save in this browser</button></div></form>';
    html += '<div class="panel"><h2>What the engine assumes</h2><ul class="assumptions">';
    var assumptionSource = state.patients[0] || { benefits: blankBenefits(), procedures: [] };
    CC.estimate(assumptionSource, state.demoToday).assumptions.forEach(function (item) {
      html += "<li>" + esc(item) + "</li>";
    });
    html += "</ul><p class='fine'>Storage key <span class='money'>caseclear.demo.v1</span>. The marketing waitlist uses a different key and is not cleared by Reset demo.</p></div>";
    return shell("settings", html, "Stored locally");
  }

  function render() {
    var route = parseRoute();
    var app = document.getElementById("app");
    if (!app) return;
    var html = "";
    var title = "CaseClear demo";
    if (route.name === "patients" && route.id) {
      html = renderPatient(route.id);
      title = "Chart · CaseClear";
    } else if (route.name === "patients") {
      html = renderPatients();
      title = "Patients · CaseClear";
    } else if (route.name === "new") {
      html = renderNew();
      title = "New estimate · CaseClear";
    } else if (route.name === "pipeline") {
      html = renderPipeline();
      title = "Pipeline · CaseClear";
    } else if (route.name === "estimate") {
      html = renderEstimate(route.id);
      title = "Estimate · CaseClear";
    } else if (route.name === "settings") {
      html = renderSettings();
      title = "Settings · CaseClear";
    } else {
      html = renderDashboard();
      title = "Dashboard · CaseClear";
    }
    app.innerHTML = html;
    document.title = title;
    var key = route.name + "/" + route.id;
    if (key !== lastRoute) {
      window.scrollTo(0, 0);
      lastRoute = key;
    }
  }

  function closest(node, selector) {
    if (!node || !node.closest) return null;
    return node.closest(selector);
  }

  function addDraft(patient, channel) {
    var estimate = CC.estimate(patient, state.demoToday);
    var draft = CC.makeDraft(patient, state.practice, estimate, channel);
    patient.followups.unshift(draft);
    memory.pipelineId = patient.id;
    memory.draftId = draft.id;
    save();
    if (location.hash !== "#/pipeline") location.hash = "#/pipeline";
    else render();
  }

  function buildPlan() {
    var form = document.getElementById("benefit-form");
    var error = document.getElementById("build-error");
    function fail(message) {
      if (!error) return;
      error.hidden = false;
      error.textContent = message;
    }
    if (!form) return;
    var parsed = CC.parsePlan(memory.paste || (document.getElementById("paste-plan") || {}).value || "");
    if (!parsed.procedures.length) {
      fail("Add at least one line with a CDT code.");
      return;
    }
    var selected = (document.getElementById("patient-select") || {}).value || "__new__";
    var patient = patientById(selected);
    if (patient) {
      var box = document.getElementById("replace-ok");
      if (patient.procedures.length && box && !box.checked) {
        fail("Check the box to replace the procedures already on this chart.");
        return;
      }
      readBenefits(form, patient.benefits);
      patient.procedures = parsed.procedures;
    } else {
      var name = fieldVal(form, "newName").trim();
      if (name.length < 2) {
        fail("Enter a fictional name of at least two characters.");
        return;
      }
      var email = fieldVal(form, "newEmail").trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        fail("That email does not look valid. Use an example.com address.");
        return;
      }
      var parts = name.split(/\s+/);
      var idBase = name.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 18) || "patient";
      var id = idBase;
      var n = 2;
      while (patientById(id)) { id = idBase + n; n += 1; }
      var benefits = blankBenefits();
      readBenefits(form, benefits);
      var lang = fieldVal(form, "newLanguage") || "en";
      patient = {
        id: id,
        first: parts[0],
        last: parts.slice(1).join(" "),
        preferred: parts[0],
        language: lang,
        phone: fieldVal(form, "newPhone").trim() || "(503) 555-0100",
        email: email || (id + "@example.com"),
        dob: "",
        dentistId: (state.practice.dentists[0] && state.practice.dentists[0].id) || "",
        guardian: "",
        stage: "diagnosed",
        stageUpdated: state.demoToday,
        signature: null,
        followups: [],
        clinicalNote: {
          en: "Sample note added with this plan. Replace it with a fictional clinical sentence before showing the estimate.",
          es: "Nota de ejemplo agregada con este plan.",
          zh: "随此计划添加的示例说明。"
        },
        benefits: benefits,
        procedures: parsed.procedures
      };
      state.patients.unshift(patient);
    }
    save();
    memory.paste = "";
    var next = "#/patients/" + patient.id;
    if (location.hash === next) render();
    else location.hash = next;
  }

  function acceptPlan() {
    var patient = currentPatient();
    var note = document.getElementById("accept-note");
    var lang = (patient && (memory.previewLang[patient.id] || patient.language)) || "en";
    function fail(message) {
      if (!note) return;
      note.hidden = false;
      note.className = "error";
      note.textContent = message;
    }
    if (!patient) return;
    var name = (document.getElementById("sign-name") || {}).value || "";
    name = String(name).trim();
    var checked = document.getElementById("sign-check") && document.getElementById("sign-check").checked;
    if (name.length < 2) { fail(CC.t(lang, "acceptNeedName")); return; }
    if (!checked) { fail(CC.t(lang, "acceptNeedCheck")); return; }
    patient.signature = { name: name, at: new Date().toISOString(), disclaimer: true };
    if (patient.stage !== "scheduled" && patient.stage !== "completed") {
      patient.stage = "accepted";
      patient.stageUpdated = state.demoToday;
    }
    save();
    render();
  }

  function approveDraft() {
    var patient = patientById(memory.pipelineId);
    var note = document.getElementById("approve-note");
    function show(message, ok) {
      if (!note) return;
      note.hidden = false;
      note.className = ok ? "ok" : "error";
      note.textContent = message;
    }
    if (!patient) return;
    var draft = null;
    patient.followups.forEach(function (item) { if (item.id === memory.draftId) draft = item; });
    if (!draft) draft = patient.followups[0];
    if (!draft) { show("Write a draft first.", false); return; }
    var initials = (document.getElementById("approve-initials") || {}).value || "";
    initials = String(initials).trim();
    if (!/^[A-Za-z]{1,4}$/.test(initials)) {
      show("Enter 1 to 4 letters as staff initials.", false);
      return;
    }
    var body = document.getElementById("follow-body");
    if (body) draft.body = body.value;
    draft.status = "approved";
    draft.approver = initials.toUpperCase();
    draft.approvedAt = new Date().toISOString();
    save();
    render();
    var fresh = document.getElementById("approve-note");
    if (fresh) {
      fresh.hidden = false;
      fresh.className = "ok";
      fresh.textContent = "Approved by " + initials.toUpperCase() + ". Nothing was sent. This demo never texts or emails patients.";
    }
  }

  function saveSettings(form) {
    var note = document.getElementById("settings-note");
    var date = fieldVal(form, "demoToday");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      if (note) { note.hidden = false; note.className = "error"; note.textContent = "Enter a valid demo date."; }
      return;
    }
    state.demoToday = date;
    state.practice.name = fieldVal(form, "name").trim() || state.practice.name;
    state.practice.city = fieldVal(form, "city").trim();
    state.practice.phone = fieldVal(form, "phone").trim();
    state.practice.email = fieldVal(form, "email").trim();
    state.practice.address = fieldVal(form, "address").trim();
    state.practice.membership = state.practice.membership || {};
    state.practice.membership.name = fieldVal(form, "memberName").trim() || state.practice.membership.name;
    state.practice.membership.monthly = dollars(form, "memberMonthly");
    state.practice.membership.discountPct = Math.min(100, whole(form, "memberDiscount"));
    (state.practice.financing || []).forEach(function (plan, index) {
      plan.name = fieldVal(form, "finName" + index).trim() || plan.name;
      plan.months = whole(form, "finMonths" + index) || plan.months;
      var apr = parseFloat(fieldVal(form, "finApr" + index));
      plan.apr = isFinite(apr) && apr >= 0 ? apr : 0;
    });
    (state.practice.dentists || []).forEach(function (doc, index) {
      var name = fieldVal(form, "dentist" + index).trim();
      if (name) doc.name = name;
    });
    save();
    render();
    var fresh = document.getElementById("settings-note");
    if (fresh) {
      fresh.hidden = false;
      fresh.className = "ok";
      fresh.textContent = "Saved in this browser.";
    }
  }

  function onClick(event) {
    var reset = event.target.id === "btn-reset" || event.target.id === "btn-reset-confirm" || event.target.id === "btn-reset-cancel";
    if (event.target.id === "btn-reset") { memory.resetAsk = true; render(); return; }
    if (event.target.id === "btn-reset-cancel") { memory.resetAsk = false; render(); return; }
    if (event.target.id === "btn-reset-confirm") {
      localStorage.removeItem(KEY);
      state = CC.seed();
      memory = { previewLang: {}, resetAsk: false, pipelineId: "", draftId: "", paste: "", newId: "", query: "" };
      save();
      if ((location.hash || "#/dashboard") !== "#/dashboard") location.hash = "#/dashboard";
      else render();
      return;
    }
    var actionEl = closest(event.target, "[data-action]");
    if (actionEl) {
      var action = actionEl.dataset.action;
      var patient = currentPatient();
      if (action === "sample") {
        var sample = CC.SAMPLES[actionEl.dataset.sample] || "";
        memory.paste = sample;
        var paste = document.getElementById("paste-plan") || document.getElementById("chart-paste");
        if (paste) paste.value = sample;
        var preview = document.getElementById("parsed-preview");
        if (preview) preview.innerHTML = pastePreviewHTML(sample);
        var msg = document.getElementById("paste-msg");
        if (msg) msg.textContent = "Sample lines are in the box. Add them to the chart, or build the plan.";
        return;
      }
      if (action === "add-proc" && patient) {
        patient.procedures.push({
          id: "line_" + Math.random().toString(36).slice(2, 8),
          cdt: "D2391",
          tooth: "",
          fee: CC.catalog.D2391.fee,
          urgency: "soon",
          afterId: null,
          minMonthsAfter: 0,
          category: ""
        });
        save();
        render();
        return;
      }
      if (action === "remove-proc" && patient) {
        patient.procedures = patient.procedures.filter(function (proc) { return proc.id !== actionEl.dataset.id; });
        save();
        render();
        return;
      }
      if (action === "clear-after" && patient) {
        patient.procedures.forEach(function (proc) {
          if (proc.id === actionEl.dataset.id) { proc.afterId = null; proc.minMonthsAfter = 0; }
        });
        save();
        render();
        return;
      }
      if (action === "append-paste" && patient) {
        var text = (document.getElementById("chart-paste") || {}).value || "";
        var parsed = CC.parsePlan(text);
        var msgBox = document.getElementById("paste-msg");
        if (!parsed.procedures.length) {
          if (msgBox) msgBox.textContent = "No CDT codes found on those lines.";
          return;
        }
        patient.procedures = patient.procedures.concat(parsed.procedures);
        save();
        render();
        return;
      }
      if (action === "build-plan") { buildPlan(); return; }
      if (action === "mark-sent" && patient) {
        patient.stage = "estimate_sent";
        patient.stageUpdated = state.demoToday;
        save();
        addDraft(patient, "text");
        return;
      }
      if (action === "draft") {
        var who = patient || patientById(memory.pipelineId);
        if (who) addDraft(who, actionEl.dataset.channel || "text");
        return;
      }
      if (action === "approve") { approveDraft(); return; }
      if (action === "lang") {
        var viewing = patientById(parseRoute().id);
        if (viewing) {
          memory.previewLang[viewing.id] = actionEl.dataset.lang;
          render();
        }
        return;
      }
      if (action === "print") { window.print(); return; }
      if (action === "void" && patient) {
        patient.signature = null;
        if (patient.stage === "accepted") {
          patient.stage = "questions";
          patient.stageUpdated = state.demoToday;
        }
        save();
        render();
        return;
      }
    }
    var card = closest(event.target, "[data-open]");
    if (card && !closest(event.target, "select") && !closest(event.target, "option")) {
      memory.pipelineId = card.dataset.open;
      var chosen = patientById(card.dataset.open);
      memory.draftId = chosen && chosen.followups[0] ? chosen.followups[0].id : "";
      render();
    }
  }

  function onField(event) {
    var target = event.target;
    if (!target) return;
    if (target.id === "paste-plan") {
      memory.paste = target.value;
      var preview = document.getElementById("parsed-preview");
      if (preview) preview.innerHTML = pastePreviewHTML(target.value);
      return;
    }
    if (target.id === "patient-search") {
      memory.query = target.value;
      var rows = document.getElementById("patient-rows");
      if (rows) rows.innerHTML = patientRows(memory.query);
      return;
    }
    if (target.id === "patient-select") {
      if (event.type !== "change") return;
      memory.newId = target.value;
      render();
      return;
    }
    if (target.id === "stage-select") {
      if (event.type !== "change") return;
      var staged = currentPatient();
      if (!staged) return;
      staged.stage = target.value;
      staged.stageUpdated = state.demoToday;
      save();
      render();
      return;
    }
    if (target.id === "follow-body") {
      if (event.type !== "input") return;
      var owner = patientById(memory.pipelineId);
      if (!owner) return;
      owner.followups.forEach(function (draft) {
        if (draft.id === memory.draftId) {
          draft.body = target.value;
          if (draft.status === "approved") {
            draft.status = "draft";
            draft.approver = "";
            draft.approvedAt = null;
            var chip = document.getElementById("draft-status");
            if (chip) { chip.textContent = "draft"; chip.className = "pill draft"; }
          }
        }
      });
      save();
      return;
    }
    if (target.dataset && target.dataset.move && event.type === "change") {
      var moving = patientById(target.dataset.move);
      if (!moving) return;
      moving.stage = target.value;
      moving.stageUpdated = state.demoToday;
      save();
      render();
      return;
    }
    if (target.dataset && target.dataset.procId) {
      var chart = currentPatient();
      if (!chart) return;
      var proc = null;
      chart.procedures.forEach(function (item) { if (item.id === target.dataset.procId) proc = item; });
      if (!proc) return;
      var field = target.dataset.field;
      if (field === "fee") {
        var amount = parseFloat(target.value);
        proc.fee = !isFinite(amount) || amount < 0 ? 0 : Math.round(amount * 100);
      } else if (field === "minMonthsAfter") {
        proc.minMonthsAfter = parseInt(target.value, 10) || 0;
      } else if (field === "cdt") {
        proc.cdt = target.value.toUpperCase();
      } else {
        proc[field] = target.value;
      }
      save();
      refreshResults();
      return;
    }
    if (target.form && target.form.id === "benefit-form" && parseRoute().name === "patients") {
      var live = currentPatient();
      if (!live) return;
      if (target.name === "useSecondary") {
        if (event.type !== "change") return;
        live.benefits.useSecondary = !!target.checked;
        if (target.checked && !live.benefits.secondary) live.benefits.secondary = defaultSecondary();
        save();
        render();
        return;
      }
      readBenefits(target.form, live.benefits);
      save();
      refreshResults();
    }
  }

  document.body.addEventListener("click", onClick);
  document.body.addEventListener("input", onField);
  document.body.addEventListener("change", onField);
  document.body.addEventListener("submit", function (event) {
    event.preventDefault();
    if (event.target.id === "benefit-form" && parseRoute().name === "new") buildPlan();
    if (event.target.id === "accept-form") acceptPlan();
    if (event.target.id === "settings-form") saveSettings(event.target);
  });
  document.body.addEventListener("dragstart", function (event) {
    var card = closest(event.target, "[data-drag]");
    if (!card || !event.dataTransfer) return;
    event.dataTransfer.setData("text/plain", card.dataset.drag);
    event.dataTransfer.effectAllowed = "move";
  });
  document.body.addEventListener("dragover", function (event) {
    if (closest(event.target, ".column")) event.preventDefault();
  });
  document.body.addEventListener("drop", function (event) {
    var column = closest(event.target, ".column");
    if (!column || !event.dataTransfer) return;
    event.preventDefault();
    var dropped = patientById(event.dataTransfer.getData("text/plain"));
    if (!dropped) return;
    dropped.stage = column.dataset.stage;
    dropped.stageUpdated = state.demoToday;
    save();
    render();
  });
  document.body.addEventListener("keydown", function (event) {
    if ((event.key === "Enter" || event.key === " ") && event.target && event.target.dataset && event.target.dataset.open) {
      event.preventDefault();
      event.target.click();
    }
  });
  window.addEventListener("hashchange", render);
  render();
})();
