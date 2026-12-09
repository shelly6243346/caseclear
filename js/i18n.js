(function (root) {
  var rows = [
    ["estimateTitle", "Treatment estimate", "Presupuesto de tratamiento", "治疗费用估算"],
    ["preparedFor", "Prepared for {name}", "Preparado para {name}", "患者：{name}"],
    ["guardianLine", "Guardian on the sample chart: {name}", "Tutor en la ficha de ejemplo: {name}", "示例档案中的监护人：{name}"],
    ["sampleBanner", "Sample estimate. Fictional patient. Not a bill.", "Presupuesto de ejemplo. Paciente ficticio. No es una factura.", "示例估算。虚构患者。不是账单。"],
    ["disclaimer", "This is an illustrative estimate, not medical advice, not insurance advice, not a predetermination, and not a guarantee of what a plan will pay. The demo treats the office fee as if it were the plan's allowable fee. A real plan can downgrade, deny, or pay a different amount.", "Este presupuesto es ilustrativo. No es consejo médico, ni consejo sobre seguros, ni una predeterminación, ni una garantía de lo que pagará un plan. La demostración trata los honorarios del consultorio como si fueran la tarifa permitida del plan. Un plan real puede reducir, rechazar o pagar otra cantidad.", "本估算仅供说明，不是医疗建议，不是保险建议，不是预授权，也不保证保险计划的实际支付。本演示把诊所收费当作计划的允许收费。真实计划可能降级、拒付或支付不同金额。"],
    ["dentistNoteTitle", "What the dentist noted", "Lo que anotó el dentista", "医生的说明"],
    ["sampleNoteLabel", "Sample clinical note — not a real chart.", "Nota clínica de ejemplo — no es una historia real.", "示例临床说明——不是真实病历。"],
    ["phaseWord", "Phase {n}", "Fase {n}", "第 {n} 阶段"],
    ["thisBenefitYear", "This benefit year", "Este año de beneficios", "本福利年度"],
    ["benefitYearEnding", "Benefit year ending {date}", "Año de beneficios que termina el {date}", "福利年度截止 {date}"],
    ["dateSpan", "{start} – {end}", "{start} – {end}", "{start} 至 {end}"],
    ["officeFee", "Office fee", "Honorarios del consultorio", "诊所收费"],
    ["planPays", "Estimated plan payment", "Pago estimado del plan", "预估主保险支付"],
    ["secondaryPays", "Estimated secondary payment", "Pago estimado del seguro secundario", "预估副保险支付"],
    ["youPay", "Estimated you pay", "Estimado que usted paga", "预估您自付"],
    ["urgent", "Urgent", "Urgente", "紧急"],
    ["soon", "Soon", "Pronto", "尽快"],
    ["elective", "Can wait", "Puede esperar", "可以稍后"],
    ["total", "Total", "Total", "合计"],
    ["youPayTotal", "Estimated you pay, all phases", "Estimado que usted paga, todas las fases", "全部阶段预估自付"],
    ["planPaysTotal", "Estimated plans pay", "Pago estimado de los planes", "预估保险支付合计"],
    ["whyTitle", "Why the plan is split", "Por qué el plan está dividido", "为什么要分期"],
    ["savingsCopy", "On these sample numbers, phasing lowers what you pay by {saved} compared with billing every line in the earliest year the demo allows. Urgent care is not moved to save money.", "Con estas cifras de ejemplo, dividir el plan reduce lo que usted paga en {saved}, en comparación con facturar cada línea en el primer año que permite la demostración. Lo urgente no se mueve para ahorrar.", "按这些示例数字，分期后您的自付比“在演示允许的最早年度全部入账”少 {saved}。紧急治疗不会为了省钱而被推迟。"],
    ["noSavingsCopy", "Phasing does not lower this estimate. What is ready either fits this benefit year, or a later year is not cheaper on these sample numbers. If it fits, the useful next step is to schedule it.", "Dividir el plan no reduce este presupuesto. Lo que ya se puede hacer cabe en este año de beneficios, o un año posterior no resulta más barato con estas cifras de ejemplo. Si cabe, el paso útil es agendarlo.", "分期并不会降低这份估算。可以做的项目要么放在本福利年度，要么放到以后并不会更便宜。如果今年放得下，有用的下一步是预约。"],
    ["urgentFoot", "Lines marked urgent stay in the earliest phase. The demo does not delay them to use a future maximum.", "Las líneas marcadas como urgentes se quedan en la primera fase. La demostración no las aplaza para usar un máximo futuro.", "标为紧急的项目留在最早的阶段。演示不会为了使用以后的年度最高额而推迟它们。"],
    ["financingTitle", "Example financing", "Financiamiento de ejemplo", "分期付款示例"],
    ["financingNote", "Illustrative payments on the total estimated patient portion. Not a credit offer, not a lender quote, and not available until a real practice and a real lender say so.", "Pagos ilustrativos sobre el total estimado del paciente. No es una oferta de crédito, ni una cotización de un prestamista, ni está disponible hasta que un consultorio real y un prestamista real lo confirmen.", "以下是按预估自付总额算出的示意月付。不是信贷要约，不是贷款机构的报价，真实诊所和贷款机构确认之前不能使用。"],
    ["perMonth", "{amount} / month", "{amount} / mes", "每月 {amount}"],
    ["forMonths", "{months} months · {apr}% APR example", "{months} meses · {apr}% de interés anual, ejemplo", "{months} 个月 · 年利率 {apr}%（示例）"],
    ["forMonthsZero", "{months} months · 0% example", "{months} meses · 0% de ejemplo", "{months} 个月 · 0%（示例）"],
    ["membershipTitle", "In-house membership, as an alternative", "Membresía del consultorio, como alternativa", "诊所会员计划（作为一种对照）"],
    ["membershipNote", "{name} is a sample in-house plan at {monthly} per month. This illustration takes {discount}% off office fees and adds dues for {months} months. It is not combined with insurance here, and it is not a recommendation to drop coverage.", "{name} es un plan interno de ejemplo a {monthly} al mes. Esta ilustración aplica {discount}% de descuento sobre los honorarios y suma las cuotas de {months} meses. Aquí no se combina con el seguro, y no es una recomendación para dejar la cobertura.", "{name} 是示例会员计划，每月 {monthly}。这里按诊所收费优惠 {discount}%，并加上 {months} 个月的会费。本演示不把它和保险叠加，也不是建议您放弃保险。"],
    ["insuredEstimate", "Insurance illustration", "Ilustración con seguro", "按保险估算"],
    ["membershipEstimate", "Membership illustration", "Ilustración con membresía", "按会员计划估算"],
    ["lowerInsurance", "On these sample numbers, the insurance illustration is lower.", "Con estas cifras de ejemplo, la ilustración con seguro es más baja.", "按这些示例数字，保险估算更低。"],
    ["lowerMembership", "On these sample numbers, the membership illustration is lower.", "Con estas cifras de ejemplo, la ilustración con membresía es más baja.", "按这些示例数字，会员计划估算更低。"],
    ["similarCost", "On these sample numbers, the two illustrations are close.", "Con estas cifras de ejemplo, las dos ilustraciones quedan cerca.", "按这些示例数字，两种估算很接近。"],
    ["acceptTitle", "Accept this plan", "Aceptar este plan", "接受此方案"],
    ["acceptBody", "Type your name to record an acceptance in this browser. Nothing is sent to a dentist, a payer, or a lender. You can void it from the demo.", "Escriba su nombre para registrar la aceptación en este navegador. No se envía nada a un dentista, a un asegurador ni a un prestamista. Puede anularla en la demostración.", "输入姓名，即可在此浏览器中记录接受。不会发送给医生、保险公司或贷款机构。您可以在演示中撤销。"],
    ["signLabel", "Type your name", "Escriba su nombre", "请输入您的姓名"],
    ["signCheck", "I understand this estimate is illustrative. It is not a bill, not a predetermination, and not a promise of what insurance will pay.", "Entiendo que este presupuesto es ilustrativo. No es una factura, ni una predeterminación, ni una promesa de lo que pagará el seguro.", "我理解此估算仅供说明。它不是账单，不是预授权，也不是对保险支付金额的承诺。"],
    ["acceptButton", "Accept plan", "Aceptar el plan", "接受方案"],
    ["acceptedThanks", "Acceptance recorded in this browser.", "Aceptación registrada en este navegador.", "已在此浏览器中记录接受。"],
    ["signedBy", "Signed {name} · {date}", "Firmado por {name} · {date}", "签名：{name} · {date}"],
    ["notABill", "Estimates are illustrative.", "Los presupuestos son ilustrativos.", "估算仅供说明。"],
    ["yourDentist", "Dentist", "Dentista", "医生"],
    ["toothPhrase", "Tooth {tooth}", "Diente {tooth}", "第 {tooth} 号牙"],
    ["quadUR", "Upper right", "Superior derecho", "右上区"],
    ["quadUL", "Upper left", "Superior izquierdo", "左上区"],
    ["quadLR", "Lower right", "Inferior derecho", "右下区"],
    ["quadLL", "Lower left", "Inferior izquierdo", "左下区"],
    ["showMath", "Show the sample math", "Ver el cálculo de ejemplo", "查看示例计算"],
    ["mathDed", "Deductible applied on this line: {amount}.", "Deducible aplicado en esta línea: {amount}.", "这一项计入免赔额：{amount}。"],
    ["mathPct", "{category} coverage on this sample plan: {pct}% of the fee after any deductible on the line.", "Cobertura de {category} en este plan de muestra: {pct}% de los honorarios después del deducible de esta línea.", "本示例计划中，{category}的给付比例是：扣除这一项的免赔额之后，按收费的 {pct}% 计算。"],
    ["mathPrimary", "Estimated primary payment: {amount}.", "Pago estimado del plan principal: {amount}.", "预估主保险支付：{amount}。"],
    ["mathSecondary", "Estimated secondary payment ({method}): {amount}.", "Pago estimado del seguro secundario ({method}): {amount}.", "预估副保险支付（{method}）：{amount}。"],
    ["mathYou", "Estimated you pay on this line: {amount}.", "Estimado que usted paga en esta línea: {amount}.", "这一项预估您自付：{amount}。"],
    ["cat_preventive", "Preventive", "Preventivo", "预防"],
    ["cat_basic", "Basic", "Básico", "基础"],
    ["cat_major", "Major", "Mayor", "重大"],
    ["cat_ortho", "Orthodontic", "Ortodóntico", "正畸"],
    ["method_nondup", "non-duplication", "no duplicación", "非重复给付"],
    ["method_traditional", "traditional coordination", "coordinación tradicional", "传统协调给付"],
    ["reason_fits_this_year", "It fits this benefit year, so waiting would not lower what you pay on this sample plan.", "Cabe en este año de beneficios, así que esperar no reduciría lo que usted paga en este plan de ejemplo.", "这一项适合安排在本福利年度。按本示例计划，等到以后并不会降低您的自付。"],
    ["reason_moved_lower_oop", "Moved to a later benefit year. On these sample numbers you would pay {saved} less than billing it in the earliest year.", "Se pasó a un año de beneficios posterior. Con estas cifras de ejemplo, usted pagaría {saved} menos que si se facturara en el primer año.", "安排到以后的福利年度。按这些示例数字，比放在最早的年度入账少付 {saved}。"],
    ["reason_urgent_kept", "This is urgent, so it stays in the first phase. It is not delayed to use insurance.", "Esto es urgente, así que se queda en la primera fase. No se aplaza para usar el seguro.", "这一项是紧急的，所以留在第一阶段，不会为了用保险而推迟。"],
    ["reason_urgent_waiting", "This is urgent, so it stays now. A waiting period on this sample plan means the plan would pay nothing on this line yet.", "Esto es urgente, así que se queda ahora. Un período de espera en este plan de muestra significa que el plan todavía no pagaría nada de esta línea.", "这一项是紧急的，所以留在现在。本示例计划仍有等待期，因此这一项暂时得不到给付。"],
    ["reason_clinical_sequence", "The dentist stages this about {months} months after {after}. It is not delayed for insurance. The timing is clinical.", "El dentista programa esto unos {months} meses después de {after}. No se aplaza por el seguro. El tiempo es clínico.", "医生把这一项安排在{after}之后大约 {months} 个月。不是为了保险而推迟，而是临床顺序。"],
    ["reason_waiting_period", "This sample plan has a waiting period. Benefits would start {date}. It is not marked urgent, so the estimate uses that later date. Starting today, the sample plan would pay $0 on this line.", "Este plan de muestra tiene un período de espera. Los beneficios empezarían el {date}. No está marcado como urgente, así que el presupuesto usa esa fecha. Si empezara hoy, el plan de muestra pagaría $0 en esta línea.", "本示例计划有等待期，福利从 {date} 才开始。这一项没有标为紧急，所以估算使用那个较晚的日期。如果今天开始，示例计划对这一项的支付是 0。"],
    ["reason_frequency_next_year", "This sample plan's frequency limit for this procedure is already used this year, so the estimate places it in a later benefit year.", "El límite de frecuencia de este plan de muestra para este procedimiento ya se usó este año, así que el presupuesto lo coloca en un año de beneficios posterior.", "本示例计划里，这个项目今年的次数已经用完，所以估算把它放到以后的福利年度。"],
    ["reason_partial_max", "The plan's share is larger than the maximum that applies, so the estimate uses the cap and you pay the rest.", "La parte del plan es mayor que el máximo que corresponde, así que el presupuesto aplica el tope y usted paga el resto.", "保险应承担的部分高于适用的最高额，所以估算按最高额封顶，其余由您自付。"],
    ["usdNote", "Amounts in US dollars.", "Importes en dólares de EE. UU.", "金额为美元。"],
    ["noProcedures", "This sample chart has no procedures yet.", "Esta ficha de ejemplo todavía no tiene procedimientos.", "这份示例档案还没有治疗项目。"],
    ["acceptNeedName", "Type a name of at least two characters.", "Escriba un nombre de al menos dos caracteres.", "请输入至少两个字符的姓名。"],
    ["acceptNeedCheck", "Check the box to confirm you understand the estimate is illustrative.", "Marque la casilla para confirmar que entiende que el presupuesto es ilustrativo.", "请勾选，确认您理解此估算仅供说明。"],
    ["voidAccept", "Void acceptance", "Anular la aceptación", "撤销接受"],
    ["print", "Print", "Imprimir", "打印"],
    ["staffPreview", "Staff preview", "Vista del personal", "工作人员预览"],
    ["draft_diagnosed_text", "Hi {name}, it's {practice}. {dentist} mapped your treatment and we prepared a plain-language estimate. About {oop} would be out of pocket, in {phases}. This sample plan still has {remaining} before {reset}. Urgent care is listed first and is not delayed. We can walk through it whenever you are ready.", "Hola {name}, le escribimos de {practice}. {dentist} preparó su plan y un presupuesto en lenguaje claro. En este ejemplo usted pagaría unos {oop}, en {phases}. A este plan de muestra aún le quedan {remaining} antes del {reset}. Lo urgente va primero y no se aplaza. Cuando quiera, lo revisamos juntos.", "{name}您好，这里是{practice}。{dentist}已整理治疗计划，并准备了一份通俗说明的费用估算。按本示例，您大约自付{oop}，分{phases}。本示例计划在{reset}之前还剩{remaining}。紧急项目排在最前，不会推迟。您方便时我们可以一起看。"],
    ["draft_diagnosed_subject", "Your treatment estimate from {practice}", "Su presupuesto de tratamiento de {practice}", "{practice}的治疗费用估算"],
    ["draft_diagnosed_email", "Hi {name},\n\n{dentist} at {practice} finished a treatment plan and a plain-language estimate. On the current illustration you would pay about {oop}, in {phases}.\n\nUnused annual maximum on the sample plan: {remaining}. It resets {reset}. Urgent items are kept in the first phase and are not delayed to stretch benefits.\n\nReply to this note and we will walk through any line you want to question, then find a time if you want to schedule.\n\n{practice}", "Hola {name}:\n\n{dentist}, de {practice}, terminó un plan de tratamiento y un presupuesto en lenguaje claro. En la ilustración actual usted pagaría unos {oop}, en {phases}.\n\nMáximo anual sin usar en el plan de muestra: {remaining}. Se reinicia el {reset}. Lo urgente se queda en la primera fase y no se aplaza para estirar los beneficios.\n\nResponda a esta nota y revisamos cualquier línea. Si quiere, buscamos un horario.\n\n{practice}", "{name}您好：\n\n{practice}的{dentist}已完成治疗计划和一份通俗的费用估算。按当前示例，您大约自付{oop}，分{phases}。\n\n示例计划尚未使用的年度最高额：{remaining}，将于{reset}重置。紧急项目留在第一阶段，不会为了多用福利而推迟。\n\n回复这封信，我们可以逐项说明。如果您想预约，我们再一起看时间。\n\n{practice}"],
    ["draft_estimate_sent_text", "Hi {name}, a reminder from {practice} about your treatment estimate: about {oop} out of pocket, in {phases}. Benefits still unused on this sample plan: {remaining}, resetting {reset}. Tell us if you want it on the schedule.", "Hola {name}, un recordatorio de {practice} sobre su presupuesto: unos {oop} de su parte, en {phases}. En este plan de muestra aún quedan {remaining}, y se reinician el {reset}. Avísenos si desea agendar.", "{name}您好，{practice}提醒您：治疗估算中您大约自付{oop}，分{phases}。本示例计划尚未使用的福利还有{remaining}，将于{reset}重置。如果您想预约，请告诉我们。"],
    ["draft_estimate_sent_subject", "A reminder about your treatment estimate", "Un recordatorio de su presupuesto", "治疗费用估算提醒"],
    ["draft_estimate_sent_email", "Hi {name},\n\nThis is a reminder from {practice} about the treatment estimate we prepared. The illustration still shows about {oop} out of pocket, in {phases}.\n\nRemaining annual maximum on the sample plan: {remaining}, resetting {reset}.\n\nIf the numbers are clear, we can look for a visit. If a line is confusing, reply with the question and a person on the team will answer before anything is scheduled.\n\n{practice}", "Hola {name}:\n\nLe recordamos desde {practice} el presupuesto que preparamos. La ilustración sigue mostrando unos {oop} de su parte, en {phases}.\n\nMáximo anual restante en el plan de muestra: {remaining}. Se reinicia el {reset}.\n\nSi las cifras están claras, podemos buscar una cita. Si alguna línea no se entiende, responda con la pregunta y una persona del equipo contestará antes de agendar nada.\n\n{practice}", "{name}您好：\n\n{practice}提醒您，我们准备过一份治疗估算。示例中您仍大约自付{oop}，分{phases}。\n\n示例计划剩余年度最高额：{remaining}，于{reset}重置。\n\n如果数字已经清楚，我们可以找就诊时间。如果某一项看不明白，请把问题回复过来，会有工作人员先说明，然后再考虑预约。\n\n{practice}"],
    ["draft_questions_text", "Hi {name}, happy to answer questions on the estimate from {practice}. Short version: urgent care stays now, and a later phase is used only when it lowers what you pay. Illustrative out of pocket: {oop}. Which line should we go over?", "Hola {name}, con gusto aclaramos sus preguntas sobre el presupuesto de {practice}. En breve: lo urgente se queda ahora, y solo hay otra fase cuando eso reduce lo que usted paga. Estimado ilustrativo: {oop}. ¿Qué línea revisamos?", "{name}您好，{practice}很乐意解释估算里的问题。简要说明：紧急治疗留在现阶段；只有在能降低自付时才会排到下一阶段。示意自付额：{oop}。您想先看哪一项？"],
    ["draft_questions_subject", "About your questions on the estimate", "Sobre sus preguntas del presupuesto", "关于您对估算的疑问"],
    ["draft_questions_email", "Hi {name},\n\nThank you for the questions on the {practice} estimate. The short version: urgent care stays in the first phase, and a later phase is only there when the sample math says you would pay less.\n\nIllustrative out of pocket across the plan: {oop}. Remaining annual maximum: {remaining}, resetting {reset}.\n\nReply with the line you want explained — the fee, the phase, or what the plan is estimated to pay — and we will answer in plain language.\n\n{practice}", "Hola {name}:\n\nGracias por las preguntas sobre el presupuesto de {practice}. En breve: lo urgente se queda en la primera fase, y una fase posterior solo aparece cuando las cifras de ejemplo indican que usted pagaría menos.\n\nEstimado ilustrativo de todo el plan: {oop}. Máximo anual restante: {remaining}. Se reinicia el {reset}.\n\nResponda con la línea que quiere entender — los honorarios, la fase o lo que se estima que pague el plan — y contestaremos en lenguaje claro.\n\n{practice}", "{name}您好：\n\n感谢您询问{practice}的估算。简要说明：紧急治疗留在第一阶段；只有示例计算显示您会少付时，才会放到后面的阶段。\n\n整个方案的示意自付：{oop}。剩余年度最高额：{remaining}，于{reset}重置。\n\n请回复您想弄清的那一项——收费、阶段，或预估保险支付——我们会用通俗的话说明。\n\n{practice}"],
    ["draft_accepted_text", "Hi {name}, thank you. {practice} has your acceptance of the treatment estimate. Next step is a visit. We can offer Tuesday morning or Thursday afternoon. Which is easier?", "Hola {name}, gracias. {practice} ya tiene su aceptación del presupuesto. El siguiente paso es la cita. Podemos ofrecer el martes por la mañana o el jueves por la tarde. ¿Cuál le queda mejor?", "{name}您好，谢谢。{practice}已记录您接受治疗估算。下一步是就诊。我们可以安排周二上午或周四下午。哪个更方便？"],
    ["draft_accepted_subject", "Next step: a time for your visit", "Siguiente paso: un horario para su cita", "下一步：安排就诊时间"],
    ["draft_accepted_email", "Hi {name},\n\nThank you. {practice} has your acceptance of the treatment estimate on the sample chart. Nothing is booked until the front desk confirms a time with you.\n\nTwo sample openings: Tuesday morning, or Thursday afternoon. Reply with the one that is easier, or with a constraint we should work around.\n\nThe illustrative patient portion is still {oop}, in {phases}.\n\n{practice}", "Hola {name}:\n\nGracias. {practice} tiene su aceptación del presupuesto en la ficha de ejemplo. No hay cita hasta que la recepción confirme un horario con usted.\n\nDos horarios de ejemplo: martes por la mañana o jueves por la tarde. Responda cuál le queda mejor, o qué límite debemos respetar.\n\nLa parte ilustrativa del paciente sigue siendo {oop}, en {phases}.\n\n{practice}", "{name}您好：\n\n谢谢。{practice}已在示例档案中记录您接受估算。前台和您确认时间之前，不会真正预约。\n\n两个示例时间：周二上午，或周四下午。请回复哪个更方便，或我们需要避开的时间。\n\n示意自付仍是{oop}，分{phases}。\n\n{practice}"],
    ["draft_scheduled_text", "Hi {name}, this is {practice} confirming your visit. Please arrive a few minutes early and bring your insurance card. Reply if you need to change the time.", "Hola {name}, le escribimos de {practice} para confirmar su cita. Le pedimos llegar unos minutos antes y traer la tarjeta del seguro. Responda si necesita cambiar el horario.", "{name}您好，这里是{practice}，确认您的就诊。请稍早到达，并带上保险卡。如需改时间，请回复。"],
    ["draft_scheduled_subject", "Confirming your visit at {practice}", "Confirmación de su cita en {practice}", "确认您在{practice}的就诊"],
    ["draft_scheduled_email", "Hi {name},\n\nThis confirms your visit at {practice}. Please arrive a few minutes early and bring your insurance card and a list of medications.\n\nReply if you need a different time and the front desk will move it. The illustrative estimate on file is {oop}.\n\n{practice}", "Hola {name}:\n\nConfirmamos su cita en {practice}. Le pedimos llegar unos minutos antes y traer la tarjeta del seguro y una lista de medicamentos.\n\nSi necesita otro horario, responda y la recepción lo cambiará. El presupuesto ilustrativo en la ficha es {oop}.\n\n{practice}", "{name}您好：\n\n确认您在{practice}的就诊。请稍早到达，并带上保险卡和用药清单。\n\n如需改时间，请回复，前台会调整。档案中的示意估算为{oop}。\n\n{practice}"],
    ["draft_completed_text", "Hi {name}, thank you for your visit to {practice}. If another phase of treatment is still ahead, we will go over a fresh estimate before scheduling it.", "Hola {name}, gracias por su visita a {practice}. Si queda otra fase de tratamiento, revisaremos un presupuesto nuevo antes de agendarla.", "{name}您好，感谢您来到{practice}。如果治疗还有下一阶段，我们会在预约之前先看一份更新后的估算。"],
    ["draft_completed_subject", "Thank you for your visit", "Gracias por su visita", "感谢您的就诊"],
    ["draft_completed_email", "Hi {name},\n\nThank you for coming in to {practice}. If a later phase is still open, we will refresh the estimate — benefits change, and the old numbers should not be reused — before anyone schedules that phase.\n\nCall the office if the tooth that was treated is sore beyond what {dentist} described.\n\n{practice}", "Hola {name}:\n\nGracias por venir a {practice}. Si queda una fase posterior, actualizaremos el presupuesto — los beneficios cambian y no conviene reutilizar las cifras viejas — antes de que alguien agende esa fase.\n\nLlame al consultorio si el diente tratado duele más de lo que describió {dentist}.\n\n{practice}", "{name}您好：\n\n感谢您来到{practice}。如果还有下一阶段，我们会先更新估算——福利会变化，不宜沿用旧数字——然后才安排那一阶段。\n\n如果治疗过的牙齿比{dentist}说的更不舒服，请给诊所打电话。\n\n{practice}"]
  ];

  var dict = { en: {}, es: {}, zh: {} };
  rows.forEach(function (row) {
    dict.en[row[0]] = row[1];
    dict.es[row[0]] = row[2];
    dict.zh[row[0]] = row[3];
  });

  function fill(str, vars) {
    if (!vars) return str;
    return str.replace(/\{(\w+)\}/g, function (_, key) {
      return vars[key] == null ? "" : String(vars[key]);
    });
  }

  function t(lang, key, vars) {
    var pack = dict[lang] || dict.en;
    var str = pack[key] != null ? pack[key] : (dict.en[key] != null ? dict.en[key] : key);
    return fill(str, vars);
  }

  function phasePhrase(n, lang) {
    n = Number(n) || 0;
    if (lang === "zh") return n + "个阶段";
    if (lang === "es") return n === 1 ? "1 fase" : n + " fases";
    return n === 1 ? "1 phase" : n + " phases";
  }

  function dentistSpoken(fullName, lang) {
    var person = String(fullName || "the dentist").split(",")[0].trim();
    var parts = person.split(/\s+/);
    var last = parts[parts.length - 1] || person;
    if (lang === "zh") return person + "医生";
    return "Dr. " + last;
  }

  function formatMoney(cents, lang) {
    var locale = lang === "zh" ? "zh-CN" : lang === "es" ? "es-US" : "en-US";
    var value = (Number(cents) || 0) / 100;
    try {
      return new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(value);
    } catch (err) {
      return "$" + value.toFixed(2);
    }
  }

  function formatDate(iso, lang) {
    if (!iso) return "";
    var bits = String(iso).split("-");
    var y = Number(bits[0]);
    var m = Number(bits[1]);
    var d = Number(bits[2]);
    if (!y || !m || !d) return String(iso);
    var dt = new Date(Date.UTC(y, m - 1, d));
    var locale = lang === "zh" ? "zh-CN" : lang === "es" ? "es-US" : "en-US";
    try {
      return new Intl.DateTimeFormat(locale, {
        month: "long", day: "numeric", year: "numeric", timeZone: "UTC"
      }).format(dt);
    } catch (err) {
      return iso;
    }
  }

  function draftVars(patient, practice, estimate, lang) {
    var dentist = "the dentist";
    (practice.dentists || []).forEach(function (doc) {
      if (doc.id === patient.dentistId) dentist = dentistSpoken(doc.name, lang);
    });
    var phases = estimate && estimate.phases ? estimate.phases.length : 0;
    var oop = estimate && estimate.totals ? estimate.totals.patient : 0;
    return {
      name: patient.preferred || patient.first || "there",
      practice: practice.name,
      dentist: dentist,
      oop: formatMoney(oop, lang),
      phases: phasePhrase(phases, lang),
      remaining: formatMoney(patient.benefits.remainingMax, lang),
      reset: formatDate(patient.benefits.planYearEnd, lang)
    };
  }

  function makeDraft(patient, practice, estimate, channel) {
    var lang = patient.language || "en";
    var stage = patient.stage || "diagnosed";
    var known = {
      diagnosed: 1, estimate_sent: 1, questions: 1,
      accepted: 1, scheduled: 1, completed: 1
    };
    if (!known[stage]) stage = "diagnosed";
    var vars = draftVars(patient, practice, estimate, lang);
    var varsEn = draftVars(patient, practice, estimate, "en");
    var bodyKey = channel === "email" ? "draft_" + stage + "_email" : "draft_" + stage + "_text";
    var subjectKey = "draft_" + stage + "_subject";
    return {
      id: "draft_" + patient.id + "_" + channel + "_" + String(Date.now()).slice(-6),
      channel: channel,
      status: "draft",
      created: new Date().toISOString(),
      subject: t(lang, subjectKey, vars),
      subjectEn: lang === "en" ? "" : t("en", subjectKey, varsEn),
      body: t(lang, bodyKey, vars),
      bodyEn: lang === "en" ? "" : t("en", bodyKey, varsEn),
      approver: "",
      approvedAt: null
    };
  }

  root.CC = root.CC || {};
  root.CC.t = t;
  root.CC.dict = dict;
  root.CC.formatMoney = formatMoney;
  root.CC.formatDate = formatDate;
  root.CC.phasePhrase = phasePhrase;
  root.CC.dentistSpoken = dentistSpoken;
  root.CC.makeDraft = makeDraft;
})(typeof globalThis !== "undefined" ? globalThis : this);
