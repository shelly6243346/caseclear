(function (root) {
  var CC = root.CC = root.CC || {};

  var IMPLANT_RESTORATIVE = { D6057: 4, D6058: 4, D6065: 4, D6068: 4 };

  function clampCents(n) {
    n = Number(n);
    if (!isFinite(n) || n < 0) return 0;
    return Math.round(n);
  }

  function clampPct(n) {
    n = Number(n);
    if (!isFinite(n) || n < 0) return 0;
    return Math.min(100, n);
  }

  function clampInt(n) {
    n = Number(n);
    if (!isFinite(n) || n < 0) return 0;
    return Math.round(n);
  }

  function parseISO(iso) {
    var bits = String(iso || "").split("-");
    return { y: Number(bits[0]) || 2026, m: Number(bits[1]) || 1, d: Number(bits[2]) || 1 };
  }

  function isoUTC(y, m, d) {
    var dt = new Date(Date.UTC(y, m - 1, d));
    var yy = dt.getUTCFullYear();
    var mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
    var dd = String(dt.getUTCDate()).padStart(2, "0");
    return yy + "-" + mm + "-" + dd;
  }

  function addYears(iso, n) {
    var p = parseISO(iso);
    return isoUTC(p.y + n, p.m, p.d);
  }

  function addMonths(iso, n) {
    var p = parseISO(iso);
    return isoUTC(p.y, p.m + n, p.d);
  }

  function addDays(iso, n) {
    var p = parseISO(iso);
    return isoUTC(p.y, p.m, p.d + n);
  }

  function makeYears(benefits, demoToday) {
    var end = benefits.planYearEnd || (demoToday.slice(0, 4) + "-12-31");
    var rolled = false;
    var guard = 0;
    while (end < demoToday && guard < 20) {
      end = addYears(end, 1);
      rolled = true;
      guard += 1;
    }
    var years = [];
    for (var i = 0; i < 4; i++) {
      var yearEnd = addYears(end, i);
      var yearStart = i === 0 ? demoToday : addDays(addYears(yearEnd, -1), 1);
      years.push({
        index: i,
        start: i === 0 ? demoToday : yearStart,
        end: yearEnd,
        annualRemaining: i === 0 ? clampCents(benefits.remainingMax) : clampCents(benefits.annualMax),
        deductibleRemaining: i === 0
          ? Math.max(0, clampCents(benefits.deductible) - clampCents(benefits.deductibleMet))
          : clampCents(benefits.deductible),
        freq: i === 0 ? Object.assign({}, benefits.frequencyUsed || {}) : {}
      });
    }
    return { years: years, rolled: rolled, planYearEnd: end };
  }

  function makeSecYears(benefits, years) {
    var sec = benefits.secondary;
    if (!benefits.useSecondary || !sec) return null;
    return years.map(function (year, i) {
      return {
        annualRemaining: i === 0 ? clampCents(sec.remainingMax) : clampCents(sec.annualMax),
        deductibleRemaining: i === 0
          ? Math.max(0, clampCents(sec.deductible) - clampCents(sec.deductibleMet))
          : clampCents(sec.deductible)
      };
    });
  }

  function freshState(benefits, demoToday) {
    var made = makeYears(benefits, demoToday);
    var sec = benefits.secondary;
    return {
      years: made.years,
      rolled: made.rolled,
      orthoRem: Math.max(0, clampCents(benefits.orthoLifetime) - clampCents(benefits.orthoUsed)),
      secYears: makeSecYears(benefits, made.years),
      secOrthoRem: sec
        ? Math.max(0, clampCents(sec.orthoLifetime) - clampCents(sec.orthoUsed))
        : 0
    };
  }

  function cloneState(state) {
    return {
      years: state.years.map(function (year) {
        return {
          index: year.index,
          start: year.start,
          end: year.end,
          annualRemaining: year.annualRemaining,
          deductibleRemaining: year.deductibleRemaining,
          freq: Object.assign({}, year.freq)
        };
      }),
      rolled: state.rolled,
      orthoRem: state.orthoRem,
      secYears: state.secYears
        ? state.secYears.map(function (year) {
          return {
            annualRemaining: year.annualRemaining,
            deductibleRemaining: year.deductibleRemaining
          };
        })
        : null,
      secOrthoRem: state.secOrthoRem
    };
  }

  function yearIndexForDate(date, years) {
    for (var i = 0; i < years.length; i++) {
      if (date <= years[i].end) return i;
    }
    return years.length - 1;
  }

  function waitingDate(benefits, cat, demoToday) {
    var months = clampInt(benefits.waitingMonths && benefits.waitingMonths[cat]);
    if (!months) return null;
    return addMonths(demoToday, months);
  }

  function clinicalDate(proc, benefits, demoToday, placed) {
    var cat = CC.categoryOf(proc);
    var date = demoToday;
    if (proc.urgency !== "urgent") {
      var wait = waitingDate(benefits, cat, demoToday);
      if (wait && wait > date) date = wait;
    }
    if (proc.afterId && placed[proc.afterId]) {
      var months = clampInt(proc.minMonthsAfter);
      var next = addMonths(placed[proc.afterId].date, months);
      if (next > date) date = next;
    }
    return date;
  }

  function serviceDateFor(proc, benefits, demoToday, placed, year) {
    var clinical = clinicalDate(proc, benefits, demoToday, placed);
    return clinical > year.start ? clinical : year.start;
  }

  function priceLine(benefits, state, proc, yearIndex, serviceDate, demoToday) {
    var year = state.years[yearIndex];
    var cat = CC.categoryOf(proc);
    var isOrtho = cat === "ortho";
    var pct = clampPct(benefits.pct && benefits.pct[cat]);
    var code = String(proc.cdt || "").toUpperCase();
    var freqRule = CC.frequencies[code];
    var used = year.freq[code] || 0;
    var freqBlocked = !!(freqRule && used >= freqRule.perYear);
    var waitUntil = waitingDate(benefits, cat, demoToday);
    var waitingBlocked = !!(waitUntil && serviceDate < waitUntil);
    var blocked = freqBlocked || waitingBlocked;
    var fee = clampCents(proc.fee);

    var dedUsed = 0;
    var theoretical = 0;
    var primary = 0;
    var maxCapped = false;
    var orthoCapped = false;

    if (!blocked) {
      if (!isOrtho && year.deductibleRemaining > 0) {
        dedUsed = Math.min(year.deductibleRemaining, fee);
      }
      var base = fee - dedUsed;
      theoretical = Math.round(base * pct / 100);
      primary = theoretical;
      if (isOrtho) {
        if (primary > state.orthoRem) {
          primary = Math.max(0, state.orthoRem);
          orthoCapped = true;
        }
      } else if (primary > year.annualRemaining) {
        primary = Math.max(0, year.annualRemaining);
        maxCapped = true;
      }
    }

    var secondary = 0;
    var secondaryWould = 0;
    var secDedUsed = 0;
    if (state.secYears && benefits.secondary && !blocked) {
      var sec = benefits.secondary;
      var secYear = state.secYears[yearIndex];
      var secPct = clampPct(sec.pct && sec.pct[cat]);
      if (!isOrtho && secYear.deductibleRemaining > 0) {
        secDedUsed = Math.min(secYear.deductibleRemaining, fee);
      }
      var secBase = fee - secDedUsed;
      var would = Math.round(secBase * secPct / 100);
      if (isOrtho) would = Math.min(would, Math.max(0, state.secOrthoRem));
      else would = Math.min(would, Math.max(0, secYear.annualRemaining));
      would = Math.max(0, would);
      secondaryWould = would;
      var balance = Math.max(0, fee - primary);
      var method = benefits.cob === "traditional" ? "traditional" : "nondup";
      if (method === "traditional") secondary = Math.min(balance, would);
      else secondary = Math.max(0, Math.min(balance, would - primary));
    }

    return {
      fee: fee,
      category: cat,
      isOrtho: isOrtho,
      dedUsed: dedUsed,
      theoretical: theoretical,
      primary: primary,
      secondary: secondary,
      secondaryWould: secondaryWould,
      patient: fee - primary - secondary,
      maxCapped: maxCapped,
      orthoCapped: orthoCapped,
      freqBlocked: freqBlocked,
      waitingBlocked: waitingBlocked,
      secDedUsed: secDedUsed,
      code: code
    };
  }

  function commitPrice(state, priced, yearIndex, code) {
    var year = state.years[yearIndex];
    year.deductibleRemaining = Math.max(0, year.deductibleRemaining - priced.dedUsed);
    if (priced.isOrtho) state.orthoRem = Math.max(0, state.orthoRem - priced.primary);
    else year.annualRemaining = Math.max(0, year.annualRemaining - priced.primary);
    year.freq[code] = (year.freq[code] || 0) + 1;
    if (state.secYears && priced.secondary > 0) {
      var secYear = state.secYears[yearIndex];
      secYear.deductibleRemaining = Math.max(0, secYear.deductibleRemaining - priced.secDedUsed);
      if (priced.isOrtho) state.secOrthoRem = Math.max(0, state.secOrthoRem - priced.secondary);
      else secYear.annualRemaining = Math.max(0, secYear.annualRemaining - priced.secondary);
    }
  }

  function orderProcs(procs) {
    var remaining = procs.map(function (proc, index) {
      return Object.assign({}, proc, { _i: index, cdt: String(proc.cdt || "").toUpperCase() });
    });
    var known = {};
    remaining.forEach(function (proc) { known[proc.id] = true; });
    remaining.forEach(function (proc) {
      if (proc.afterId && !known[proc.afterId]) proc.afterId = null;
    });
    var placed = {};
    var seq = [];
    var guard = 0;
    while (remaining.length && guard < 50) {
      guard += 1;
      var ready = remaining.filter(function (proc) {
        return !proc.afterId || placed[proc.afterId];
      });
      if (!ready.length) ready = [remaining[0]];
      ready.sort(function (a, b) {
        var rank = { urgent: 0, soon: 1, elective: 2 };
        var ar = rank[a.urgency] == null ? 1 : rank[a.urgency];
        var br = rank[b.urgency] == null ? 1 : rank[b.urgency];
        if (ar !== br) return ar - br;
        if (b.fee !== a.fee) return b.fee - a.fee;
        return a._i - b._i;
      });
      var next = ready[0];
      remaining.splice(remaining.indexOf(next), 1);
      placed[next.id] = true;
      seq.push(next);
    }
    return seq;
  }

  function reasonFor(proc, benefits, demoToday, clinical, chosenIndex, clinicalIndex, priced, pays, placed) {
    var cat = CC.categoryOf(proc);
    var saved = 0;
    if (pays[clinicalIndex] != null && pays[chosenIndex] != null) {
      saved = pays[clinicalIndex] - pays[chosenIndex];
    }
    if (proc.urgency === "urgent") {
      if (priced.waitingBlocked) return { code: "urgent_waiting", saved: 0 };
      return { code: "urgent_kept", saved: 0 };
    }
    if (proc.afterId && clampInt(proc.minMonthsAfter) > 0 && chosenIndex === clinicalIndex && clinical > demoToday) {
      var afterCdt = placed[proc.afterId] ? placed[proc.afterId].cdt : "";
      return { code: "clinical_sequence", saved: 0, months: clampInt(proc.minMonthsAfter), afterCdt: afterCdt };
    }
    var wait = waitingDate(benefits, cat, demoToday);
    if (wait && clinical > demoToday && chosenIndex === clinicalIndex) {
      return { code: "waiting_period", saved: 0, waitingDate: wait };
    }
    if (chosenIndex > clinicalIndex) {
      var earlierBlocked = false;
      if (priced.freqBlocked && chosenIndex > clinicalIndex) earlierBlocked = true;
      if (earlierBlocked) return { code: "frequency_next_year", saved: Math.max(0, saved) };
      return { code: "moved_lower_oop", saved: Math.max(0, saved) };
    }
    if (priced.maxCapped || priced.orthoCapped) return { code: "partial_max", saved: 0 };
    return { code: "fits_this_year", saved: 0 };
  }

  function runPlacement(benefits, demoToday, seq, optimize) {
    var state = freshState(benefits, demoToday);
    var placed = {};
    var lines = [];
    seq.forEach(function (proc) {
      var clinical = clinicalDate(proc, benefits, demoToday, placed);
      var clinicalIndex = yearIndexForDate(clinical, state.years);
      var chosen = clinicalIndex;
      var pays = [];
      if (optimize && proc.urgency !== "urgent") {
        var bestPay = Infinity;
        for (var i = clinicalIndex; i < state.years.length; i++) {
          var when = serviceDateFor(proc, benefits, demoToday, placed, state.years[i]);
          if (when > state.years[i].end) {
            pays[i] = null;
            continue;
          }
          var preview = priceLine(benefits, state, proc, i, when, demoToday);
          pays[i] = preview.patient;
          if (preview.patient < bestPay) {
            bestPay = preview.patient;
            chosen = i;
          }
        }
      } else {
        var onlyWhen = serviceDateFor(proc, benefits, demoToday, placed, state.years[chosen]);
        var onlyPrice = priceLine(benefits, state, proc, chosen, onlyWhen, demoToday);
        pays[chosen] = onlyPrice.patient;
      }
      var date = serviceDateFor(proc, benefits, demoToday, placed, state.years[chosen]);
      var priced = priceLine(benefits, state, proc, chosen, date, demoToday);
      var clinicalWhen = serviceDateFor(proc, benefits, demoToday, placed, state.years[clinicalIndex]);
      var clinicalPreview = priceLine(benefits, state, proc, clinicalIndex, clinicalWhen, demoToday);
      commitPrice(state, priced, chosen, priced.code);
      var why = reasonFor(proc, benefits, demoToday, clinical, chosen, clinicalIndex, priced, pays, placed);
      if (chosen > clinicalIndex && clinicalPreview.freqBlocked) {
        why = {
          code: "frequency_next_year",
          saved: Math.max(0, clinicalPreview.patient - priced.patient)
        };
      }
      placed[proc.id] = { date: date, yearIndex: chosen, cdt: priced.code };
      lines.push({
        id: proc.id,
        cdt: priced.code,
        tooth: proc.tooth || "",
        category: priced.category,
        urgency: proc.urgency || "soon",
        fee: priced.fee,
        deductible: priced.dedUsed,
        theoretical: priced.theoretical,
        primary: priced.primary,
        secondary: priced.secondary,
        secondaryWould: priced.secondaryWould,
        patient: priced.patient,
        maxCapped: priced.maxCapped,
        orthoCapped: priced.orthoCapped,
        freqBlocked: priced.freqBlocked,
        waitingBlocked: priced.waitingBlocked,
        date: date,
        yearIndex: chosen,
        yearEnd: state.years[chosen].end,
        reason: why.code,
        reasonSaved: why.saved || 0,
        months: why.months || clampInt(proc.minMonthsAfter),
        afterCdt: why.afterCdt || "",
        waitingDate: why.waitingDate || ""
      });
    });
    return { lines: lines, rolled: state.rolled };
  }

  function sumLines(lines) {
    return lines.reduce(function (acc, line) {
      acc.fee += line.fee;
      acc.primary += line.primary;
      acc.secondary += line.secondary;
      acc.patient += line.patient;
      return acc;
    }, { fee: 0, primary: 0, secondary: 0, patient: 0 });
  }

  function groupPhases(lines) {
    var groups = [];
    lines.forEach(function (line) {
      var found = null;
      for (var i = 0; i < groups.length; i++) {
        if (groups[i].yearIndex === line.yearIndex) found = groups[i];
      }
      if (!found) {
        found = {
          yearIndex: line.yearIndex,
          start: line.date,
          end: line.yearEnd,
          lines: [],
          fee: 0,
          primary: 0,
          secondary: 0,
          patient: 0
        };
        groups.push(found);
      }
      if (line.date < found.start) found.start = line.date;
      found.lines.push(line);
      found.fee += line.fee;
      found.primary += line.primary;
      found.secondary += line.secondary;
      found.patient += line.patient;
    });
    groups.sort(function (a, b) { return a.yearIndex - b.yearIndex; });
    return groups;
  }

  function assumptions(benefits) {
    var list = [
      "Illustrative only. Not a determination of benefits and not medical or insurance advice.",
      "The office fee is treated as the plan allowable. Real contracts, downgrades, and missing-tooth clauses are not priced.",
      "Preventive, basic, and major lines draw down the annual maximum. Orthodontics draws a separate lifetime maximum and does not use the annual maximum in this demo.",
      "The deductible applies to basic and major lines, resets each benefit year, and is not taken on preventive or orthodontic lines.",
      "Urgent lines stay in the earliest phase, even when that uses up the remaining maximum.",
      "Other lines are placed in the eligible benefit year with the lower patient portion. Ties stay in the earlier year.",
      "A larger fee is considered before a smaller one when urgency is the same. That order is a demo heuristic, not a clinical sequence.",
      "Frequency limits are simplified per code, per benefit year, and apply to both plans in this demo.",
      "Implant crowns and custom abutments pasted or seeded after an implant body wait 4 months. That gap is clinical, not an insurance rule.",
      "Amounts round to the nearest cent."
    ];
    if (benefits.useSecondary && benefits.secondary) {
      if (benefits.cob === "traditional") {
        list.push("Secondary insurance uses a traditional coordination illustration: it pays up to its own estimate, and not more than the remaining patient balance.");
      } else {
        list.push("Secondary insurance uses a non-duplication illustration: it pays only the amount, if any, by which its own estimate exceeds what the primary paid, and not more than the remaining patient balance.");
      }
      list.push("The secondary waiting period is not modeled separately. The demo uses the primary plan's waiting dates and frequency counts for both.");
      list.push("The benefit year is chosen from the patient portion after secondary coordination, not from the primary plan alone.");
    } else {
      list.push("No secondary plan is applied.");
    }
    return list;
  }

  function estimate(patient, demoToday) {
    var benefits = patient && patient.benefits ? patient.benefits : {};
    var today = demoToday || "2026-12-09";
    var procs = (patient && patient.procedures ? patient.procedures : []).map(function (proc) {
      return Object.assign({}, proc, { fee: clampCents(proc.fee) });
    });
    var seq = orderProcs(procs);
    var phased = runPlacement(benefits, today, seq, true);
    var naive = runPlacement(benefits, today, seq, false);
    var totals = sumLines(phased.lines);
    var naiveTotals = sumLines(naive.lines);
    var warnings = [];
    if (phased.rolled) {
      warnings.push("The stored plan-year end is before the demo clock, so the engine rolled the benefit year forward.");
    }
    phased.lines.forEach(function (line) {
      if (!line.fee) warnings.push(line.cdt + " has a fee of $0. It is included, but check the amount.");
    });
    return {
      phases: groupPhases(phased.lines),
      lines: phased.lines,
      totals: totals,
      naive: naiveTotals,
      savings: naiveTotals.patient - totals.patient,
      assumptions: assumptions(benefits),
      warnings: warnings,
      demoToday: today
    };
  }

  function parsePlan(text) {
    var lines = String(text || "").split(/\n/);
    var procedures = [];
    var skipped = [];
    var lastImplant = null;
    lines.forEach(function (raw, index) {
      var line = raw.trim();
      if (!line || line.charAt(0) === "#") return;
      var codeMatch = line.match(/\b(D\d{4})\b/i);
      if (!codeMatch) {
        skipped.push(line);
        return;
      }
      var cdt = codeMatch[1].toUpperCase();
      var tooth = "";
      var toothMatch = line.match(/#\s*([0-9]{1,2}|UR|UL|LR|LL)\b/i)
        || line.match(/\b(?:tooth|quadrant)\s+([0-9]{1,2}|UR|UL|LR|LL)\b/i);
      if (toothMatch) tooth = toothMatch[1].toUpperCase();
      else {
        var quad = line.match(/\b(UR|UL|LR|LL)\b/);
        if (quad) tooth = quad[1];
      }
      var fee = null;
      var dollar = line.match(/\$\s*([\d,]+(?:\.\d{1,2})?)/);
      if (dollar) fee = Math.round(parseFloat(dollar[1].replace(/,/g, "")) * 100);
      else if (CC.catalog[cdt]) fee = CC.catalog[cdt].fee;
      else fee = 0;
      var urgency = "soon";
      if (/\b(urgent|emergency|asap)\b/i.test(line)) urgency = "urgent";
      else if (/\b(elective|optional|later)\b/i.test(line)) urgency = "elective";
      var id = "line_" + cdt.toLowerCase() + "_" + index + "_" + Math.random().toString(36).slice(2, 6);
      var proc = {
        id: id,
        cdt: cdt,
        tooth: tooth,
        fee: fee,
        urgency: urgency,
        afterId: null,
        minMonthsAfter: 0,
        category: ""
      };
      if (cdt === "D6010") lastImplant = id;
      if (lastImplant && IMPLANT_RESTORATIVE[cdt]) {
        proc.afterId = lastImplant;
        proc.minMonthsAfter = IMPLANT_RESTORATIVE[cdt];
      }
      procedures.push(proc);
    });
    return { procedures: procedures, skipped: skipped };
  }

  CC.estimate = estimate;
  CC.parsePlan = parsePlan;
  CC.addMonths = addMonths;
  CC.addDays = addDays;
  CC.SAMPLES = {
    rct: "D3330 #30 Root canal, molar $1180 urgent\nD2950 #30 Core buildup $320 soon\nD2740 #30 Porcelain crown $1350 soon\nD2392 #3 Back-tooth filling $265 soon",
    implant: "D6010 #19 Implant body $2100 soon\nD6057 #19 Custom abutment $750 elective\nD6058 #19 Implant crown $1450 elective",
    perio: "D4341 UR Deep cleaning $275 soon\nD4341 UL Deep cleaning $275 soon\nD4341 LR Deep cleaning $275 soon\nD4341 LL Deep cleaning $275 soon",
    ortho: "D8080 Braces, adolescent $5200 elective"
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
