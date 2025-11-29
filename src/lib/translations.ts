// Translation dictionaries for all supported languages

export type TranslationKey = 
  | 'home.hero.title'
  | 'home.hero.subtitle'
  | 'home.hero.cta.translator'
  | 'home.hero.cta.interpreter'
  | 'home.hero.cta.dictionary'
  | 'home.stats.signs'
  | 'home.stats.accuracy'
  | 'home.stats.languages'
  | 'home.stats.opensource'
  | 'home.features.title'
  | 'home.features.subtitle'
  | 'home.features.translator.title'
  | 'home.features.translator.desc'
  | 'home.features.interpreter.title'
  | 'home.features.interpreter.desc'
  | 'home.features.dictionary.title'
  | 'home.features.dictionary.desc'
  | 'home.how.title'
  | 'home.how.subtitle'
  | 'home.how.step1.title'
  | 'home.how.step1.desc'
  | 'home.how.step2.title'
  | 'home.how.step2.desc'
  | 'home.how.step3.title'
  | 'home.how.step3.desc'
  | 'home.how.step4.title'
  | 'home.how.step4.desc'
  | 'home.about.title'
  | 'home.about.desc'
  | 'home.tech.title'
  | 'home.tech.subtitle'
  | 'home.cta.title'
  | 'home.cta.subtitle'
  | 'home.cta.translator'
  | 'home.cta.interpreter'
  | 'translator.title'
  | 'translator.subtitle'
  | 'translator.autoSpeak'
  | 'translator.alphabet'
  | 'translator.words'
  | 'translator.numbers'
  | 'translator.start'
  | 'translator.stop'
  | 'translator.output'
  | 'translator.translation'
  | 'translator.upload'
  | 'translator.speak'
  | 'dictionary.title'
  | 'dictionary.subtitle'
  | 'dictionary.alphabets'
  | 'dictionary.numbers'
  | 'dictionary.words'
  | 'dictionary.addNew'
  | 'dictionary.name'
  | 'dictionary.description'
  | 'dictionary.photos'
  | 'dictionary.submit'
  | 'interpreter.title'
  | 'interpreter.subtitle'
  | 'interpreter.start'
  | 'interpreter.stop'
  | 'interpreter.camera'
  | 'interpreter.mic'
  | 'interpreter.conversation'
  | 'model.title'
  | 'model.subtitle'
  | 'model.train'
  | 'model.test'
  | 'model.recognized'
  | 'common.back'
  | 'common.loading'
  | 'common.error'
  | 'common.success';

type Translations = Record<TranslationKey, string>;

const en: Translations = {
  'home.hero.title': 'Bridge Communication with AI‑Powered ISL',
  'home.hero.subtitle': 'Translate, learn, and interpret Indian Sign Language in real time. Built for learners, educators, and inclusive apps.',
  'home.hero.cta.translator': 'Start Translating',
  'home.hero.cta.interpreter': 'Launch Interpreter',
  'home.hero.cta.dictionary': 'Explore Dictionary',
  'home.stats.signs': 'Signs Covered',
  'home.stats.accuracy': 'Realtime Accuracy',
  'home.stats.languages': 'Languages Output',
  'home.stats.opensource': 'Open Source',
  'home.features.title': 'What you can do',
  'home.features.subtitle': 'Three core tools to learn and communicate effectively.',
  'home.features.translator.title': 'Translator',
  'home.features.translator.desc': 'Convert signs to text and speak out in multiple languages.',
  'home.features.interpreter.title': 'Interpreter',
  'home.features.interpreter.desc': 'Use your webcam for real-time hand sign recognition.',
  'home.features.dictionary.title': 'Dictionary',
  'home.features.dictionary.desc': 'Browse alphabets, numbers, and common words with images.',
  'home.how.title': 'How it works',
  'home.how.subtitle': 'Four simple steps to get started.',
  'home.how.step1.title': 'Allow Camera',
  'home.how.step1.desc': 'Enable webcam to capture hand signs safely.',
  'home.how.step2.title': 'Recognize',
  'home.how.step2.desc': 'Our model detects hands and predicts signs.',
  'home.how.step3.title': 'Translate',
  'home.how.step3.desc': 'Get text output with optional speech in your language.',
  'home.how.step4.title': 'Learn',
  'home.how.step4.desc': 'Use the dictionary to practice alphabets, numbers, words.',
  'home.about.title': 'About Indian Sign Language',
  'home.about.desc': 'Indian Sign Language (ISL) is a visual language used by the Deaf community across India. Our goal is to make ISL more accessible—for learners, families, and developers building inclusive experiences.',
  'home.tech.title': 'Technology Stack',
  'home.tech.subtitle': 'Modern web and ML tools power the experience.',
  'home.cta.title': 'Ready to get started?',
  'home.cta.subtitle': 'Try the translator or launch the interpreter to experience real-time ISL.',
  'home.cta.translator': 'Open Translator',
  'home.cta.interpreter': 'Launch Interpreter',
  'translator.title': 'ISL Translator',
  'translator.subtitle': 'Convert text to Indian Sign Language signs or use webcam to convert signs to text',
  'translator.autoSpeak': 'Auto Speak',
  'translator.alphabet': 'Alphabet Mode',
  'translator.words': 'Words Mode',
  'translator.numbers': 'Numbers Mode',
  'translator.start': 'Start',
  'translator.stop': 'Stop',
  'translator.output': 'Output',
  'translator.translation': 'Translation',
  'translator.upload': 'Upload Image',
  'translator.speak': 'Speak',
  'dictionary.title': 'ISL Dictionary',
  'dictionary.subtitle': 'Explore and learn Indian Sign Language alphabets, numbers, and words',
  'dictionary.alphabets': 'Alphabets',
  'dictionary.numbers': 'Numbers',
  'dictionary.words': 'Words',
  'dictionary.addNew': 'Add a new word',
  'dictionary.name': 'Word Name',
  'dictionary.description': 'Description',
  'dictionary.photos': 'Photos',
  'dictionary.submit': 'Submit',
  'interpreter.title': 'ISL Interpreter',
  'interpreter.subtitle': 'Real-time sign recognition with AI',
  'interpreter.start': 'Start Session',
  'interpreter.stop': 'Stop Session',
  'interpreter.camera': 'Camera',
  'interpreter.mic': 'Microphone',
  'interpreter.conversation': 'Conversation History',
  'model.title': 'Model Management',
  'model.subtitle': 'Train and test your ISL recognition model',
  'model.train': 'Train Model',
  'model.test': 'Test Prediction',
  'model.recognized': 'Recognized Classes',
  'common.back': 'Back',
  'common.loading': 'Loading...',
  'common.error': 'Error',
  'common.success': 'Success',
};

const hi: Translations = {
  'home.hero.title': 'AI-संचालित ISL के साथ संचार को जोड़ें',
  'home.hero.subtitle': 'भारतीय सांकेतिक भाषा को वास्तविक समय में अनुवाद करें, सीखें और व्याख्या करें। शिक्षार्थियों, शिक्षकों और समावेशी ऐप्स के लिए बनाया गया।',
  'home.hero.cta.translator': 'अनुवाद शुरू करें',
  'home.hero.cta.interpreter': 'दुभाषिया लॉन्च करें',
  'home.hero.cta.dictionary': 'शब्दकोश देखें',
  'home.stats.signs': 'संकेत कवर किए गए',
  'home.stats.accuracy': 'वास्तविक समय सटीकता',
  'home.stats.languages': 'भाषाएँ आउटपुट',
  'home.stats.opensource': 'ओपन सोर्स',
  'home.features.title': 'आप क्या कर सकते हैं',
  'home.features.subtitle': 'प्रभावी ढंग से सीखने और संवाद करने के लिए तीन मुख्य उपकरण।',
  'home.features.translator.title': 'अनुवादक',
  'home.features.translator.desc': 'संकेतों को टेक्स्ट में बदलें और कई भाषाओं में बोलें।',
  'home.features.interpreter.title': 'दुभाषिया',
  'home.features.interpreter.desc': 'वास्तविक समय हाथ के संकेत पहचान के लिए अपना वेबकैम उपयोग करें।',
  'home.features.dictionary.title': 'शब्दकोश',
  'home.features.dictionary.desc': 'छवियों के साथ अक्षर, संख्याएं और सामान्य शब्द ब्राउज़ करें।',
  'home.how.title': 'यह कैसे काम करता है',
  'home.how.subtitle': 'शुरू करने के लिए चार सरल कदम।',
  'home.how.step1.title': 'कैमरा की अनुमति दें',
  'home.how.step1.desc': 'हाथ के संकेतों को सुरक्षित रूप से कैप्चर करने के लिए वेबकैम सक्षम करें।',
  'home.how.step2.title': 'पहचानें',
  'home.how.step2.desc': 'हमारा मॉडल हाथों का पता लगाता है और संकेतों की भविष्यवाणी करता है।',
  'home.how.step3.title': 'अनुवाद करें',
  'home.how.step3.desc': 'अपनी भाषा में वैकल्पिक भाषण के साथ टेक्स्ट आउटपुट प्राप्त करें।',
  'home.how.step4.title': 'सीखें',
  'home.how.step4.desc': 'अक्षर, संख्या, शब्दों का अभ्यास करने के लिए शब्दकोश का उपयोग करें।',
  'home.about.title': 'भारतीय सांकेतिक भाषा के बारे में',
  'home.about.desc': 'भारतीय सांकेतिक भाषा (ISL) एक दृश्य भाषा है जिसका उपयोग भारत भर में बधिर समुदाय द्वारा किया जाता है। हमारा लक्ष्य ISL को अधिक सुलभ बनाना है—शिक्षार्थियों, परिवारों और समावेशी अनुभव बनाने वाले डेवलपर्स के लिए।',
  'home.tech.title': 'प्रौद्योगिकी स्टैक',
  'home.tech.subtitle': 'आधुनिक वेब और ML उपकरण अनुभव को शक्ति प्रदान करते हैं।',
  'home.cta.title': 'शुरू करने के लिए तैयार हैं?',
  'home.cta.subtitle': 'वास्तविक समय ISL का अनुभव करने के लिए अनुवादक आज़माएं या दुभाषिया लॉन्च करें।',
  'home.cta.translator': 'अनुवादक खोलें',
  'home.cta.interpreter': 'दुभाषिया लॉन्च करें',
  'translator.title': 'ISL अनुवादक',
  'translator.subtitle': 'टेक्स्ट को भारतीय सांकेतिक भाषा संकेतों में बदलें या संकेतों को टेक्स्ट में बदलने के लिए वेबकैम का उपयोग करें',
  'translator.autoSpeak': 'ऑटो बोलें',
  'translator.alphabet': 'अक्षर मोड',
  'translator.words': 'शब्द मोड',
  'translator.numbers': 'संख्या मोड',
  'translator.start': 'शुरू करें',
  'translator.stop': 'रोकें',
  'translator.output': 'आउटपुट',
  'translator.translation': 'अनुवाद',
  'translator.upload': 'छवि अपलोड करें',
  'translator.speak': 'बोलें',
  'dictionary.title': 'ISL शब्दकोश',
  'dictionary.subtitle': 'भारतीय सांकेतिक भाषा अक्षर, संख्याएं और शब्द खोजें और सीखें',
  'dictionary.alphabets': 'अक्षर',
  'dictionary.numbers': 'संख्याएं',
  'dictionary.words': 'शब्द',
  'dictionary.addNew': 'नया शब्द जोड़ें',
  'dictionary.name': 'शब्द का नाम',
  'dictionary.description': 'विवरण',
  'dictionary.photos': 'फोटो',
  'dictionary.submit': 'जमा करें',
  'interpreter.title': 'ISL दुभाषिया',
  'interpreter.subtitle': 'AI के साथ वास्तविक समय संकेत पहचान',
  'interpreter.start': 'सत्र शुरू करें',
  'interpreter.stop': 'सत्र रोकें',
  'interpreter.camera': 'कैमरा',
  'interpreter.mic': 'माइक्रोफोन',
  'interpreter.conversation': 'बातचीत इतिहास',
  'model.title': 'मॉडल प्रबंधन',
  'model.subtitle': 'अपने ISL पहचान मॉडल को प्रशिक्षित और परीक्षण करें',
  'model.train': 'मॉडल प्रशिक्षित करें',
  'model.test': 'भविष्यवाणी परीक्षण करें',
  'model.recognized': 'मान्यता प्राप्त वर्ग',
  'common.back': 'वापस',
  'common.loading': 'लोड हो रहा है...',
  'common.error': 'त्रुटि',
  'common.success': 'सफलता',
};

const ta: Translations = {
  'home.hero.title': 'AI-இயக்கப்படும் ISL உடன் தொடர்புகளை இணைக்கவும்',
  'home.hero.subtitle': 'இந்திய சைகை மொழியை நேரடியாக மொழிபெயர்க்கவும், கற்கவும், விளக்கவும். கற்பவர்கள், ஆசிரியர்கள் மற்றும் உள்ளடக்கிய பயன்பாடுகளுக்காக உருவாக்கப்பட்டது.',
  'home.hero.cta.translator': 'மொழிபெயர்ப்பைத் தொடங்கவும்',
  'home.hero.cta.interpreter': 'மொழிபெயர்ப்பாளரை தொடங்கவும்',
  'home.hero.cta.dictionary': 'அகராதியை ஆராயவும்',
  'home.stats.signs': 'சைகைகள் உள்ளடக்கப்பட்டது',
  'home.stats.accuracy': 'நேரடி துல்லியம்',
  'home.stats.languages': 'மொழிகள் வெளியீடு',
  'home.stats.opensource': 'திறந்த மூலம்',
  'home.features.title': 'நீங்கள் என்ன செய்யலாம்',
  'home.features.subtitle': 'திறம்பட கற்கவும் தொடர்பு கொள்ளவும் மூன்று முக்கிய கருவிகள்.',
  'home.features.translator.title': 'மொழிபெயர்ப்பாளர்',
  'home.features.translator.desc': 'சைகைகளை உரையாக மாற்றி பல மொழிகளில் பேசவும்.',
  'home.features.interpreter.title': 'விளக்குபவர்',
  'home.features.interpreter.desc': 'நேரடி கை சைகை அடையாளத்திற்கு உங்கள் வெப்காமைப் பயன்படுத்தவும்.',
  'home.features.dictionary.title': 'அகராதி',
  'home.features.dictionary.desc': 'படங்களுடன் எழுத்துக்கள், எண்கள் மற்றும் பொதுவான சொற்களை உலாவவும்.',
  'home.how.title': 'இது எவ்வாறு செயல்படுகிறது',
  'home.how.subtitle': 'தொடங்க நான்கு எளிய படிகள்.',
  'home.how.step1.title': 'கேமராவை அனுமதிக்கவும்',
  'home.how.step1.desc': 'கை சைகைகளை பாதுகாப்பாக கைப்பற்ற வெப்காமை இயக்கவும்.',
  'home.how.step2.title': 'அடையாளம் காணவும்',
  'home.how.step2.desc': 'எங்கள் மாதிரி கைகளைக் கண்டறிந்து சைகைகளை கணிக்கிறது.',
  'home.how.step3.title': 'மொழிபெயர்க்கவும்',
  'home.how.step3.desc': 'உங்கள் மொழியில் விருப்ப பேச்சுடன் உரை வெளியீட்டைப் பெறவும்.',
  'home.how.step4.title': 'கற்றல்',
  'home.how.step4.desc': 'எழுத்துக்கள், எண்கள், சொற்களை பயிற்சி செய்ய அகராதியைப் பயன்படுத்தவும்.',
  'home.about.title': 'இந்திய சைகை மொழி பற்றி',
  'home.about.desc': 'இந்திய சைகை மொழி (ISL) என்பது இந்தியா முழுவதும் காது கேளாத சமூகத்தால் பயன்படுத்தப்படும் ஒரு காட்சி மொழியாகும். ISL ஐ மேலும் அணுகக்கூடியதாக்குவதே எங்கள் குறிக்கோள்—கற்பவர்கள், குடும்பங்கள் மற்றும் உள்ளடக்கிய அனுபவங்களை உருவாக்கும் உருவாக்குநர்களுக்காக.',
  'home.tech.title': 'தொழில்நுட்ப அடுக்கு',
  'home.tech.subtitle': 'நவீன வலை மற்றும் ML கருவிகள் அனுபவத்திற்கு சக்தி அளிக்கின்றன.',
  'home.cta.title': 'தொடங்க தயாரா?',
  'home.cta.subtitle': 'நேரடி ISL ஐ அனுபவிக்க மொழிபெயர்ப்பாளரை முயற்சிக்கவும் அல்லது விளக்குபவரைத் தொடங்கவும்.',
  'home.cta.translator': 'மொழிபெயர்ப்பாளரைத் திறக்கவும்',
  'home.cta.interpreter': 'விளக்குபவரைத் தொடங்கவும்',
  'translator.title': 'ISL மொழிபெயர்ப்பாளர்',
  'translator.subtitle': 'உரையை இந்திய சைகை மொழி சைகைகளாக மாற்றவும் அல்லது சைகைகளை உரையாக மாற்ற வெப்காம் பயன்படுத்தவும்',
  'translator.autoSpeak': 'தானாக பேசு',
  'translator.alphabet': 'எழுத்து முறை',
  'translator.words': 'சொற்கள் முறை',
  'translator.numbers': 'எண்கள் முறை',
  'translator.start': 'தொடங்கு',
  'translator.stop': 'நிறுத்து',
  'translator.output': 'வெளியீடு',
  'translator.translation': 'மொழிபெயர்ப்பு',
  'translator.upload': 'படத்தைப் பதிவேற்று',
  'translator.speak': 'பேசு',
  'dictionary.title': 'ISL அகராதி',
  'dictionary.subtitle': 'இந்திய சைகை மொழி எழுத்துக்கள், எண்கள் மற்றும் சொற்களை ஆராயவும் கற்கவும்',
  'dictionary.alphabets': 'எழுத்துக்கள்',
  'dictionary.numbers': 'எண்கள்',
  'dictionary.words': 'சொற்கள்',
  'dictionary.addNew': 'புதிய சொல்லைச் சேர்க்கவும்',
  'dictionary.name': 'சொல் பெயர்',
  'dictionary.description': 'விளக்கம்',
  'dictionary.photos': 'புகைப்படங்கள்',
  'dictionary.submit': 'சமர்ப்பிக்கவும்',
  'interpreter.title': 'ISL விளக்குபவர்',
  'interpreter.subtitle': 'AI உடன் நேரடி சைகை அடையாளம்',
  'interpreter.start': 'அமர்வைத் தொடங்கவும்',
  'interpreter.stop': 'அமர்வை நிறுத்தவும்',
  'interpreter.camera': 'கேமரா',
  'interpreter.mic': 'மைக்ரோஃபோன்',
  'interpreter.conversation': 'உரையாடல் வரலாறு',
  'model.title': 'மாதிரி நிர்வாகம்',
  'model.subtitle': 'உங்கள் ISL அடையாள மாதிரியைப் பயிற்றுவிக்கவும் சோதிக்கவும்',
  'model.train': 'மாதிரியைப் பயிற்றுவி',
  'model.test': 'கணிப்பை சோதிக்கவும்',
  'model.recognized': 'அங்கீகரிக்கப்பட்ட வகுப்புகள்',
  'common.back': 'பின்செல்',
  'common.loading': 'ஏற்றுகிறது...',
  'common.error': 'பிழை',
  'common.success': 'வெற்றி',
};

// Add more language translations here (keeping it shorter for now)
const translationMap: Record<string, Translations> = {
  en,
  hi,
  ta,
  // For other languages, fall back to English for now
  kn: en,
  te: en,
  ml: en,
  bn: en,
  mr: en,
  gu: en,
  pa: en,
};

export function getTranslation(langCode: string, key: TranslationKey): string {
  const translations = translationMap[langCode] || translationMap.en;
  return translations[key] || translationMap.en[key] || key;
}

export function useTranslation(langCode: string) {
  return {
    t: (key: TranslationKey) => getTranslation(langCode, key),
  };
}
