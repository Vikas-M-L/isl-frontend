'use client';

type Mode = 'numbers' | 'words';

export const LANGUAGES = [
  { code: 'en', name: 'English', icon: '🇬🇧' },
  { code: 'hi', name: 'Hindi', icon: '🇮🇳' },
  { code: 'kn', name: 'Kannada', icon: '🇮🇳' },
  { code: 'ta', name: 'Tamil', icon: '🇮🇳' },
  { code: 'te', name: 'Telugu', icon: '🇮🇳' },
  { code: 'ml', name: 'Malayalam', icon: '🇮🇳' },
  { code: 'bn', name: 'Bengali', icon: '🇧🇩' },
  { code: 'mr', name: 'Marathi', icon: '🇮🇳' },
  { code: 'gu', name: 'Gujarati', icon: '🇮🇳' },
  { code: 'pa', name: 'Punjabi', icon: '🇮🇳' },
];

const NUMBER_WORDS: Record<string, string[]> = {
  en: ['zero','one','two','three','four','five','six','seven','eight','nine'],
  hi: ['शून्य','एक','दो','तीन','चार','पाँच','छह','सात','आठ','नौ'],
  kn: ['ಶೂನ್ಯ','ಒಂದು','ಎರಡು','ಮೂರು','ನಾಲ್ಕು','ಐದು','ಆರು','ಏಳು','ಎಂಟು','ಒಂಬತ್ತು'],
  ta: ['பூஜ்ஜியம்','ஒன்று','இரண்டு','மூன்று','நான்கு','ஐந்து','ஆறு','ஏழு','எட்டு','ஒன்பது'],
  te: ['సున్నా','ఒకటి','రెండు','మూడు','నాలుగు','ఐదు','ఆరు','ఏడు','ఎనిమిది','తొమ్మిది'],
  ml: ['പൂജ്യം','ഒരു','രണ്ട്','മൂന്ന്','നാല്','അഞ്ച്','ആറ്','ഏഴ്','എട്ട്','ഒന്‍പത്'],
  bn: ['শূন্য','এক','দুই','তিন','চার','পাঁচ','ছয়','সাত','আট','নয়'],
  mr: ['शून्य','एक','दोन','तीन','चार','पाच','सहा','सात','आठ','नऊ'],
  gu: ['શૂન્ય','એક','બે','ત્રણ','ચાર','પાંચ','છ','સાત','આઠ','નવ'],
  pa: ['ਸਿਫ਼ਰ','ਇੱਕ','ਦੋ','ਤਿੰਨ','ਚਾਰ','ਪੰਜ','ਛੇ','ਸੱਤ','ਅੱਠ','ਨੌਂ'],
};

const WORDS: Record<string, Record<string,string>> = {
  en: {
    'Hello': 'Hello','Yes':'Yes','No':'No','Thank You':'Thank You','Help':'Help','Doctor':'Doctor','Work':'Work','Sorry':'Sorry','Stop':'Stop','Please':'Please','You':'You','Today':'Today'
  },
  hi: {
    'Hello':'नमस्ते','Yes':'हाँ','No':'नहीं','Thank You':'धन्यवाद','Help':'मदद','Doctor':'डॉक्टर','Work':'काम','Sorry':'माफ़ कीजिए','Stop':'रुको','Please':'कृपया','You':'तुम','Today':'आज'
  },
  kn: {
    'Hello':'ನಮಸ್ಕಾರ','Yes':'ಹೌದು','No':'ಇಲ್ಲ','Thank You':'ಧನ್ಯವಾದ','Help':'ಸಹಾಯ','Doctor':'ವೈದ್ಯ','Work':'ಕೆಲಸ','Sorry':'ಕ್ಷಮಿಸಿ','Stop':'ನಿಲ್ಲಿಸಿ','Please':'ದಯವಿಟ್ಟು','You':'ನೀನು','Today':'ಇಂದು'
  },
  ta: {
    'Hello':'வணக்கம்','Yes':'ஆம்','No':'இல்லை','Thank You':'நன்றி','Help':'உதவி','Doctor':'மருத்துவர்','Work':'வேலை','Sorry':'மன்னிக்கவும்','Stop':'நிறுத்து','Please':'தயவு செய்து','You':'நீ','Today':'இன்று'
  },
  te: {
    'Hello':'నమస్కారం','Yes':'అవును','No':'కాదు','Thank You':'ధన్యవాదాలు','Help':'సహాయం','Doctor':'డాక్టర్','Work':'పని','Sorry':'క్షమించండి','Stop':'ఆపు','Please':'దయచేసి','You':'నువ్వు','Today':'ఈ రోజు'
  },
  ml: {
    'Hello':'നമസ്കാരം','Yes':'അതെ','No':'ഇല്ല','Thank You':'നന്ദി','Help':'സഹായം','Doctor':'ഡോക്ടർ','Work':'ജോലി','Sorry':'ക്ഷമിക്കണം','Stop':'നിർത്തുക','Please':'ദയവായി','You':'നീ','Today':'ഇന്ന്'
  },
  bn: {
    'Hello':'নমস্কার','Yes':'হ্যাঁ','No':'না','Thank You':'ধন্যবাদ','Help':'সাহায্য','Doctor':'ডাক্তার','Work':'কাজ','Sorry':'দুঃখিত','Stop':'থামুন','Please':'দয়া করে','You':'তুমি','Today':'আজ'
  },
  mr: {
    'Hello':'नमस्कार','Yes':'होय','No':'नाही','Thank You':'धन्यवाद','Help':'मदत','Doctor':'डॉक्टर','Work':'काम','Sorry':'माफ करा','Stop':'थांबा','Please':'कृपया','You':'तू','Today':'आज'
  },
  gu: {
    'Hello':'નમસ્તે','Yes':'હા','No':'ના','Thank You':'આભાર','Help':'મદદ','Doctor':'ડોક્ટર','Work':'કામ','Sorry':'માફ કરશો','Stop':'બંધ કરો','Please':'કૃપા કરીને','You':'તમે','Today':'આજે'
  },
  pa: {
    'Hello':'ਸਤ ਸ੍ਰੀ ਅਕਾਲ','Yes':'ਹਾਂ','No':'ਨਹੀਂ','Thank You':'ਧੰਨਵਾਦ','Help':'ਮਦਦ','Doctor':'ਡਾਕਟਰ','Work':'ਕੰਮ','Sorry':'ਮਾਫ਼ ਕਰੋ','Stop':'ਰੋਕੋ','Please':'ਕਿਰਪਾ ਕਰਕੇ','You':'ਤੂੰ','Today':'ਅੱਜ'
  },
};

export function translateNumbersText(input: string, lang: string): string {
  const dict = NUMBER_WORDS[lang] ?? NUMBER_WORDS.en;
  const out: string[] = [];
  for (const ch of input) {
    if (/[0-9]/.test(ch)) out.push(dict[parseInt(ch, 10)]);
    else if (ch.trim() === '') out.push(' ');
    else out.push(ch);
  }
  return out.join('').replace(/\s+/g, ' ').trim();
}

export function translateWordsText(input: string, lang: string): string {
  const dict = WORDS[lang] ?? WORDS.en;
  const tokens = input.trim().split(/\s+/).filter(Boolean);
  const mapped = tokens.map((t) => dict[t] ?? t);
  return mapped.join(' ');
}

export function translateForMode(input: string, mode: Mode, lang: string): string {
  if (!input.trim()) return '';
  if (mode === 'numbers') return translateNumbersText(input, lang);
  return translateWordsText(input, lang);
}
