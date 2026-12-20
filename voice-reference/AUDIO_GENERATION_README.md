# Alif Academy — Chatterbox AI Audio Generation Manifest

Use this checklist when generating offline `.wav` voice clips in **Chatterbox AI** so every new screen and quiz plays seamlessly with the same voice across the app.

## Reference Voice & Export Settings

- **Reference Voice:** `voice-reference/Ar_F114_Rania.mp3`
- **Format:** `.wav` (16-bit PCM, Mono, `44.1 kHz` or `24 kHz`)
- **Trimming:** Trim leading/trailing silence so tapping cards feels instant on iPhone.
- **Fallback Behavior:** If a `.wav` file is not yet placed in `public/`, the app falls back to browser speech synthesis automatically so UI testing is never blocked.

---

## 1. Tashkeel: Tanween — Double Vowels (`public/lessons/`)

Place directly in: `public/lessons/` *(4 clips total — matches `TanweenScreen.tsx`: 1 Voice Lesson + 1 button per Tanween)*

| Status | File Path | Prompt / Text for Chatterbox AI | Pronunciation / Notes |
| :---: | :--- | :--- | :--- |
| [ ] | `public/lessons/tanween.wav` | *English voice lesson:* "Tanween means doubling a short vowel mark at the end of a noun. Fathatain adds an '-an' sound, Kasratain adds an '-in' sound, and Dammatain adds an '-un' sound. Tap any mark below to hear how it sounds!" | Warm, clear tutorial pace (matches `public/lessons/harakat.wav`) |
| [ ] | `public/lessons/tanween-fathatain.wav` | `بًا ... كِتَابًا` *(or just `بًا`)* | **ban ... kitāban** ("a book" — Fathatain `-an`, pairs with silent Alif) |
| [ ] | `public/lessons/tanween-kasratain.wav` | `بٍ ... بَيْتٍ` *(or just `بٍ`)* | **bin ... baytin** (Kasratain `-in`) |
| [ ] | `public/lessons/tanween-dammatain.wav` | `بٌ ... كِتَابٌ` *(or just `بٌ`)* | **bun ... kitābun** (Dammatain `-un`) |

---

## 2. Tashkeel: Sun & Moon Letters (`public/lessons/sun-moon/`)

Create folder: `public/lessons/sun-moon/` *(29 clips total: 1 intro + 14 Moon + 14 Sun)*

### Voice Lesson Intro
| Status | File Path | Prompt / Text for Chatterbox AI | Notes |
| :---: | :--- | :--- | :--- |
| [ ] | `public/lessons/sun-moon/intro.wav` | *English voice lesson:* "In Arabic, the word 'the' is written 'Al' at the start of a noun. Before Moon letters, like Al-Qamar, you pronounce the 'L' clearly. Before Sun letters, like Ash-Shams, the 'L' goes silent and the next letter is doubled!" | Warm, clear tutorial pace |

### Moon Letters — `الْـ` Pronounced Clearly (`Al-...`)
| Status | File Path | Letter | Arabic Prompt | Transliteration & Meaning |
| :---: | :--- | :---: | :--- | :--- |
| [ ] | `public/lessons/sun-moon/moon-alif.wav` | أ | `الْأَسَد` | Al-Asad (The Lion) |
| [ ] | `public/lessons/sun-moon/moon-ba.wav` | ب | `الْبَيْت` | Al-Bayt (The House) |
| [ ] | `public/lessons/sun-moon/moon-jeem.wav` | ج | `الْجَمَل` | Al-Jamal (The Camel) |
| [ ] | `public/lessons/sun-moon/moon-haa.wav` | ح | `الْحِصَان` | Al-Ḥiṣān (The Horse) |
| [ ] | `public/lessons/sun-moon/moon-khaa.wav` | خ | `الْخُبْز` | Al-Khubz (The Bread) |
| [ ] | `public/lessons/sun-moon/moon-ayn.wav` | ع | `الْعَيْن` | Al-ʿAyn (The Eye) |
| [ ] | `public/lessons/sun-moon/moon-ghayn.wav` | غ | `الْغَابَة` | Al-Ghābah (The Forest) |
| [ ] | `public/lessons/sun-moon/moon-fa.wav` | ف | `الْفِيل` | Al-Fīl (The Elephant) |
| [ ] | `public/lessons/sun-moon/moon-qaf.wav` | ق | `الْقَمَر` | Al-Qamar (The Moon) |
| [ ] | `public/lessons/sun-moon/moon-kaf.wav` | ك | `الْكِتَاب` | Al-Kitāb (The Book) |
| [ ] | `public/lessons/sun-moon/moon-meem.wav` | م | `الْمَاء` | Al-Māʾ (The Water) |
| [ ] | `public/lessons/sun-moon/moon-ha.wav` | ه | `الْهِلَال` | Al-Hilāl (The Crescent) |
| [ ] | `public/lessons/sun-moon/moon-waw.wav` | و | `الْوَرْد` | Al-Ward (The Roses) |
| [ ] | `public/lessons/sun-moon/moon-ya.wav` | ي | `الْيَد` | Al-Yad (The Hand) |

### Sun Letters — `ل` Silent + Shadda (`A[x]-[x]...`)
| Status | File Path | Letter | Arabic Prompt | Transliteration & Meaning |
| :---: | :--- | :---: | :--- | :--- |
| [ ] | `public/lessons/sun-moon/sun-ta.wav` | ت | `التُّفَّاح` | At-Tuffāḥ (The Apples) |
| [ ] | `public/lessons/sun-moon/sun-tha.wav` | ث | `الثَّعْلَب` | Ath-Thaʿlab (The Fox) |
| [ ] | `public/lessons/sun-moon/sun-dal.wav` | د | `الدَّرْس` | Ad-Dars (The Lesson) |
| [ ] | `public/lessons/sun-moon/sun-dhal.wav` | ذ | `الذَّهَب` | Adh-Dhahab (The Gold) |
| [ ] | `public/lessons/sun-moon/sun-ra.wav` | ر | `الرَّجُل` | Ar-Rajul (The Man) |
| [ ] | `public/lessons/sun-moon/sun-zay.wav` | ز | `الزَّهْرَة` | Az-Zahrah (The Flower) |
| [ ] | `public/lessons/sun-moon/sun-seen.wav` | س | `السَّمَاء` | As-Samāʾ (The Sky) |
| [ ] | `public/lessons/sun-moon/sun-sheen.wav` | ش | `الشَّمْس` | Ash-Shams (The Sun) |
| [ ] | `public/lessons/sun-moon/sun-sad.wav` | ص | `الصَّبَاح` | Aṣ-Ṣabāḥ (The Morning) |
| [ ] | `public/lessons/sun-moon/sun-dad.wav` | ض | `الضَّوْء` | Aḍ-Ḍawʾ (The Light) |
| [ ] | `public/lessons/sun-moon/sun-tta.wav` | ط | `الطَّعَام` | Aṭ-Ṭaʿām (The Food) |
| [ ] | `public/lessons/sun-moon/sun-dhaa.wav` | ظ | `الظِّلّ` | Aẓ-Ẓill (The Shadow) |
| [ ] | `public/lessons/sun-moon/sun-lam.wav` | ل | `اللَّيْل` | Al-Layl (The Night) |
| [ ] | `public/lessons/sun-moon/sun-noon.wav` | ن | `النَّجْم` | An-Najm (The Star) |

---

## 3. Quiz Hub: Harakat & Tanween Drill (`public/lessons/harakat-quiz/`)

Create folder: `public/lessons/harakat-quiz/` *(16 clips total — 4 consonants × 4 vowel sounds)*

| Status | File Path | Arabic Prompt | Sound |
| :---: | :--- | :--- | :--- |
| [ ] | `public/lessons/harakat-quiz/ba-fatha.wav` | `بَ` | ba |
| [ ] | `public/lessons/harakat-quiz/ba-kasra.wav` | `بِ` | bi |
| [ ] | `public/lessons/harakat-quiz/ba-damma.wav` | `بُ` | bu |
| [ ] | `public/lessons/harakat-quiz/ba-sukun.wav` | `أَبْ` | ab (clear sukun stop) |
| [ ] | `public/lessons/harakat-quiz/ta-fatha.wav` | `تَ` | ta |
| [ ] | `public/lessons/harakat-quiz/ta-kasra.wav` | `تِ` | ti |
| [ ] | `public/lessons/harakat-quiz/ta-damma.wav` | `تُ` | tu |
| [ ] | `public/lessons/harakat-quiz/ta-sukun.wav` | `أَتْ` | at |
| [ ] | `public/lessons/harakat-quiz/sa-fatha.wav` | `سَ` | sa |
| [ ] | `public/lessons/harakat-quiz/sa-kasra.wav` | `سِ` | si |
| [ ] | `public/lessons/harakat-quiz/sa-damma.wav` | `سُ` | su |
| [ ] | `public/lessons/harakat-quiz/sa-sukun.wav` | `أَسْ` | as |
| [ ] | `public/lessons/harakat-quiz/ma-fatha.wav` | `مَ` | ma |
| [ ] | `public/lessons/harakat-quiz/ma-kasra.wav` | `مِ` | mi |
| [ ] | `public/lessons/harakat-quiz/ma-damma.wav` | `مُ` | mu |
| [ ] | `public/lessons/harakat-quiz/ma-sukun.wav` | `أَمْ` | am |

---

## 4. Module 3: Vocabulary Daily (`public/vocab/`) — Upcoming

*(Will be populated with the exact 40-word pack manifest across `greetings/`, `numbers/`, `everyday/`, and `colors-family/` when starting Milestone 3.)*
