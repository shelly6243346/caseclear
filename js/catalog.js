(function (root) {
  var list = [
    item("D0120", "preventive", 6800, "Periodic exam", "Examen periódico", "定期口腔检查",
      "A routine look at teeth, gums, and anything that changed since the last visit.",
      "Una revisión de dientes, encías y cualquier cambio desde la última visita.",
      "检查牙齿、牙龈以及上次就诊后的变化。"),
    item("D0150", "preventive", 9800, "Comprehensive exam", "Examen completo", "全口初诊检查",
      "A first, detailed exam of the teeth, gums, bite, and soft tissues.",
      "Un primer examen detallado de dientes, encías, mordida y tejidos blandos.",
      "对牙齿、牙龈、咬合和软组织做一次详细的初诊检查。"),
    item("D0210", "preventive", 15800, "Full-mouth x-rays", "Radiografías de toda la boca", "全口根尖片",
      "A set of small films that shows the roots and the bone around every tooth.",
      "Una serie de radiografías pequeñas que muestra las raíces y el hueso alrededor de cada diente.",
      "一组小牙片，用来看每颗牙的牙根和周围的牙槽骨。"),
    item("D0274", "preventive", 8200, "Bitewing x-rays", "Radiografías de aleta de mordida", "咬翼片",
      "Four films that check for decay between the back teeth.",
      "Cuatro radiografías para buscar caries entre los dientes posteriores.",
      "四张牙片，用来查看后牙邻面有没有龋坏。"),
    item("D1110", "preventive", 12800, "Adult cleaning", "Limpieza para adultos", "成人洁牙",
      "Removes plaque and tartar above the gumline and polishes the teeth.",
      "Quita la placa y el sarro por encima de la encía y pule los dientes.",
      "清除龈上的牙菌斑和牙结石，并抛光牙面。"),
    item("D1120", "preventive", 9800, "Child cleaning", "Limpieza para niños", "儿童洁牙",
      "A cleaning scaled to a child's mouth.",
      "Una limpieza adaptada a la boca de un niño.",
      "按儿童口腔情况做的洁牙。"),
    item("D1206", "preventive", 4800, "Fluoride varnish", "Barniz de flúor", "氟保护漆",
      "A fluoride coating that helps protect enamel after a cleaning.",
      "Una capa de flúor que ayuda a proteger el esmalte después de la limpieza.",
      "洁牙后涂在牙面上的氟化物，用来帮助保护牙釉质。"),
    item("D1351", "preventive", 6400, "Sealant", "Sellador", "窝沟封闭",
      "A thin coating in the grooves of a molar to keep decay out.",
      "Una capa delgada en los surcos de un molar para evitar caries.",
      "涂在磨牙沟窝点隙里的一层材料，用来减少龋坏。"),
    item("D2140", "basic", 19800, "Amalgam filling, one surface", "Empaste de amalgama, una superficie", "银汞充填（一个牙面）",
      "A metal filling that repairs one surface of a tooth.",
      "Un empaste de metal que repara una superficie del diente.",
      "用银汞修复牙齿的一个牙面。"),
    item("D2330", "basic", 21000, "Front filling, one surface", "Empaste anterior, una superficie", "前牙树脂充填（一个牙面）",
      "A tooth-colored filling on one surface of a front tooth.",
      "Un empaste del color del diente en una superficie de un diente anterior.",
      "用接近牙色的树脂修复前牙的一个牙面。"),
    item("D2391", "basic", 21000, "Back-tooth filling, one surface", "Empaste posterior, una superficie", "后牙树脂充填（一个牙面）",
      "A tooth-colored filling on one surface of a back tooth.",
      "Un empaste del color del diente en una superficie de un diente posterior.",
      "用接近牙色的树脂修复后牙的一个牙面。"),
    item("D2392", "basic", 26500, "Back-tooth filling, two surfaces", "Empaste posterior, dos superficies", "后牙树脂充填（两个牙面）",
      "A tooth-colored filling that repairs two surfaces of a back tooth.",
      "Un empaste del color del diente que repara dos superficies de un diente posterior.",
      "用接近牙色的树脂修复后牙的两个牙面。"),
    item("D2393", "basic", 32800, "Back-tooth filling, three surfaces", "Empaste posterior, tres superficies", "后牙树脂充填（三个牙面）",
      "A tooth-colored filling that repairs three surfaces of a back tooth.",
      "Un empaste del color del diente que repara tres superficies de un diente posterior.",
      "用接近牙色的树脂修复后牙的三个牙面。"),
    item("D2950", "basic", 32000, "Core buildup", "Reconstrucción del muñón", "核重建",
      "Rebuilds a broken-down tooth so a crown has something solid to hold onto.",
      "Reconstruye un diente muy dañado para que la corona tenga una base firme.",
      "把缺损较多的牙齿重新堆好，让牙冠有牢固的基础。"),
    item("D3310", "basic", 86000, "Root canal, front tooth", "Tratamiento de conducto, diente anterior", "前牙根管治疗",
      "Removes the infected pulp inside a front tooth and seals the canal.",
      "Retira la pulpa infectada de un diente anterior y sella el conducto.",
      "清除前牙内部感染的牙髓并封闭根管。"),
    item("D3320", "basic", 102000, "Root canal, premolar", "Tratamiento de conducto, premolar", "前磨牙根管治疗",
      "Removes the infected pulp inside a premolar and seals the canals.",
      "Retira la pulpa infectada de un premolar y sella los conductos.",
      "清除前磨牙内部感染的牙髓并封闭根管。"),
    item("D3330", "basic", 118000, "Root canal, molar", "Tratamiento de conducto, molar", "磨牙根管治疗",
      "Removes the infected pulp inside a molar and seals the canals.",
      "Retira la pulpa infectada de un molar y sella los conductos.",
      "清除磨牙内部感染的牙髓并封闭根管。"),
    item("D4341", "basic", 27500, "Deep cleaning, per quadrant", "Limpieza profunda, por cuadrante", "深度清洁（每个区）",
      "Cleans infected root surfaces under the gum in one quarter of the mouth.",
      "Limpia las raíces infectadas debajo de la encía en un cuadrante de la boca.",
      "清洁口腔四分之一区域牙龈下方感染的牙根表面。"),
    item("D4342", "basic", 17800, "Deep cleaning, 1–3 teeth", "Limpieza profunda, 1 a 3 dientes", "深度清洁（1–3颗牙）",
      "The same deep cleaning when only one to three teeth in that area need it.",
      "La misma limpieza profunda cuando solo uno a tres dientes de esa zona la necesitan.",
      "同一区域只有一到三颗牙需要时做的深度清洁。"),
    item("D4910", "basic", 16200, "Periodontal maintenance", "Mantenimiento periodontal", "牙周维护",
      "A cleaning scheduled after deep cleaning, to keep gum disease in check.",
      "Una limpieza de seguimiento después de la limpieza profunda, para controlar la enfermedad de las encías.",
      "深度清洁之后的维护洁治，用来控制牙周病。"),
    item("D7140", "basic", 22500, "Simple extraction", "Extracción simple", "简单拔牙",
      "Removes a tooth that is already erupted and can come out without surgery.",
      "Extrae un diente que ya salió y puede retirarse sin cirugía.",
      "拔除已经长出、不需要手术的牙齿。"),
    item("D7210", "basic", 36500, "Surgical extraction", "Extracción quirúrgica", "手术拔牙",
      "Removes a tooth that needs a small surgical approach.",
      "Extrae un diente que necesita un abordaje quirúrgico pequeño.",
      "需要小手术才能拔除的牙齿。"),
    item("D7240", "basic", 54500, "Full bony impacted extraction", "Extracción de diente impactado en hueso", "完全骨埋伏拔牙",
      "Removes a tooth that is still fully covered by bone, often a wisdom tooth.",
      "Extrae un diente que todavía está cubierto por hueso, a menudo una muela del juicio.",
      "拔除仍被骨头完全包住的牙齿，常见于智齿。"),
    item("D2740", "major", 135000, "Porcelain crown", "Corona de porcelana", "全瓷牙冠",
      "A ceramic cap that covers a damaged tooth and restores its shape.",
      "Una funda de cerámica que cubre un diente dañado y le devuelve la forma.",
      "用陶瓷冠套住受损的牙齿，恢复外形。"),
    item("D2750", "major", 142000, "Porcelain-fused-to-metal crown", "Corona de porcelana fundida sobre metal", "烤瓷冠",
      "A crown with a metal base and a porcelain outside.",
      "Una corona con base de metal y exterior de porcelana.",
      "金属基底外面包瓷的牙冠。"),
    item("D5110", "major", 185000, "Full upper denture", "Dentadura completa superior", "上颌全口义齿",
      "A removable denture that replaces all of the upper teeth.",
      "Una prótesis removible que reemplaza todos los dientes superiores.",
      "可摘义齿，用来替换上颌全部牙齿。"),
    item("D5120", "major", 185000, "Full lower denture", "Dentadura completa inferior", "下颌全口义齿",
      "A removable denture that replaces all of the lower teeth.",
      "Una prótesis removible que reemplaza todos los dientes inferiores.",
      "可摘义齿，用来替换下颌全部牙齿。"),
    item("D6010", "major", 210000, "Implant body", "Cuerpo del implante", "种植体",
      "A titanium post placed in the bone to replace a missing root.",
      "Un poste de titanio colocado en el hueso para reemplazar una raíz ausente.",
      "植入颌骨的钛金属植体，用来替代缺失的牙根。"),
    item("D6057", "major", 75000, "Custom abutment", "Pilar personalizado", "个性化基台",
      "The connector, made for this implant, that the crown attaches to.",
      "El conector, hecho para este implante, al que se fija la corona.",
      "按这颗种植体制作的连接件，牙冠固定在上面。"),
    item("D6058", "major", 145000, "Implant crown", "Corona sobre implante", "种植牙冠",
      "The ceramic tooth that attaches to the implant after it has healed.",
      "El diente de cerámica que se fija al implante después de la cicatrización.",
      "种植体愈合后戴上的陶瓷牙冠。"),
    item("D6065", "major", 148000, "Implant crown, porcelain on metal", "Corona sobre implante, porcelana sobre metal", "种植烤瓷冠",
      "An implant crown with a metal base and porcelain outside.",
      "Una corona sobre implante con base de metal y exterior de porcelana.",
      "金属基底外面包瓷的种植牙冠。"),
    item("D6240", "major", 138000, "Bridge pontic", "Póntico de puente", "桥体",
      "The false tooth in a bridge, the one that replaces the missing tooth.",
      "El diente postizo del puente, el que reemplaza al diente ausente.",
      "牙桥中间用来替代缺失牙的假牙。"),
    item("D6750", "major", 142000, "Bridge retainer crown", "Corona pilar de puente", "桥基牙冠",
      "A crown on a neighboring tooth that holds the bridge up.",
      "Una corona en un diente vecino que sostiene el puente.",
      "戴在邻牙上、用来支撑牙桥的牙冠。"),
    item("D9944", "major", 65000, "Night guard", "Férula nocturna", "夜磨牙垫",
      "A removable guard that protects teeth from grinding while you sleep.",
      "Una férula removible que protege los dientes del rechinamiento mientras duerme.",
      "睡觉时戴的可摘垫，用来减少磨牙对牙齿的损伤。"),
    item("D8080", "ortho", 520000, "Braces, adolescent", "Ortodoncia, adolescente", "青少年正畸",
      "Comprehensive braces for a teenager, from start through the active phase.",
      "Ortodoncia completa para un adolescente, desde el inicio hasta la fase activa.",
      "青少年的综合正畸，包含主动治疗阶段。"),
    item("D8090", "ortho", 620000, "Braces, adult", "Ortodoncia, adulto", "成人正畸",
      "Comprehensive braces for an adult.",
      "Ortodoncia completa para un adulto.",
      "成人的综合正畸。"),
    item("D8670", "ortho", 18000, "Ortho visit", "Visita de ortodoncia", "正畸复诊",
      "A periodic visit during active orthodontic treatment.",
      "Una visita periódica durante el tratamiento de ortodoncia activo.",
      "正畸主动治疗期间的一次复诊。")
  ];

  var byCode = {};
  list.forEach(function (row) { byCode[row.cdt] = row; });

  var frequencies = {
    D0120: { perYear: 2, en: "Periodic exams: 2 per benefit year" },
    D0150: { perYear: 1, en: "Comprehensive exam: 1 per benefit year in this demo" },
    D0210: { perYear: 1, en: "Full-mouth x-rays: 1 per benefit year in this demo" },
    D0274: { perYear: 1, en: "Bitewings: 1 per benefit year" },
    D1110: { perYear: 2, en: "Adult cleanings: 2 per benefit year" },
    D1120: { perYear: 2, en: "Child cleanings: 2 per benefit year" },
    D1206: { perYear: 1, en: "Fluoride: 1 per benefit year in this demo" },
    D4910: { perYear: 4, en: "Periodontal maintenance: 4 per benefit year" }
  };

  function categoryOf(proc) {
    var allowed = { preventive: 1, basic: 1, major: 1, ortho: 1 };
    if (proc && proc.category && allowed[proc.category]) return proc.category;
    var code = String(proc && proc.cdt || "").toUpperCase();
    var found = byCode[code];
    return found ? found.category : "basic";
  }

  function procName(cdt, lang) {
    var found = byCode[String(cdt || "").toUpperCase()];
    if (!found) {
      var code = String(cdt || "").toUpperCase();
      if (lang === "zh") return "治疗项目 " + code;
      if (lang === "es") return "Procedimiento " + code;
      return "Procedure " + code;
    }
    return found[lang] || found.en;
  }

  function procPlain(cdt, lang) {
    var found = byCode[String(cdt || "").toUpperCase()];
    if (!found || !found.plain) return "";
    return found.plain[lang] || found.plain.en || "";
  }

  root.CC = root.CC || {};
  root.CC.catalogList = list;
  root.CC.catalog = byCode;
  root.CC.frequencies = frequencies;
  root.CC.categories = ["preventive", "basic", "major", "ortho"];
  root.CC.categoryOf = categoryOf;
  root.CC.procName = procName;
  root.CC.procPlain = procPlain;

  function item(cdt, category, fee, en, es, zh, pen, pes, pzh) {
    return {
      cdt: cdt,
      category: category,
      fee: fee,
      en: en,
      es: es,
      zh: zh,
      plain: { en: pen, es: pes, zh: pzh }
    };
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
