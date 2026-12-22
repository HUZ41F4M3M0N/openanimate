// Step 1 (2026-12-21): Roman Urdu + Roman Hindi understanding,
// EQUAL importance. User writes Roman Urdu OR Roman Hindi/Hinglish
// -> correct native script (Urdu Nastaliq / Hindi Devanagari) ->
// existing native TTS voices speak it, captions in native script.
//
// Engine: original hand-written shared-Hindustani dictionary +
// phonetic rules (MIT, bundled, no download, no signup). IndicXlit/
// IndicTrans2 (AI4Bharat, MIT) remain an OPTIONAL external companion
// for translation; their HF weights were gated/login-only when
// checked 2026-12-21, so the dictionary+rules bridge is the working
// path and is always labelled draft. Unknown words are converted by
// phonetic rules and REPORTED in `unknownWords`, never hidden.
import fs from "node:fs";
import path from "node:path";
import { homedir } from "node:os";
import { run } from "./util.mjs";

export const indicCacheDir = () =>
  process.env.OPENANIMATE_INDIC_CACHE ||
  path.join(homedir(), ".cache", "openanimate", "indic");
const venvPython = () => path.join(indicCacheDir(), "venv", "bin", "python");

// ---- dictionary ------------------------------------------------------
// Row format: "roman/alias|urdu|hindi". Shared Hindustani vocabulary
// first; divergence rows (shukriya vs dhanyavaad, assalam vs
// namaste) carry BOTH scripts so either mode renders the word the
// user actually wrote — language choice never rewrites their words.
const ROWS = `
main/mein|میں|मैं
aap|آپ|आप
tum|تم|तुम
hum|ہم|हम
woh/wo|وہ|वह
ye/yeh|یہ|यह
hai|ہے|है
hain|ہیں|हैं
hoon/hun|ہوں|हूँ
ho|ہو|हो
tha|تھا|था
thi|تھی|थी
the|تھے|थे
hoga|ہوگا|होगा
hogi|ہوگی|होगी
nahi/nahin/nai|نہیں|नहीं
kya|کیا|क्या
kyun/kyon|کیوں|क्यों
kaise|کیسے|कैसे
kaisa|کیسا|कैसा
kaisi|کیسی|कैसी
kab|کب|कब
kahan|کہاں|कहाँ
kaun|کون|कौन
kitna|کتنا|कितना
kitni|کتنی|कितनी
kitne|کتنے|कितने
aur|اور|और
lekin|لیکن|लेकिन
magar|مگر|मगर
phir|پھر|फिर
ab|اب|अब
aaj|آج|आज
kal|کل|कल
bohat/bahut|بہت|बहुत
acha/achha|اچھا|अच्छा
achi/achhi|اچھی|अच्छी
theek/thik|ٹھیک|ठीक
bura|برا|बुरा
bara/bada|بڑا|बड़ा
chota/chhota|چھوٹا|छोटा
naya|نیا|नया
nayi|نئی|नयी
purana|پرانا|पुराना
pehla|پہلا|पहला
doosra/dusra|دوسرا|दूसरा
teesra/tisra|تیسرا|तीसरा
har|ہر|हर
sab|سب|सब
kuch|کچھ|कुछ
koi|کوئی|कोई
bhi|بھی|भी
toh/to|تو|तो
se|سے|से
ko|کو|को
ka|کا|का
ki|کی|की
ke|کے|के
par|پر|पर
tak|تک|तक
liye|لیے|लिए
saath/sath|ساتھ|साथ
bina|بنا|बिना
baad|بعد|बाद
pehle/pahle|پہلے|पहले
andar|اندر|अंदर
bahar|باہر|बाहर
upar|اوپر|ऊपर
neeche/niche|نیچے|नीचे
samne|سامنے|सामने
peeche/piche|پیچھے|पीछे
paas|پاس|पास
door|دور|दूर
yahan|یہاں|यहाँ
wahan|وہاں|वहाँ
idhar|ادھر|इधर
udhar|ادھر|उधर
mera|میرا|मेरा
meri|میری|मेरी
mere|میرے|मेरे
tera|تیرا|तेरा
tumhara|تمہارا|तुम्हारा
aapka|آپ کا|आपका
aapki|آپ کی|आपकी
hamara|ہمارا|हमारा
uska|اس کا|उसका
iski|اس کی|इसकी
mujhe|مجھے|मुझे
tujhe|تجھے|तुझे
humein|ہمیں|हमें
unhe|انہیں|उन्हें
yehi/yahi|یہی|यही
wohi/wahi|وہی|वही
aisa|ایسا|ऐसा
aisi|ایسی|ऐसी
jaisa|جیسا|जैसा
jab|جب|जब
tab|تب|तब
agar|اگر|अगर
warna|ورنہ|वरना
isliye|اس لیے|इसलिए
kyunki/kyonki|کیونکہ|क्योंकि
matlab|مطلب|मतलब
shayad|شاید|शायद
zaroor|ضرور|ज़रूर
bilkul|بالکل|बिल्कुल
sirf|صرف|सिर्फ़
bas|بس|बस
jaldi|جلدی|जल्दी
dheere|دھیرے|धीरे
hamesha|ہمیشہ|हमेशा
kabhi|کبھی|कभी
roz|روز|रोज़
subah|صبح|सुबह
shaam/sham|شام|शाम
raat|رات|रात
din|دن|दिन
waqt/vakt|وقت|वक़्त
saal|سال|साल
mahina|مہینہ|महीना
hafta|ہفتہ|हफ़्ता
ghanta|گھنٹہ|घंटा
minute|منٹ|मिनट
aajkal|آج کل|आजकल
karna|کرنا|करना
karo|کرو|करो
karta|کرتا|करता
karti|کرتی|करती
karte|کرتے|करते
kiya|کیا|किया
karenge|کریں گے|करेंगे
karunga|کروں گا|करूँगा
karungi|کروں گی|करूँगी
hona|ہونا|होना
hota|ہوتا|होता
hoti|ہوتی|होती
hua|ہوا|हुआ
hui|ہوئی|हुई
jana|جانا|जाना
jao|جاؤ|जाओ
gaya|گیا|गया
gayi|گئی|गई
aana|آنا|आना
aao|آؤ|आओ
aaya|آیا|आया
aayi|آئی|आई
dekho|دیکھو|देखो
dekhna|دیکھنا|देखना
dekha|دیکھا|देखा
suno|سنو|सुनो
sunna|سننا|सुनना
suna|سنا|सुना
bolo|بولو|बोलो
bolna|بولنا|बोलना
bola|بولا|बोला
seekho/sikho|سیکھو|सीखो
seekhna/sikhna|سیکھنا|सीखना
banana|بنانا|बनाना
banao|بناؤ|बनाओ
banaya|بنایا|बनाया
khana|کھانا|खाना
khao|کھاؤ|खाओ
peena/pina|پینا|पीना
piyo|پیو|पियो
sona|سونا|सोना
soya|سویا|सोया
uthna|اٹھنا|उठना
baithna|بیٹھنا|बैठना
chalna|چلنا|चलना
chalo|چلو|चलो
rukna|رکنا|रुकना
ruko|رکو|रुको
hasna|ہنسنا|हँसना
rona|رونا|रोना
khelna|کھیلنا|खेलना
padhna/parhna|پڑھنا|पढ़ना
likhna|لکھنا|लिखना
samajhna|سمجھنا|समझना
samjha|سمجھا|समझा
chahiye|چاہیے|चाहिए
chahta|چاہتا|चाहता
chahti|چاہتی|चाहती
sakta|سکتا|सकता
sakti|سکتی|सकती
sakte|سکتے|सकते
raha|رہا|रहा
rahi|رہی|रही
rahe|رہے|रहे
lena|لینا|लेना
lo|لو|लो
liya|لیا|लiya
dena|دینا|देना
do|دو|दो
diya|دیا|दिया
milna|ملنا|मिलना
mila|ملا|मिला
rakhna|رکھنا|रखना
rakho|رکھو|रखो
sochna|سوچنا|सोचना
batao|بتاؤ|बताओ
batana|بتانا|बताना
poochna/puchna|پوچھنا|पूछना
dhundna|ڈھونڈنا|ढूँढना
shuru|شروع|शुरू
khatam|ختم|ख़त्म
koshish|کوشش|कोशिश
madad|مدد|मदद
kaam|کام|काम
baat|بات|बात
kahani|کہانی|कहानी
naam|نام|नाम
ghar|گھر|घर
paani/pani|پانی|पानी
kitaab/kitab|کتاب|किताब
dost|دوست|दोस्त
bhai|بھائی|भाई
behan/behen|بہن|बहन
maa|ماں|माँ
baap|باپ|बाप
beta|بیٹا|बेटा
beti|بیٹی|बेटी
bacha/bachcha|بچہ|बच्चा
bachche|بچے|बच्चे
larka/ladka|لڑکا|लड़का
larki/ladki|لڑکی|लड़की
aadmi|آدمی|आदमी
aurat|عورت|औरत
log|لوگ|लोग
shehar/shahar|شہر|शहर
gaon|گاؤں|गाँव
mulk|ملک|मुल्क
duniya|دنیا|दुनिया
zindagi|زندگی|ज़िंदगी
mohabbat|محبت|मोहब्बत
pyar/pyaar|پیار|प्यार
dil|دل|दिल
aankh|آنکھ|आँख
aankhein|آنکھیں|आँखें
haath|ہاتھ|हाथ
sar|سر|सर
pair|پیر|पैर
chehra|چہرہ|चेहरा
awaaz/awaz|آواز|आवाज़
tasveer|تصویر|तस्वीर
rang|رنگ|रंग
roshni|روشنی|रोशनी
khushi|خوشی|ख़ुशी
umeed|امید|उम्मीद
sapna|سپنا|सपना
khwab|خواب|ख़्वाब
sach|سچ|सच
jhoot/jhooth|جھوٹ|झूठ
meharbani|مہربانی|मेहरबानी
khoobsurat/khubsurat|خوبصورت|ख़ूबसूरत
pyara|پیارا|प्यारा
pyari|پیاری|प्यारी
asli|اصلی|असली
mazedar|مزیدار|मज़ेदार
mushkil|مشکل|मुश्किल
aasan|آسان|आसान
zaroori|ضروری|ज़रूरी
khaas|خاص|ख़ास
aam|عام|आम
garam|گرم|गरम
thanda|ٹھنڈا|ठंडा
naram|نرم|नरम
sakht|سخت|सख़्त
tez|تیز|तेज़
halka|ہلکا|हल्का
bhari|بھاری|भारी
lamba|لمبا|लंबा
chhoti|چھوٹی|छोटी
gehra|گہرا|गहरा
uncha|اونچا|ऊँचा
neech|نیچ|नीच
safed|سفید|सफ़ेद
kala|کالا|काला
laal/lal|لال|लाल
neela|نیلا|नीला
hara|ہرا|हरा
peela|پیلا|पीला
gulabi|گلابی|गुलाबी
sooraj/suraj|سورج|सूरज
chaand/chand|چاند|चाँद
taara/tara|تارا|तारा
aasmaan/aasman|آسمان|आसमान
zameen|زمین|ज़मीन
hawa|ہوا|हवा
baarish/barish|بارش|बारिश
badal|بادل|बादल
nadi|ندی|नदी
samandar|سمندر|समंदर
pahaad/pahad|پہاڑ|पहाड़
ped|پیڑ|पेड़
phool|پھول|फूल
bagh|باغ|बाग़
janwar|جانور|जानवर
chirya/chidiya|چڑیا|चिड़िया
billi|بلی|बिल्ली
kutta|کتا|कुत्ता
ghoda|گھوڑا|घोड़ा
machli|مچھلی|मछली
roti|روٹی|रोटी
chawal|چاول|चावल
chai|چائے|चाय
doodh|دودھ|दूध
cheeni|چینی|चीनी
namak|نمک|नमक
phal|پھل|फल
sabzi|سبزی|सब्ज़ी
mithaas|مٹھاس|मिठास
school|اسکول|स्कूल
ustaad/ustad|استاد|उस्ताद
shagird|شاگرد|शागिर्द
sabaq|سبق|सबक़
imtihan|امتحان|इम्तिहान
video|ویڈیو|वीडियो
mobile|موبائل|मोबाइल
computer|کمپیوٹر|कंप्यूटर
internet|انٹرنیٹ|इंटरनेट
channel|چینل|चैनल
subscribe|سبسکرائب|सब्सक्राइब
like|لائک|लाइक
share|شیئر|शेयर
comment|کمنٹ|कमेंट
follow|فالو|फ़ॉलो
link|لنک|लिंक
online|آن لائن|ऑनलाइन
free|فری|फ़्री
paisa|پیسہ|पैसा
paise|پیسے|पैसे
rupay/rupaye|روپے|रुपये
qimat/keemat|قیمت|क़ीमत
dukaan/dukan|دوکان|दुकान
bazaar/bazar|بازار|बाज़ार
daftar|دفتر|दफ़्तर
safar|سفر|सफ़र
gaadi/gari|گاڑی|गाड़ी
sadak|سڑک|सड़क
pul|پل|पुल
khel|کھیل|खेल
jeet|جیت|जीत
haar|ہار|हार
taqat|طاقت|ताक़त
himmat|ہمت|हिम्मत
sabar|صبر|सब्र
shanti|شانتی|शांति
aman|امن|अमन
insaan/insan|انسان|इंसान
dilchasp|دلچسپ|दिलचस्प
hairan|حیران|हैरान
khush|خوش|ख़ुश
udaas/udas|اداس|उदास
thaka|تھکا|थका
bhooka|بھوکا|भूखा
pyaasa|پیاسا|प्यासा
beemar/bimar|بیمار|बीमार
sehat|صحت|सेहत
dawa|دوا|दवा
doctor|ڈاکٹر|डॉक्टर
hospital|ہسپتال|अस्पताल
ek|ایک|एक
do|دو|दो
teen|تین|तीन
chaar|چار|चार
paanch/panch|پانچ|पाँच
chhe|چھ|छह
saat|سات|सात
aath|آٹھ|आठ
nau|نو|नौ
das|دس|दस
gyarah|گیارہ|ग्यारह
barah|بارہ|बारह
bees|بیس|बीस
tees|تیس|तीस
chaalis|چالیس|चालीस
pachaas|پچاس|पचास
sau|سو|सौ
hazaar/hazar|ہزار|हज़ार
lakh|لاکھ|लाख
crore|کروڑ|करोड़
aadha|آدھا|आधा
shukriya|شکریہ|शुक्रिया
dhanyavaad/dhanyavad/dhanyawad|دھنیواد|धन्यवाद
namaste|نمستے|नमस्ते
namaskar|نماسکار|नमस्कार
salaam/salam|سلام|सलाम
allah|اللہ|अल्लाह
khuda|خدا|ख़ुदा
inshallah|ان شاء اللہ|इंशाअल्लाह
mashallah|ماشاء اللہ|माशाअल्लाह
alhamdulillah|الحمدللہ|अलहमदुलिल्लाह
bhagwan|بھگوان|भगवान
kripya|کرپیا|कृपया
swagat|سواغت|स्वागत
pranam|پرنام|प्रणाम
shubh|شبھ|शुभ
eid|عید|ईद
ramzan/ramadan|رمضان|रमज़ान
masjid|مسجد|मस्जिद
namaz|نماز|नमाज़
dua|دعا|दुआ
mandir|مندر|मंदिर
puja/pooja|پوجا|पूजा
diwali|دیوالی|दिवाली
holi|ہولی|होली
janab|جناب|जनाब
hazrat|حضرت|हज़रत
sahab/saheb|صاحب|साहब
bhaijaan|بھائی جان|भाईजान
didi|دیدی|दीदी
urdu|اردو|उर्दू
hindi|ہندی|हिंदी
angrezi|انگریزی|अंग्रेज़ी
pakistan|پاکستان|पाकिस्तान
bharat|بھارت|भारत
india|انڈیا|इंडिया
karachi|کراچی|कराची
lahore|لاہور|लाहौर
islamabad|اسلام آباد|इस्लामाबाद
delhi|دلی|दिल्ली
mumbai|ممبئی|मुंबई
huzaifa|حذیفہ|हुज़ैफ़ा
muhammad/mohammad|محمد|मुहम्मद
ali|علی|अली
fatima|فاطمہ|फ़ातिमा
ahmed|احمد|अहमद
ayesha/aisha|عائشہ|आयशा
hassan|حسن|हसन
hussain|حسین|हुसैन
maryam|مریم|मरियम
zainab|زینب|ज़ैनब
bilal|بلال|बिलाल
usman|عثمان|उस्मान
priya|پریا|प्रिया
rahul|راہل|राहुल
ananya|اننیا|अनन्या
arjun|ارجن|अर्जुन
kavita|کویتا|कविता
ram|رام|राम
sita|سیتا|सीता
krishna|کرشنا|कृष्ण
rohit|روہت|रोहित
sneha|سنیہا|स्नेहा
vikram|وکرم|विक्रम
openanimate|اوپن اینیمیٹ|ओपनएनिमेट
animation|اینیمیشن|एनिमेशन
character|کردار|किरदार
voice|آواز|वॉइस
caption|کیپشن|कैप्शन
ne|نے|ने
doston|دوستوں|दोस्तों
logon|لوگوں|लोगों
bachon|بچوں|बच्चों
ladkon/larkon|لڑکوں|लड़कों
ladkiyon/larkiyon|لڑکیوں|लड़कियों
kitabon|کتابوں|किताबों
baaton|باتوں|बातों
shehron|شہروں|शहरों
gharon|گھروں|घरों
sunenge|سنیں گے|सुनेंगे
dekhenge|دیکھیں گے|देखेंगे
jayenge|جائیں گے|जाएँगे
aayenge|آئیں گے|आएँगे
bolenge|بولیں گے|बोलेंगे
seekhenge/sikhenge|سیکھیں گے|सीखेंगे
banayenge|بنائیں گے|बनाएँगे
khelenge|کھیلیں گے|खेलेंगे
padhenge/parhenge|پڑھیں گے|पढ़ेंगे
likhenge|لکھیں گے|लिखेंगे
samjhenge|سمجھیں گے|समझेंगे
milenge|ملیں گے|मिलेंगे
rahenge|رہیں گے|रहेंगे
honge|ہوں گے|होंगे
chahte|چاہتے|चाहते
aata|آتا|आता
aati|آتی|आती
aate|آتے|आते
jata|جاتا|जाता
jati|جاتی|जाती
jate|جاتے|जाते
deta|دیتا|देता
deti|دیتی|देती
leta|لیتا|लेता
leti|لیتی|लेती
khelta|کھیلتا|खेलता
padhta/parhta|پڑھتا|पढ़ता
likhta|لکھتا|लिखता
bolta|بولتا|बोलता
sunta|سنتا|सुनता
dekhta|دیکھتا|देखता
samajhta|سمجھتا|समझता
ghar-wala|گھر والا|घरवाला
wala|والا|वाला
wali|والی|वाली
wale|والے|वाले
kyunke|کیونکہ|क्योंकि
isiliye|اسی لیے|इसीलिए
uske|اس کے|उसके
iske|اس کے|इसके
unke|ان کے|उनके
inke|ان کے|इनके
apna|اپنا|अपना
apni|اپنی|अपनी
apne|اپنے|अपने
khud|خود|ख़ुद
saara/sara|سارا|सारा
poora/pura|پورا|पूरा
thoda|تھوڑا|थोड़ा
zyada|زیادہ|ज़्यादा
kam|کم|कम
sabse|سب سے|सबसे
sabko|سب کو|सबको
sabhi|سبھی|सभी
har-kisi|ہر کسی|हर किसी
kuch-bhi|کچھ بھی|कुछ भी
kabhi-nahi|کبھی نہیں|कभी नहीं
abhi|ابھی|अभी
kabhi-kabhi|کبھی کبھی|कभी-कभी
aakhir|آخر|आख़िर
shayad-hi|شاید ہی|शायद ही
lagta|لگتا|लगता
lagti|لگتی|लगती
chalo-phir|چلو پھر|चलो फिर
dekhte|دیکھتے|देखते
sunte|سنتے|सुनते
bolte|بولتے|बोलते
khelte|کھیلتے|खेलते
padhte|پڑھتے|पढ़ते
likhte|لکھتے|लिखते
`.trim();

const PHRASE_ROWS = `
assalam o alaikum/assalam-o-alaikum/assalamualaikum|السلام علیکم|अस्सलामु अलैकुम
walaikum assalam|وعلیکم السلام|वालैकुम अस्सलाम
khuda hafiz|خدا حافظ|ख़ुदा हाफ़िज़
allah hafiz|اللہ حافظ|अल्लाह हाफ़िज़
bohat shukriya/bahut shukriya|بہت شکریہ|बहुत शुक्रिया
bahut dhanyavaad/bohat dhanyavaad|بہت دھنیواد|बहुत धन्यवाद
aap kaise hain|آپ کیسے ہیں|आप कैसे हैं
aap kaisi hain|آپ کیسی ہیں|आप कैसी हैं
aap ka haal|آپ کا حال|आपका हाल
kya haal hai|کیا حال ہے|क्या हाल है
main theek hoon/main theek hun|میں ٹھیک ہوں|मैं ठीक हूँ
mera naam|میرا نام|मेरा नाम
subah bakhair|صبح بخیر|सुबह बख़ैर
shab bakhair|شب بخیر|शब बख़ैर
shubh prabhat|شبھ پربھات|शुभ प्रभात
shubh ratri|شبھ راتری|शुभ रात्रि
shubh din|شبھ دن|शुभ दिन
janam din mubarak|جنم دن مبارک|जन्मदिन मुबारक
eid mubarak|عید مبارک|ईद मुबारक
diwali mubarak|دیوالی مبارک|दिवाली मुबारक
meharbani hogi|مہربانی ہوگی|मेहरबानी होगी
koi baat nahi|کوئی بات نہیں|कोई बात नहीं
koi baat nahin|کوئی بات نہیں|कोई बात नहीं
phir milenge|پھر ملیں گے|फिर मिलेंगे
kal milte hain|کل ملتے ہیں|कल मिलते हैं
aap ka swagat hai|آپ کا سواغت ہے|आपका स्वागत है
khush aamdeed|خوش آمدید|ख़ुश आमदीद
dhyaan se suno/dhyan se suno|دھیان سے سنو|ध्यान से सुनो
dhyaan do|دھیان دو|ध्यान दो
sach mein|سچ میں|सच में
aaj ka din|آج کا دن|आज का दिन
meri kahani|میری کہانی|मेरी कहानी
hamari kahani|ہماری کہانی|हमारी कहानी
ek chhoti si kahani|ایک چھوٹی سی کہانی|एक छोटी सी कहानी
ek choti si kahani|ایک چھوٹی سی کہانی|एक छोटी सी कहानी
`.trim();

const WORDS = new Map(); // roman -> {ur, hi}
for (const row of ROWS.split("\n")) {
  const [romans, ur, hi] = row.split("|");
  for (const r of romans.split("/")) WORDS.set(r.trim(), { ur, hi });
}
const PHRASES = [];
for (const row of PHRASE_ROWS.split("\n")) {
  const [romans, ur, hi] = row.split("|");
  for (const r of romans.split("/")) PHRASES.push({ roman: r.trim(), ur, hi });
}
PHRASES.sort((a, b) => b.roman.length - a.roman.length);

export const dictionarySize = () => WORDS.size;

// ---- detection -------------------------------------------------------
// Strong markers only; shared Hindustani words score nothing, so a
// purely shared sentence is honestly "ambiguous" instead of guessed.
const UR_MARKERS = new Set(["assalam","alaikum","walaikum","allah","khuda","inshallah","mashallah","alhamdulillah","shukriya","bohat","hoon","meharbani","janab","hazrat","eid","ramzan","ramadan","masjid","namaz","bhaijaan","mohabbat","zindagi","waqt","kitaab","mein","aamdeed"]);
const HI_MARKERS = new Set(["namaste","namaskar","dhanyavaad","dhanyavad","dhanyawad","kripya","swagat","pranam","shubh","bhagwan","mandir","puja","pooja","diwali","holi","bahut","achha","hun","didi","prabhat","ratri","janam"]);
const SHARED = new Set(["hai","hain","aap","tum","main","ka","ki","ke","ko","se","aur","nahi","nahin","kya","kaise","theek","dost","ghar","paani","pani","khana","kaam","baat","kahani","video","aaj","kal","ab","bhi","mera","meri","naam","dil","pyar","pyaar","sach","samajhna","chahiye","sakta","raha","rahi","gaya","aaya","dekho","suno","bolo","karo","karna","seekho","banao","log","din","raat","subah","shaam","duniya","sapna","khushi","umeed","rang","roshni","tasveer","awaaz","bacha","larka","ladka","larki","ladki"]);

export function detectRomanLanguage(text) {
  const toks = String(text).toLowerCase().match(/[a-z']+/g) || [];
  let ur = 0, hi = 0, shared = 0;
  const markers = [];
  for (const t of toks) {
    if (UR_MARKERS.has(t)) { ur++; markers.push({ word: t, lang: "ur" }); }
    else if (HI_MARKERS.has(t)) { hi++; markers.push({ word: t, lang: "hi" }); }
    else if (SHARED.has(t) || WORDS.has(t)) shared++;
  }
  const isRoman = toks.length > 0 && shared + ur + hi >= Math.max(1, Math.ceil(toks.length * 0.35));
  let lang = "ambiguous", confidence = 0;
  if (ur > hi) { lang = "ur"; confidence = ur / (ur + hi); }
  else if (hi > ur) { lang = "hi"; confidence = hi / (ur + hi); }
  return { lang, isRomanHindustani: isRoman, urScore: ur, hiScore: hi,
    sharedWords: shared, confidence, markers,
    ambiguous: lang === "ambiguous" && isRoman };
}
export const isRomanUrdu = (text) => {
  const d = detectRomanLanguage(text);
  return d.isRomanHindustani && d.lang !== "hi";
};
export const isRomanHindi = (text) => {
  const d = detectRomanLanguage(text);
  return d.isRomanHindustani && d.lang !== "ur";
};
export const isRomanHindustani = (text) => detectRomanLanguage(text).isRomanHindustani;

// ---- phonetic fallback: Devanagari -----------------------------------
const DEVA_CONS = { kh:"ख", gh:"घ", ch:"च", jh:"झ", th:"थ", dh:"ध", ph:"फ", bh:"भ", sh:"श", zh:"झ", ng:"ङ",
  k:"क", g:"ग", j:"ज", t:"त", d:"द", n:"न", p:"प", b:"ब", m:"म", y:"य", r:"र", l:"ल", v:"व", w:"व",
  s:"स", z:"ज़", f:"फ़", q:"क़", h:"ह", c:"क", x:"क्स" };
const DEVA_VOWEL = { aa:{i:"आ",m:"ा"}, ee:{i:"ई",m:"ी"}, oo:{i:"ऊ",m:"ू"}, ai:{i:"ऐ",m:"ै"},
  au:{i:"औ",m:"ौ"}, a:{i:"अ",m:""}, e:{i:"ए",m:"े"}, i:{i:"इ",m:"ि"}, o:{i:"ओ",m:"ो"}, u:{i:"उ",m:"ु"} };
function devanagariWord(w) {
  const s = w.toLowerCase().replace(/[^a-z]/g, "");
  let out = "", i = 0, prevCons = false;
  while (i < s.length) {
    const two = s.slice(i, i + 2);
    if (DEVA_VOWEL[two]) { out += prevCons ? DEVA_VOWEL[two].m : DEVA_VOWEL[two].i; i += 2; prevCons = false; continue; }
    if (DEVA_CONS[two]) {
      // cluster: previous consonant with no vowel yet needs halant
      out += DEVA_CONS[two]; i += 2;
      const next = s.slice(i, i + 2), next1 = s[i];
      if (i < s.length && !DEVA_VOWEL[next] && !DEVA_VOWEL[next1]) out += "्";
      prevCons = true; continue;
    }
    const c = s[i];
    if (DEVA_VOWEL[c]) { out += prevCons ? DEVA_VOWEL[c].m : DEVA_VOWEL[c].i; i++; prevCons = false; continue; }
    if (DEVA_CONS[c]) {
      out += DEVA_CONS[c]; i++;
      const next = s.slice(i, i + 2), next1 = s[i];
      if (i < s.length && !DEVA_VOWEL[next] && !DEVA_VOWEL[next1]) out += "्";
      prevCons = true; continue;
    }
    i++;
  }
  return out || w;
}

// ---- phonetic fallback: Urdu -----------------------------------------
const URDU_CONS = { kh:"کھ", gh:"غ", ch:"چ", jh:"جھ", th:"تھ", dh:"دھ", ph:"پھ", bh:"بھ", sh:"ش", zh:"ژ", rh:"ڑھ",
  k:"ک", g:"گ", j:"ج", t:"ت", d:"د", n:"ن", p:"پ", b:"ب", m:"م", y:"ی", r:"ر", l:"ل", v:"و", w:"و",
  s:"س", z:"ز", f:"ف", q:"ق", h:"ہ", c:"ک", x:"کس" };
const URDU_VOWEL = { aa:"ا", ee:"ی", oo:"و", ai:"ے", au:"و", a:"ا", e:"ے", i:"ی", o:"و", u:"و" };
function urduWord(w) {
  const s = w.toLowerCase().replace(/[^a-z]/g, "");
  let out = "", i = 0;
  while (i < s.length) {
    const two = s.slice(i, i + 2);
    if (i === 0 && two === "aa") { out += "آ"; i += 2; continue; }
    if (URDU_CONS[two]) { out += URDU_CONS[two]; i += 2; continue; }
    if (URDU_VOWEL[two]) { out += URDU_VOWEL[two]; i += 2; continue; }
    const c = s[i];
    if (URDU_CONS[c]) out += URDU_CONS[c];
    else if (URDU_VOWEL[c]) out += (i === 0 && c === "a") ? "ا" : URDU_VOWEL[c];
    i++;
  }
  return out || w;
}

// ---- conversion --------------------------------------------------------
const URDU_DIGITS = "۰۱۲۳۴۵۶۷۸۹", DEVA_DIGITS = "०१२३४५६७८९";
const nativeDigits = (s, lang) => s.replace(/[0-9]/g,
  (d) => (lang === "hi" ? DEVA_DIGITS : URDU_DIGITS)[Number(d)]);

export function convertRoman(text, { lang = "auto" } = {}) {
  const detected = detectRomanLanguage(text);
  const useLang = (lang === "ur" || lang === "hi") ? lang
    : detected.lang === "hi" ? "hi" : "ur"; // ambiguous defaults ur, flagged
  let s = ` ${String(text).trim()} `;
  const unknown = [];
  for (const p of PHRASES) {
    const re = new RegExp(`\\b${p.roman.replace(/[- ]/g, "[- ]")}\\b`, "gi");
    s = s.replace(re, ` ${useLang === "hi" ? p.hi : p.ur} `);
  }
  const out = s.trim().split(/\s+/).map((tok) => {
    const m = tok.match(/^([^A-Za-z0-9]*)([A-Za-z][A-Za-z'-]*|[0-9]+)([^A-Za-z0-9]*)$/);
    if (!m) return tok;
    if (/^[0-9]+$/.test(m[2])) return m[1] + nativeDigits(m[2], useLang) + m[3];
    const hit = WORDS.get(m[2].toLowerCase());
    if (hit) return m[1] + hit[useLang] + m[3];
    unknown.push(m[2]);
    return m[1] + (useLang === "hi" ? devanagariWord(m[2]) : urduWord(m[2])) + m[3];
  }).join(" ").replace(/\s+([,.!?؟،۔])/g, "$1");
  return { text: out, lang: useLang, detected: detected.lang,
    ambiguous: detected.ambiguous && lang === "auto",
    confidence: detected.confidence, urScore: detected.urScore,
    hiScore: detected.hiScore, unknownWords: [...new Set(unknown)],
    draft: true,
    engine: `OpenAnimate dictionary+rules bridge (${WORDS.size} words, original, MIT)` };
}
export const romanToUrdu = (text) => convertRoman(text, { lang: "ur" }).text;
export const romanToHindi = (text) => convertRoman(text, { lang: "hi" }).text;

// ---- reverse (native -> Roman), dictionary-grade -----------------------
const URDU_TO_ROMAN = new Map(), HINDI_TO_ROMAN = new Map();
for (const [roman, v] of WORDS) {
  if (!URDU_TO_ROMAN.has(v.ur)) URDU_TO_ROMAN.set(v.ur, roman);
  if (!HINDI_TO_ROMAN.has(v.hi)) HINDI_TO_ROMAN.set(v.hi, roman);
}
for (const p of PHRASES) {
  if (!URDU_TO_ROMAN.has(p.ur)) URDU_TO_ROMAN.set(p.ur, p.roman);
  if (!HINDI_TO_ROMAN.has(p.hi)) HINDI_TO_ROMAN.set(p.hi, p.roman);
}
function nativeToRoman(text, map) {
  // Punctuation-aware (Step 3): "السلام علیکم، حذیفہ،" must still
  // match the phrase/name entries despite attached ، ؟ ۔
  let s = ` ${String(text).trim()} `;
  for (const [native, roman] of [...map].filter(([n]) => n.includes(" "))
      .sort((a, b) => b[0].length - a[0].length))
    s = s.split(` ${native} `).join(` ${roman} `)
      .split(` ${native}،`).join(` ${roman},`)
      .split(` ${native},`).join(` ${roman},`);
  return s.trim().split(/\s+/).map((t) => {
    const m = t.match(/^([،,۔؟।?!]*)(.*?)([،,۔؟।?!]*)$/);
    if (!m || !m[2]) return t;
    const hit = map.get(m[2]);
    return hit ? m[1] + hit + m[3].replace(/۔/g, ".").replace(/।/g, ".")
      .replace(/،/g, ",") : t;
  }).join(" ");
}
export const urduToRoman = (text) => nativeToRoman(text, URDU_TO_ROMAN);
export const hindiToRoman = (text) => nativeToRoman(text, HINDI_TO_ROMAN);

// ---- check / companion ---------------------------------------------------
export function checkRomanHindustani() {
  const py = venvPython();
  const companion = fs.existsSync(py) &&
    fs.existsSync(path.join(indicCacheDir(), "translate.py"));
  return {
    available: true, companion, dictionaryWords: WORDS.size,
    languages: ["ur", "hi"],
    detail: `Roman Urdu + Roman Hindi bridge: ${WORDS.size}-word shared dictionary + phonetic rules (draft-labelled, auto-detect + --lang ur|hi override)` +
      (companion
        ? "; IndicXlit/IndicTrans2 companion ready (MIT, external)"
        : "; IndicTrans2 companion not installed (optional, MIT, external — HF weights gated when checked 2026-12-21)"),
  };
}
export const checkRomanUrdu = checkRomanHindustani;

// External IndicTrans2 translation (draft-labelled). Throws clear
// error when companion/models absent — never fakes a translation.
export async function translateIndic(text, { from = "en", to = "ur" } = {}) {
  const py = venvPython();
  if (!fs.existsSync(py))
    throw new Error("IndicTrans2 companion not installed (optional external Python venv in ~/.cache/openanimate/indic). Dictionary Roman Urdu/Hindi bridge still works.");
  const script = path.join(indicCacheDir(), "translate.py");
  if (!fs.existsSync(script))
    throw new Error("IndicTrans2 translate.py not set up in companion cache yet.");
  const { stdout } = await run(py, [script, from, to, text], { timeout: 300000 });
  return { text: stdout.trim(), engine: "IndicTrans2 (MIT, external)", draft: true };
}
