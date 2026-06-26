/**
 * LVS Soundbox - Enterprise JavaScript Core Controller
 * Standard JavaScript with Web Speech API, Custom Web Audio Synthesizer,
 * Pure SVG Chart Builder, IndexedDB Persistence, and Backup/Restore.
 */

// --- Default Pre-Seeded Transaction History ---
const DEFAULT_PAYMENTS = [
  { id: "tx-1", customer: "Vikram Singh", amount: 500, timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), refNo: "UPI948201847102", app: "GPay" },
  { id: "tx-2", customer: "Siddharth Jain", amount: 150, timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString(), refNo: "UPI473928103948", app: "PhonePe" },
  { id: "tx-3", customer: "Anjali Gupta", amount: 80, timestamp: new Date(Date.now() - 1000 * 3600 * 3).toISOString(), refNo: "UPI182930294827", app: "Paytm" },
  { id: "tx-4", customer: "Rohan Mehta", amount: 200, timestamp: new Date(Date.now() - 1000 * 3600 * 4.5).toISOString(), refNo: "UPI774920491039", app: "BHIM" },
  { id: "tx-5", customer: "Neha Patil", amount: 50, timestamp: new Date(Date.now() - 1000 * 3600 * 6).toISOString(), refNo: "UPI102938475628", app: "GPay" },
  { id: "tx-6", customer: "Arjun Prasad", amount: 300, timestamp: new Date(Date.now() - 1000 * 3600 * 10).toISOString(), refNo: "UPI884920193481", app: "PhonePe" },
  { id: "tx-7", customer: "Pooja Patel", amount: 120, timestamp: new Date(Date.now() - 1000 * 3600 * 25).toISOString(), refNo: "UPI294810294810", app: "GPay" }, // yesterday
  { id: "tx-8", customer: "Sunita Nair", amount: 450, timestamp: new Date(Date.now() - 1000 * 3600 * 30).toISOString(), refNo: "UPI883920192830", app: "BHIM" }
];

const DEFAULT_SETTINGS = {
  shopName: "LVS Enterprise Store",
  ownerName: "Sandeep Sunny",
  mobileNumber: "+91 98765 43210",
  upiId: "lvs@ybl",
  address: "123, LVS Tech Park, Gachibowli, Hyderabad, Telangana - 500032",
  gstNumber: "",
  shopLogo: "",
  voicePack: "en-female", // te-female, te-male, en-female, en-male, hi-female
  systemVoiceOverride: "",
  volume: 1.0,
  speed: 1.0,
  pitch: 1.0,
  introChime: true,
  darkMode: false,
  payments: DEFAULT_PAYMENTS
};

// Global Application State Loaded from IndexedDB/LocalStorage
let state = { ...DEFAULT_SETTINGS };

// Soundbox Simulated Names
const CUSTOMER_NAMES = [
  "Rahul Sharma", "Sneha Rao", "Kunal Varma", "Sunita Nair", 
  "Arjun Prasad", "Preeti Das", "Divya Menon", "Aarav Gupta", 
  "Pooja Patel", "Rohan Mehta", "Neha Choudhury", "Vijay Patil",
  "Suresh Kumar", "Deepika Raj", "Mohit Bansal", "Kavitha Reddy"
];

// --- IndexedDB Configuration for Enterprise Storage ---
const DB_NAME = "LVSSoundboxDB";
const STORE_NAME = "SoundboxState";

function initDB() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      console.warn("IndexedDB not supported, falling back to LocalStorage.");
      resolve(false);
      return;
    }
    const request = window.indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (e) => {
      resolve(e.target.result);
    };
    request.onerror = () => {
      resolve(false);
    };
  });
}

function saveStateToDB(db, data) {
  return new Promise((resolve) => {
    if (!db) {
      // fallback
      localStorage.setItem("LVS_SOUNDBOX_STATE_V2", JSON.stringify(data));
      resolve(true);
      return;
    }
    try {
      const transaction = db.transaction([STORE_NAME], "readwrite");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put(data, "current_state");
      request.onsuccess = () => resolve(true);
      request.onerror = () => resolve(false);
    } catch (err) {
      console.error(err);
      resolve(false);
    }
  });
}

function loadStateFromDB(db) {
  return new Promise((resolve) => {
    if (!db) {
      const saved = localStorage.getItem("LVS_SOUNDBOX_STATE_V2");
      if (saved) {
        try {
          resolve(JSON.parse(saved));
        } catch (e) {
          resolve(null);
        }
      } else {
        resolve(null);
      }
      return;
    }
    try {
      const transaction = db.transaction([STORE_NAME], "readonly");
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get("current_state");
      request.onsuccess = (e) => {
        resolve(e.target.result || null);
      };
      request.onerror = () => {
        resolve(null);
      };
    } catch (err) {
      resolve(null);
    }
  });
}

let dbInstance = null;

// Initialize app storage lifecycle
async function loadApplicationState() {
  dbInstance = await initDB();
  const loaded = await loadStateFromDB(dbInstance);
  if (loaded) {
    state = { ...DEFAULT_SETTINGS, ...loaded };
  } else {
    state = { ...DEFAULT_SETTINGS };
    await saveStateToDB(dbInstance, state);
  }
}

// --- Web Audio API Smart Synthesizer (Chime Chords) ---
function playProfessionalChime() {
  return new Promise((resolve) => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return resolve();

      const ctx = new AudioContext();
      const volumeSetting = parseFloat(state.volume || 1.0);
      
      // Node tree creation
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(volumeSetting * 0.15, ctx.currentTime);
      masterGain.connect(ctx.destination);

      // Chime frequency sequences - PhonePe style harmonic chime chord
      const playTone = (freq, startOffset, duration) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
        
        gain.gain.setValueAtTime(0.01, ctx.currentTime + startOffset);
        gain.gain.linearRampToValueAtTime(1.0, ctx.currentTime + startOffset + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(ctx.currentTime + startOffset);
        osc.stop(ctx.currentTime + startOffset + duration);
      };

      // F5 -> A5 -> C6 Arpeggio
      playTone(698.46, 0.0, 0.4);   // F5
      playTone(880.00, 0.08, 0.4);  // A5
      playTone(1046.50, 0.16, 0.5); // C6

      setTimeout(() => {
        resolve();
      }, 500);
    } catch (e) {
      console.warn("Sound blocked by browser interaction controls", e);
      resolve();
    }
  });
}

// --- Premium Number to Words Translators (Telugu, Hindi, English) ---
function numToTeluguWords(num) {
  if (num === 0) return "సున్నా";
  const ones = ["", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది"];
  const teens = ["పది", "పదకొండు", "పన్నెండు", "పదమూడు", "పద్నాలుగు", "పదిహేను", "పదహారు", "పదిహేడు", "పద్దెనిమిది", "పంతొమ్మిది"];
  const tens = ["", "", "ఇరవై", "ముప్పై", "నలభై", "యాభై", "అరవై", "డెబ్బై", "ఎనభై", "తొంభై"];
  
  function convertLessThanHundred(n) {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    const tensDigit = Math.floor(n / 10);
    const onesDigit = n % 10;
    if (onesDigit === 0) return tens[tensDigit];
    return tens[tensDigit] + " " + ones[onesDigit];
  }

  let words = "";
  const thousands = Math.floor(num / 1000);
  let remainder = num % 1000;
  
  if (thousands > 0) {
    if (thousands === 1) {
      words += "వెయ్యి";
    } else {
      words += convertLessThanHundred(thousands) + " వేల";
    }
  }
  
  const hundreds = Math.floor(remainder / 100);
  remainder = remainder % 100;
  
  if (hundreds > 0) {
    if (words !== "") words += " ";
    if (hundreds === 1) {
      if (remainder === 0) {
        words += "వంద";
      } else {
        words += "నూట";
      }
    } else {
      if (remainder === 0) {
        words += ones[hundreds] + " వందలు";
      } else {
        words += ones[hundreds] + " వందల";
      }
    }
  }
  
  if (remainder > 0) {
    if (words !== "") words += " ";
    words += convertLessThanHundred(remainder);
  }
  
  return words;
}

function numToHindiWords(num) {
  if (num === 0) return "शून्य";
  const ones = ["", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ"];
  const teens = ["दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पन्द्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस"];
  const tens = ["", "", "बीस", "तीस", "चालीस", "पचास", "साठ", "सत्तर", "अस्सी", "नब्बे"];
  
  function convertLessThanHundred(n) {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    const tensDigit = Math.floor(n / 10);
    const onesDigit = n % 10;
    if (onesDigit === 0) return tens[tensDigit];
    const hindiComposite = {
      21: "इक्कीस", 22: "बाईस", 23: "तेईस", 24: "चौबीस", 25: "पच्चीस", 26: "छब्बीस", 27: "सत्ताईस", 28: "अट्ठाईस", 29: "उनतीस",
      31: "इकतीस", 32: "बत्तीस", 33: "तैंतीस", 34: "चौंतीस", 35: "पैंतीस", 36: "छत्तीस", 37: "सैंतीस", 38: "अड़तीस", 39: "उनतालीस",
      41: "इकतालीस", 42: "बयालीस", 43: "तैंतालीस", 44: "चवालीस", 45: "पैंतालीस", 46: "छियालीस", 47: "सैंतालीस", 48: "अड़तालीस", 49: "उनचास",
      51: "इक्यावन", 52: "बावन", 53: "तिरपन", 54: "चौवन", 55: "पचपन", 56: "छप्पन", 57: "सत्तावन", 58: "अठ्ठावन", 59: "उनसठ",
      61: "इकसठ", 62: "बासठ", 63: "तिरसठ", 64: "चौंसठ", 65: "पैंसठ", 66: "छियासठ", 67: "सरसठ", 68: "अड़सठ", 69: "उनहत्तर",
      71: "इकहत्तर", 72: "बहत्तर", 73: "तिहत्तर", 74: "चौहत्तर", 75: "पचहत्तर", 76: "छहत्तर", 77: "सतहत्तर", 78: "अठहत्तर", 79: "उन्यासी",
      81: "इक्यासी", 82: "बयासी", 83: "तिरासी", 84: "चौरासी", 85: "पचासी", 86: "छियासी", 87: "सतासी", 88: "अठासी", 89: "नवासी",
      91: "इक्यानवे", 92: "बानवे", 93: "तिरानवे", 94: "चौरानवे", 95: "पचानवे", 96: "छियानवे", 97: "सत्तानवे", 98: "अट्ठानवे", 99: "निन्यानवे"
    };
    if (hindiComposite[n]) return hindiComposite[n];
    return tens[tensDigit] + " " + ones[onesDigit];
  }

  let words = "";
  const thousands = Math.floor(num / 1000);
  let remainder = num % 1000;
  
  if (thousands > 0) {
    words += convertLessThanHundred(thousands) + " हजार";
  }
  
  const hundreds = Math.floor(remainder / 100);
  remainder = remainder % 100;
  
  if (hundreds > 0) {
    if (words !== "") words += " ";
    words += ones[hundreds] + " सौ";
  }
  
  if (remainder > 0) {
    if (words !== "") words += " ";
    words += convertLessThanHundred(remainder);
  }
  
  return words;
}

function numToEnglishWords(num) {
  if (num === 0) return "zero";
  const ones = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
  const teens = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  
  function convertLessThanHundred(n) {
    if (n < 10) return ones[n];
    if (n < 20) return teens[n - 10];
    const tensDigit = Math.floor(n / 10);
    const onesDigit = n % 10;
    if (onesDigit === 0) return tens[tensDigit];
    return tens[tensDigit] + " " + ones[onesDigit];
  }

  let words = "";
  const thousands = Math.floor(num / 1000);
  let remainder = num % 1000;

  if (thousands > 0) {
    words += convertLessThanHundred(thousands) + " thousand";
  }

  const hundreds = Math.floor(remainder / 100);
  remainder = remainder % 100;

  if (hundreds > 0) {
    if (words !== "") words += " ";
    words += ones[hundreds] + " hundred";
  }

  if (remainder > 0) {
    if (words !== "") words += " ";
    words += convertLessThanHundred(remainder);
  }

  return words;
}

function formatTeluguAmount(amount) {
  const mainPart = Math.floor(amount);
  const paisePart = Math.round((amount - mainPart) * 100);

  let mainWords = "";
  if (mainPart === 0 && paisePart > 0) {
    return numToTeluguWords(paisePart) + " పైసలు";
  }

  if (mainPart === 1) {
    mainWords = "ఒక";
  } else {
    mainWords = numToTeluguWords(mainPart);
    if (mainWords.endsWith("వందలు")) {
      mainWords = mainWords.slice(0, -5) + "వందల";
    }
  }

  if (paisePart > 0) {
    const paiseWords = numToTeluguWords(paisePart);
    if (mainPart === 1) {
      return "ఒక రూపాయి " + paiseWords + " పైసలు";
    }
    return mainWords + " రూపాయల " + paiseWords + " పైసలు";
  } else {
    if (mainPart === 1) {
      return "ఒక రూపాయి";
    }
    return mainWords + " రూపాయలు";
  }
}

function formatHindiAmount(amount) {
  const mainPart = Math.floor(amount);
  const paisePart = Math.round((amount - mainPart) * 100);

  let mainWords = "";
  if (mainPart === 0 && paisePart > 0) {
    return numToHindiWords(paisePart) + " पैसे";
  }

  mainWords = numToHindiWords(mainPart);

  if (paisePart > 0) {
    const paiseWords = numToHindiWords(paisePart);
    if (mainPart === 1) {
      return "एक रुपया " + paiseWords + " पैसे";
    }
    return mainWords + " रुपये " + paiseWords + " पैसे";
  } else {
    if (mainPart === 1) {
      return "एक रुपया";
    }
    return mainWords + " रुपये";
  }
}

function formatEnglishAmount(amount) {
  const mainPart = Math.floor(amount);
  const paisePart = Math.round((amount - mainPart) * 100);

  let mainWords = "";
  if (mainPart === 0 && paisePart > 0) {
    return numToEnglishWords(paisePart) + " paise";
  }

  mainWords = numToEnglishWords(mainPart);

  if (paisePart > 0) {
    const paiseWords = numToEnglishWords(paisePart);
    if (mainPart === 1) {
      return "one rupee and " + paiseWords + " paise";
    }
    return mainWords + " rupees and " + paiseWords + " paise";
  } else {
    if (mainPart === 1) {
      return "one rupee";
    }
    return mainWords + " rupees";
  }
}

// --- Dynamic Voice Brand Prefix Selectors ---
function getAppVoicePrefixTelugu(appName) {
  if (!appName) return "ఎల్.వి.ఎస్";
  const lower = appName.toLowerCase();
  if (lower.includes("phonepe") || lower.includes("phone pe")) {
    return "ఫోన్‌పే";
  } else if (lower.includes("gpay") || lower.includes("google")) {
    return "గూగుల్ పే";
  } else if (lower.includes("paytm")) {
    return "పేటీఎం";
  } else if (lower.includes("bhim")) {
    return "భీమ్";
  }
  return "ఎల్.వి.ఎస్";
}

function getAppVoicePrefixHindi(appName) {
  if (!appName) return "एल.वी.एस";
  const lower = appName.toLowerCase();
  if (lower.includes("phonepe") || lower.includes("phone pe")) {
    return "फ़ोनपे";
  } else if (lower.includes("gpay") || lower.includes("google")) {
    return "गूगल पे";
  } else if (lower.includes("paytm")) {
    return "पेटीएम";
  } else if (lower.includes("bhim")) {
    return "भीम";
  }
  return "एल.वी.एस";
}

function getAppVoicePrefixEnglish(appName) {
  if (!appName) return "LVS";
  const lower = appName.toLowerCase();
  if (lower.includes("phonepe") || lower.includes("phone pe")) {
    return "PhonePe";
  } else if (lower.includes("gpay") || lower.includes("google")) {
    return "Google Pay";
  } else if (lower.includes("paytm")) {
    return "Paytm";
  } else if (lower.includes("bhim")) {
    return "BHIM";
  }
  return "LVS Soundbox";
}

// --- Helper to search for Telugu voice according to priority order ---
function findTeluguVoice(voices) {
  if (!voices || voices.length === 0) return null;
  const normalizeLang = (l) => (l || "").toLowerCase().replace(/_/g, "-");
  const normalizeName = (n) => (n || "").toLowerCase();

  // 1. te-IN exact language match
  let match = voices.find(v => normalizeLang(v.lang) === "te-in");
  if (match) return match;

  // 2. "Telugu" in name
  match = voices.find(v => normalizeName(v.name).includes("telugu"));
  if (match) return match;

  // 3. "Google Telugu" in name
  match = voices.find(v => normalizeName(v.name).includes("google telugu"));
  if (match) return match;

  // 4. "Microsoft Telugu" in name
  match = voices.find(v => normalizeName(v.name).includes("microsoft telugu"));
  if (match) return match;

  // 5. Any voice where lang starts with "te"
  match = voices.find(v => normalizeLang(v.lang).startsWith("te"));
  if (match) return match;

  return null;
}

// --- Voice Alert Synthesis Engine (Web Speech API with High-Fidelity Cloud Fallback) ---
window.triggerSpeechAlert = function(amount, appName) {
  if (!('speechSynthesis' in window)) {
    console.warn("Native speech synthesis is not supported on this device.");
    return;
  }

  // Cancel any lingering queued speaking sequences
  try {
    window.speechSynthesis.cancel();
  } catch (err) {
    console.warn("Speech synthesis cancel failed:", err);
  }

  let voicePack = state.voicePack;
  const volume = parseFloat(state.volume || 1.0);
  const speed = parseFloat(state.speed || 1.0);
  const pitchSetting = parseFloat(state.pitch || 1.0);

  // Requirement 2 & 3: Check for available Telugu voices on the device if Telugu pack is selected
  if (voicePack.startsWith("te")) {
    const voices = window.speechSynthesis.getVoices();
    // Only check and fallback if voices have loaded from the system, avoiding race conditions on first launch
    if (voices.length > 0) {
      const teluguVoice = findTeluguVoice(voices);
      if (!teluguVoice) {
        console.warn("Telugu voice is not installed on this device. Switching to English fallback.");
        showToast("Telugu voice is not installed on this device. Switching to English fallback.", "alert-triangle");
        
        // Fallback automatically to English
        voicePack = voicePack === "te-male" ? "en-male" : "en-female";
        
        // Persist fallback update immediately so that UI elements stay consistent
        state.voicePack = voicePack;
        const voicePackSelect = document.getElementById("settings-voice-pack");
        if (voicePackSelect) voicePackSelect.value = voicePack;
        saveStateToDB(dbInstance, state);
        
        // Trigger update of diagnostic labels
        setTimeout(() => {
          if (window.refreshSystemVoices) window.refreshSystemVoices();
        }, 50);
      }
    }
  }

  let text = "";
  let langTag = "en-IN";
  let voiceGender = "female";

  // Formulate text statement based on voice configuration pack selection
  if (voicePack === "te-female") {
    const appPrefix = getAppVoicePrefixTelugu(appName);
    const formattedAmount = formatTeluguAmount(amount);
    const isSingular = (Math.floor(amount) === 1 && Math.round((amount - 1) * 100) === 0) || (Math.floor(amount) === 0 && amount > 0);
    const suffix = isSingular ? "లభించింది." : "లభించాయి.";
    text = `${appPrefix} ద్వారా ${formattedAmount} ${suffix}`;
    langTag = "te-IN";
    voiceGender = "female";
  } else if (voicePack === "te-male") {
    const appPrefix = getAppVoicePrefixTelugu(appName);
    const formattedAmount = formatTeluguAmount(amount);
    const isSingular = (Math.floor(amount) === 1 && Math.round((amount - 1) * 100) === 0) || (Math.floor(amount) === 0 && amount > 0);
    const suffix = isSingular ? "లభించింది." : "లభించాయి.";
    text = `${appPrefix} ద్వారా ${formattedAmount} ${suffix}`;
    langTag = "te-IN";
    voiceGender = "male";
  } else if (voicePack === "hi-female") {
    const appPrefix = getAppVoicePrefixHindi(appName);
    const formattedAmount = formatHindiAmount(amount);
    const isSingular = (amount === 1);
    const suffix = isSingular ? "प्राप्त हुआ।" : "प्राप्त हुए।";
    text = `${appPrefix} पर ${formattedAmount} ${suffix}`;
    langTag = "hi-IN";
    voiceGender = "female";
  } else if (voicePack === "en-male") {
    const appPrefix = getAppVoicePrefixEnglish(appName);
    text = `Received ${formatEnglishAmount(amount)} on ${appPrefix}.`;
    langTag = "en-US";
    voiceGender = "male";
  } else {
    // default en-female
    const appPrefix = getAppVoicePrefixEnglish(appName);
    text = `Received ${formatEnglishAmount(amount)} on ${appPrefix}.`;
    langTag = "en-GB";
    voiceGender = "female";
  }

  // Play chime synchronously to preserve user gesture context if enabled
  if (state.introChime) {
    playProfessionalChime();
  }

  const speakText = () => {
    // Check if there is a native voice available for this language
    const voices = window.speechSynthesis.getVoices();
    let hasVoiceMatch = false;
    if (langTag.startsWith("te")) {
      hasVoiceMatch = !!findTeluguVoice(voices);
    } else {
      hasVoiceMatch = voices.some(v => {
        const langLower = v.lang.toLowerCase();
        return langLower === langTag.toLowerCase() || langLower.startsWith(langTag.split('-')[0]);
      });
    }

    // If override is set, force native play path
    if (state.systemVoiceOverride) {
      hasVoiceMatch = true;
    }

    if (hasVoiceMatch) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.volume = volume;
      utterance.rate = speed * 0.92; // slightly slower for premium clarity
      utterance.lang = langTag;

      // Pitch modifier based on requested gender profile
      if (voiceGender === "female") {
        utterance.pitch = pitchSetting * 1.15; // brighter, cleaner
      } else {
        utterance.pitch = pitchSetting * 0.85; // deep, baritone
      }

      // Bind suitable voice system profiles
      let match = null;
      if (state.systemVoiceOverride) {
        match = voices.find(v => v.name === state.systemVoiceOverride);
      }
      
      if (!match) {
        if (langTag.startsWith("te")) {
          match = findTeluguVoice(voices);
        } else {
          match = voices.find(v => {
            const nameLower = v.name.toLowerCase();
            const langLower = v.lang.toLowerCase();
            
            // exact language tag match
            if (langLower === langTag.toLowerCase() || langLower.startsWith(langTag.split('-')[0])) {
              if (voiceGender === "female" && (nameLower.includes("female") || nameLower.includes("zira") || nameLower.includes("sangeeta") || nameLower.includes("heera") || nameLower.includes("veena") || nameLower.includes("swara"))) return true;
              if (voiceGender === "male" && (nameLower.includes("male") || nameLower.includes("david") || nameLower.includes("ravi") || nameLower.includes("prakash") || nameLower.includes("harsh"))) return true;
              return true; // fallback
            }
            return false;
          });
        }
      }

      if (match) {
        utterance.voice = match;
      }

      window.speechSynthesis.speak(utterance);
    } else {
      // No native voice package available (very common for Telugu / Hindi on desktop browsers).
      // Fallback to Google Translate High-Quality Cloud TTS stream.
      console.log(`No native voice found for ${langTag}. Using high-fidelity Cloud TTS stream fallback.`);
      try {
        const q = encodeURIComponent(text);
        const tl = langTag.split('-')[0];
        const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${q}`;
        const audio = new Audio(url);
        audio.volume = volume;
        audio.playbackRate = speed;
        audio.play().catch(e => {
          console.warn("Cloud TTS play blocked or failed. Trying native fallback.", e);
          // Absolute last resort: try native speechSynthesis anyway
          const utterance = new SpeechSynthesisUtterance(text);
          utterance.volume = volume;
          utterance.rate = speed;
          utterance.lang = langTag;
          window.speechSynthesis.speak(utterance);
        });
      } catch (err) {
        console.warn("Cloud TTS initialization failed. Trying native fallback.", err);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.volume = volume;
        utterance.rate = speed;
        utterance.lang = langTag;
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  // If chime was played, wait 350ms (within user gesture window) to let the chime start
  if (state.introChime) {
    setTimeout(speakText, 350);
  } else {
    speakText();
  }
};

// --- Interface UI Display Updates ---
function updateInterface() {
  // Update Header business settings
  const nameDisplay = document.getElementById("home-shop-name");
  if (nameDisplay) nameDisplay.textContent = state.shopName;
  
  const ownerDisplay = document.getElementById("home-owner-name");
  if (ownerDisplay) ownerDisplay.textContent = `Owner: ${state.ownerName}`;

  // Update logo on Home screen
  const homeLogoImg = document.getElementById("home-shop-logo");
  const homeLogoPlaceholder = document.getElementById("home-shop-logo-placeholder");
  if (homeLogoImg && homeLogoPlaceholder) {
    if (state.shopLogo) {
      homeLogoImg.src = state.shopLogo;
      homeLogoImg.classList.remove("hidden");
      homeLogoPlaceholder.classList.add("hidden");
    } else {
      homeLogoImg.src = "";
      homeLogoImg.classList.add("hidden");
      homeLogoPlaceholder.classList.remove("hidden");
    }
  }

  // Populate Business Profile page fields
  const profLogoImg = document.getElementById("profile-logo-preview");
  const profLogoPlaceholder = document.getElementById("profile-logo-placeholder");
  if (profLogoImg && profLogoPlaceholder) {
    if (state.shopLogo) {
      profLogoImg.src = state.shopLogo;
      profLogoImg.classList.remove("hidden");
      profLogoPlaceholder.classList.add("hidden");
    } else {
      profLogoImg.src = "";
      profLogoImg.classList.add("hidden");
      profLogoPlaceholder.classList.remove("hidden");
    }
  }

  const profShopName = document.getElementById("profile-shop-name");
  const profOwnerName = document.getElementById("profile-owner-name");
  const profMobile = document.getElementById("profile-mobile");
  const profUpi = document.getElementById("profile-upi");
  const profAddress = document.getElementById("profile-address");
  const profGst = document.getElementById("profile-gst");

  if (profShopName) profShopName.value = state.shopName || "";
  if (profOwnerName) profOwnerName.value = state.ownerName || "";
  if (profMobile) profMobile.value = state.mobileNumber || "";
  if (profUpi) profUpi.value = state.upiId || "";
  if (profAddress) profAddress.value = state.address || "";
  if (profGst) profGst.value = state.gstNumber || "";

  // Calculated daily collections & sums
  const todayStart = new Date();
  todayStart.setHours(0,0,0,0);

  const todayPayments = state.payments.filter(p => new Date(p.timestamp) >= todayStart);
  const totalAmountSum = todayPayments.reduce((acc, p) => acc + p.amount, 0);
  const totalCount = todayPayments.length;
  
  const averageAmount = totalCount > 0 ? (totalAmountSum / totalCount) : 0;

  // Set home stats
  const todayAmountEl = document.getElementById("today-amount");
  if (todayAmountEl) {
    todayAmountEl.textContent = totalAmountSum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const countEl = document.getElementById("total-tx-count");
  if (countEl) countEl.textContent = totalCount;

  const avgEl = document.getElementById("avg-tx-amount");
  if (avgEl) {
    avgEl.textContent = "₹" + averageAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  const lastPaymentTimeEl = document.getElementById("last-payment-time");
  if (lastPaymentTimeEl) {
    if (state.payments.length > 0) {
      const lastTx = state.payments[0];
      const timeStr = new Date(lastTx.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
      lastPaymentTimeEl.textContent = timeStr;
    } else {
      lastPaymentTimeEl.textContent = "--:--";
    }
  }

  // --- Calculate Premium Merchant Statistics ---
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  const startOfWeek = new Date(startOfToday);
  startOfWeek.setDate(startOfWeek.getDate() - 7);
  
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const statsTodayPayments = state.payments.filter(p => new Date(p.timestamp) >= startOfToday);
  const statsWeeklyPayments = state.payments.filter(p => new Date(p.timestamp) >= startOfWeek);
  const statsMonthlyPayments = state.payments.filter(p => new Date(p.timestamp) >= startOfMonth);

  const statsTodaySum = statsTodayPayments.reduce((acc, p) => acc + p.amount, 0);
  const statsWeeklySum = statsWeeklyPayments.reduce((acc, p) => acc + p.amount, 0);
  const statsMonthlySum = statsMonthlyPayments.reduce((acc, p) => acc + p.amount, 0);
  const statsTotalSum = state.payments.reduce((acc, p) => acc + p.amount, 0);

  const statsTodayCount = statsTodayPayments.length;
  const statsWeeklyCount = statsWeeklyPayments.length;
  const statsMonthlyCount = statsMonthlyPayments.length;
  const statsTotalCount = state.payments.length;

  const statsAvgAmount = statsTotalCount > 0 ? (statsTotalSum / statsTotalCount) : 0;

  // Render Premium Stats Cards
  const statTodayAmountEl = document.getElementById("stat-today-amount");
  if (statTodayAmountEl) {
    statTodayAmountEl.textContent = `₹${statsTodaySum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statWeeklyAmountEl = document.getElementById("stat-weekly-amount");
  if (statWeeklyAmountEl) {
    statWeeklyAmountEl.textContent = `₹${statsWeeklySum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statWeeklyCountEl = document.getElementById("stat-weekly-count");
  if (statWeeklyCountEl) {
    statWeeklyCountEl.textContent = `${statsWeeklyCount} transaction${statsWeeklyCount === 1 ? '' : 's'}`;
  }
  const statMonthlyAmountEl = document.getElementById("stat-monthly-amount");
  if (statMonthlyAmountEl) {
    statMonthlyAmountEl.textContent = `₹${statsMonthlySum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statMonthlyCountEl = document.getElementById("stat-monthly-count");
  if (statMonthlyCountEl) {
    statMonthlyCountEl.textContent = `${statsMonthlyCount} transaction${statsMonthlyCount === 1 ? '' : 's'}`;
  }
  const statAvgAmountEl = document.getElementById("stat-avg-amount");
  if (statAvgAmountEl) {
    statAvgAmountEl.textContent = `₹${statsAvgAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statTotalTxLabelEl = document.getElementById("stat-total-tx-label");
  if (statTotalTxLabelEl) {
    statTotalTxLabelEl.textContent = `${statsTotalCount} total txn${statsTotalCount === 1 ? '' : 's'}`;
  }

  // Calculate & Render Highest Payment, Last Payment, and Unique Customers
  let highestAmount = 0;
  let highestCustomer = "No payments yet";
  if (state.payments.length > 0) {
    const highestTx = state.payments.reduce((max, p) => p.amount > max.amount ? p : max, state.payments[0]);
    highestAmount = highestTx.amount;
    highestCustomer = `by ${highestTx.customer}`;
  }
  const statHighestAmountEl = document.getElementById("stat-highest-amount");
  if (statHighestAmountEl) {
    statHighestAmountEl.textContent = `₹${highestAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statHighestCustEl = document.getElementById("stat-highest-customer");
  if (statHighestCustEl) {
    statHighestCustEl.textContent = highestCustomer;
  }

  let lastAmount = 0;
  let lastCustomerName = "No payments yet";
  if (state.payments.length > 0) {
    const lastTx = state.payments[0];
    lastAmount = lastTx.amount;
    lastCustomerName = `by ${lastTx.customer}`;
  }
  const statLastAmountEl = document.getElementById("stat-last-amount");
  if (statLastAmountEl) {
    statLastAmountEl.textContent = `₹${lastAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  }
  const statLastCustEl = document.getElementById("stat-last-customer");
  if (statLastCustEl) {
    statLastCustEl.textContent = lastCustomerName;
  }

  const uniqueCustomersSet = new Set(state.payments.map(p => p.customer.trim().toLowerCase()));
  const totalUniqueCustomers = uniqueCustomersSet.size;
  const statTotalCustomersEl = document.getElementById("stat-total-customers");
  if (statTotalCustomersEl) {
    statTotalCustomersEl.textContent = totalUniqueCustomers.toString();
  }
  const statTotalCustomersLabelEl = document.getElementById("stat-total-customers-label");
  if (statTotalCustomersLabelEl) {
    statTotalCustomersLabelEl.textContent = `${totalUniqueCustomers} unique payer${totalUniqueCustomers === 1 ? '' : 's'} recorded`;
  }

  // Update target progress bar
  const targetThreshold = 5000;
  const percentage = Math.min(Math.round((totalAmountSum / targetThreshold) * 100), 100);
  
  const progressFill = document.getElementById("target-progress-fill");
  const progressPercentLabel = document.getElementById("target-percent-label");
  if (progressFill) progressFill.style.width = `${percentage}%`;
  if (progressPercentLabel) progressPercentLabel.textContent = `${percentage}%`;

  // Update QR page business context
  const qrShop = document.getElementById("qr-shop-name");
  const qrUpi = document.getElementById("qr-upi-display");
  if (qrShop) qrShop.textContent = state.shopName;
  if (qrUpi) qrUpi.textContent = state.upiId;

  // Load configuration input settings values
  const shopNameInput = document.getElementById("settings-shop-name");
  const ownerNameInput = document.getElementById("settings-owner-name");
  const mobileInput = document.getElementById("settings-mobile");
  const upiIdInput = document.getElementById("settings-upi-id");
  const voicePackSelect = document.getElementById("settings-voice-pack");
  const volumeRange = document.getElementById("settings-volume");
  const speedRange = document.getElementById("settings-speed");
  const pitchRange = document.getElementById("settings-pitch");
  const chimeToggle = document.getElementById("settings-chime");
  const themeToggle = document.getElementById("settings-theme-toggle");

  if (shopNameInput) shopNameInput.value = state.shopName;
  if (ownerNameInput) ownerNameInput.value = state.ownerName;
  if (mobileInput) mobileInput.value = state.mobileNumber;
  if (upiIdInput) upiIdInput.value = state.upiId;
  if (voicePackSelect) voicePackSelect.value = state.voicePack;
  if (volumeRange) volumeRange.value = state.volume;
  if (speedRange) speedRange.value = state.speed;
  if (pitchRange) pitchRange.value = state.pitch;
  if (chimeToggle) chimeToggle.checked = state.introChime;
  if (themeToggle) themeToggle.checked = state.darkMode;

  // Apply visual theme immediately matching current state
  applyThemeStyles();

  // Populate lists & charts
  renderTransactionLogs();
  buildInteractiveReportCharts();
  if (window.filterAndRenderLedger) {
    window.filterAndRenderLedger();
  }
  generateDynamicQR();
  updateSettingsLabels();
  
  if (window.refreshSystemVoices) {
    window.refreshSystemVoices();
  }
}

// Settings slide numeric values output indicators
window.updateSettingsLabels = function() {
  const volRange = document.getElementById("settings-volume");
  const speedRange = document.getElementById("settings-speed");
  const pitchRange = document.getElementById("settings-pitch");

  const volLabel = document.getElementById("label-volume");
  const speedLabel = document.getElementById("label-speed");
  const pitchLabel = document.getElementById("label-pitch");

  if (volRange && volLabel) volLabel.textContent = `${Math.round(parseFloat(volRange.value) * 100)}%`;
  if (speedRange && speedLabel) speedLabel.textContent = `${parseFloat(speedRange.value).toFixed(1)}x`;
  if (pitchRange && pitchLabel) pitchLabel.textContent = `${parseFloat(pitchRange.value).toFixed(1)}`;
};

// --- Theme Style Manager ---
window.toggleDarkTheme = function() {
  const themeToggle = document.getElementById("settings-theme-toggle");
  if (themeToggle) {
    state.darkMode = themeToggle.checked;
    applyThemeStyles();
  }
};

function applyThemeStyles() {
  const htmlEl = document.documentElement;
  if (state.darkMode) {
    htmlEl.classList.add("dark");
  } else {
    htmlEl.classList.remove("dark");
  }
}

// --- Navigation Controller ---
window.navigateTo = function(target) {
  const sections = ["home", "reports", "qr", "settings", "profile"];
  sections.forEach(s => {
    const sectionEl = document.getElementById(`section-${s}`);
    if (sectionEl) {
      if (s === target) {
        sectionEl.classList.remove("hidden");
      } else {
        sectionEl.classList.add("hidden");
      }
    }
  });

  // Update tabs active/inactive visual classes
  ["home", "reports", "qr", "settings"].forEach(s => {
    const btn = document.getElementById(`nav-btn-${s}`);
    if (!btn) return;

    const iconBox = btn.querySelector(".nav-icon-container");
    const spanText = btn.querySelector("span");

    const isActive = (s === target) || (target === "profile" && s === "settings");

    if (isActive) {
      iconBox.className = "nav-icon-container flex h-8.5 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white dark:bg-blue-600 shadow-md scale-105 transition duration-200";
      spanText.className = "text-[9px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider mt-1";
    } else {
      iconBox.className = "nav-icon-container flex h-8.5 w-14 items-center justify-center rounded-2xl text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition duration-200";
      spanText.className = "text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-wider mt-1";
    }
  });

  if (target === "reports") {
    buildInteractiveReportCharts();
    if (window.filterAndRenderLedger) {
      window.filterAndRenderLedger();
    }
  }

  // Rebuild icons
  if (window.lucide) {
    window.lucide.createIcons();
  }
};

// --- Transaction rendering with UPI custom icons ---
function renderTransactionLogs() {
  const container = document.getElementById("payments-list");
  if (!container) return;

  container.innerHTML = "";

  if (state.payments.length === 0) {
    container.innerHTML = `
      <div class="premium-card rounded-2xl p-8 text-center flex flex-col items-center justify-center border border-dashed border-slate-200 dark:border-slate-800">
        <div class="rounded-full bg-slate-50 dark:bg-slate-800 p-3 text-slate-400">
          <i data-lucide="receipt-text" class="h-6 w-6"></i>
        </div>
        <p class="text-xs font-bold text-slate-500 dark:text-slate-400 mt-2.5">No payments recorded</p>
        <p class="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Use the dev simulate menu above to trigger incoming alerts.</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  // Show last 30 transactions
  const visibleLogs = state.payments.slice(0, 30);

  visibleLogs.forEach(tx => {
    const row = document.createElement("div");
    row.className = "animate-slide-in premium-card rounded-2xl p-3.5 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition active:scale-[0.99] duration-150";
    row.onclick = () => window.openDetailModal(tx.id);

    // Highlight newest transaction for 3 seconds
    const isNewest = state.payments.length > 0 && tx.id === state.payments[0].id;
    const timeDiff = Date.now() - new Date(tx.timestamp).getTime();
    if (isNewest && timeDiff < 3000) {
      row.className += " ring-2 ring-emerald-500 dark:ring-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 shadow-md shadow-emerald-500/5 transition-all duration-1000";
      const remainingTime = 3000 - timeDiff;
      setTimeout(() => {
        row.classList.remove("ring-2", "ring-emerald-500", "dark:ring-emerald-400", "bg-emerald-50/40", "dark:bg-emerald-950/20", "shadow-md", "shadow-emerald-500/5");
      }, remainingTime);
    }

    // Setup color codes for various payment applications
    let appBadgeColor = "bg-blue-50 text-blue-700 border-blue-100";
    if (tx.app === "PhonePe") appBadgeColor = "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30";
    else if (tx.app === "Paytm") appBadgeColor = "bg-cyan-50 text-cyan-700 border-cyan-100 dark:bg-cyan-950/20 dark:text-cyan-400 dark:border-cyan-900/30";
    else if (tx.app === "BHIM") appBadgeColor = "bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30";
    else appBadgeColor = "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30";

    const initials = tx.customer.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
    const date = new Date(tx.timestamp);
    const timeString = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });

    // Show custom notes indicator if notes exist
    const noteBadge = tx.notes ? `
      <span class="inline-flex items-center gap-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[8.5px] px-1 py-0.2" title="${tx.notes}">
        <i data-lucide="sticky-note" class="h-2.5 w-2.5"></i> Note
      </span>
    ` : "";

    row.innerHTML = `
      <div class="flex items-center gap-3">
        <!-- Initial circle avatar -->
        <div class="h-10 w-10 shrink-0 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 font-sans text-xs font-black border border-blue-100 dark:border-blue-900/40 flex items-center justify-center">
          ${initials}
        </div>
        <div>
          <div class="flex items-center gap-1.5">
            <h4 class="text-xs font-black text-slate-800 dark:text-white">${tx.customer}</h4>
            <span class="inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-1.5 py-0.5 text-[8px] font-black text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">● Success</span>
            ${noteBadge}
          </div>
          <p class="text-[9px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">${tx.refNo} • ${timeString}</p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="text-right">
          <p class="text-sm font-black font-mono text-emerald-600 dark:text-emerald-400">+₹${tx.amount.toLocaleString('en-IN')}</p>
          <span class="inline-block border text-[8px] font-black tracking-wider px-1.5 py-0.2 rounded-md ${appBadgeColor}">${tx.app}</span>
        </div>
        
        <button onclick="event.stopPropagation(); triggerSpeechAlert(${tx.amount}, '${tx.app}')" class="h-8 w-8 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950 hover:text-blue-600 flex items-center justify-center active:scale-90 transition cursor-pointer" title="Replay announcement chime">
          <i data-lucide="volume-2" class="h-4 w-4"></i>
        </button>
      </div>
    `;

    container.appendChild(row);
  });

  if (window.lucide) {
    window.lucide.createIcons();
  }
}

// --- Dynamic QR Code UPI Builder ---
window.generateDynamicQR = function() {
  const imgEl = document.getElementById("qr-image");
  if (!imgEl) return;

  const upiId = state.upiId.trim() || "lvs@ybl";
  const shopName = state.shopName.trim() || "LVS Store";
  const amtInput = document.getElementById("qr-amount-input");
  const amountVal = amtInput ? amtInput.value.trim() : "";
  const noteInput = document.getElementById("qr-note-input");
  const noteVal = noteInput ? noteInput.value.trim() : "";

  // Standard upi payment syntax URL scheme
  let uri = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(shopName)}&cu=INR`;
  if (amountVal && parseFloat(amountVal) > 0) {
    uri += `&am=${parseFloat(amountVal).toFixed(2)}`;
  }
  if (noteVal) {
    uri += `&tn=${encodeURIComponent(noteVal)}`;
  }

  imgEl.classList.add("opacity-25");
  
  // High density clear QR generation
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&margin=10&data=${encodeURIComponent(uri)}`;
  
  const preload = new Image();
  preload.src = qrUrl;
  preload.onload = () => {
    imgEl.src = qrUrl;
    imgEl.classList.remove("opacity-25");
  };
};

window.shareQR = function() {
  const upiId = state.upiId.trim() || "lvs@ybl";
  const shopName = state.shopName.trim() || "LVS Store";
  const amtInput = document.getElementById("qr-amount-input");
  const amountVal = amtInput ? amtInput.value.trim() : "";
  const noteInput = document.getElementById("qr-note-input");
  const noteVal = noteInput ? noteInput.value.trim() : "";

  let uri = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(shopName)}&cu=INR`;
  if (amountVal && parseFloat(amountVal) > 0) {
    uri += `&am=${parseFloat(amountVal).toFixed(2)}`;
  }
  if (noteVal) {
    uri += `&tn=${encodeURIComponent(noteVal)}`;
  }

  if (navigator.share) {
    navigator.share({
      title: "LVS Soundbox Pay QR",
      text: `Scan using any UPI application to send payments to ${shopName}`,
      url: uri
    }).catch(err => {
      console.warn("Aborted", err);
    });
  } else {
    // clipboard copy fallback
    navigator.clipboard.writeText(uri).then(() => {
      showToast("UPI Deep link successfully copied!", "copy-check");
    }).catch(() => {
      showToast("Could not copy link automatically", "shield-alert");
    });
  }
};

window.downloadQR = function() {
  const imgEl = document.getElementById("qr-image");
  if (!imgEl || !imgEl.src) return;

  showToast("Downloading Soundbox Standee...", "download-cloud");

  fetch(imgEl.src)
    .then(r => r.blob())
    .then(blob => {
      const url = window.URL.createObjectURL(blob);
      const tempLink = document.createElement("a");
      tempLink.style.display = "none";
      tempLink.href = url;
      tempLink.download = `LVS-Pay-Standee-${state.shopName.replace(/\s+/g, '-')}.png`;
      document.body.appendChild(tempLink);
      tempLink.click();
      window.URL.revokeObjectURL(url);
      tempLink.remove();
    })
    .catch(() => {
      window.open(imgEl.src, '_blank');
    });
};

window.printQRCode = function() {
  // Leverage print window for standee
  window.print();
};

// --- Fullscreen Payment Overlay Banner Trigger ---
let currentOverlayVoiceAmount = 0;
let currentOverlayVoiceApp = "";
let confettiActive = false;
let confettiAnimationId = null;
let overlayDismissTimeoutId = null;

// --- High-Fidelity UPI App Logo Generator ---
function getUPIAppLogoSVG(appName) {
  const norm = (appName || "").toLowerCase();
  if (norm.includes("gpay") || norm.includes("google")) {
    return `
      <div class="inline-flex items-center gap-1 rounded-full bg-blue-50 dark:bg-blue-950/40 px-3 py-1 text-[10px] font-black text-blue-700 dark:text-blue-400 border border-blue-100/50 dark:border-blue-900/30">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M21.354 11.1c0-.7-.06-1.3-.18-1.9H12v3.6h5.26c-.23 1.2-.91 2.2-1.93 2.9v2.4h3.12c1.82-1.68 2.9-4.15 2.9-7z" fill="#4285F4"/>
          <path d="M12 20.6c2.43 0 4.47-.8 5.96-2.2l-3.12-2.4c-.87.58-1.97.94-2.84.94-2.18 0-4.03-1.48-4.69-3.46H4.07v2.53C5.55 18.8 8.54 20.6 12 20.6z" fill="#34A853"/>
          <path d="M7.31 13.48a5.12 5.12 0 0 1 0-3.12V7.83H4.07a8.55 8.55 0 0 0 0 8.18l3.24-2.53z" fill="#FBBC05"/>
          <path d="M12 7.06c1.32 0 2.5.45 3.44 1.35l2.58-2.58C16.46 4.35 14.42 3.5 12 3.5c-3.46 0-6.45 1.8-7.93 4.33l3.24 2.53c.66-1.98 2.51-3.46 4.69-3.46z" fill="#EA4335"/>
        </svg>
        <span>Google Pay</span>
      </div>
    `;
  } else if (norm.includes("phonepe")) {
    return `
      <div class="inline-flex items-center gap-1 rounded-full bg-purple-50 dark:bg-purple-950/40 px-3 py-1 text-[10px] font-black text-purple-700 dark:text-purple-400 border border-purple-100/50 dark:border-purple-900/30">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="6" fill="#5F259F"/>
          <path d="M12 5C8.134 5 5 8.134 5 12s3.134 7 7 7 7-3.134 7-7-3.134-7-7-7zm2.97 10.74h-2.11v-1.63H11.5c-.83 0-1.5-.67-1.5-1.5v-.57c0-.83.67-1.5 1.5-1.5h1.36v-1.12h-2.11V8.37h4.22v1.05h-1.06v1.12h1.06v3.57c0 .83-.67 1.5-1.5 1.5h-.1v1.13z" fill="#FFF"/>
        </svg>
        <span>PhonePe</span>
      </div>
    `;
  } else if (norm.includes("paytm")) {
    return `
      <div class="inline-flex items-center gap-1 rounded-full bg-cyan-50 dark:bg-cyan-950/40 px-3 py-1 text-[10px] font-black text-cyan-700 dark:text-cyan-400 border border-cyan-100/50 dark:border-cyan-900/30">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="6" fill="#00B9F5"/>
          <path d="M6 8h4c1.1 0 2 .9 2 2v4c0 1.1-.9 2-2 2H8v2H6V8zm4 6v-4H8v4h2zm4-6h6v2h-2v6h-2v-6h-2V8z" fill="#FFF"/>
        </svg>
        <span>Paytm</span>
      </div>
    `;
  } else if (norm.includes("bhim")) {
    return `
      <div class="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 text-[10px] font-black text-emerald-700 dark:text-emerald-400 border border-emerald-100/50 dark:border-emerald-900/30">
        <svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect width="24" height="24" rx="6" fill="#10B981"/>
          <path d="M12 6L6 12l6 6 6-6-6-6zM8.5 12l3.5-3.5 3.5 3.5-3.5 3.5L8.5 12z" fill="#FFF"/>
        </svg>
        <span>BHIM UPI</span>
      </div>
    `;
  }
  return `
    <div class="inline-flex items-center gap-1 rounded-full bg-slate-50 dark:bg-slate-800 px-3 py-1 text-[10px] font-black text-slate-700 dark:text-slate-300 border border-slate-200">
      <i data-lucide="wallet" class="h-3.5 w-3.5 text-slate-400"></i>
      <span>${appName.toUpperCase()}</span>
    </div>
  `;
}

// --- Smooth Amount Counter Animation ---
function animateAmountCounter(element, targetAmount) {
  if (!element) return;
  const duration = 1200; // 1.2s counting speed
  const startTime = performance.now();
  
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Ease-out cubic curve
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    const currentAmount = easeProgress * targetAmount;
    
    element.textContent = `₹${currentAmount.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
    
    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      element.textContent = `₹${targetAmount.toLocaleString('en-IN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;
    }
  }
  
  requestAnimationFrame(update);
}

// --- Lightweight Canvas Confetti System ---
function runConfetti() {
  const canvas = document.getElementById("confetti-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const colors = ["#10b981", "#3b82f6", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899"];
  const particles = [];
  
  for (let i = 0; i < 90; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * -canvas.height - 20,
      r: Math.random() * 5 + 3,
      d: Math.random() * canvas.height,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: Math.random() * 8 - 4,
      tiltAngleIncremental: Math.random() * 0.08 + 0.03,
      tiltAngle: 0
    });
  }
  
  confettiActive = true;
  
  function draw() {
    if (!confettiActive) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    let activeParticles = 0;
    particles.forEach((p) => {
      p.tiltAngle += p.tiltAngleIncremental;
      p.y += (Math.cos(p.d) + 3.5 + p.r / 2) / 2;
      p.x += Math.sin(p.tiltAngle);
      
      ctx.beginPath();
      ctx.lineWidth = p.r;
      ctx.strokeStyle = p.color;
      ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
      ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
      ctx.stroke();
      
      if (p.y <= canvas.height) {
        activeParticles++;
      }
    });
    
    if (activeParticles > 0 && confettiActive) {
      confettiAnimationId = requestAnimationFrame(draw);
    }
  }
  
  draw();
}

function stopConfetti() {
  confettiActive = false;
  if (confettiAnimationId) {
    cancelAnimationFrame(confettiAnimationId);
    confettiAnimationId = null;
  }
  const canvas = document.getElementById("confetti-canvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}

window.simulateReceipt = function(amount, explicitApp = "") {
  if (!amount || amount <= 0) return;

  const appChannels = ["GPay", "PhonePe", "Paytm", "BHIM"];
  const selectedApp = explicitApp || appChannels[Math.floor(Math.random() * appChannels.length)];
  const customer = CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)];
  const refNo = "UPI" + Math.floor(100000000000 + Math.random() * 900000000000);

  const newTx = {
    id: "tx-" + Date.now(),
    customer: customer,
    amount: parseFloat(amount),
    timestamp: new Date().toISOString(),
    refNo: refNo,
    app: selectedApp
  };

  // Push to start of list
  state.payments.unshift(newTx);
  
  // Trigger speech synthesis
  triggerSpeechAlert(amount, selectedApp);

  // Open Full-screen banner overlay
  triggerPaymentOverlayPopup(newTx);

  // Trigger system browser push notification if permitted
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification(`Payment Received ₹${amount}`, {
      body: `Customer ${customer} paid ₹${amount} via ${selectedApp}.`,
      icon: "https://unpkg.com/lucide-static@latest/icons/check-circle.svg"
    });
  }

  // Save changes
  saveStateToDB(dbInstance, state).then(() => {
    updateInterface();
  });
};

function triggerPaymentOverlayPopup(tx) {
  const overlay = document.getElementById("payment-overlay");
  const card = document.getElementById("payment-overlay-card");
  const amtLabel = document.getElementById("overlay-amount");
  const custLabel = document.getElementById("overlay-customer");
  const refLabel = document.getElementById("overlay-ref");
  const timeLabel = document.getElementById("overlay-time");
  const appContainer = document.getElementById("overlay-app-logo-container");

  if (!overlay || !card) return;

  // Clear existing auto-dismiss timer
  if (overlayDismissTimeoutId) {
    clearTimeout(overlayDismissTimeoutId);
    overlayDismissTimeoutId = null;
  }

  currentOverlayVoiceAmount = tx.amount;
  currentOverlayVoiceApp = tx.app;

  // Amount Counter Animation
  animateAmountCounter(amtLabel, tx.amount);
  
  // Other details
  custLabel.textContent = tx.customer;
  refLabel.textContent = tx.refNo;
  
  const timeStr = new Date(tx.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  timeLabel.textContent = timeStr;

  // UPI App Logo Injection
  if (appContainer) {
    appContainer.innerHTML = getUPIAppLogoSVG(tx.app);
  }

  // Make visible but start transparent/scaled-down
  overlay.classList.remove("hidden");
  overlay.classList.add("flex");
  overlay.offsetHeight; // trigger reflow

  // Smooth fade-in and scale-up transition
  overlay.classList.add("opacity-100");
  overlay.classList.remove("opacity-0");
  card.classList.add("scale-100");
  card.classList.remove("scale-90");

  // Fire Canvas Confetti
  runConfetti();

  // Play Lucide Icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Automatic dismiss after exactly 5 seconds
  overlayDismissTimeoutId = setTimeout(() => {
    dismissPaymentPopup();
  }, 5000);
}

window.dismissPaymentPopup = function() {
  const overlay = document.getElementById("payment-overlay");
  const card = document.getElementById("payment-overlay-card");
  if (!overlay || !card) return;

  // Clear timers
  if (overlayDismissTimeoutId) {
    clearTimeout(overlayDismissTimeoutId);
    overlayDismissTimeoutId = null;
  }

  // Fade out and scale down
  overlay.classList.remove("opacity-100");
  overlay.classList.add("opacity-0");
  card.classList.remove("scale-100");
  card.classList.add("scale-90");

  stopConfetti();

  // Hide block after fade completes
  setTimeout(() => {
    overlay.classList.add("hidden");
    overlay.classList.remove("flex");
  }, 300);
};

window.replayPopupVoice = function() {
  if (currentOverlayVoiceAmount > 0) {
    triggerSpeechAlert(currentOverlayVoiceAmount, currentOverlayVoiceApp);
  }
};

window.triggerCustomSimulation = function() {
  const amtInput = document.getElementById("custom-sim-amount");
  const appSelect = document.getElementById("custom-sim-app");
  if (!amtInput) return;

  const val = parseFloat(amtInput.value);
  if (isNaN(val) || val <= 0) {
    showToast("Please enter a valid simulated amount", "alert-circle");
    return;
  }

  const app = appSelect ? appSelect.value : "GPay";
  simulateReceipt(val, app);
  amtInput.value = ""; // clear
};

window.toggleDeveloperDrawer = function() {
  const drawer = document.getElementById("developer-drawer");
  if (drawer) {
    drawer.classList.toggle("hidden");
  }
};

// Double tap trigger on top-left brand logo unlocks dev simulator
let logoTapCount = 0;
let logoTapTimer = null;
const logoTrigger = document.getElementById("brand-logo-trigger");
if (logoTrigger) {
  logoTrigger.addEventListener("click", () => {
    logoTapCount++;
    if (logoTapCount === 2) {
      toggleDeveloperDrawer();
      showToast("Developer Mode Sandbox unlocked!", "terminal");
      logoTapCount = 0;
    }
    clearTimeout(logoTapTimer);
    logoTapTimer = setTimeout(() => {
      logoTapCount = 0;
    }, 400);
  });
}

// --- Dynamic Pure SVG Chart System ---
let currentReportRange = "daily";

window.changeReportRange = function() {
  const filter = document.getElementById("reports-range");
  if (filter) {
    currentReportRange = filter.value;
    buildInteractiveReportCharts();
  }
};

function buildInteractiveReportCharts() {
  const svg = document.getElementById("reports-svg-chart");
  const grossLabel = document.getElementById("reports-gross-vol");
  const txCountLabel = document.getElementById("reports-tx-count");
  if (!svg) return;

  svg.innerHTML = "";

  // Dynamic range aggregation from IndexedDB payments array
  let dataset = [];

  if (currentReportRange === "daily") {
    // 6 strategic intervals of the current day
    const intervals = ["09:00", "12:00", "15:00", "18:00", "21:00", "23:59"];
    dataset = intervals.map(label => ({ label, amount: 0, count: 0 }));

    const nowStr = new Date().toDateString();
    const todayPayments = state.payments.filter(p => new Date(p.timestamp).toDateString() === nowStr);

    todayPayments.forEach(p => {
      const hr = new Date(p.timestamp).getHours();
      let idx = 0;
      if (hr <= 9) idx = 0;
      else if (hr <= 12) idx = 1;
      else if (hr <= 15) idx = 2;
      else if (hr <= 18) idx = 3;
      else if (hr <= 21) idx = 4;
      else idx = 5;

      dataset[idx].amount += p.amount;
      dataset[idx].count += 1;
    });

  } else if (currentReportRange === "weekly") {
    // Last 7 days dynamic calculation (yesterday backwards)
    const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayLabel = daysOfWeek[d.getDay()];
      dataset.push({ label: dayLabel, amount: 0, count: 0, dateStr: d.toDateString() });
    }

    state.payments.forEach(p => {
      const pDateStr = new Date(p.timestamp).toDateString();
      const match = dataset.find(item => item.dateStr === pDateStr);
      if (match) {
        match.amount += p.amount;
        match.count += 1;
      }
    });

  } else {
    // Monthly overview (Last 6 calendar months dynamic aggregation)
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const monthLabel = months[d.getMonth()];
      dataset.push({ label: monthLabel, amount: 0, count: 0, monthIdx: d.getMonth(), year: d.getFullYear() });
    }

    state.payments.forEach(p => {
      const pDate = new Date(p.timestamp);
      const mIdx = pDate.getMonth();
      const yr = pDate.getFullYear();
      const match = dataset.find(item => item.monthIdx === mIdx && item.year === yr);
      if (match) {
        match.amount += p.amount;
        match.count += 1;
      }
    });
  }

  // Calculate gross sums and display
  const totalAmount = dataset.reduce((sum, item) => sum + item.amount, 0);
  const totalTx = dataset.reduce((sum, item) => sum + item.count, 0);

  if (grossLabel) grossLabel.textContent = `₹${totalAmount.toLocaleString('en-IN')}`;
  if (txCountLabel) txCountLabel.textContent = `${totalTx} Txn${totalTx === 1 ? '' : 's'}`;

  // Draw pure responsive SVG chart
  const width = 400;
  const height = 180;
  const paddingLeft = 40;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 30;

  const graphWidth = width - paddingLeft - paddingRight;
  const graphHeight = height - paddingTop - paddingBottom;

  const maxVal = Math.max(...dataset.map(d => d.amount)) * 1.15 || 100;

  // Render horizontal chart grid lines
  for (let i = 0; i <= 4; i++) {
    const yVal = paddingTop + (graphHeight * (4 - i)) / 4;
    const gridAmount = Math.round((maxVal * i) / 4);

    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", paddingLeft);
    line.setAttribute("y1", yVal);
    line.setAttribute("x2", width - paddingRight);
    line.setAttribute("y2", yVal);
    line.setAttribute("stroke", state.darkMode ? "#1e293b" : "#f1f5f9");
    line.setAttribute("stroke-width", "1.5");
    svg.appendChild(line);

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", paddingLeft - 8);
    text.setAttribute("y", yVal + 3);
    text.setAttribute("fill", "#94a3b8");
    text.setAttribute("font-size", "8");
    text.setAttribute("font-family", "monospace");
    text.setAttribute("text-anchor", "end");
    text.textContent = gridAmount >= 1000 ? `${(gridAmount / 1000).toFixed(1)}k` : gridAmount;
    svg.appendChild(text);
  }

  // Draw bars
  const barWidth = Math.min((graphWidth / dataset.length) * 0.45, 24);
  const spacing = graphWidth / dataset.length;

  dataset.forEach((d, idx) => {
    const xVal = paddingLeft + (idx * spacing) + (spacing - barWidth) / 2;
    const barHeight = (d.amount / maxVal) * graphHeight;
    const yVal = height - paddingBottom - barHeight;

    const rect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    rect.setAttribute("x", xVal);
    rect.setAttribute("y", yVal);
    rect.setAttribute("width", barWidth);
    rect.setAttribute("height", Math.max(barHeight, 4));
    rect.setAttribute("rx", "4");
    rect.setAttribute("fill", "url(#barGradient)");
    rect.setAttribute("class", "cursor-pointer transition duration-300 hover:opacity-80");

    rect.addEventListener("click", () => {
      showToast(`${d.label}: ₹${d.amount.toLocaleString('en-IN')} (${d.count} Txn${d.count === 1 ? '' : 's'})`, "bar-chart-3");
    });
    svg.appendChild(rect);

    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", xVal + barWidth / 2);
    text.setAttribute("y", height - 10);
    text.setAttribute("fill", "#64748b");
    text.setAttribute("font-size", "8");
    text.setAttribute("font-weight", "bold");
    text.setAttribute("text-anchor", "middle");
    text.textContent = d.label;
    svg.appendChild(text);
  });

  // Inject linear color gradients
  const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
  const linearGradient = document.createElementNS("http://www.w3.org/2000/svg", "linearGradient");
  linearGradient.setAttribute("id", "barGradient");
  linearGradient.setAttribute("x1", "0");
  linearGradient.setAttribute("y1", "0");
  linearGradient.setAttribute("x2", "0");
  linearGradient.setAttribute("y2", "1");

  const stop1 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
  stop1.setAttribute("offset", "0%");
  stop1.setAttribute("stop-color", "#2563eb");

  const stop2 = document.createElementNS("http://www.w3.org/2000/svg", "stop");
  stop2.setAttribute("offset", "100%");
  stop2.setAttribute("stop-color", "#1d4ed8");

  linearGradient.appendChild(stop1);
  linearGradient.appendChild(stop2);
  defs.appendChild(linearGradient);
  svg.appendChild(defs);
}

// --- Dynamic Ledger Book and Payment History Engine ---
let ledgerFilterType = "today";

window.setLedgerFilter = function(filterType) {
  ledgerFilterType = filterType;

  const filterButtons = {
    "today": "filter-btn-today",
    "yesterday": "filter-btn-yesterday",
    "7days": "filter-btn-7days",
    "month": "filter-btn-month",
    "custom": "filter-btn-custom"
  };

  Object.keys(filterButtons).forEach(key => {
    const btn = document.getElementById(filterButtons[key]);
    if (btn) {
      if (key === filterType) {
        btn.className = "px-2.5 py-1 text-[10px] font-bold rounded-full border border-blue-600 bg-blue-600 text-white transition duration-200 cursor-pointer shadow-sm";
      } else {
        btn.className = "px-2.5 py-1 text-[10px] font-bold rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition duration-200 cursor-pointer";
      }
    }
  });

  const customContainer = document.getElementById("ledger-custom-date-container");
  if (customContainer) {
    if (filterType === "custom") {
      customContainer.classList.remove("hidden");
    } else {
      customContainer.classList.add("hidden");
    }
  }

  window.filterAndRenderLedger();
};

function filterPayments(payments) {
  const query = (document.getElementById("ledger-search-input")?.value || "").trim().toLowerCase();
  
  const startOfDay = (d) => {
    const nd = new Date(d);
    nd.setHours(0, 0, 0, 0);
    return nd;
  };

  const now = new Date();
  const todayStart = startOfDay(now);

  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);
  const yesterdayEnd = new Date(todayStart);
  yesterdayEnd.setMilliseconds(-1);

  const sevenDaysAgo = new Date(todayStart);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

  let filtered = payments;

  // Search by Customer, Amount, or Tx ID
  if (query) {
    filtered = filtered.filter(tx => {
      const nameMatch = tx.customer.toLowerCase().includes(query);
      const idMatch = tx.id.toLowerCase().includes(query) || (tx.refNo && tx.refNo.toLowerCase().includes(query));
      const amountMatch = String(tx.amount).includes(query);
      return nameMatch || idMatch || amountMatch;
    });
  }

  // Filter by Range
  if (ledgerFilterType === "today") {
    filtered = filtered.filter(tx => new Date(tx.timestamp) >= todayStart);
  } else if (ledgerFilterType === "yesterday") {
    filtered = filtered.filter(tx => {
      const d = new Date(tx.timestamp);
      return d >= yesterdayStart && d <= yesterdayEnd;
    });
  } else if (ledgerFilterType === "7days") {
    filtered = filtered.filter(tx => new Date(tx.timestamp) >= sevenDaysAgo);
  } else if (ledgerFilterType === "month") {
    filtered = filtered.filter(tx => new Date(tx.timestamp) >= thisMonthStart);
  } else if (ledgerFilterType === "custom") {
    const startVal = document.getElementById("ledger-date-start")?.value;
    const endVal = document.getElementById("ledger-date-end")?.value;
    if (startVal) {
      const sDate = new Date(startVal);
      sDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(tx => new Date(tx.timestamp) >= sDate);
    }
    if (endVal) {
      const eDate = new Date(endVal);
      eDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(tx => new Date(tx.timestamp) <= eDate);
    }
  }

  return filtered;
}

window.filterAndRenderLedger = function() {
  const filtered = filterPayments(state.payments);
  renderLedgerList(filtered);
};

function renderLedgerList(payments) {
  const container = document.getElementById("ledger-list");
  if (!container) return;

  if (payments.length === 0) {
    container.innerHTML = `
      <div class="flex flex-col items-center justify-center text-center py-10 px-4 space-y-3 bg-slate-50 dark:bg-slate-800/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
        <div class="h-11 w-11 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
          <i data-lucide="inbox" class="h-5 w-5"></i>
        </div>
        <div>
          <h4 class="text-xs font-black text-slate-700 dark:text-slate-300 uppercase">No matching transactions</h4>
          <p class="text-[10px] text-slate-400 mt-1 max-w-xs">Try adjusting your keyword query or switching the date ranges above.</p>
        </div>
        <button onclick="simulateReceipt(10)" class="px-3.5 py-2 text-[10px] font-bold text-white bg-blue-600 rounded-xl hover:bg-blue-700 active:scale-95 transition cursor-pointer shadow-sm">
          Simulate ₹10 Payment
        </button>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();
    return;
  }

  container.innerHTML = "";
  payments.forEach(tx => {
    const d = new Date(tx.timestamp);
    const dateStr = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    const timeStr = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

    const appColors = {
      "GPay": "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border-blue-100 dark:border-blue-900/30",
      "PhonePe": "bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 border-purple-100 dark:border-purple-900/30",
      "Paytm": "bg-sky-50 text-sky-700 dark:bg-sky-950/20 dark:text-sky-400 border-sky-100 dark:border-sky-900/30",
      "BHIM": "bg-orange-50 text-orange-700 dark:bg-orange-950/20 dark:text-orange-400 border-orange-100 dark:border-orange-900/30"
    };

    const appClass = appColors[tx.app] || "bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-slate-200/50";

    const initials = tx.customer.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    const noteIndicator = tx.notes ? `
      <span class="inline-flex items-center gap-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[8.5px] px-1.5 py-0.2" title="${tx.notes}">
        <i data-lucide="sticky-note" class="h-2.5 w-2.5"></i> Note
      </span>
    ` : "";

    const item = document.createElement("div");
    item.className = "flex items-center justify-between p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/80 hover:bg-slate-100/50 dark:hover:bg-slate-800/60 cursor-pointer active:scale-[0.99] transition duration-150";
    item.onclick = () => window.openDetailModal(tx.id);

    item.innerHTML = `
      <div class="flex items-center gap-3">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 text-xs font-black border border-blue-100/30">
          ${initials}
        </div>
        <div class="space-y-0.5">
          <div class="flex items-center gap-1.5">
            <h4 class="text-xs font-black text-slate-800 dark:text-white">${tx.customer}</h4>
            ${noteIndicator}
          </div>
          <p class="text-[9px] text-slate-400 dark:text-slate-500 font-medium font-sans">
            ${dateStr} • ${timeStr} • <span class="font-mono">${tx.refNo}</span>
          </p>
        </div>
      </div>
      <div class="text-right space-y-1">
        <p class="text-xs font-black font-mono text-emerald-600 dark:text-emerald-400">+₹${tx.amount.toLocaleString('en-IN')}</p>
        <span class="inline-block border text-[7.5px] font-black tracking-wider px-1.5 py-0.2 rounded-md ${appClass}">${tx.app.toUpperCase()}</span>
      </div>
    `;
    container.appendChild(item);
  });

  if (window.lucide) window.lucide.createIcons();
}

// --- Payment Receipt Details Popup Modal Logic ---
let currentDetailPaymentId = null;

window.openDetailModal = function(txId) {
  const tx = state.payments.find(p => p.id === txId);
  if (!tx) return;

  currentDetailPaymentId = txId;

  const modal = document.getElementById("payment-detail-modal");
  const initialsEl = document.getElementById("detail-cust-initials");
  const customerEl = document.getElementById("detail-customer");
  const amountEl = document.getElementById("detail-amount");
  const statusEl = document.getElementById("detail-status");
  const dateEl = document.getElementById("detail-date");
  const timeEl = document.getElementById("detail-time");
  const appBadgeEl = document.getElementById("detail-app-badge");
  const refEl = document.getElementById("detail-ref");
  const notesInput = document.getElementById("detail-notes-input");

  // Shop info on Receipt Modal
  const shopNameEl = document.getElementById("detail-shop-name");
  const shopLogoImg = document.getElementById("detail-shop-logo");
  const shopLogoPlaceholder = document.getElementById("detail-shop-logo-placeholder");
  const shopGstEl = document.getElementById("detail-shop-gst");

  if (shopNameEl) shopNameEl.textContent = state.shopName;
  if (shopLogoImg && shopLogoPlaceholder) {
    if (state.shopLogo) {
      shopLogoImg.src = state.shopLogo;
      shopLogoImg.classList.remove("hidden");
      shopLogoPlaceholder.classList.add("hidden");
    } else {
      shopLogoImg.src = "";
      shopLogoImg.classList.add("hidden");
      shopLogoPlaceholder.classList.remove("hidden");
    }
  }
  if (shopGstEl) {
    if (state.gstNumber) {
      shopGstEl.textContent = `GSTIN: ${state.gstNumber}`;
      shopGstEl.classList.remove("hidden");
    } else {
      shopGstEl.classList.add("hidden");
    }
  }

  if (!modal) return;

  if (initialsEl) {
    initialsEl.textContent = tx.customer.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
  }
  if (customerEl) customerEl.textContent = tx.customer;
  if (amountEl) {
    amountEl.textContent = `+₹${tx.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  }

  const status = tx.status || "Success";
  if (statusEl) {
    statusEl.textContent = `● ${status.toUpperCase()}`;
    if (status.toLowerCase() === "success") {
      statusEl.className = "inline-flex rounded-full bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 text-[9px] font-black text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30";
    } else if (status.toLowerCase() === "pending") {
      statusEl.className = "inline-flex rounded-full bg-amber-50 dark:bg-amber-950/40 px-2 py-0.5 text-[9px] font-black text-amber-700 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30";
    } else {
      statusEl.className = "inline-flex rounded-full bg-rose-50 dark:bg-rose-950/40 px-2 py-0.5 text-[9px] font-black text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/30";
    }
  }

  const d = new Date(tx.timestamp);
  if (dateEl) {
    dateEl.textContent = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }
  if (timeEl) {
    timeEl.textContent = d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  }

  // Render UPI App Logo SVG inside receipt grid
  const appLogoContainer = document.getElementById("detail-app-logo-container");
  if (appLogoContainer) {
    appLogoContainer.innerHTML = getUPIAppLogoSVG(tx.app);
  } else if (appBadgeEl) {
    appBadgeEl.textContent = tx.app.toUpperCase();
    const appColors = {
      "GPay": "bg-blue-50 text-blue-700 border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30",
      "PhonePe": "bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/30",
      "Paytm": "bg-sky-50 text-sky-700 border-sky-100 dark:bg-sky-950/20 dark:text-sky-400 dark:border-sky-900/30",
      "BHIM": "bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/30"
    };
    appBadgeEl.className = `inline-block border text-[8.5px] font-black tracking-wider px-2 py-0.5 rounded-md ${appColors[tx.app] || 'bg-slate-50 text-slate-700 border-slate-200'} font-sans`;
  }

  if (refEl) refEl.textContent = tx.refNo || tx.id;
  if (notesInput) notesInput.value = tx.notes || "";

  modal.classList.remove("hidden");
  modal.classList.add("flex");

  if (window.lucide) window.lucide.createIcons();
};

window.closeDetailModal = function() {
  const modal = document.getElementById("payment-detail-modal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }
  currentDetailPaymentId = null;
};

window.saveDetailNote = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (!tx) return;

  const notesInput = document.getElementById("detail-notes-input");
  if (notesInput) {
    tx.notes = notesInput.value.trim();
    saveStateToDB(dbInstance, state).then(() => {
      showToast("Transaction notes saved successfully!", "sticky-note");
      updateInterface();
    });
  }
};

window.replayDetailVoice = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (tx) {
    triggerSpeechAlert(tx.amount, tx.app);
  }
};

window.copyDetailTxID = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (tx) {
    navigator.clipboard.writeText(tx.refNo || tx.id).then(() => {
      showToast("Transaction Reference ID copied!", "check-circle");
    });
  }
};

window.downloadDetailSlip = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (!tx) return;

  const text = `
----------------------------------
      LVS SOUNDBOX RECEIPT
----------------------------------
Store:       ${state.shopName}
Owner:       ${state.ownerName}
UPI ID:      ${state.upiId}
Address:     ${state.address || 'N/A'}
GSTIN:       ${state.gstNumber || 'N/A'}
----------------------------------
Customer:    ${tx.customer}
Amount:      INR ${tx.amount.toFixed(2)}
Date/Time:   ${new Date(tx.timestamp).toLocaleString()}
Channel:     UPI via ${tx.app}
Txn Ref No:  ${tx.refNo}
Status:      SUCCESSFUL
Notes:       ${tx.notes || 'N/A'}
----------------------------------
      Thank you for your business!
----------------------------------
`;

  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LVS-Receipt-${tx.refNo || tx.id}.txt`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  a.remove();

  showToast("Receipt downloaded successfully!", "download");
};

window.shareReceipt = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (!tx) return;

  const shareText = `
🧾 PAYMENT RECEIPT 🧾
----------------------------------
Shop:        ${state.shopName}
Owner:       ${state.ownerName}
UPI ID:      ${state.upiId}
Address:     ${state.address || 'N/A'}
GSTIN:       ${state.gstNumber || 'N/A'}
----------------------------------
Customer:    ${tx.customer}
Amount:      ₹${tx.amount.toFixed(2)}
Date:        ${new Date(tx.timestamp).toLocaleDateString('en-IN')}
Time:        ${new Date(tx.timestamp).toLocaleTimeString('en-IN')}
UPI App:     ${tx.app}
Txn Ref No:  ${tx.refNo}
Status:      SUCCESSFUL
Notes:       ${tx.notes || 'N/A'}
----------------------------------
Thank you for your business!
`;

  if (navigator.share) {
    navigator.share({
      title: `Payment Receipt - ${state.shopName}`,
      text: shareText
    }).catch(err => {
      console.warn("Share aborted:", err);
    });
  } else {
    navigator.clipboard.writeText(shareText).then(() => {
      showToast("Receipt copied to clipboard!", "check-circle");
    }).catch(() => {
      showToast("Could not copy receipt", "alert-triangle");
    });
  }
};

window.printReceipt = function() {
  if (!currentDetailPaymentId) return;
  const tx = state.payments.find(p => p.id === currentDetailPaymentId);
  if (!tx) return;

  const printWindow = window.open("", "_blank", "width=600,height=800");
  if (!printWindow) {
    showToast("Pop-up blocked! Please allow pop-ups to print receipt.", "alert-triangle");
    return;
  }

  const logoHtml = state.shopLogo ? `<img src="${state.shopLogo}" style="max-height: 80px; max-width: 80px; border-radius: 12px; margin-bottom: 10px;" />` : '';
  const gstHtml = state.gstNumber ? `<p style="margin: 2px 0;">GSTIN: ${state.gstNumber}</p>` : '';
  const addressHtml = state.address ? `<p style="margin: 2px 0; font-size: 11px; color: #555;">${state.address}</p>` : '';
  const notesHtml = tx.notes ? `<div style="margin-top: 15px; border-top: 1px dashed #ccc; padding-top: 10px; text-align: left; font-size: 11px;"><strong>Notes:</strong> ${tx.notes}</div>` : '';

  printWindow.document.write(`
    <html>
      <head>
        <title>LVS Receipt - ${tx.refNo}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Courier+Prime:wght@400;700&display=swap');
          body {
            font-family: 'Courier Prime', monospace;
            padding: 20px;
            max-width: 380px;
            margin: 0 auto;
            text-align: center;
            color: #000;
            background: #fff;
          }
          .header {
            margin-bottom: 20px;
          }
          .header h2 {
            margin: 5px 0;
            font-size: 18px;
            font-weight: bold;
          }
          .header p {
            margin: 2px 0;
            font-size: 12px;
          }
          .divider {
            border-top: 1px dashed #000;
            margin: 15px 0;
          }
          .details-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 12px;
            text-align: left;
          }
          .details-table td {
            padding: 4px 0;
            vertical-align: top;
          }
          .details-table td:last-child {
            text-align: right;
          }
          .amount {
            font-size: 20px;
            font-weight: bold;
            margin: 15px 0;
          }
          .footer {
            margin-top: 30px;
            font-size: 11px;
          }
          @media print {
            body { padding: 10px; }
            @page { margin: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          ${logoHtml}
          <h2>${state.shopName}</h2>
          <p>Owner: ${state.ownerName}</p>
          <p>Mobile: ${state.mobileNumber}</p>
          <p>UPI ID: ${state.upiId}</p>
          ${gstHtml}
          ${addressHtml}
        </div>

        <div class="divider"></div>

        <p style="font-size: 14px; font-weight: bold; margin: 10px 0;">PAYMENT RECEIPT</p>
        <div class="amount">₹${tx.amount.toFixed(2)}</div>
        <p style="font-size: 11px; color: #555; margin: -5px 0 15px 0;">Status: SUCCESSFUL</p>

        <table class="details-table">
          <tr>
            <td>Customer Name:</td>
            <td><strong>${tx.customer}</strong></td>
          </tr>
          <tr>
            <td>Date/Time:</td>
            <td>${new Date(tx.timestamp).toLocaleString('en-IN')}</td>
          </tr>
          <tr>
            <td>UPI App:</td>
            <td>${tx.app}</td>
          </tr>
          <tr>
            <td>Transaction ID:</td>
            <td style="word-break: break-all; font-size: 11px;">${tx.refNo}</td>
          </tr>
        </table>

        ${notesHtml}

        <div class="divider"></div>

        <div class="footer">
          <p>Generated via LVS Soundbox</p>
          <p>Thank you for your business!</p>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
};

window.downloadReceiptPDF = function() {
  showToast("Opening system print setup. Choose 'Save as PDF' to download receipt.", "info");
  setTimeout(() => {
    window.printReceipt();
  }, 1000);
};

// --- Data Export Utilities (CSV/Excel/Print PDF) ---
window.exportToFormat = function(format) {
  const filteredPayments = filterPayments(state.payments);
  if (filteredPayments.length === 0) {
    showToast("No transaction records available to export for current filters", "alert-circle");
    return;
  }

  if (format === "csv") {
    let content = "\ufeffTransaction ID,Customer,Amount (INR),Date,Time,UPI App,Status,Notes\n";
    filteredPayments.forEach(tx => {
      const d = new Date(tx.timestamp);
      const dateStr = d.toLocaleDateString('en-IN');
      const timeStr = d.toLocaleTimeString('en-IN', { hour12: false });
      const notesClean = (tx.notes || "").replace(/"/g, '""');
      content += `"${tx.refNo || tx.id}","${tx.customer}",${tx.amount},"${dateStr}","${timeStr}","${tx.app}","${tx.status || 'Success'}","${notesClean}"\n`;
    });

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LVS-Merchant-Ledger-${Date.now()}.csv`;
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    link.remove();
    showToast("Statement successfully downloaded as CSV", "check-circle");

  } else if (format === "xlsx" || format === "xls") {
    let content = "\ufeffTransaction ID\tCustomer\tAmount (INR)\tDate\tTime\tUPI App\tStatus\tNotes\n";
    filteredPayments.forEach(tx => {
      const d = new Date(tx.timestamp);
      const dateStr = d.toLocaleDateString('en-IN');
      const timeStr = d.toLocaleTimeString('en-IN', { hour12: false });
      content += `${tx.refNo || tx.id}\t${tx.customer}\t${tx.amount}\t${dateStr}\t${timeStr}\t${tx.app}\t${tx.status || 'Success'}\t${tx.notes || ''}\n`;
    });

    const blob = new Blob([content], { type: "application/vnd.ms-excel;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LVS-Merchant-Ledger-${Date.now()}.xls`;
    document.body.appendChild(link);
    link.click();
    window.URL.revokeObjectURL(url);
    link.remove();
    showToast("Statement successfully downloaded as Excel workbook", "check-circle");

  } else if (format === "pdf") {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showToast("Pop-up blocked! Please allow pop-ups to export PDF.", "alert-triangle");
      return;
    }

    let rowsHTML = "";
    let grandTotal = 0;
    filteredPayments.forEach(tx => {
      grandTotal += tx.amount;
      const d = new Date(tx.timestamp);
      rowsHTML += `
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 10px; font-family: monospace; font-size: 11px;">${tx.refNo || tx.id}</td>
          <td style="padding: 10px; font-weight: bold;">${tx.customer}</td>
          <td style="padding: 10px;">${d.toLocaleDateString('en-IN')} ${d.toLocaleTimeString('en-IN', {hour: '2-digit', minute:'2-digit'})}</td>
          <td style="padding: 10px;">${tx.app}</td>
          <td style="padding: 10px; text-align: right; font-weight: bold; color: #10b981;">₹${tx.amount.toFixed(2)}</td>
        </tr>
      `;
    });

    printWindow.document.write(`
      <html>
        <head>
          <title>LVS Merchant Ledger Statement</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #334155; padding: 40px; margin: 0; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .title h1 { margin: 0; font-size: 24px; color: #1e293b; }
            .title p { margin: 5px 0 0 0; font-size: 13px; color: #64748b; }
            .meta { text-align: right; font-size: 12px; line-height: 1.6; }
            .summary { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 15px 20px; display: flex; justify-content: space-between; margin-bottom: 30px; font-size: 14px; }
            .summary div { font-weight: bold; }
            .summary span { color: #64748b; font-weight: normal; margin-right: 5px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            th { background: #f1f5f9; padding: 12px 10px; text-align: left; font-size: 11px; text-transform: uppercase; color: #475569; letter-spacing: 0.5px; }
            .footer { text-align: center; border-top: 1px solid #e2e8f0; padding-top: 20px; font-size: 11px; color: #94a3b8; margin-top: 50px; }
            @media print {
              body { padding: 10px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="title">
              <h1>${state.shopName}</h1>
              <p>Merchant Ledger Statement Report</p>
            </div>
            <div class="meta">
              <strong>Owner:</strong> ${state.ownerName}<br>
              <strong>UPI VPA:</strong> ${state.upiId}<br>
              <strong>Date Generated:</strong> ${new Date().toLocaleString()}<br>
            </div>
          </div>
          
          <div class="summary">
            <div><span>Total Transactions:</span> ${filteredPayments.length}</div>
            <div style="color: #1d4ed8;"><span>Total Value:</span> ₹${grandTotal.toFixed(2)}</div>
          </div>

          <table>
            <thead>
              <tr>
                <th style="width: 25%;">Transaction ID</th>
                <th>Customer / Payer</th>
                <th style="width: 25%;">Date & Time</th>
                <th>Channel</th>
                <th style="text-align: right;">Amount</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHTML}
            </tbody>
          </table>

          <div class="footer">
            Generated securely by LVS Soundbox Merchant Terminal. All transactions stored in IndexedDB.
          </div>
          
          <script>
            window.onload = function() {
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }
};

// --- Settings Master Submit Changes ---
window.saveMerchantSettings = function() {
  const shopNameInput = document.getElementById("settings-shop-name");
  const ownerNameInput = document.getElementById("settings-owner-name");
  const mobileInput = document.getElementById("settings-mobile");
  const upiIdInput = document.getElementById("settings-upi-id");
  const voicePackSelect = document.getElementById("settings-voice-pack");
  const volumeRange = document.getElementById("settings-volume");
  const speedRange = document.getElementById("settings-speed");
  const pitchRange = document.getElementById("settings-pitch");
  const chimeToggle = document.getElementById("settings-chime");

  if (!shopNameInput || !upiIdInput) return;

  const shopName = shopNameInput.value.trim();
  const upiId = upiIdInput.value.trim();

  if (!shopName) {
    showToast("Merchant name cannot be blank!", "alert-circle");
    return;
  }

  if (!upiId || !upiId.includes("@")) {
    showToast("Please enter a valid business UPI ID / VPA!", "alert-circle");
    return;
  }

  state.shopName = shopName;
  state.ownerName = ownerNameInput ? ownerNameInput.value.trim() : state.ownerName;
  state.mobileNumber = mobileInput ? mobileInput.value.trim() : state.mobileNumber;
  state.upiId = upiId;
  state.voicePack = voicePackSelect ? voicePackSelect.value : state.voicePack;
  state.volume = volumeRange ? parseFloat(volumeRange.value) : state.volume;
  state.speed = speedRange ? parseFloat(speedRange.value) : state.speed;
  state.pitch = pitchRange ? parseFloat(pitchRange.value) : state.pitch;
  state.introChime = chimeToggle ? chimeToggle.checked : state.introChime;

  saveStateToDB(dbInstance, state).then(() => {
    updateInterface();
    showToast("Merchant profile saved!", "check-circle");
    setTimeout(() => {
      navigateTo("home");
    }, 800);
  });
};

function guessVoiceGender(v) {
  const nameLower = v.name.toLowerCase();
  if (nameLower.includes("female") || nameLower.includes("zira") || nameLower.includes("sangeeta") || nameLower.includes("heera") || nameLower.includes("veena") || nameLower.includes("swara") || nameLower.includes("shanta") || nameLower.includes("hazel") || nameLower.includes("susan") || nameLower.includes("karen") || nameLower.includes("tessa") || nameLower.includes("en-us-language")) {
    return "Female";
  }
  if (nameLower.includes("male") || nameLower.includes("david") || nameLower.includes("ravi") || nameLower.includes("prakash") || nameLower.includes("harsh") || nameLower.includes("george") || nameLower.includes("mark") || nameLower.includes("richard")) {
    return "Male";
  }
  return "Unknown";
}

window.refreshSystemVoices = function() {
  if (!('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  
  // Update Diagnostic Info
  const diagCountEl = document.getElementById("diag-voice-count");
  if (diagCountEl) diagCountEl.textContent = voices.length;
  
  const diagPackEl = document.getElementById("diag-voice-pack");
  if (diagPackEl) {
    if (state.voicePack === "te-female") diagPackEl.textContent = "Telugu Female";
    else if (state.voicePack === "te-male") diagPackEl.textContent = "Telugu Male";
    else if (state.voicePack === "hi-female") diagPackEl.textContent = "Hindi Female";
    else if (state.voicePack === "en-male") diagPackEl.textContent = "English Male";
    else diagPackEl.textContent = "English Female";
  }

  // Find Telugu Voice using priority matching:
  // Order:
  // 1. te-IN
  // 2. Telugu
  // 3. Google Telugu
  // 4. Microsoft Telugu
  // 5. Any voice where lang starts with "te"
  let teluguVoice = null;
  if (voices.length > 0) {
    teluguVoice = findTeluguVoice(voices);
  }

  const statusEl = document.getElementById("diag-telugu-status");
  const instEl = document.getElementById("telugu-instructions");

  if (teluguVoice) {
    if (statusEl) {
      statusEl.textContent = `Available (${teluguVoice.name})`;
      statusEl.className = "font-bold text-emerald-600 dark:text-emerald-400 text-right";
    }
    if (instEl) instEl.classList.add("hidden");
  } else {
    if (statusEl) {
      statusEl.textContent = "Not Installed / Missing";
      statusEl.className = "font-bold text-rose-600 dark:text-rose-400 text-right";
    }
    if (instEl) instEl.classList.remove("hidden");
  }

  // Populate dynamic select override dropdown
  const select = document.getElementById("settings-system-voice");
  if (select) {
    select.innerHTML = '<option value="">-- Let Soundbox Select Automatically --</option>';
    
    // Sort voices by name
    const sortedVoices = [...voices].sort((a, b) => a.name.localeCompare(b.name));
    
    sortedVoices.forEach((v) => {
      const gender = guessVoiceGender(v);
      const genderStr = gender !== "Unknown" ? `, Gender: ${gender}` : "";
      const option = document.createElement("option");
      option.value = v.name;
      option.textContent = `${v.name} (${v.lang}${genderStr})`;
      if (state.systemVoiceOverride === v.name) {
        option.selected = true;
      }
      select.appendChild(option);
    });
  }

  // Show active speaking voice info
  let activeVoiceName = "System Default / Auto Selected";
  let activeVoiceLang = "-";
  
  if (state.systemVoiceOverride) {
    const overrideMatch = voices.find(v => v.name === state.systemVoiceOverride);
    if (overrideMatch) {
      activeVoiceName = overrideMatch.name;
      activeVoiceLang = overrideMatch.lang;
    }
  } else {
    // Determine active voice based on selected voicePack
    const voicePack = state.voicePack;
    let targetLang = "en-US";
    let targetGender = "female";
    if (voicePack.startsWith("te")) {
      targetLang = "te-IN";
      targetGender = voicePack.endsWith("female") ? "female" : "male";
    } else if (voicePack.startsWith("hi")) {
      targetLang = "hi-IN";
      targetGender = "female";
    } else if (voicePack === "en-male") {
      targetLang = "en-US";
      targetGender = "male";
    } else {
      targetLang = "en-GB";
      targetGender = "female";
    }

    let match = null;
    if (targetLang.startsWith("te") && teluguVoice) {
      match = teluguVoice;
    } else {
      match = voices.find(v => {
        const nameLower = v.name.toLowerCase();
        const langLower = v.lang.toLowerCase();
        if (langLower === targetLang.toLowerCase() || langLower.startsWith(targetLang.split('-')[0])) {
          if (targetGender === "female" && (nameLower.includes("female") || nameLower.includes("zira") || nameLower.includes("sangeeta") || nameLower.includes("heera") || nameLower.includes("veena") || nameLower.includes("swara"))) return true;
          if (targetGender === "male" && (nameLower.includes("male") || nameLower.includes("david") || nameLower.includes("ravi") || nameLower.includes("prakash") || nameLower.includes("harsh"))) return true;
          return true;
        }
        return false;
      });
    }

    if (match) {
      activeVoiceName = match.name;
      activeVoiceLang = match.lang;
    } else {
      activeVoiceLang = targetLang;
      activeVoiceName = `Cloud Fallback Stream (${targetLang})`;
    }
  }

  const activeVoiceEl = document.getElementById("diag-active-voice");
  if (activeVoiceEl) activeVoiceEl.textContent = activeVoiceName;

  const activeLangEl = document.getElementById("diag-voice-lang");
  if (activeLangEl) activeLangEl.textContent = activeVoiceLang;
};

window.manuallyRefreshVoices = function() {
  window.refreshSystemVoices();
  showToast("System voices successfully reloaded", "rotate-cw");
};

window.changeSystemVoiceOverride = function() {
  const select = document.getElementById("settings-system-voice");
  if (select) {
    state.systemVoiceOverride = select.value;
    saveStateToDB(dbInstance, state).then(() => {
      window.refreshSystemVoices();
      showToast("System voice override updated!", "check-circle");
    });
  }
};

window.changeVoicePack = function() {
  const select = document.getElementById("settings-voice-pack");
  if (select) {
    const selectedPack = select.value;
    
    if (selectedPack.startsWith("te")) {
      // Check if Telugu voice is available
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const teluguVoice = findTeluguVoice(voices);
        if (!teluguVoice) {
          // Telugu voice is missing! Show warning toast
          showToast("Telugu voice is not installed on this device.", "alert-triangle");
          
          // Auto fallback to English
          const fallbackPack = selectedPack === "te-male" ? "en-male" : "en-female";
          state.voicePack = fallbackPack;
          select.value = fallbackPack;
          
          saveStateToDB(dbInstance, state).then(() => {
            window.refreshSystemVoices();
          });
          return;
        }
      }
    }
    
    state.voicePack = selectedPack;
    saveStateToDB(dbInstance, state).then(() => {
      window.refreshSystemVoices();
    });
  }
};

window.testSelectedVoice = function() {
  triggerSpeechAlert(250);
  showToast("Playing Test Voice Chime...", "volume-2");
};

// --- JSON Backup, Import and Purge utilities ---
window.exportJSONBackup = function() {
  const jsonStr = JSON.stringify(state, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `LVS-Soundbox-ConfigBackup-${Date.now()}.json`;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  a.remove();
  showToast("Configuration backed up successfully!", "download-cloud");
};

window.importJSONBackup = function(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const parsed = JSON.parse(e.target.result);
      if (parsed.shopName && parsed.upiId) {
        state = { ...state, ...parsed };
        saveStateToDB(dbInstance, state).then(() => {
          updateInterface();
          showToast("Data backup successfully restored!", "check-circle");
        });
      } else {
        showToast("Invalid backup JSON file structure", "shield-alert");
      }
    } catch (err) {
      showToast("Failed to parse configuration file", "shield-alert");
    }
  };
  reader.readAsText(file);
};

window.clearHistoryLogs = function() {
  if (confirm("WARNING: Are you absolutely sure you want to purge all transaction history and reset configurations? This action is irreversible.")) {
    state = { ...DEFAULT_SETTINGS, payments: [] };
    saveStateToDB(dbInstance, state).then(() => {
      updateInterface();
      showToast("Application data reset completed", "trash-2");
    });
  }
};

// --- Global Toast Alerts ---
let toastTimer = null;
window.showToast = function(message, iconName = "info") {
  const toast = document.getElementById("global-toast");
  const msgSpan = document.getElementById("toast-message");
  const iconSpan = document.getElementById("toast-icon");

  if (!toast || !msgSpan) return;

  if (toastTimer) clearTimeout(toastTimer);

  msgSpan.textContent = message;
  if (iconSpan && iconName) {
    iconSpan.setAttribute("data-lucide", iconName);
    if (window.lucide) window.lucide.createIcons();
  }

  toast.classList.remove("opacity-0", "translate-y-4", "scale-95");
  toast.classList.add("opacity-100", "translate-y-0", "scale-100", "pointer-events-auto");

  toastTimer = setTimeout(() => {
    toast.classList.add("opacity-0", "translate-y-4", "scale-95");
    toast.classList.remove("opacity-100", "translate-y-0", "scale-100", "pointer-events-auto");
  }, 3000);
};

// --- Live Clock Engine ---
function initializeClock() {
  const clockEl = document.getElementById("live-time");
  if (!clockEl) return;

  const tick = () => {
    const now = new Date();
    clockEl.textContent = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + " • " + now.toLocaleTimeString('en-IN', { hour12: false });
  };
  
  setInterval(tick, 1000);
  tick();
}

// --- Business Profile Handling ---
window.handleLogoUpload = function(event) {
  const file = event.target.files[0];
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    showToast("Image size should be less than 2MB", "alert-triangle");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Data = e.target.result;
    state.shopLogo = base64Data;
    
    const preview = document.getElementById("profile-logo-preview");
    const placeholder = document.getElementById("profile-logo-placeholder");
    if (preview && placeholder) {
      preview.src = base64Data;
      preview.classList.remove("hidden");
      placeholder.classList.add("hidden");
    }
    showToast("Shop Logo uploaded successfully", "check-circle");
  };
  reader.readAsDataURL(file);
};

window.removeProfileLogo = function() {
  state.shopLogo = "";
  const preview = document.getElementById("profile-logo-preview");
  const placeholder = document.getElementById("profile-logo-placeholder");
  if (preview && placeholder) {
    preview.src = "";
    preview.classList.add("hidden");
    placeholder.classList.remove("hidden");
  }
  const input = document.getElementById("profile-logo-input");
  if (input) input.value = "";
  showToast("Shop Logo removed", "info");
};

window.saveBusinessProfile = function() {
  const shopName = document.getElementById("profile-shop-name")?.value.trim();
  const ownerName = document.getElementById("profile-owner-name")?.value.trim();
  const mobileNumber = document.getElementById("profile-mobile")?.value.trim();
  const upiId = document.getElementById("profile-upi")?.value.trim();
  const address = document.getElementById("profile-address")?.value.trim();
  const gstNumber = document.getElementById("profile-gst")?.value.trim();

  if (!shopName || !ownerName || !mobileNumber || !upiId) {
    showToast("Please fill in all mandatory fields!", "alert-triangle");
    return;
  }

  state.shopName = shopName;
  state.ownerName = ownerName;
  state.mobileNumber = mobileNumber;
  state.upiId = upiId;
  state.address = address;
  state.gstNumber = gstNumber;

  saveStateToDB();
  showToast("Business Profile saved successfully!", "check-circle");
  updateInterface();
};

// --- DOM Loaded Core Bootstrap ---
document.addEventListener("DOMContentLoaded", async () => {
  await loadApplicationState();
  updateInterface();
  initializeClock();

  // Dismiss Loading Skeleton Overlay
  setTimeout(() => {
    const loader = document.getElementById("app-loading-overlay");
    if (loader) {
      loader.classList.add("opacity-0", "pointer-events-none");
      setTimeout(() => {
        loader.classList.add("hidden");
      }, 550);
    }
  }, 750);

  // Load standard speech voices if loading asynchronously
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      console.log("System speech voices successfully loaded.");
      if (window.refreshSystemVoices) window.refreshSystemVoices();
    };
    // Also trigger immediately to handle pre-loaded voices
    setTimeout(() => {
      if (window.refreshSystemVoices) window.refreshSystemVoices();
    }, 100);
  }

  // Bind key inputs directly
  const amtInput = document.getElementById("qr-amount-input");
  if (amtInput) {
    amtInput.addEventListener("input", generateDynamicQR);
  }

  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Register Service Worker for PWA Offline Support
  if ('serviceWorker' in navigator) {
    // Check and unregister any old /sw.js registration to prevent duplicate registrations
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (let registration of registrations) {
        if (registration.active && registration.active.scriptURL.endsWith('/sw.js')) {
          console.log('[PWA] Unregistering old /sw.js to prevent duplicate registrations');
          registration.unregister();
        }
      }
    });

    navigator.serviceWorker.register('/service-worker.js')
      .then(() => console.log('LVS Soundbox Service Worker successfully registered.'))
      .catch((err) => console.warn('Service Worker registration failed: ', err));
  }

  // Request notification permission once on boot
  if ('Notification' in window && Notification.permission === 'default') {
    setTimeout(() => {
      Notification.requestPermission().then((permission) => {
        console.log(`[PWA Notification] Permission status updated to: ${permission}`);
      });
    }, 2000);
  }
});
