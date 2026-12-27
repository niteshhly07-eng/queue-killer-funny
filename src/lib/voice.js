// Authentic Pure Bhopali Indian Aunty Voice Engine
// Uses exact Devanagari Bhopali scripts for every built-in roast so Lekha (hi_IN) sounds 100% desi & expressive!

let voiceMuted = false
let cachedVoices = []
let currentAudio = null

export function setVoiceMuted(val) {
  voiceMuted = val
  if (val) stopSpeaking()
}

export function isVoiceSupported() {
  return typeof window !== 'undefined' && ('speechSynthesis' in window || typeof Audio !== 'undefined')
}

export function stopSpeaking() {
  if (currentAudio) {
    try {
      currentAudio.pause()
      currentAudio.currentTime = 0
      if (currentAudio._blobUrl) URL.revokeObjectURL(currentAudio._blobUrl)
    } catch {
      // ignore
    }
    currentAudio = null
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel()
    } catch {
      // ignore
    }
  }
}

export function getLoadedVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return []
  const live = window.speechSynthesis.getVoices() || []
  if (live.length) cachedVoices = live
  return cachedVoices
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  getLoadedVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices() || []
  }
}

// Exact Pure Bhopali Devanagari spoken scripts keyed by unique substring of each visible roast!
// (Visible website text stays untouched — only Aunty's spoken voice uses pure Devanagari Bhopali!)
const PURE_BHOPALI_SCRIPTS = [
  {
    match: 'aaj kaunsa bahana laaye ho',
    say: 'क्या मियां... आज कौनसा बहाना लाए हो? दोस्त आ रहा है, या दो मिनट में क्लास है?',
  },
  // MILD
  {
    match: 'exam ke din kaiku late',
    say: 'अरे मियां, इत्ती जल्दी में हो, तो इम्तिहान के दिन काइकू लेट आते हो? पहले लाइन में लगो!',
  },
  {
    match: 'dimaag thanda hoga',
    say: 'चाय पी लो भाई जान, दिमाग ठंडा होगा। तुम्हारी अटेंडेंस देख के, अपुन को टेंशन हो गई!',
  },
  {
    match: 'bhanja bhi 2019 se',
    say: 'दोस्त आ रहा है? हां मियां... मेरा भांजा भी दो हज़ार उन्नीस से आ रहा है! अपना टोकन दिखाओ!',
  },
  {
    match: 'plate seedhi pakdo',
    say: 'एक्स्ट्रा चटनी मिलेगी मियां, पहले प्लेट सीधी पकड़ो। रोज़ गिरे पकोड़े देख के रोना आता है!',
  },
  {
    match: 'poha garam hai miya',
    say: 'पोहा एकदम गरम है मियां, तुम्हारे जोक से भी ज़्यादा। चलो, लाइन आगे बढ़ाओ!',
  },
  {
    match: 'instagram story ho',
    say: 'डाइट पे हो? तो समोसे को ऐसाइच काइकू घूर रे हो, जैसे पुरानी याद की फोटो हो?',
  },
  // SPICY
  {
    match: '40 min reels dekh ra',
    say: 'ओये हीरो! बस दो मिनट में क्लास है... कल भी यही बोला था, फिर कैंटीन में चालीस मिनट रील देख रा था!',
  },
  {
    match: 'sbi bank lag ri',
    say: 'उधार? मेरी शक्ल बैंक लग री क्या मियां? पंद्रह रुपये के समोसे के लिए, उधार खाता खोलूं क्या?',
  },
  {
    match: 'attitude aur assignment dono',
    say: 'समोसा ठंडा है? भिया, तुम्हारा ऐटीट्यूड और असाइनमेंट... दोनों इससे ज़्यादा ठंडे हैं!',
  },
  {
    match: 'radar aur ladle dono',
    say: 'लाइन में घुसने की कोशिश मत कर मियां! मेरे पास आंखें ही नी, रडार और कलछी दोनों हैं!',
  },
  {
    match: 'shaadi ka card bhejte ho',
    say: 'तुम लोग एक बजे एक संग काइकू आ जाते हो? व्हॉट्सऐप पे शादी का कार्ड भेजते हो क्या?',
  },
  {
    match: 'ambani ban ke demand',
    say: 'एक्स्ट्रा चटनी चाहिए? पहले कैंटीन में पंद्रह रुपये खर्च करो... फिर अंबानी बन के डिमांड रखना!',
  },
  // EXTRA SPICY
  {
    match: 'dean ke office launch',
    say: 'सुन भिया! चप्पल मिसाइल तैयार है! एक बार और दोस्त आ रहा है बोला, तो सीधा डीन के ऑफिस लॉन्च कर दूंगी!',
  },
  {
    match: 'ladle ka live demo',
    say: 'समोसा चाहिए, या मेरी कलछी का लाइव डेमो? पेज रिफ्रेश करने से भूख नी जाती मियां, लाइन में लग!',
  },
  {
    match: 'zuckerberg ke chacha',
    say: 'ओये ज़करबर्ग के चाचा! वेबसाइट बना दी, पर टोकन छोड़ दिया? अब बैठ और कोड चाट!',
  },
  {
    match: 'chauthi bhasha meri hawai chappal',
    say: 'तीन भाषाओं में बोल चुकी हूं मियां... नो, नहीं, ना! अब चौथी भाषा, मेरी हवाई चप्पल बोलेगी!',
  },
  {
    match: 'upsc ka paper ho',
    say: 'इत्ती देर से मेन्यू को ऐसे घूर रा, जैसे यू पी एस सी का पेपर हो! जो गरम है वो ले और निकल... वरना तेल में फोन फ्राई कर दूंगी!',
  },
  {
    match: 'future scan kar liya',
    say: 'आंटी ने तेरा भविष्य देख लिया मियां... शून्य समोसे, एक मायूसी, दो कटिंग चाय, और एक झकास डांट!',
  },
  // KEYWORD ROASTS
  {
    match: 'bhains ufo se utarne',
    say: 'मेरा दोस्त आ रहा है! हां, और मेरे पड़ोसी की भैंस उड़नतश्तरी से उतरने वाली है! एक इंसान, एक स्पॉट!',
  },
  {
    match: 'gpay ni chal ra',
    say: 'एक्स्ट्रा चटनी मांगते वक्त मुंह मीठा, और बिल देते वक्त... आंटी जी-पे नी चल रा। चल हट!',
  },
  {
    match: '12:59 pe samose ki queue',
    say: 'क्लास दो मिनट में है? पढ़ाई की इत्ती चिंता होती, तो एक बजे समोसे की लाइन में दौड़ काइकू लगा रा होता?',
  },
  {
    match: 'laxmi chit fund',
    say: 'उधार? यहां कैंटीन है मियां, लक्ष्मी चिट फंड नी! सीधा पंद्रह रुपये निकाल, वरना बर्तन धोने रख लूंगी!',
  },
  {
    match: 'gym bro ban ke ghoomna',
    say: 'डाइट पे हो? पहले मुंह से समोसे की खुशबू हटा, फिर जिम वाला उस्ताद बन के घूमना!',
  },
  {
    match: 'coding skills aur love life',
    say: 'समोसा ठंडा है? तुम्हारी कोडिंग और लव लाइफ... दोनों से ज़्यादा गरम है ये मियां!',
  },
  {
    match: 'oye nitesh',
    say: 'ओये नितेश! एफ पांच बटन को थोड़ा आराम दे भिया, पेज लोड होने से पहले ही खा जाएगा क्या?',
  },
  {
    match: 'shishu miya',
    say: 'शिशु मियां, गिनती अच्छी करता है... पर समोसा तो तभी मिलेगा, जब टोकन बजेगा!',
  },
  {
    match: 'pastel aesthetic mein fry',
    say: 'करण भिया! संतरी ही रखना समोसे का रंग, हल्के-फुल्के रंग में फ्राई नी होता!',
  },
  {
    match: 'suhani bitiya',
    say: 'सुहानी बिटिया, बस दो मिनट जजेज़ को बोला करो... मेरा तवा तो दो मिनट में ठंडा पड़ जाता है!',
  },
  {
    match: 'samosa stock crash kar dungi',
    say: 'क्या बोलता पब्लिक! जज साहब, दस में से दस दे दो, वरना समोसे का भाव गिरा दूंगी! और एक्स्ट्रा अदरक वाली चाय पक्की है!',
  },
  {
    match: 'samosa kabhi dhokha ni deta',
    say: 'प्यार बाद में मियां, पहले पेट! एक्स तो चला गया, समोसा कभी धोखा नी देता... बस मुंह जलाता है!',
  },
]

const HINDI_WORDS = {
  miya: 'मियां', miyaan: 'मियां', bhiya: 'भिया', bhaiya: 'भैया', bhai: 'भाई',
  jaan: 'जान', kaiku: 'काइकू', apun: 'अपुन', aisaich: 'ऐसाइच', jhakaas: 'झकास',
  kidhar: 'किधर', jaare: 'जा रे', baawa: 'बावा', baba: 'बाबा', oye: 'ओये',
  arre: 'अरे', ni: 'नी', nahi: 'नहीं', na: 'ना', haan: 'हां', sun: 'सुन',
  suno: 'सुनो', kya: 'क्या', bolta: 'बोलता', public: 'पब्लिक', scene: 'सीन',
  poora: 'पूरा', fokat: 'फोकट', itti: 'इत्ती', itte: 'इत्ते', bhopal: 'भोपाल',
  bhopali: 'भोपाली', bhojtal: 'भोजताल', aunty: 'आंटी',
  samosa: 'समोसा', samose: 'समोसे', chai: 'चाय', poha: 'पोहा', pohe: 'पोहे',
  chutney: 'चटनी', maggi: 'मैगी', vada: 'वड़ा', pav: 'पाव', dosa: 'डोसा',
  chappal: 'चप्पल', tawa: 'तवा', garam: 'गरम', thanda: 'ठंडा', extra: 'एक्स्ट्रा',
  udhar: 'उधार', paisa: 'पैसा', bill: 'बिल', canteen: 'कैंटीन', bhookh: 'भूख',
  pet: 'पेट', dost: 'दोस्त', class: 'क्लास', exam: 'इम्तिहान', line: 'लाइन',
  token: 'टोकन', ek: 'एक', do: 'दो', min: 'मिनट', aaj: 'आज', kal: 'कल',
  hai: 'है', hain: 'हैं', ho: 'हो', hoon: 'हूं', tha: 'था', thi: 'थी',
  raha: 'रहा', rahi: 'रही', rahe: 'रहे', ra: 'रा', re: 'रे', ri: 'री',
  mein: 'में', se: 'से', ko: 'को', ka: 'का', ki: 'की', ke: 'के', pe: 'पे',
  aur: 'और', toh: 'तो', bhi: 'भी', hi: 'ही', kar: 'कर', karo: 'करो',
  mat: 'मत', de: 'दे', le: 'ले', lo: 'लो', ja: 'जा', aa: 'आ', khaa: 'खा',
  kha: 'खा', pee: 'पी', bol: 'बोल', dekh: 'देख', nitesh: 'नितेश', shishu: 'शिशु',
  karan: 'करण', suhani: 'सुहानी', judge: 'जज', judges: 'जजेज़',
}

export function hinglishToHindiScript(text = '') {
  const lower = text.toLowerCase()
  const exact = PURE_BHOPALI_SCRIPTS.find((item) => lower.includes(item.match))
  if (exact) return exact.say

  const cleaned = text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
    .replace(/[“”"]/g, '')
    .replace(/₹\s*(\d+)/g, '$1 रुपये')
    .replace(/(\d+)\s*min\b/gi, '$1 मिनट')
    .replace(/\s+/g, ' ')
    .trim()

  return cleaned
    .split(/(\s+|[,!?;:.…—–()]+)/)
    .map((tok) => {
      if (!tok || /^(\s+|[,!?;:.…—–()]+)$/.test(tok)) return tok
      return HINDI_WORDS[tok.toLowerCase()] || tok
    })
    .join('')
}

function normLang(lang = '') {
  return lang.replace('_', '-').toLowerCase()
}

export function pickHindiAuntyVoice(customVoiceName = '') {
  const voices = getLoadedVoices()
  if (!voices.length) return { voice: null, isHindi: false }

  if (customVoiceName) {
    const found = voices.find((v) => v.name === customVoiceName)
    if (found) {
      return {
        voice: found,
        isHindi: normLang(found.lang).startsWith('hi') || found.name.toLowerCase().includes('lekha'),
      }
    }
  }

  // Strictly lock Lekha (hi_IN) first!
  const lekha = voices.find((v) => v.name.toLowerCase().includes('lekha'))
  if (lekha) return { voice: lekha, isHindi: true }

  const hiVoices = voices.filter((v) => normLang(v.lang).startsWith('hi'))
  if (hiVoices.length) {
    const preferredHi = hiVoices.find((v) =>
      ['google हिन्दी', 'swara', 'kavya', 'kalpana', 'neerja', 'heera', 'veena'].some((n) =>
        v.name.toLowerCase().includes(n),
      ),
    )
    return { voice: preferredHi || hiVoices[0], isHindi: true }
  }

  const enIn = voices.filter((v) => normLang(v.lang) === 'en-in')
  if (enIn.length) return { voice: enIn[0], isHindi: false }

  const fallback = voices.find((v) => normLang(v.lang).startsWith('en')) || voices[0]
  return { voice: fallback, isHindi: false }
}

export function getAvailablePreferredVoices() {
  const voices = getLoadedVoices()
  const indian = voices.filter(
    (v) =>
      normLang(v.lang).startsWith('hi') ||
      normLang(v.lang) === 'en-in' ||
      v.name.toLowerCase().includes('lekha'),
  )
  return indian.length ? indian : voices.slice(0, 8)
}

function speakWithBrowser(text, spice, { voiceName, onStart, onEnd }) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd && onEnd()
    return { started: false, voiceLabel: '' }
  }

  const { voice, isHindi } = pickHindiAuntyVoice(voiceName)
  const spokenText = isHindi
    ? hinglishToHindiScript(text)
    : text
        .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
        .replace(/[“”"]/g, '')
        .replace(/₹\s*(\d+)/g, '$1 rupees')
        .replace(/\s+/g, ' ')
        .trim()

  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(spokenText)
    if (voice) {
      utter.voice = voice
      utter.lang = normLang(voice.lang)
    } else {
      utter.lang = 'hi-IN'
    }

    // Authentic Bhopali Aunty cadence & sass!
    if (spice === 'extra') {
      utter.rate = isHindi ? 1.1 : 1.14
      utter.pitch = 1.22
    } else if (spice === 'spicy') {
      utter.rate = isHindi ? 0.98 : 1.02
      utter.pitch = 1.12
    } else {
      utter.rate = 0.89
      utter.pitch = 1.04
    }
    utter.volume = 1

    utter.onstart = () => onStart && onStart()
    utter.onend = () => onEnd && onEnd()
    utter.onerror = () => onEnd && onEnd()

    window.speechSynthesis.speak(utter)
    return {
      started: true,
      isHindi,
      voiceLabel: voice ? `${voice.name} (${voice.lang})` : 'Lekha (hi-IN)',
    }
  } catch {
    onEnd && onEnd()
    return { started: false, voiceLabel: '' }
  }
}

export function speakAsAunty(
  text,
  spice = 'spicy',
  { voiceName = '', onStart, onEnd } = {},
) {
  if (voiceMuted || !isVoiceSupported()) return { started: false, voiceLabel: '' }
  stopSpeaking()

  // Try native macOS backend Lekha (hi_IN) audio first for crispest pure Bhopali delivery
  if (!voiceName) {
    const devanagariText = hinglishToHindiScript(text)
    fetch('/api/aunty/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: devanagariText, spice }),
    })
      .then((res) => {
        if (!res.ok) throw new Error('fallback')
        return res.blob()
      })
      .then((blob) => {
        if (voiceMuted || blob.size < 2048) throw new Error('fallback')
        const url = URL.createObjectURL(blob)
        const audio = new Audio(url)
        audio._blobUrl = url
        currentAudio = audio
        audio.onplay = () => onStart && onStart()
        audio.onended = () => {
          stopSpeaking()
          onEnd && onEnd()
        }
        audio.onerror = () => {
          stopSpeaking()
          speakWithBrowser(text, spice, { voiceName, onStart, onEnd })
        }
        audio.play().catch(() => {
          stopSpeaking()
          speakWithBrowser(text, spice, { voiceName, onStart, onEnd })
        })
      })
      .catch(() => {
        speakWithBrowser(text, spice, { voiceName, onStart, onEnd })
      })

    return { started: true, isHindi: true, voiceLabel: 'Lekha Pure Bhopali (hi-IN)' }
  }

  return speakWithBrowser(text, spice, { voiceName, onStart, onEnd })
}
