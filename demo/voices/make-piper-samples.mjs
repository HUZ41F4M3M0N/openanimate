import { synthesizeChunk } from "../../scripts/tts.mjs";
const samples = [
  ["piper-ur_PK-fasih", "السلام علیکم! یہ اوپن اینیمیٹ کی اردو آواز ہے۔ آج موسم بہت اچھا ہے۔"],
  ["piper-ur_PK-aegis_female", "السلام علیکم! میں اردو میں بول سکتی ہوں۔ یہ ایک سادہ جملہ ہے۔"],
  ["piper-ar_JO-clartts", "مرحبا! هذه رسالة صوتية تجريبية باللغة العربية."],
  ["piper-de_DE-thorsten", "Hallo! Dies ist eine deutsche Teststimme für OpenAnimate."],
  ["piper-es_ES-davefx", "Hola, esta es una voz de prueba en español para OpenAnimate."],
  ["piper-fa_IR-amir", "سلام! این یک صدای آزمایشی به زبان فارسی است."],
  ["piper-ru_RU-denis", "Привет! Это тестовый голос на русском языке."],
  ["piper-uk_UA-tetiana", "Привіт! Це тестовий голос українською мовою."],
  ["piper-en_US-joe", "Hello! This is a Piper English test voice for OpenAnimate."],
  ["piper-fr_FR-siwis", "Bonjour, ceci est une voix de test en français."],
];
for (const [voice, text] of samples) {
  const file = `demo/voices/samples/${voice}.wav`;
  const d = await synthesizeChunk(text, voice, file);
  console.log(voice, d.toFixed(2) + "s", file);
}
