import type { KcsePaperCode } from "./types";
import type { ShuleLanguage } from "./i18n";

export type OfflineTutorInput = {
  question: string;
  subject?: string;
  curriculum?: string;
  mode?: "general" | "kcse_practical";
  paperCode?: KcsePaperCode | "";
  practicalSkill?: string;
  scenarioTitle?: string;
  language?: ShuleLanguage;
};

function extractNumericReadings(text: string): number[] {
  const sanitized = text
    .replace(/\b23[123]\/3\b/g, " ")
    .replace(/\btrial\s*\d+(?:\s*[-–to]+\s*\d+)?/gi, " ")
    .replace(/\b(?:cm3|dm3|h2o|h2so4|kmno4|co2|fe2\+|oh-|h\+)\b/gi, " ");
  const decimalMatches = sanitized.match(/\b\d+\.\d+\b/g);
  if (decimalMatches && decimalMatches.length >= 2) {
    return decimalMatches
      .map((m) => Number(m))
      .filter((n) => Number.isFinite(n) && n > 0 && n < 500);
  }
  const matches = sanitized.match(/\b\d+(?:\.\d+)?\b/g);
  if (!matches) return [];
  return matches
    .map((m) => Number(m))
    .filter((n) => Number.isFinite(n) && n > 0 && n < 500);
}

export function generateOfflineTutorCoaching(input: OfflineTutorInput): string {
  const q = input.question.trim();
  const lower = q.toLowerCase();
  const mode = input.mode ?? "general";
  const paper = input.paperCode || "";
  const skill = input.practicalSkill || "";
  const lang: ShuleLanguage = input.language ?? "en";
  const nums = extractNumericReadings(q);

  if (
    (lower.includes("iodine") && lower.includes("starch")) ||
    lower.includes("wanga") ||
    lower.includes("iodini") ||
    q.includes("اليود") ||
    q.includes("النشا")
  ) {
    if (lang === "sw") {
      return "Wanga (starch) umeundwa na minyororo mirefu ya glukosi iliyojikunja kama springi. Ukiongeza myeyusho wa iodini, molekuli za iodini huingia ndani ya mikunjo hiyo na kutengeneza rangi ya buluu-nyeusi.\n\nUkipasha moto polepole, mikunjo hukunjuka na rangi hufifia, kisha hurudi ikipoa!";
    }
    if (lang === "ar") {
      return "يتكون النشا من سلاسل طويلة من الجلوكوز تلتف على شكل حلزوني (أميلوز). عند إضافة محلول اليود، تدخل جزيئات اليود داخل هذا الحلزون فتكوّن مركباً يمتص الضوء ويظهر باللون الأزرق الداكن المائل إلى السواد.\n\nوعند تسخين الخليط برفق ينفك الحلزون ويبهت اللون، ثم يعود عند التبريد!";
    }
    return "Starch is made of long chains of glucose that coil into a spiral (amylose helix). When iodine solution is added, iodine molecules fit neatly inside the spiral coils, forming a starch-iodine complex that absorbs light and looks deep blue-black.\n\nIf you heat the mixture gently, the spirals uncoil and the blue-black colour fades, then returns as it cools!";
  }

  if (
    (lower.includes("photosynthesis") && lower.includes("explain")) ||
    lower.includes("usanisinuru") ||
    q.includes("البناء الضوئي")
  ) {
    if (lang === "sw") {
      return "Usanisinuru ni jinsi mimea ya kijani inavyotengeneza chakula chake kwa kutumia mwanga wa jua:\n1. Mizizi hufyonza maji (H2O) na majani huchukua kaboni dioksidi (CO2) kupitia stomata.\n2. Klorofili ndani ya kloroplasti hunasa nishati ya mwanga na kubadilisha CO2 + H2O kuwa glukosi na oksijeni.\n3. Glukosi ya ziada huhifadhiwa kama wanga (ndiyo maana jani lililochemshwa na kuondolewa rangi hubadilika kuwa buluu-nyeusi na iodini).";
    }
    if (lang === "ar") {
      return "البناء الضوئي هو العملية التي تصنع بها النباتات الخضراء غذاءها باستخدام ضوء الشمس:\n1. تمتص الجذور الماء (H2O) وتدخل الأوراق ثاني أكسيد الكربون (CO2) عبر الثغور.\n2. يمتص الكلوروفيل في البلاستيدات الخضراء طاقة الضوء لتحويل CO2 و H2O إلى جلوكوز وأكسجين.\n3. يُخزَّن الجلوكوز الفائض على هيئة نشا (ولهذا يتحول لون الورقة المسلوقة والمزال لونها إلى أزرق داكن مع اليود).";
    }
    return "Photosynthesis is how green plants make their own food using sunlight:\n1. Roots absorb water (H2O) and leaves take in carbon dioxide (CO2) through stomata.\n2. Chlorophyll inside chloroplasts captures light energy to convert CO2 + H2O into glucose and oxygen.\n3. Excess glucose is stored as starch (which is why boiled, decolourised leaves turn blue-black with iodine).";
  }

  if (
    (lower.includes("wrong") && lower.includes("last")) ||
    lower.includes("kosea") ||
    q.includes("أخطأت")
  ) {
    if (lang === "sw") {
      return "Tuangalie kosa ulilorudia kwenye majaribio ya hivi karibuni:\n• Jaribio la Benedict la sukari punguzaji linahitaji **kupashwa moto kwenye umwagaji wa maji yanayochemka** kabla ya kubadilika kutoka buluu → kijani → machungwa → nyekundu ya matofali.\n• Kumbuka: sukrosi si sukari punguzaji hadi ichemshwe na HCl hafifu na kusawazishwa na NaHCO3.";
    }
    if (lang === "ar") {
      return "لنراجع نقطة الضعف الشائعة من اختباراتك الأخيرة:\n• اختبار بندكت للسكريات المختزلة يتطلب **التسخين في حمام مائي مغلي** حتى يتغير من الأزرق إلى الأخضر فالبرتقالي ثم راسب أحمر قرميدي.\n• تذكّر: السكروز سكر غير مختزل ما لم يُحلَّل مائياً بحمض HCl المخفف ثم يُعادَل بـ NaHCO3.";
    }
    return "Let's check your common weak spot from recent quizzes:\n• Benedict's test for reducing sugars requires **heating in a boiling water bath** before turning from clear blue → green → orange → brick-red precipitate.\n• Remember: sucrose is a non-reducing sugar unless first hydrolysed with dilute HCl and neutralised with NaHCO3.";
  }

  if (
    lower.includes("three exam") ||
    lower.includes("3 exam") ||
    lower.includes("maswali matatu") ||
    q.includes("ثلاثة أسئلة")
  ) {
    if (lang === "sw") {
      return "Haya hapa maswali 3 ya haraka ya KCSE Biolojia:\n1. Kwa nini jani huchemshwa kwanza kwenye maji, kisha kupashwa moto ndani ya ethanoli kabla ya jaribio la wanga?\n2. Taja kiashiria na badiliko la rangi kuthibitisha sukari punguzaji.\n3. Kwa nini maji safi (control) huwekwa pamoja na sampuli za chakula?\n\nJibu Swali la 1 nikuangalie hatua kwa hatua!";
    }
    if (lang === "ar") {
      return "إليك 3 أسئلة سريعة من نمط KCSE في الأحياء:\n1. لماذا تُغلى الورقة في الماء أولاً ثم تُسخّن في الإيثانول قبل اختبار النشا؟\n2. اذكر الكاشف وتغيّر اللون المؤكد للسكر المختزل.\n3. لماذا نضع عينة ضبط سالبة (ماء مقطر) مع عينات الغذاء؟\n\nأجب عن السؤال الأول وسأراجعه معك خطوة بخطوة!";
    }
    return "Here are 3 quick KCSE Biology exam questions:\n1. Why is a leaf boiled in water first, then heated in ethanol during a starch test?\n2. State the reagent and colour change for confirming a reducing sugar.\n3. Why should a negative control (distilled water) be included alongside food samples?\n\nReply with your answer to Question 1 and I'll check it step-by-step!";
  }

  // Detect Titration / Burette / Molarity questions
  if (
    paper === "233/3" &&
    (lower.includes("titrat") ||
      lower.includes("titre") ||
      lower.includes("burette") ||
      lower.includes("molarity") ||
      lower.includes("phenolphthalein") ||
      lower.includes("kmno4") ||
      lower.includes("concordant") ||
      lower.includes("233/3"))
  ) {
    let readingHint =
      "• **Step 1 — Table & Concordance (KCSE 233/3):** Record every initial and final burette reading to **2 decimal places** (e.g. `0.00`, `24.40 cm3`). Exclude any rough or overshot run that differs by more than `±0.20 cm3` from your concordant pair.";
    if (nums.length >= 2) {
      const sorted = [...nums].sort((a, b) => a - b);
      const minGap = Math.abs(sorted[1] - sorted[0]);
      if (nums.length >= 3) {
        const pairA = Math.abs(nums[1] - nums[0]);
        const pairB = Math.abs(nums[2] - nums[1]);
        const pairC = Math.abs(nums[2] - nums[0]);
        const bestGap = Math.min(pairA, pairB, pairC);
        readingHint =
          `• **Step 1 — Checking Your Readings (${nums.slice(0, 4).join(", ")}):** Look for the pair within \`±0.20 cm3\` (smallest gap here is \`${bestGap.toFixed(
            2
          )} cm3\`). Flag any outlier outside \`±0.20 cm3\` as anomalous/overshot before averaging!`;
      } else {
        readingHint = `• **Step 1 — Checking Your Readings (${nums.slice(0, 3).join(", ")}):** The difference between your values is \`${minGap.toFixed(
          2
        )} cm3\`. In KCSE 233/3, average only concordant titres within \`±0.20 cm3\`.`;
      }
    }

    return [
      `Shule Offline Coach · KNEC Chemistry ${paper || "233/3"}${skill ? ` (${skill})` : ""}`,
      "",
      readingHint,
      "• **Step 2 — Mole Working (Guide, not final answer):**",
      "  1. Calculate moles of the standard solution used: `n = (Molarity × Average_Titre_cm3) / 1000`.",
      "  2. Apply the balanced stoichiometric mole ratio (e.g. `1:1` for HCl:NaOH, `1:2` for H2SO4:NaOH, or `1:5` for MnO4-:Fe2+).",
      "  3. Scale back from your pipette volume (usually `25.0 cm3`) to `1000 cm3` (`1 dm3`) to obtain molarity in `mol/dm3` (`mol/L`).",
      "• **Step 3 — Glassware & Marking Check:** Did you rinse the conical flask with distilled water only (never with analyte)?",
      "",
      "Reply with your clean average titre and balanced mole ratio—which value did you get for Step 2 (moles of standard solution)?",
    ].join("\n");
  }

  // Detect Glassware rinsing / systematic error questions
  if (
    lower.includes("rinse") ||
    lower.includes("rinsed") ||
    lower.includes("un-rinsed") ||
    lower.includes("droplet") ||
    lower.includes("error") ||
    lower.includes("overshot") ||
    lower.includes("anomalous")
  ) {
    return [
      `Shule Offline Coach · Apparatus & Error Analysis${paper ? ` (KCSE ${paper})` : ""}`,
      "",
      "• **Step 1 — Identify What Remains on the Glass Wall:** Ask what solute or solvent the residual droplets contain before you add your measured sample.",
      "• **Step 2 — Trace the Direction of Systematic Error:**",
      "  - If a titration **conical flask** is rinsed with *analyte*, extra moles of analyte remain inside → requires a **larger** titre.",
      "  - If a **conical flask** holds *residual titrant* from a previous trial, it pre-reacts with the new sample → gives an **artificially smaller** titre.",
      "  - If a **burette/pipette** is rinsed with *water only* without draining/working-solution rinse, water dilutes the reagent.",
      "• **Step 3 — Lab Log Convention:** Never fake or erase an overshot/contaminated trial—record it honestly, mark it **Anomalous**, and repeat cleanly.",
      "",
      "Check your own vessel state: in your practical, would the residue increase or decrease your measured reading?",
    ].join("\n");
  }

  // Detect Physics Graph / Ohm's law / Internal resistance / EMF / Fuse overload
  if (
    paper === "232/3" ||
    lower.includes("ohm") ||
    lower.includes("graph") ||
    lower.includes("gradient") ||
    lower.includes("intercept") ||
    lower.includes("volt") ||
    lower.includes("ammeter") ||
    lower.includes("current") ||
    lower.includes("resist") ||
    lower.includes("fuse") ||
    lower.includes("overload") ||
    lower.includes("magnet") ||
    lower.includes("emf") ||
    lower.includes("faraday")
  ) {
    return [
      `Shule Offline Coach · KNEC Physics ${paper || "232/3"}${skill ? ` (${skill})` : ""}`,
      "",
      "• **Step 1 — Table & Instrument Units:** Tabulate Voltage `V (V)` and Current `I (A)` (or Coil Turns / Magnetic Flux `mT`) to consistent decimal places (typically `2 d.p.` on ammeters/voltmeters).",
      "• **Step 2 — KCSE Graph Plotting Conventions:**",
      "  1. Label both axes clearly with **quantity and SI unit** (e.g. `Potential Difference, V (V)` vs `Current, I (A)`).",
      "  2. Choose a uniform linear scale covering **at least 50%** of the plotted grid.",
      "  3. Draw a thin **line of best fit** and construct a **large right-angled gradient triangle** spanning >50% of the line to compute `Δy / Δx`.",
      "• **Step 3 — Physical Cause & Effect:** For `V = E - Ir`, the y-intercept (`I = 0`) gives EMF `E`, while negative gradient gives internal resistance `r`. Remember that high current heats nichrome wire (`P = I^2R`), raising resistance and tripping the fuse above safe current.",
      "",
      "What are the two coordinate pairs `(x1, y1)` and `(x2, y2)` on your gradient triangle, and what units will `Δy / Δx` carry?",
    ].join("\n");
  }

  // Detect Biology Osmosis / DCPIP / Enzyme / Plasmolysis
  if (
    paper === "231/3" ||
    lower.includes("osmosis") ||
    lower.includes("potato") ||
    lower.includes("isotonic") ||
    lower.includes("plasmol") ||
    lower.includes("turgor") ||
    lower.includes("dcpip") ||
    lower.includes("vitamin c") ||
    lower.includes("enzyme") ||
    lower.includes("catalase") ||
    lower.includes("denatur")
  ) {
    return [
      `Shule Offline Coach · KNEC Biology ${paper || "231/3"}${skill ? ` (${skill})` : ""}`,
      "",
      "• **Step 1 — Mass & Observation Precision:** Record initial and final tissue mass to `2 d.p.` (e.g. `4.50 g`) or exact DCPIP/extract colour transitions (`blue DCPIP → colourless`).",
      "• **Step 2 — Quantitative Formula (Work Step-by-Step):**",
      "  - Osmosis: `% Change in Mass = ((Final Mass - Initial Mass) / Initial Mass) × 100`.",
      "  - Plot `% Change in Mass` (y-axis) against `Sucrose Molarity (mol/dm3)` (x-axis). Where the curve crosses `0%`, internal and external water potentials match (**isotonic point**).",
      "• **Step 3 — Biological Reasoning Terms:** Use KNEC marking terms—*water potential gradient*, *osmosis across selectively permeable membrane*, *turgid* (hypotonic), *plasmolysed* (hypertonic), or *active-site hydrogen-bond denaturation* above `55–60 °C`.",
      "",
      "Looking at your trials, at which external molarity did your tissue switch from gaining mass to losing mass?",
    ].join("\n");
  }

  // Detect Thermal / Boiling plateau / Enthalpy / Altitude
  if (
    lower.includes("boil") ||
    lower.includes("plateau") ||
    lower.includes("latent") ||
    lower.includes("temp") ||
    lower.includes("heat") ||
    lower.includes("enthalpy") ||
    lower.includes("altitude") ||
    lower.includes("nairobi") ||
    lower.includes("mombasa")
  ) {
    return [
      `Shule Offline Coach · Thermal & Phase Change${paper ? ` (${paper})` : ""}`,
      "",
      "• **Step 1 — Track Temperature Against Time:** Keep stirring active so convection carries heat evenly to the thermometer bulb.",
      "• **Step 2 — Why Temperature Stalls at the Plateau:** At melting or boiling point, supplied heat becomes **latent heat** to break intermolecular forces rather than raising kinetic energy—so the graph levels out horizontally.",
      "• **Step 3 — Kenyan Context & Safety:** Higher altitude (e.g. Nairobi ~1,795 m) lowers atmospheric pressure so water boils near `94.5 °C` vs `~100 °C` in Mombasa. Always switch off heat before volume hits `0 mL` to avoid boiling dry and thermal shock.",
      "",
      "For your trial data, what was your initial temperature, plateau temperature, and total heating time in minutes so you can compute `ΔT / Δt`?",
    ].join("\n");
  }

  // General Socratic Fallback (still curriculum-grounded & offline!)
  if (lang === "sw") {
    return [
      `Mwalimu wa Shule Bila Mtandao · ${input.curriculum || "KICD CBC & KNEC 8-4-4"}${
        paper ? ` (${paper})` : ""
      }`,
      "",
      "Ninafanya kazi bila mtandao kwa miongozo ya sayansi ya Kenya. Hivi ndivyo unavyopanga jibu lako hatua kwa hatua:",
      "1. **Hakiki Vifaa na Jedwali:** Hakikisha chupa zimeoshwa ipasavyo na vipimo vina nafasi thabiti za desimali (`2 d.p.` kwa bureti/mizani/mita, `1 d.p.` kwa kipimajoto) pamoja na vizio vya SI.",
      "2. **Tenga Majaribio Yenye Kasoro:** Tia alama jaribio lililopitiliza (overshot) au lisilo sahihi kama **Anomalous** lisije likaathiri wastani wako safi.",
      "3. **Onyesha Hatua za Hesabu:** Andika kanuni (`n = MV/1000`, `R = V/I`, `ΔH = mcΔT`, au `% Δm`), weka wastani safi, kisha ambatanisha kizio cha SI.",
    ].join("\n");
  }

  if (lang === "ar") {
    return [
      `معلّم شولي بدون إنترنت · ${input.curriculum || "KICD CBC & KNEC 8-4-4"}${
        paper ? ` (${paper})` : ""
      }`,
      "",
      "أعمل الآن دون اتصال بالإنترنت وفق معايير المختبرات العلمية الكينية. إليك خطوات بناء إجابتك:",
      "1. **تحقق من الأدوات والجدول:** تأكد من شطف الأواني الزجاجية بشكل صحيح وتسجيل القراءات بعدد ثابت من المنازل العشرية (`منزلتين` للسحاحة والميزان والأميتر، و`منزلة واحدة` لميزان الحرارة) مع وحدات SI.",
      "2. **استبعد القراءات الشاذة بأمانة:** حدّد أي تجربة متجاوزة لنقطة التعادل أو بها خطأ كـ **شاذة (Anomalous)** حتى لا تدخل في المتوسط الصافي.",
      "3. **اعرض خطوات الحساب:** اكتب القانون (`n = MV/1000` أو `R = V/I` أو `ΔH = mcΔT`) وعوّض بالمتوسط الصافي ثم اكتب وحدة القياس النهائية.",
    ].join("\n");
  }

  return [
    `Shule Offline Coach · ${input.curriculum || "KICD CBC & KNEC 8-4-4"}${
      paper ? ` (${paper})` : ""
    }`,
    "",
    "I am running offline using Shule's built-in Kenyan science practical coach. Here is how to structure your answer step-by-step:",
    "1. **Check Your Apparatus & Raw Table:** Ensure glassware was rinsed properly and readings use consistent decimal places (`2 d.p.` for burettes/balances/meters, `1 d.p.` for thermometers) with SI units in column headers.",
    "2. **Flag Any Anomalies Honestly:** Mark overshot endpoints, boiled-dry runs, or overloaded trials as **Anomalous** so they are excluded from your clean average.",
    "3. **Show Working Before Final Value:** Write the formula (`n = MV/1000`, `R = V/I`, `ΔH = mcΔT`, or `% Δm`), substitute your clean average, and attach the final SI unit.",
    mode === "kcse_practical"
      ? "4. **Marking-Scheme Tip:** State *physical cause and direction of change* (e.g., water potential, latent heat, or Joule heating) rather than one-word answers."
      : "4. **Guiding Check:** Paste your Trial 1–3 numbers or specify whether you are working on Chemistry 233/3, Physics 232/3, or Biology 231/3 so I can check your steps.",
  ].join("\n");
}
