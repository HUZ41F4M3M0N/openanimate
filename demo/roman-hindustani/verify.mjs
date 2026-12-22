// Step 1 verify: Roman Urdu + Roman Hindi (equal importance).
// Exact-match test sentences both languages + detection + ambiguity
// + numbers + names + code-switching + generate-route integration.
import { convertRoman, detectRomanLanguage, romanToUrdu, romanToHindi,
  urduToRoman, hindiToRoman, checkRomanHindustani, dictionarySize }
  from "../../scripts/lib/roman-hindustani.mjs";
import { messagePlan } from "../../scripts/lib/generate.mjs";

let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? " — " + detail : ""}`);
  ok ? pass++ : fail++;
};
const eq = (name, got, want) => check(name, got === want, got === want ? got : `got "${got}" want "${want}"`);

// Urdu exact sentences
eq("ur greeting", romanToUrdu("Assalam o Alaikum Huzaifa, aap kaise hain?"),
  "السلام علیکم حذیفہ, آپ کیسے ہیں?");
eq("ur thanks", romanToUrdu("Bohat shukriya doston, main theek hoon."),
  "بہت شکریہ دوستوں, میں ٹھیک ہوں.");
eq("ur story", romanToUrdu("Aaj hum ek choti si kahani sunenge."),
  "آج ہم ایک چھوٹی سی کہانی سنیں گے.");
eq("ur name/city", romanToUrdu("Mera naam Huzaifa hai aur main Karachi se hoon."),
  "میرا نام حذیفہ ہے اور میں کراچی سے ہوں.");
eq("ur numbers", romanToUrdu("100 logon ne video dekha."), "۱۰۰ لوگوں نے ویڈیو دیکھا.");
eq("ur code-switch", romanToUrdu("Ye video bohat acha hai."), "یہ ویڈیو بہت اچھا ہے.");
// Hindi exact sentences (equal weight)
eq("hi greeting", romanToHindi("Namaste doston, aap kaise hain?"),
  "नमस्ते दोस्तों, आप कैसे हैं?");
eq("hi thanks", romanToHindi("Bahut dhanyavaad, main theek hun."),
  "बहुत धन्यवाद, मैं ठीक हूँ.");
eq("hi story", romanToHindi("Aaj hum ek chhoti si kahani sunenge."),
  "आज हम एक छोटी सी कहानी सुनेंगे.");
eq("hi name/city", romanToHindi("Mera naam Priya hai aur main Delhi se hun."),
  "मेरा नाम प्रिया है और मैं दिल्ली से हूँ.");
eq("hi numbers", romanToHindi("100 logon ne video dekha."), "१०० लोगों ने वीडियो देखा.");
eq("hi code-switch", romanToHindi("Yeh video bahut achha hai."), "यह वीडियो बहुत अच्छा है.");
eq("hi subah", romanToHindi("Shubh prabhat, aaj ka din khoobsurat hai."),
  "शुभ प्रभात, आज का दिन ख़ूबसूरत है.");
eq("ur subah", romanToUrdu("Subah bakhair, aaj ka din khoobsurat hai."),
  "صبح بخیر, آج کا دن خوبصورت ہے.");
// Divergence: word user wrote is kept, script follows mode
eq("namaste in ur mode", romanToUrdu("Namaste doston"), "نمستے دوستوں");
eq("shukriya in hi mode", romanToHindi("Bohat shukriya"), "बहुत शुक्रिया");
// Detection
check("detect ur", detectRomanLanguage("Assalam o Alaikum, bohat shukriya").lang === "ur");
check("detect hi", detectRomanLanguage("Namaste, bahut dhanyavaad").lang === "hi");
const amb = detectRomanLanguage("Main theek hoon, aaj ka din acha hai");
check("shared = ambiguous (hoon/acha lean ur only via markers)",
  amb.isRomanHindustani, JSON.stringify(amb));
const amb2 = convertRoman("Aaj hum kahani sunenge");
check("pure shared flagged ambiguous", amb2.ambiguous === true, amb2.text);
check("english not roman-hindustani",
  !detectRomanLanguage("Hello everyone, welcome to my channel today").isRomanHindustani);
// Unknown words reported, phonetic draft produced
const unk = convertRoman("Namaste, mera dost Zqxwv aaya", { lang: "hi" });
check("unknown reported", unk.unknownWords.includes("Zqxwv"), JSON.stringify(unk.unknownWords));
check("unknown still rendered", unk.text.length > 10, unk.text);
// Reverse
check("urdu->roman", urduToRoman("السلام علیکم").includes("assalam"));
check("hindi->roman", hindiToRoman("नमस्ते").includes("namaste"));
// Dictionary + check
check("dictionary 600+", dictionarySize() >= 600, String(dictionarySize()));
check("check available both langs",
  checkRomanHindustani().available && checkRomanHindustani().languages.join() === "ur,hi");
// Generate route: Roman message -> native narration + native voice
const hiPlan = messagePlan({ message: "Namaste doston. Bahut dhanyavaad." });
check("generate hi native", hiPlan.language === "hi" && hiPlan.voice === "signature-hi-female" &&
  hiPlan.scenes[0].narration.includes("नमस्ते"), JSON.stringify(hiPlan.scenes[0].narration));
const urPlan = messagePlan({ message: "Assalam o Alaikum doston. Bohat shukriya." });
check("generate ur native", urPlan.language === "ur" && urPlan.voice === "signature-ur-male" &&
  urPlan.scenes[0].narration.includes("السلام"), JSON.stringify(urPlan.scenes[0].narration));
const enPlan = messagePlan({ message: "Hello everyone. Welcome to my channel." });
check("generate english untouched", !enPlan.language &&
  enPlan.scenes[0].narration.includes("Hello"));
const forced = messagePlan({ message: "Aaj hum kahani sunenge. Kal phir milenge.", language: "hi" });
check("generate --language hi forces shared text", forced.language === "hi" &&
  forced.scenes[0].narration.includes("आज"), forced.scenes[0].narration);

console.log(`\nroman-hindustani verify: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
