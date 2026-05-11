import React, { useState, useEffect, useRef } from 'react';
import { Volume2, Play, Star, Trophy, Target, Sparkles, Heart, Music, Music4, Info, ArrowRight, BookOpen, ChevronRight } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInAnonymously, signInWithCustomToken, onAuthStateChanged, signOut } from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, updateDoc, increment } from 'firebase/firestore';

/**
 * --- Firebase Configuration ---
 * Linked to your project: pinyin-pals-de61f
 */
const userConfig = {
  apiKey: "AIzaSyC-ptsJyDzYa1PBLQSI24MK8xvyTgDfw6c",
  authDomain: "pinyin-pals-de61f.firebaseapp.com",
  projectId: "pinyin-pals-de61f",
  storageBucket: "pinyin-pals-de61f.firebasestorage.app",
  messagingSenderId: "397233575474",
  appId: "1:397233575474:web:af43ecb633579e786c0e2b",
  measurementId: "G-T5R10D64V5"
};

const platformConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : null;
const firebaseConfig = platformConfig || userConfig;

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
// Use the correct appId based on environment
const appId = platformConfig ? (typeof __app_id !== 'undefined' ? __app_id : 'default-app-id') : firebaseConfig.projectId;

/**
 * --- Educational Content ---
 */
const initialsList = ['b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'zh', 'ch', 'sh', 'r', 'z', 'c', 's'];
const simpleFinals = ['a', 'o', 'e', 'i', 'u', 'ü'];
const compoundFinals = ['ai', 'ei', 'ui', 'ao', 'ou', 'iu', 'ie', 'üe', 'er', 'ia', 'iao', 'ua', 'uo'];
const nasalFinals = ['an', 'en', 'in', 'un', 'ün', 'ian', 'uan', 'üan', 'ang', 'eng', 'ing', 'ong', 'iang', 'uang', 'iong'];

const rawVocab = "的|de|of|🔗;一|yī|one|1️⃣;是|shì|is/yes|✔️;不|bù|no/not|❌;了|le|action completed|🏁;人|rén|person|👤;我|wǒ|I/me|🙋;在|zài|at/in|📍;有|yǒu|have|🤲;他|tā|he/him|👦;这|zhè|this|👇;为|wèi|for|🎁;之|zhī|of|🔗;大|dà|big|🐘;来|lái|come|🚶;以|yǐ|with/by|🧰;个|gè|measure word|🍎;中|zhōng|middle|🎯;上|shàng|up/above|⬆️;们|men|plural marker|👥;到|dào|arrive|🛬;说|shuō|speak|🗣️;国|guó|country|🇨🇳;和|hé|and|➕;地|dì|earth/ground|🌍;也|yě|also|➕;子|zǐ|child|👶;时|shí|time|⏰;道|dào|way/path|🛣️;出|chū|go out|🚪;而|ér|and/but|🔄;要|yào|want|🙏;于|yú|in/at|📌;就|jiù|then/just|➡️;下|xià|down/below|⬇️;得|dé|obtain|🏆;可|kě|can|🆗;你|nǐ|you|🫵;年|nián|year|📅;生|shēng|born/life|🌱;自|zì|self|🪞;会|huì|can/will|💪;那|nà|that|👆;后|hòu|behind/after|🔙;能|néng|can/able|💪;对|duì|correct/towards|✅;着|zhe|action in progress|⏳;事|shì|thing/matter|📁;其|qí|its/his/hers|🧩;里|lǐ|inside|📥;所|suǒ|place|🏠;去|qù|go|🏃;行|xíng|walk/okay|👌;过|guò|pass/cross|🌉;家|jiā|family/home|🏡;十|shí|ten|🔟;用|yòng|use|🪛;发|fā|send/issue|✉️;天|tiān|sky/day|🌤️;如|rú|like/as|🪞;然|rán|so/however|↪️;作|zuò|do/make|🛠️;方|fāng|square/direction|🔲;成|chéng|become|🦋;者|zhě|person (who)|🧍;多|duō|many|📚;日|rì|sun/day|☀️;都|dōu|all|💯;三|sān|three|3️⃣;小|xiǎo|small|🐁;军|jūn|army|🪖;二|èr|two|2️⃣;无|wú|none/nothing|🚫;同|tóng|same|🟰;么|me|question particle|❓;经|jīng|pass through|➡️;法|fǎ|law/method|⚖️;当|dāng|when/act as|⏱️;起|qǐ|rise/start|🚀;与|yǔ|and/with|🤝;好|hǎo|good|👍;看|kàn|look|👀;学|xué|study|📖;进|jìn|enter|🚪;种|zhǒng|kind|🌱;将|jiāng|will|🔮;还|hái|still/yet|⏳;分|fēn|divide/minute|➗;此|cǐ|this|👇;心|xīn|heart|❤️;前|qián|front|⬆️;面|miàn|face/surface|😐;又|yòu|again|🔁;本|běn|root/book|📘;见|jiàn|see|👁️;只|zhǐ|only|1️⃣;理|lǐ|reason|🧠;些|xiē|some|🍪;想|xiǎng|think/want|💭;机|jī|machine|🤖;样|yàng|manner/shape|🔣;开|kāi|open|🔓;老|lǎo|old|👴;水|shuǐ|water|💧;吃|chī|eat|🍽️;狗|gǒu|dog|🐶;猫|māo|cat|🐱;跑|pǎo|run|🏃;爸|bà|dad|👨;妈|mā|mom|👩;猪|zhū|pig|🐷";

const VOCAB_DATA = rawVocab.split(';').map(item => {
  const [char, word, meaning, emoji] = item.split('|');
  return { char: `${char} (${meaning})`, word, emoji: emoji || '✨' };
});

const toneGroups = [
  ['ā', 'á', 'ǎ', 'à'], ['ē', 'é', 'ě', 'è'], ['ī', 'í', 'ǐ', 'ì'],
  ['ō', 'ó', 'ǒ', 'ò'], ['ū', 'ú', 'ǔ', 'ù'], ['ǖ', 'ǘ', 'ǚ', 'ǜ']
];

function generateOptions(correctPinyin) {
  for (let group of toneGroups) {
    const matchedTone = group.find(t => correctPinyin.includes(t));
    if (matchedTone) return group.map(t => correctPinyin.replace(matchedTone, t));
  }
  const options = new Set([correctPinyin]);
  while(options.size < 4) {
    options.add(VOCAB_DATA[Math.floor(Math.random() * VOCAB_DATA.length)].word);
  }
  return Array.from(options).sort(() => Math.random() - 0.5);
}

const LEVELS = [
  { name: 'Hatching Egg', xpRequired: 0, icon: '🥚' },
  { name: 'Little Chick', xpRequired: 50, icon: '🐥' },
  { name: 'Clever Owl', xpRequired: 150, icon: '🦉' },
  { name: 'Wise Dragon', xpRequired: 300, icon: '🐉' },
];

const BOSS_MAX_HEALTH = 2000;

export default function App() {
  const [user, setUser] = useState(null);
  const [authInitialized, setAuthInitialized] = useState(false);
  const [gameState, setGameState] = useState('menu');
  const gameStateRef = useRef(gameState);
  
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [bossHealth, setBossHealth] = useState(BOSS_MAX_HEALTH);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [justLeveledUp, setJustLeveledUp] = useState(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => { gameStateRef.current = gameState; }, [gameState]);

  // Handle Authentication FIRST
  useEffect(() => {
    let unsubAuth;
    const initAuth = async () => {
      try {
        // Set up listener before trigger
        unsubAuth = onAuthStateChanged(auth, (u) => {
          setUser(u);
          if (u) setAuthInitialized(true);
        });

        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token && platformConfig) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Firebase Authentication Error:", err.message);
        // If it fails, we still allow local play but show no cloud save icon
        setAuthInitialized(true); 
      }
    };
    initAuth();

    audioRef.current = new Audio('https://assets.codepen.io/21542/howq-bgm.mp3');
    audioRef.current.loop = true;
    audioRef.current.volume = 0.15;

    return () => {
      if (unsubAuth) unsubAuth();
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  // Handle Firestore Listeners only AFTER Auth
  useEffect(() => {
    if (!authInitialized || !user || !db) return;

    // 1. Private User Profile
    const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'stats');
    const unsubProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists()) {
        setXp(docSnap.data().xp || 0);
        setCoins(docSnap.data().coins || 0);
      } else {
        setDoc(profileRef, { xp: 0, coins: 0 }).catch(e => console.warn("Profile init denied. Check rules.", e));
      }
    }, (err) => console.error("Firestore Permission denied on Profile:", err.message));

    // 2. Public Shared Boss
    const bossRef = doc(db, 'artifacts', appId, 'public', 'data', 'bossBattles', 'globalState');
    const unsubBoss = onSnapshot(bossRef, (docSnap) => {
      if (docSnap.exists()) {
        const health = docSnap.data().health;
        setBossHealth(health);
        if (health <= 0 && gameStateRef.current === 'playing') setGameState('victory');
      } else {
        setDoc(bossRef, { health: BOSS_MAX_HEALTH, maxHealth: BOSS_MAX_HEALTH, name: 'Grumpy Bear 🐻' }).catch(e => console.warn("Boss init denied. Check rules.", e));
      }
    }, (err) => console.error("Firestore Permission denied on Boss:", err.message));

    return () => { unsubProfile(); unsubBoss(); };
  }, [authInitialized, user, db]);

  const currentLevel = LEVELS.slice().reverse().find(l => xp >= l.xpRequired) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.xpRequired > xp);
  const progressPercent = nextLevel ? ((xp - currentLevel.xpRequired) / (nextLevel.xpRequired - currentLevel.xpRequired)) * 100 : 100;

  const playAudio = (text) => {
    if (!window.speechSynthesis) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.8;
    utterance.pitch = 1.6;
    window.speechSynthesis.speak(utterance);
  };

  const loadNextQuestion = () => {
    const randomIdx = Math.floor(Math.random() * VOCAB_DATA.length);
    const qBase = VOCAB_DATA[randomIdx];
    setCurrentQuestion({ ...qBase, options: generateOptions(qBase.word) });
    setFeedback(null);
  };

  const handleAnswer = async (selectedOption) => {
    if (feedback !== null) return;
    const isCorrect = selectedOption === currentQuestion.word;

    if (isCorrect) {
      setFeedback('correct');
      const oldLevel = currentLevel;
      const newXp = xp + 10;
      const newLevel = LEVELS.slice().reverse().find(l => newXp >= l.xpRequired) || LEVELS[0];

      if (newLevel.xpRequired > oldLevel.xpRequired) {
        playAudio("恭喜升级");
        new Audio('https://actions.google.com/sounds/v1/cartoon/cartoon_success_fanfare.ogg').play().catch(() => {});
        setJustLeveledUp(newLevel);
      } else {
        const phrases = ["太棒了", "很好", "真聪明", "对啦", "非常棒"];
        playAudio(phrases[Math.floor(Math.random() * phrases.length)]);
      }
      
      if (db && user) {
        const bossRef = doc(db, 'artifacts', appId, 'public', 'data', 'bossBattles', 'globalState');
        const profileRef = doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'stats');
        updateDoc(bossRef, { health: increment(-10) }).catch(() => {});
        updateDoc(profileRef, { xp: increment(10), coins: increment(1) }).catch(() => {});
      } else {
        setXp(newXp); setCoins(c => c + 1); setBossHealth(h => Math.max(0, h - 10));
      }
      if (newLevel.xpRequired <= oldLevel.xpRequired) setTimeout(loadNextQuestion, 1500);
    } else {
      setFeedback('incorrect');
      playAudio("再试一次");
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const resetBoss = async () => {
    if (db) await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'bossBattles', 'globalState'), { health: BOSS_MAX_HEALTH, maxHealth: BOSS_MAX_HEALTH, name: 'Grumpy Bear 🐻' });
    else setBossHealth(BOSS_MAX_HEALTH);
    setGameState('menu');
  };

  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center p-4 font-sans text-slate-800">
      <div className="w-full max-w-md bg-white rounded-[32px] shadow-xl overflow-hidden flex flex-col min-h-[90vh]">
        
        {/* Header Section */}
        <div className="bg-green-400 text-white p-6 rounded-b-3xl shadow-sm z-10 relative">
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-2">
              <div className="text-4xl bg-white p-2 rounded-full shadow-inner">{currentLevel.icon}</div>
              <div>
                <h2 className="font-bold text-xl leading-tight">{currentLevel.name}</h2>
                <p className="text-green-100 text-sm font-medium">Level {LEVELS.indexOf(currentLevel) + 1}</p>
              </div>
            </div>
            <div className="flex flex-col items-end space-y-2">
              <div className="flex items-center space-x-1 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full font-bold shadow-sm">
                <Star size={14} fill="currentColor" />
                <span>{coins}</span>
              </div>
              <button 
                onClick={() => { if(isMusicPlaying) audioRef.current.pause(); else audioRef.current.play(); setIsMusicPlaying(!isMusicPlaying); }} 
                className="bg-green-500/50 hover:bg-green-500 p-2 rounded-full transition-colors"
              >
                {isMusicPlaying ? <Music size={14} /> : <Music4 size={14} className="opacity-50" />}
              </button>
            </div>
          </div>
          <div className="w-full bg-green-500/50 rounded-full h-2.5 mb-1">
            <div className="bg-yellow-300 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercent}%` }}></div>
          </div>
          <div className="text-[10px] text-right text-green-100 font-bold uppercase tracking-wider">
            {nextLevel ? `${xp} / ${nextLevel.xpRequired} XP` : 'Max Level REACHED'}
          </div>
        </div>

        {/* View Switching */}
        <div className="flex-1 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
          
          {gameState === 'menu' && (
            <div className="flex flex-col items-center space-y-6 animate-in fade-in zoom-in duration-300">
              <div className="text-7xl drop-shadow-lg">🐼</div>
              <h1 className="text-4xl font-black text-green-600 tracking-tight">Pinyin Pals</h1>
              <p className="text-slate-500 font-medium px-4 leading-relaxed">
                Team up with players online to defeat the grumpy boss while mastering the building blocks of Chinese!
              </p>
              
              <div className="w-full space-y-3 pt-4">
                <button 
                  onClick={() => setGameState('intro')}
                  className="w-full bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center space-x-2 text-lg transition-transform active:scale-95"
                >
                  <BookOpen size={24} />
                  <span>Learning Basics</span>
                </button>
                <button 
                  onClick={() => { setGameState('playing'); loadNextQuestion(); }}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg flex items-center justify-center space-x-2 text-lg transition-transform active:scale-95"
                >
                  <Target size={24} />
                  <span>Join Co-op Battle</span>
                </button>
              </div>
              
              <div className="text-xs text-slate-400 mt-4 flex items-center bg-slate-50 px-4 py-2 rounded-full border">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
                {user ? "Cloud Save Active" : "Sign-in required for Cloud Save"}
              </div>
            </div>
          )}

          {gameState === 'intro' && (
            <div className="w-full flex flex-col items-start text-left animate-in slide-in-from-bottom duration-300 overflow-y-auto max-h-[70vh] pr-2 pb-6 scrollbar-hide">
              <h1 className="text-2xl font-black text-green-600 mb-6 flex items-center">
                <Info className="mr-2 text-green-500" /> Pinyin Components
              </h1>

              {/* Initials */}
              <div className="bg-blue-50 p-5 rounded-[28px] border-2 border-blue-100 w-full mb-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-blue-700 text-lg">Initials (21)</h3>
                  <span className="text-[10px] font-black bg-blue-100 text-blue-500 px-2 py-1 rounded-lg uppercase">Consonants</span>
                </div>
                <div className="grid grid-cols-7 gap-2">
                  {initialsList.map(item => (
                    <div key={item} className="bg-white rounded-xl p-2 text-center font-mono font-bold text-sm border-b-2 border-slate-200 shadow-sm">{item}</div>
                  ))}
                </div>
              </div>

              {/* Finals */}
              <div className="bg-purple-50 p-5 rounded-[28px] border-2 border-purple-100 w-full mb-5">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-purple-700 text-lg">Finals (36)</h3>
                  <span className="text-[10px] font-black bg-purple-100 text-purple-500 px-2 py-1 rounded-lg uppercase">Vowels</span>
                </div>
                
                <p className="text-[10px] font-black text-purple-300 mb-2 uppercase tracking-widest">Simple Finals</p>
                <div className="grid grid-cols-6 gap-2 mb-5">
                  {simpleFinals.map(item => <div key={item} className="bg-white rounded-xl p-2 text-center font-mono font-bold text-sm border-b-2 border-purple-200 shadow-sm">{item}</div>)}
                </div>

                <p className="text-[10px] font-black text-purple-300 mb-2 uppercase tracking-widest">Compound Finals</p>
                <div className="grid grid-cols-5 gap-2 mb-5">
                  {compoundFinals.map(item => <div key={item} className="bg-white rounded-xl p-1 text-center font-mono font-bold text-xs border-b-2 border-purple-200 shadow-sm">{item}</div>)}
                </div>

                <p className="text-[10px] font-black text-purple-300 mb-2 uppercase tracking-widest">Nasal Sounds</p>
                <div className="grid grid-cols-4 gap-2">
                  {nasalFinals.map(item => <div key={item} className="bg-white rounded-xl p-1 text-center font-mono font-bold text-xs border-b-2 border-purple-200 shadow-sm">{item}</div>)}
                </div>
              </div>

              {/* Tones */}
              <div className="bg-yellow-50 p-5 rounded-[28px] border-2 border-yellow-100 w-full mb-4">
                <h3 className="font-bold text-yellow-700 text-lg mb-2">The 4 Tones</h3>
                <p className="text-slate-600 text-sm mb-4 leading-relaxed">Tones change the meaning! "Mā" is Mom, but "Mǎ" is Horse.</p>
                <div className="flex justify-between font-mono font-bold text-slate-700">
                  {toneGroups[0].map(item => <div key={item} className="bg-white px-4 py-2 rounded-xl border-b-2 border-yellow-200 shadow-sm">{item}</div>)}
                  <div className="bg-white px-4 py-2 rounded-xl border-b-2 border-yellow-100 opacity-40 italic">ma</div>
                </div>
              </div>

              <button 
                onClick={() => { setGameState('playing'); loadNextQuestion(); }}
                className="w-full bg-green-500 text-white font-bold py-5 rounded-2xl shadow-xl flex items-center justify-center text-xl mt-4 transition-transform active:scale-95"
              >
                Start Practice <ArrowRight className="ml-2" />
              </button>
            </div>
          )}

          {gameState === 'playing' && currentQuestion && (
            <div className="w-full flex flex-col items-center animate-in slide-in-from-right duration-300">
              {/* Boss UI */}
              <div className="w-full bg-slate-50 p-4 rounded-3xl mb-8 border-2 border-slate-100 relative overflow-hidden">
                <div className="flex justify-between items-center mb-2 relative z-10">
                  <span className="font-bold text-slate-500 flex items-center text-xs uppercase tracking-tighter">
                    <Target className="w-3 h-3 mr-1 text-red-500"/> Cooperative Boss
                  </span>
                  <span className="font-black text-red-500 text-sm">{bossHealth} HP</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-3 relative z-10 shadow-inner">
                  <div className="bg-gradient-to-r from-red-400 to-red-600 h-3 rounded-full transition-all duration-300" style={{ width: `${Math.max(0, (bossHealth / BOSS_MAX_HEALTH) * 100)}%` }}></div>
                </div>
                <div className="absolute -right-2 bottom-0 text-5xl animate-bounce pointer-events-none opacity-80">🐻</div>
              </div>

              {/* Flashcard */}
              <div className="bg-white border-4 border-blue-50 w-full rounded-[40px] p-10 shadow-sm flex flex-col items-center relative mb-10">
                <button 
                  onClick={() => playAudio(currentQuestion.word)}
                  className="absolute -top-7 bg-blue-500 text-white p-5 rounded-full shadow-xl hover:scale-110 active:scale-90 transition-transform z-10"
                >
                  <Volume2 size={32} />
                </button>
                <div className="text-8xl mt-4 mb-4 drop-shadow-md animate-in zoom-in">{currentQuestion.emoji}</div>
                <h2 className="text-6xl font-black text-slate-800 text-center leading-tight">{currentQuestion.char}</h2>
              </div>

              {/* Options */}
              <div className="grid grid-cols-2 gap-4 w-full">
                {currentQuestion.options.map((opt, i) => {
                  let styles = "bg-white border-2 border-slate-200 text-slate-700 shadow-sm";
                  if (feedback === 'correct' && opt === currentQuestion.word) styles = "bg-green-500 border-green-500 text-white scale-105 shadow-green-200 shadow-lg";
                  else if (feedback === 'incorrect') styles = "opacity-40 bg-slate-50 border-slate-100";

                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(opt)}
                      disabled={feedback !== null}
                      className={`py-6 text-3xl font-black rounded-3xl transition-all duration-200 active:scale-90 ${styles}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {gameState === 'victory' && (
            <div className="flex flex-col items-center space-y-6 animate-in zoom-in duration-500">
              <div className="text-8xl py-4">🎉🐻💤</div>
              <h1 className="text-4xl font-black text-green-600">Boss Defeated!</h1>
              <p className="text-slate-500 font-medium px-4 text-lg">Amazing teamwork! The Grumpy Bear is taking a nap. You earned a reward!</p>
              <div className="bg-yellow-100 text-yellow-800 px-8 py-4 rounded-3xl font-black text-2xl flex items-center shadow-inner">
                <Star className="mr-3 text-yellow-500" fill="currentColor" /> +50 Coins
              </div>
              <button onClick={resetBoss} className="w-full bg-green-500 text-white font-bold py-5 rounded-2xl shadow-xl mt-4 transition-transform active:scale-95">Find New Boss</button>
            </div>
          )}

          {/* Level Up Pop-up */}
          {justLeveledUp && (
            <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in zoom-in">
              <div className="bg-white p-10 rounded-[48px] w-full max-w-sm shadow-2xl flex flex-col items-center relative">
                <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none overflow-hidden rounded-[48px]">
                  <div className="text-9xl absolute -top-10 -left-10">🎉</div>
                  <div className="text-9xl absolute -bottom-10 -right-10 rotate-12">🎊</div>
                </div>
                <div className="text-9xl mb-6 animate-bounce">{justLeveledUp.icon}</div>
                <h2 className="text-4xl font-black text-green-600 mb-2">Level Up!</h2>
                <p className="text-slate-500 font-medium mb-10 text-xl text-center leading-relaxed">
                  You evolved into a<br/>
                  <span className="text-3xl font-black text-slate-800">{justLeveledUp.name}</span>!
                </p>
                <button 
                  onClick={() => { setJustLeveledUp(null); loadNextQuestion(); }}
                  className="w-full bg-yellow-400 text-yellow-900 font-black py-5 rounded-3xl shadow-xl text-2xl transition-transform active:scale-95"
                >
                  AWESOME!
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
