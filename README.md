# CaseClear

CaseClear is a treatment-plan desk for independent dental practices. A patient is diagnosed, handed a printout, and leaves without an appointment. The demo turns that plan into a benefit-smart estimate, a page the patient can read, and a follow-up a person approves.

![CaseClear demo dashboard](docs/screenshot.png)

The screenshot is the demo dashboard for Harbor & Pine Dental, a fictional practice. Every chart, fee, and benefit figure in the product is sample data.

## Pain point

Independent offices diagnose treatment — a root canal and a crown, an implant, deep cleaning, braces — and then lose the visit. The printout is a list of codes and fees. It does not say, in plain language, what the plan is estimated to pay, what the patient would owe, or which lines still fit under the annual maximum before it resets. Urgent care and care that can wait are mixed together. The patient does not schedule. The diagnosed work sits in the practice-management system as idle production.

The money conversation is shaped by plan design. Annual maximums are often still discussed in the familiar $1,000 to $2,000 range for PPO plans, preventive / basic / major coverage is commonly described as 100% / 80% / 50%, and a single crown plus endodontics can use a year of benefits before the tooth is restored. Practices already know who has benefits left and who has unscheduled treatment. The front desk does not get to those conversations because the day is full of check-in, phones, and insurance. CaseClear is the desk for that specific gap: the estimate for treatment that has already been diagnosed.

Figures from published sources are in [Why it's fundable now](#why-its-fundable-now). Nothing in this section is a CaseClear statistic. The product does not claim a measured acceptance rate, a market size, or a revenue lift of its own.

## Target users

CaseClear is for independent general practices of about one to ten dentists, not a dental support organization running a central billing office.

- The treatment coordinator or office manager is the daily user. They import the plan, check the benefit breakdown, and walk the patient through the phases.
- The dentist marks what is clinically urgent. The demo will not move an urgent line into next year to save benefit dollars.
- The patient receives one page, in English, Spanish, or Chinese, with a per-phase out-of-pocket estimate and an acceptance that stays in the browser.

The buyer is the practice owner who can see unscheduled treatment on a report and does not have a separate team whose only job is presenting cases.

## Why it's fundable now

Dental software that sits on the phone, on eligibility, and on the claim is getting funded. The open gap is the conversation after a dentist has already diagnosed treatment. The figures below are the sources' own, from pages retrieved on December 9, 2026. They are not CaseClear's results.

**Patientdesk.ai** describes itself, on its [Y Combinator launch](https://www.ycombinator.com/launches/Pka-patientdesk-ai-ai-native-operating-system-for-dental-clinics), as an AI-native operating system for dental clinics: inbound and outbound calls, scheduling, live insurance verification, claims submission, and billing. The launch states that the US dental industry processes **$189 billion** in services annually across **135,000** clinic locations; that **15%** of insurance claims are denied and **80%** of those denials are preventable; that **65%** of denied claims are never resubmitted; and that front desk staff spend up to **20 hours per week** on manual insurance verification. Patientdesk reports growing from **$17K to $50K MRR in 8 weeks**, **$1.8M** in incremental revenue for customers, and **60+** clinics. It says its goal is to replace a stack it prices at **$15,000 per month** with a platform starting at **$7,500 per month**.

**Kairos Health**, on its [Y Combinator launch](https://www.ycombinator.com/launches/W5m-kairos-health-ai-front-desk-for-dental-practices), is an AI front desk. When that page was retrieved on December 9, 2026, Y Combinator marked the post as about two months old. The launch says every dental practice has hundreds of thousands of dollars in revenue sitting idle in the patient management system, from overdue cleanings, **unscheduled treatment plans**, and **insurance benefits that are about to expire**. The product finds those patients, calls and texts them, answers inbound calls, and verifies benefits. Kairos reports being live in **16** locations and, for those practices each month on average, increasing monthly production by **20,000**, answering **179** missed calls, and booking **46** appointments. The launch writes "20,000" without a currency sign; this README does not add one.

**Toothy AI** ([Y Combinator company page](https://www.ycombinator.com/companies/toothy-ai), Winter 2025, founded 2024, team size 15, San Francisco) automates insurance verification and billing. The page says the average dental clinic spends over **160 hours a month** on insurance tasks, and that dental practices waste **800 million hours** and **$13.2 billion** a year on repetitive back-office work. It also says **90%** of practices find it extremely or very challenging to fill vacant positions, and **80%** face financial concerns because of revenue-cycle problems. Toothy describes its agents as saving practices **160+ hours per month** and increasing revenue **5–10%**, with early customers cutting back-office teams by **50–75%**.

Those three products take the phone call, the verification, and the claim. They do not own the page the patient is holding when they decide whether to schedule a crown, a root canal, or an implant. Kairos names unscheduled treatment plans and expiring benefits as idle revenue, then answers that with outbound calls. CaseClear answers it with the estimate itself.

Plan design is why the estimate is hard. [ADA News, "Dear ADA: Annual maximums"](https://adanews.ada.org/ada-news/2025/december/dear-ada-annual-maximums/) (Mary Beth Versaci, December 19, 2025) reports a late-2024 ADA Health Policy Institute poll in which **more than half** of dentists said one of their top concerns looking ahead to 2025 was related to insurance. The same article cites the National Association of Dental Plans on in-network annual maximums: **32.8%** between $1,000 and $1,500, **48.2%** between $1,500 and $2,500, and **17.2%** between $2,500 and no annual maximum. It notes that many plans still promote the long-standing **$1,000** level, and that a 2024 ADA Health Policy Institute analysis found only **3.4%** of dental patients reach the typical annual maximum, with another **3.3%** coming within $100 of common maximums such as $1,000 or $1,500. The article describes the familiar **100% / 80% / 50%** split for preventive, basic, and major services, and says many dentists report patients declining needed treatment or delaying it until the next plan year. The article also says the ADA, in 2024, adopted a policy that it does not support annual or lifetime maximums in any dental benefit program.

That delay is the wedge. CaseClear phases diagnosed care across benefit years, keeps urgent lines in the current year, and gives the patient a plain-language estimate. Follow-up copy is drafted for a person to approve. The demo never sends it.

## How to run

There is no build step, no server, and no API key. The site is static HTML, CSS, and JavaScript.

Open `index.html` in a browser. That works from the `file://` protocol and from any static host. From the landing page, **Open demo** goes to `app/index.html`.

Links are relative, and the repository includes an empty `.nojekyll`, so a GitHub Pages project site can serve the folder without Jekyll rewriting paths. From the repository root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/`.

The demo clock starts on December 9, 2026, so the sample benefit year still has days left before December 31. **Reset demo** in the app restores the fictional charts. It does not clear the marketing waitlist. Both live in `localStorage` in the browser (`caseclear.demo.v1` and `caseclear.waitlist.v1`). Do not type real patient information into the demo. Estimates are illustrative and are not medical or insurance advice.

The "AI" is a rules engine in `js/engine.js`. It is labeled inside the product. It does not call a model.

## Next steps

The demo is intentionally local. A practice-ready version would replace the assumptions the engine states on the Settings screen.

- Read a real benefit breakdown (eligibility response and contracted fees) instead of treating the office fee as the plan allowable.
- Pull the diagnosed plan from the system the practice already uses, and write the accepted phases back as planned appointments.
- Send the follow-up only after a person approves it, through the practice's own text and email accounts, under a business associate agreement.
- Track a predetermination when the plan requires one, and show the difference when the payer's response does not match the estimate.
- Host it as a covered service: access control, an audit log, and no sample-data shortcut once real charts are involved.

The first thing worth proving, before any of that, is whether coordinators in one-to-ten-dentist offices will present a phased estimate and whether more of those plans get scheduled. The phone, the verification, and the claim are already crowded. The case-acceptance desk is not.
