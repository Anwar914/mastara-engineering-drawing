import { applyChrome } from "./site.js";

// Lektion „Rundlauf mit der Messuhr“: Texte in drei Sprachen. Die 3D-Szene selbst ist zweisprachig (DE und AR).
const T = {
  de: {
    kicker: "Prüftechnik · Messuhr",
    title: "Rundlauf prüfen: Messuhr mit Vorspannung",
    intro: "Die Zeichnung fordert am Ø35 k6 einen Rundlauf von 0,02 mm, bezogen auf die Achse A. In der Werkstatt heißt das: Welle zwischen Spitzen aufnehmen, Messuhr mit Vorspannung ansetzen, nullen, eine Umdrehung drehen und den Ausschlag ablesen.",
    stageNote: "Interaktiv: Szene mit der Maus oder dem Finger drehen, unten einen Schritt wählen und zwischen Gutteil und Ausschuss wechseln. Die Anzeige rechnet live mit.",
    stepsH: "Schritt für Schritt",
    steps: [
      ["Bezug herstellen", "Welle zwischen Spitzen aufnehmen. Die Spitzen in den Zentrierbohrungen bilden die Bezugsachse A nach, wenn die Zentrierbohrungen auf der Achse der Bezugszylinder liegen."],
      ["Mit Vorspannung ansetzen", "Messbolzen senkrecht zur Oberfläche und auf die Wellenachse gerichtet aufsetzen, dann etwa 0,2 bis 0,5 mm eindrücken. Ohne Vorspannung hängt der Bolzen in der Luft: Der Zeiger bewegt sich nicht, obwohl die Welle schlägt."],
      ["Nullen", "Die Skala am Rändelring drehen, bis die 0 unter dem Zeiger steht. Ab jetzt zeigt die Uhr nur noch die Abweichung."],
      ["Drehen und ablesen", "Welle langsam eine volle Umdrehung drehen, kleinsten und größten Wert merken. Rundlauf = max − min. In mehreren Messebenen wiederholen; der größte Wert zählt."],
    ],
    ruleH: "Was die Angabe fordert",
    rule: "In jeder Messebene senkrecht zur Achse A darf die Anzeige bei einer Umdrehung höchstens 0,02 mm schwanken. Der Rundlauf erfasst Rundheit und Lage zur Achse gemeinsam.",
    errorsH: "Typische Fehler",
    errors: [
      "Ohne Vorspannung messen: Täler werden nicht erfasst, die Anzeige bleibt stehen.",
      "Messbolzen schräg angesetzt: Der Ausschlag wird zu klein angezeigt (Kosinusfehler).",
      "Nur den Höchstwert ablesen statt max − min.",
      "Stativ nicht fest: Magnet aus oder Gelenk locker, die Uhr wandert mit.",
      "Späne oder Grat in den Zentrierbohrungen: Der Bezug stimmt nicht.",
    ],
    model: "Rechenmodell der Szene: Abweichung unter dem Taster h(θ) = e·cos θ + a₂·cos(2θ + φ), Gutteil e = 7,2 µm, Ausschuss e = 12,8 µm. Der Spalt in der Nahaufnahme ist überzeichnet (real 0,05 mm).",
    rigsH: "Prüfstände in 3D",
    rigsIntro: "Vier Messplätze aus der Werkstatt, jeder als 3D-Modell, das man drehen, aufschneiden und zerlegen kann. Jede Zahl auf dem Bildschirm kommt aus demselben Rechenmodell, das die Teile bewegt.",
    rigFilm: "Film",
    rigOpen: "3D öffnen",
    rigs: [["formmessgeraet", "Formmessgerät", "Rundheit, Rund- und Planlauf, Zylinderform und Geradheit an einer Stufenwelle. Polardiagramm mit Ausgleichskreis, Luftlager im Schnitt.", "○ ↗ ⌭ —"], ["kmg", "Koordinatenmessgerät", "Bezüge A, B, C antasten, Bohrung nach Gauß ausgleichen, Positionsabweichung rechnen. Mit Raumtemperatur und Taster-Crash.", "⌖ 0,2 | A | B | C"], ["sinuslineal", "Sinuslineal", "Endmaße stapeln, bis die 30°-Fläche waagerecht liegt, dann misst die Messuhr nur noch den Winkelfehler. Mit Span unter der Rolle.", "∠ 0,06 | A"], ["messplatte", "Messplatte", "Parallelität zu A und Ebenheit im Raster messen. Zeigt, warum zu wenige Punkte zu kleine Werte liefern.", "∥ 0,04 | A"]],
  },
  en: {
    kicker: "Inspection · dial indicator",
    title: "Checking circular runout: dial indicator with preload",
    intro: "The drawing asks for a circular runout of 0.02 mm on the Ø35 k6, relative to axis A. In the workshop that means: hold the shaft between centres, set the indicator with preload, zero it, turn the shaft once and read the swing.",
    stageNote: "Interactive: drag to orbit, pick a step below and switch between a good part and a reject. The reading is computed live. On-screen captions are in German and Arabic.",
    stepsH: "Step by step",
    steps: [
      ["Establish the datum", "Hold the shaft between centres. The centres in the centre holes reproduce datum axis A, provided the centre holes lie on the axis of the datum cylinders."],
      ["Set with preload", "Place the plunger square to the surface and aimed at the shaft axis, then press it in by about 0.2 to 0.5 mm. Without preload the plunger hangs in the air: the needle does not move even though the shaft runs out."],
      ["Zero", "Turn the bezel until 0 sits under the needle. From now on the indicator shows only the deviation."],
      ["Turn and read", "Turn the shaft slowly through one full revolution and note the lowest and highest value. Runout = max − min. Repeat in several planes; the largest value counts."],
    ],
    ruleH: "What the callout requires",
    rule: "In every measuring plane square to axis A, the reading may swing by at most 0.02 mm over one revolution. Circular runout covers roundness and position to the axis together.",
    errorsH: "Common mistakes",
    errors: [
      "Measuring without preload: valleys are missed and the needle stays still.",
      "Plunger at an angle: the swing reads too small (cosine error).",
      "Reading only the maximum instead of max − min.",
      "Loose stand: magnet off or joint loose, the indicator drifts.",
      "Chips or burrs in the centre holes: the datum is wrong.",
    ],
    model: "Scene model: deviation under the tip h(θ) = e·cos θ + a₂·cos(2θ + φ), good part e = 7.2 µm, reject e = 12.8 µm. The gap in the close-up is exaggerated (actually 0.05 mm).",
    rigsH: "Inspection rigs in 3D",
    rigsIntro: "Four workshop measuring stations, each a 3D model you can turn, cut open and take apart. Every number on screen comes from the same model that moves the parts.",
    rigFilm: "Film",
    rigOpen: "Open 3D",
    rigs: [["formmessgeraet", "Form tester", "Roundness, radial and axial runout, cylindricity and straightness on a stepped shaft. Polar chart with least-squares circle, air bearing in section.", "○ ↗ ⌭ —"], ["kmg", "Coordinate measuring machine", "Probe datums A, B, C, fit the hole by least squares, compute the position deviation. With room temperature and a probe crash.", "⌖ 0.2 | A | B | C"], ["sinuslineal", "Sine bar", "Stack gauge blocks until the 30° face is level; then the dial only reads the angle error. With a chip under the roller.", "∠ 0.06 | A"], ["messplatte", "Surface plate", "Measure parallelism to A and flatness on a grid. Shows why too few points give values that are too small.", "∥ 0.04 | A"]],
  },
  ar: {
    kicker: "تقنيات الفحص · ساعة القياس",
    title: "فحص الخفقان الدائري: ساعة القياس مع تحميل مسبق",
    intro: "يطلب الرسم للقطر Ø35 k6 خفقانًا دائريًا لا يتجاوز 0,02 mm بالنسبة إلى المحور A. في الورشة يعني ذلك: نثبّت العمود بين ذنبتين، ونضع ساعة القياس بتحميل مسبق، ثم نصفّرها، وندير العمود دورة كاملة ونقرأ مدى الانحراف.",
    stageNote: "تفاعلي: اسحب لتدوير المشهد، واختر خطوة من الأسفل، وبدّل بين قطعة سليمة وقطعة معيبة. القراءة تُحسب مباشرة. نصوص المشهد بالألمانية والعربية.",
    stepsH: "خطوة بخطوة",
    steps: [
      ["تحديد المرجع", "ثبّت العمود بين ذنبتين. الذنبتان في ثقبي التمركز تمثلان محور المرجع A، بشرط أن يقع ثقبا التمركز على محور أسطوانتي المرجع."],
      ["الوضع بتحميل مسبق", "ضع ساق القياس عموديًا على السطح ومتجهًا نحو محور العمود، ثم اضغطه نحو 0,2 إلى 0,5 mm. بدون تحميل مسبق يبقى رأس القياس في الهواء: المؤشر لا يتحرك رغم أن العمود يخفق."],
      ["التصفير", "أدِر الإطار المحزّز حتى يقع الصفر تحت المؤشر. من الآن تعرض الساعة الانحراف فقط."],
      ["التدوير والقراءة", "أدِر العمود ببطء دورة كاملة وسجّل أصغر قيمة وأكبر قيمة. الخفقان = الأكبر − الأصغر. كرّر القياس في عدة مقاطع؛ والقيمة الأكبر هي المعتمدة."],
    ],
    ruleH: "ماذا يطلب الرمز",
    rule: "في كل مقطع قياس عمودي على المحور A يجب ألا تتغير القراءة خلال دورة واحدة بأكثر من 0,02 mm. الخفقان الدائري يشمل الاستدارة والموضع بالنسبة إلى المحور معًا.",
    errorsH: "أخطاء شائعة",
    errors: [
      "القياس بدون تحميل مسبق: لا تُلتقط المنخفضات ويبقى المؤشر ثابتًا.",
      "ساق القياس مائلة: يظهر الانحراف أصغر من حقيقته (خطأ جيب التمام).",
      "قراءة القيمة العظمى فقط بدل الأكبر − الأصغر.",
      "الحامل غير ثابت: المغناطيس مطفأ أو المفصل مرتخٍ فتنزاح الساعة.",
      "رايش أو نتوءات في ثقبي التمركز: المرجع غير صحيح.",
    ],
    model: "نموذج الحساب في المشهد: الانحراف تحت رأس القياس h(θ) = e·cos θ + a₂·cos(2θ + φ)، القطعة السليمة e = 7,2 µm والمعيبة e = 12,8 µm. الفجوة في اللقطة المقرّبة مكبّرة (الحقيقية 0,05 mm).",
    rigsH: "محطات الفحص ثلاثية الأبعاد",
    rigsIntro: "أربع محطات قياس من الورشة، كل منها نموذج ثلاثي الأبعاد يمكن تدويره وقطعه وتفكيكه. كل رقم على الشاشة يأتي من نفس النموذج الحسابي الذي يحرك الأجزاء.",
    rigFilm: "فيلم",
    rigOpen: "فتح ثلاثي الأبعاد",
    rigs: [["formmessgeraet", "جهاز قياس الشكل", "الاستدارة والخفقان الدائري والمحوري والأسطوانية والاستقامة على عمود مدرّج. مخطط قطبي مع دائرة المربعات الصغرى، ومحمل هوائي في المقطع.", "○ ↗ ⌭ —"], ["kmg", "آلة القياس الإحداثية", "تحسس المراجع A وB وC، وموازنة الثقب بالمربعات الصغرى، وحساب انحراف الموقع. مع درجة حرارة الغرفة واصطدام المجس.", "⌖ 0.2 | A | B | C"], ["sinuslineal", "مسطرة الجيب", "تكديس قوالب القياس حتى يصبح السطح المائل 30° أفقيًا، فتقيس الساعة خطأ الزاوية فقط. مع شظية تحت الأسطوانة.", "∠ 0.06 | A"], ["messplatte", "لوحة القياس", "قياس التوازي مع A والاستواء على شبكة. يوضح لماذا تعطي النقاط القليلة قيمًا أصغر من الحقيقة.", "∥ 0.04 | A"]],
  },
};

let lang = "de";
try { const saved = localStorage.getItem("edl-gps-lang"); if (Object.hasOwn(T, saved)) lang = saved; } catch {}
const select = document.querySelector("#language");

function show() {
  const t = T[lang];
  applyChrome(lang);
  document.querySelector(".pf-stage iframe").title = { de: "3D-Szene: Rundlaufprüfung mit der Messuhr", en: "3D scene: checking runout with a dial indicator", ar: "مشهد ثلاثي الأبعاد: فحص الخفقان بساعة القياس" }[lang];
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t[el.dataset.t]; });
  const steps = document.querySelector('[data-list="steps"]');
  steps.replaceChildren(...t.steps.map(([head, body]) => {
    const li = document.createElement("li"), div = document.createElement("div"), b = document.createElement("b"), p = document.createElement("p");
    b.textContent = head; p.textContent = body; div.append(b, p); li.append(div); return li;
  }));
  const errors = document.querySelector('[data-list="errors"]');
  errors.replaceChildren(...t.errors.map((e) => { const li = document.createElement("li"); li.textContent = e; return li; }));
  // Prüfstände: Film und Link zur interaktiven 3D-Seite
  const rigs = document.querySelector('[data-list="rigs"]');
  rigs.replaceChildren(...t.rigs.map(([id, name, text, frame]) => {
    const card = document.createElement("article"); card.className = "pf-card pf-rig";
    const video = document.createElement("video");
    video.setAttribute("poster", `./rigs/${id}.jpg`);
    video.setAttribute("src", `./rigs/${id}.mp4`);
    Object.assign(video, { muted: true, loop: true, playsInline: true, preload: "none", controls: true });
    video.setAttribute("aria-label", `${t.rigFilm}: ${name}`);
    const h = document.createElement("h3"); h.textContent = name;
    const f = document.createElement("p"); f.className = "pf-rig-frame"; f.dir = "ltr"; f.textContent = frame;
    const p = document.createElement("p"); p.textContent = text;
    const a = document.createElement("a"); a.className = "pf-rig-open"; a.href = `./rigs/${id}.html`; a.target = "_blank"; a.rel = "noopener"; a.textContent = `${t.rigOpen} ↗`;
    card.append(video, h, f, p, a); return card;
  }));
}
select.addEventListener("change", () => { lang = select.value; try { localStorage.setItem("edl-gps-lang", lang); } catch {} show(); });
show();
