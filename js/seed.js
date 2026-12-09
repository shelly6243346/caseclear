(function (root) {
  var CC = root.CC;

  function benefits(partial) {
    var base = {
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
      planYearEnd: "2026-12-31",
      useSecondary: false,
      cob: "nondup",
      secondary: null
    };
    partial = partial || {};
    var out = Object.assign({}, base, partial);
    out.pct = Object.assign({}, base.pct, partial.pct || {});
    out.waitingMonths = Object.assign({}, base.waitingMonths, partial.waitingMonths || {});
    out.frequencyUsed = Object.assign({}, partial.frequencyUsed || {});
    return out;
  }

  function proc(id, cdt, tooth, fee, urgency, extra) {
    return Object.assign({
      id: id,
      cdt: cdt,
      tooth: tooth,
      fee: fee,
      urgency: urgency,
      afterId: null,
      minMonthsAfter: 0,
      category: ""
    }, extra || {});
  }

  function note(en, es, zh) {
    return { en: en, es: es, zh: zh };
  }

  function build() {
    var practice = {
      name: "Harbor & Pine Dental",
      city: "Portland, Oregon",
      address: "1847 SE Division Street",
      phone: "(503) 555-0194",
      email: "hello@harborpine.example",
      dentists: [
        { id: "vasquez", name: "Elena Vásquez, DDS" },
        { id: "hale", name: "Marcus Hale, DDS" },
        { id: "cho", name: "Owen Cho, DMD" },
        { id: "berg", name: "Lila Berg, DDS" }
      ],
      membership: {
        name: "ClearPath Membership",
        monthly: 3200,
        discountPct: 15,
        includes: "Two cleanings, exams, and routine x-rays"
      },
      financing: [
        { id: "house", name: "In-house, 3 months", months: 3, apr: 0 },
        { id: "year", name: "Sample lender, 12 months", months: 12, apr: 7.9 },
        { id: "two", name: "Sample lender, 24 months", months: 24, apr: 11.9 }
      ]
    };

    var secondary = {
      payer: "Summit Dental (sample secondary)",
      annualMax: 150000,
      remainingMax: 150000,
      deductible: 0,
      deductibleMet: 0,
      pct: { preventive: 100, basic: 80, major: 80, ortho: 50 },
      orthoLifetime: 150000,
      orthoUsed: 0
    };

    var patients = [
      {
        id: "maya",
        first: "Maya",
        last: "Chen",
        preferred: "Maya",
        language: "en",
        phone: "(503) 555-0172",
        email: "maya.chen@example.com",
        dob: "1988-03-14",
        dentistId: "vasquez",
        guardian: "",
        stage: "diagnosed",
        stageUpdated: "2026-12-02",
        signature: null,
        followups: [],
        clinicalNote: note(
          "The nerve in the lower right molar is inflamed. The root canal should not wait. The crown that protects the tooth can be timed with benefits after the root canal, if the tooth is stable.",
          "El nervio del molar inferior derecho está inflamado. El tratamiento de conducto no debería esperar. La corona que protege el diente puede coordinarse con los beneficios después del conducto, si el diente queda estable.",
          "右下磨牙的牙髓已经发炎。根管治疗不宜再等。如果根管后牙齿稳定，保护牙齿的牙冠可以配合福利年度来安排。"
        ),
        benefits: benefits({
          remainingMax: 64000,
          deductibleMet: 5000,
          frequencyUsed: { D1110: 2, D0274: 1, D0120: 2 }
        }),
        procedures: [
          proc("maya-rct", "D3330", "30", 118000, "urgent"),
          proc("maya-build", "D2950", "30", 32000, "soon"),
          proc("maya-crown", "D2740", "30", 135000, "soon"),
          proc("maya-fill", "D2392", "3", 26500, "soon")
        ]
      },
      {
        id: "andre",
        first: "Andre",
        last: "Brooks",
        preferred: "Andre",
        language: "en",
        phone: "(503) 555-0144",
        email: "andre.brooks@example.com",
        dob: "1979-11-02",
        dentistId: "hale",
        guardian: "",
        stage: "questions",
        stageUpdated: "2026-12-06",
        signature: null,
        followups: [],
        clinicalNote: note(
          "The lower left molar is missing. An implant replaces the root. The crown is placed after the implant heals — about four months in this sample — so it naturally falls in a later benefit year.",
          "Falta el molar inferior izquierdo. El implante reemplaza la raíz. La corona se coloca cuando el implante ha cicatrizado — unos cuatro meses en este ejemplo — y por eso cae en un año de beneficios posterior.",
          "左下磨牙缺失。种植体用来替代牙根。牙冠要等种植体愈合后再戴上——本示例大约四个月——因此会落在下一个福利年度。"
        ),
        benefits: benefits({
          annualMax: 200000,
          remainingMax: 150000,
          deductibleMet: 5000,
          useSecondary: true,
          cob: "nondup",
          secondary: secondary
        }),
        procedures: [
          proc("andre-implant", "D6010", "19", 210000, "soon"),
          proc("andre-abut", "D6057", "19", 75000, "elective", { afterId: "andre-implant", minMonthsAfter: 4 }),
          proc("andre-crown", "D6058", "19", 145000, "elective", { afterId: "andre-implant", minMonthsAfter: 4 })
        ]
      },
      {
        id: "luis",
        first: "Luis",
        last: "Ortega",
        preferred: "Luis",
        language: "es",
        phone: "(503) 555-0168",
        email: "luis.ortega@example.com",
        dob: "1974-06-19",
        dentistId: "cho",
        guardian: "",
        stage: "estimate_sent",
        stageUpdated: "2026-12-04",
        signature: null,
        followups: [],
        clinicalNote: note(
          "Gum disease is active in all four quadrants. Deep cleaning works better as a set. On this sample plan the four visits fit under this year's maximum, so there is no financial reason to split them.",
          "Hay enfermedad de las encías activa en los cuatro cuadrantes. La limpieza profunda funciona mejor como un conjunto. En este plan de muestra, las cuatro citas caben en el máximo de este año, así que no hay una razón económica para dividirlas.",
          "四个区都有活动性的牙周问题。深度清洁作为一组来做效果更好。按本示例计划，四次治疗都在今年的年度最高额之内，没有为了保险而拆开的理由。"
        ),
        benefits: benefits({
          payer: "Willamette Dental PPO (sample plan)",
          annualMax: 100000,
          remainingMax: 100000,
          deductibleMet: 0
        }),
        procedures: [
          proc("luis-ur", "D4341", "UR", 27500, "soon"),
          proc("luis-ul", "D4341", "UL", 27500, "soon"),
          proc("luis-lr", "D4341", "LR", 27500, "soon"),
          proc("luis-ll", "D4341", "LL", 27500, "soon")
        ]
      },
      {
        id: "helen",
        first: "Helen",
        last: "Zhao",
        preferred: "Helen",
        language: "zh",
        phone: "(503) 555-0119",
        email: "helen.zhao@example.com",
        dob: "1966-01-28",
        dentistId: "vasquez",
        guardian: "",
        stage: "accepted",
        stageUpdated: "2026-12-05",
        signature: {
          name: "Helen Zhao",
          at: "2026-12-05T18:12:00.000Z",
          disclaimer: true
        },
        followups: [],
        clinicalNote: note(
          "The cracked upper molar needs a crown. The night guard protects that work and can wait until the maximum resets without putting the tooth at urgent risk.",
          "El molar superior fisurado necesita una corona. La férula nocturna protege ese trabajo y puede esperar a que se reinicie el máximo, sin un riesgo urgente para el diente.",
          "这颗裂开的上磨牙需要牙冠。夜磨牙垫用来保护修复效果，可以等到年度最高额重置后再做，并不属于紧急风险。"
        ),
        benefits: benefits({
          payer: "Cedar PPO (sample plan)",
          remainingMax: 90000,
          deductibleMet: 5000
        }),
        procedures: [
          proc("helen-crown", "D2750", "14", 142000, "soon"),
          proc("helen-guard", "D9944", "", 65000, "elective")
        ]
      },
      {
        id: "jonah",
        first: "Jonah",
        last: "Wright",
        preferred: "Jonah",
        language: "en",
        phone: "(503) 555-0188",
        email: "alex.wright@example.com",
        dob: "2011-05-02",
        dentistId: "berg",
        guardian: "Alex Wright",
        stage: "diagnosed",
        stageUpdated: "2026-12-07",
        signature: null,
        followups: [],
        clinicalNote: note(
          "Braces are appropriate, and they are not urgent. This sample plan still has an orthodontic waiting period, so starting now would mean the plan pays nothing yet. The lifetime orthodontic maximum is separate from the annual maximum.",
          "La ortodoncia es adecuada y no es urgente. A este plan de muestra todavía le queda un período de espera de ortodoncia, así que empezarla ahora significaría que el plan aún no paga nada. El máximo vitalicio de ortodoncia es distinto del máximo anual.",
          "可以做正畸，但并不紧急。本示例计划的正畸等待期还没结束，如果现在开始，计划暂时不会支付。正畸的终身最高额和年度最高额是分开的。"
        ),
        benefits: benefits({
          payer: "Schoolcraft PPO (sample plan)",
          waitingMonths: { ortho: 6 }
        }),
        procedures: [
          proc("jonah-ortho", "D8080", "", 520000, "elective")
        ]
      },
      {
        id: "ruth",
        first: "Ruth",
        last: "Alvarez",
        preferred: "Ruth",
        language: "en",
        phone: "(503) 555-0133",
        email: "ruth.alvarez@example.com",
        dob: "1958-09-09",
        dentistId: "cho",
        guardian: "",
        stage: "diagnosed",
        stageUpdated: "2026-12-08",
        signature: null,
        followups: [],
        clinicalNote: note(
          "A front tooth needs a crown, and a back tooth needs a small filling. Both fit under this year's remaining maximum. The useful next step is the schedule, before December 31.",
          "Un diente anterior necesita una corona y un diente posterior, un empaste pequeño. Ambos caben en lo que queda del máximo de este año. El paso útil es agendar, antes del 31 de diciembre.",
          "一颗前牙需要牙冠，一颗后牙需要补一个小洞。两项都在今年剩余的年度最高额之内。有用的下一步是在12月31日之前预约。"
        ),
        benefits: benefits({
          remainingMax: 120000,
          deductibleMet: 5000,
          frequencyUsed: { D1110: 1, D0120: 1 }
        }),
        procedures: [
          proc("ruth-crown", "D2740", "8", 135000, "soon"),
          proc("ruth-fill", "D2391", "12", 21000, "soon")
        ]
      },
      {
        id: "sam",
        first: "Sam",
        last: "Okonkwo",
        preferred: "Sam",
        language: "en",
        phone: "(503) 555-0126",
        email: "sam.okonkwo@example.com",
        dob: "1995-12-30",
        dentistId: "hale",
        guardian: "",
        stage: "scheduled",
        stageUpdated: "2026-12-03",
        signature: {
          name: "Sam Okonkwo",
          at: "2026-12-03T20:02:00.000Z",
          disclaimer: true
        },
        followups: [],
        clinicalNote: note(
          "The wisdom tooth is irritated and the extraction is already on the schedule. This card is here so the board shows a scheduled visit.",
          "La muela del juicio está irritada y la extracción ya está en la agenda. Esta ficha está aquí para que el tablero muestre una cita programada.",
          "智齿已经不适，拔牙也已排进日程。这张卡片用来在看板上显示一个已预约的就诊。"
        ),
        benefits: benefits({
          annualMax: 100000,
          remainingMax: 40000,
          deductibleMet: 5000
        }),
        procedures: [
          proc("sam-ext", "D7140", "1", 22500, "urgent")
        ]
      },
      {
        id: "priya",
        first: "Priya",
        last: "Shah",
        preferred: "Priya",
        language: "en",
        phone: "(503) 555-0157",
        email: "priya.shah@example.com",
        dob: "1983-08-21",
        dentistId: "berg",
        guardian: "",
        stage: "completed",
        stageUpdated: "2026-11-18",
        signature: {
          name: "Priya Shah",
          at: "2026-10-02T17:40:00.000Z",
          disclaimer: true
        },
        followups: [],
        clinicalNote: note(
          "Deep cleaning on the right side is done. The next visit would be periodontal maintenance, which is not on this plan yet.",
          "La limpieza profunda del lado derecho ya se hizo. La siguiente visita sería un mantenimiento periodontal, que todavía no está en este plan.",
          "右侧的深度清洁已经完成。下一次会是牙周维护，这一项还没有放进当前计划。"
        ),
        benefits: benefits({
          remainingMax: 40000,
          deductibleMet: 5000
        }),
        procedures: [
          proc("priya-ur", "D4341", "UR", 27500, "soon"),
          proc("priya-lr", "D4341", "LR", 27500, "soon")
        ]
      }
    ];

    patients.forEach(function (patient) {
      if (patient.stage === "questions" || patient.stage === "estimate_sent") {
        var estimate = CC.estimate(patient, "2026-12-09");
        var draft = CC.makeDraft(patient, practice, estimate, "text");
        draft.id = "draft_" + patient.id + "_text";
        draft.created = "2026-12-08T15:04:00.000Z";
        patient.followups = [draft];
      }
    });

    return {
      version: 1,
      demoToday: "2026-12-09",
      practice: practice,
      patients: patients
    };
  }

  CC.STAGES = [
    { id: "diagnosed", label: "Diagnosed" },
    { id: "estimate_sent", label: "Estimate sent" },
    { id: "questions", label: "Questions" },
    { id: "accepted", label: "Accepted" },
    { id: "scheduled", label: "Scheduled" },
    { id: "completed", label: "Completed" }
  ];

  CC.seed = function () {
    return JSON.parse(JSON.stringify(build()));
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
