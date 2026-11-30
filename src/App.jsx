import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Plus,
  RefreshCw,
  Check,
  Trash2,
  X,
  Zap,
  Settings,
  Clock,
  Award,
  MapPin,
  MessageSquare,
  Send,
  Star,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Crown,
  Flame,
  Rocket,
  Heart,
  Trophy,
  Bell,
  Key,
  Share2,
  Repeat,
  Menu,
  Mic,
  Target,
  Hourglass,
  BarChart3,
} from 'lucide-react';
import {
  ActivityRings,
  DopamineBurstOverlay,
  triggerDopamineFeedback,
  StatsModal,
  GoalsModal,
  ProcrastinationModal,
} from './ExtraViews';

const DEFAULT_STATUSES = [
  { id: 'home', emoji: '🏠', label: 'Дома' },
  { id: 'work', emoji: '💼', label: 'На работе' },
  { id: 'hobby', emoji: '🎨', label: 'Хобби' },
];

const WEEKDAYS_ALARM = [
  { day: 1, label: 'Пн' },
  { day: 2, label: 'Вт' },
  { day: 3, label: 'Ср' },
  { day: 4, label: 'Чт' },
  { day: 5, label: 'Пт' },
  { day: 6, label: 'Сб' },
  { day: 0, label: 'Вс' },
];

const EMOJI_PRESETS = [
  '🚀',
  '🌿',
  '☕',
  '📚',
  '🧘',
  '🎧',
  '🏃',
  '✨',
  '🌙',
  '💻',
  '🚗',
  '🏋️',
  '🍳',
  '🎬',
  '🛍️',
  '🎓',
  '💡',
  '❤️',
  '🐾',
  '🎮',
  '✈️',
  '🧹',
  '💊',
  '🎵',
  '☀️',
];
const TASK_TEMPLATES = {
  '🏠 Дом': [
    { text: 'Убраться на кухне и протереть столы', comment: '', time: '19:00' },
    { text: 'Проветрить комнату перед сном', comment: '', time: '21:30' },
    { text: 'Разобрать завал на рабочем столе', comment: '', time: '18:30' },
    { text: 'Загрузить или разобрать стирку', comment: '', time: '20:00' },
    { text: 'Полить домашние растения', comment: '', time: '10:00' },
  ],
  '💼 Работа': [
    {
      text: 'Закрыть лишние рабочие вкладки в браузере',
      comment: '',
      time: '18:00',
    },
    {
      text: 'Разобрать входящие сообщения и почту',
      comment: '',
      time: '11:00',
    },
    {
      text: 'Составить план из 3 главных задач на завтра',
      comment: '',
      time: '17:45',
    },
    {
      text: 'Сделать 25-минутный спринт без отвлечений',
      comment: '',
      time: '14:00',
    },
  ],
  '🌿 Забота о себе': [
    { text: 'Выпить стакан чистой тёплой воды', comment: '', time: '09:30' },
    {
      text: 'Сделать лёгкую разминку для шеи и спины',
      comment: '',
      time: '15:00',
    },
    {
      text: 'Почитать книгу 15 минут без телефона',
      comment: '',
      time: '22:00',
    },
    {
      text: 'Выйти на короткую прогулку подышать воздухом',
      comment: '',
      time: '17:00',
    },
    { text: 'Заварить вкусный травяной чай', comment: '', time: '20:30' },
  ],
};

const PRAISE_BADGES = [
  { Icon: Trophy, bg: 'from-amber-400 via-orange-500 to-rose-500' },
  { Icon: Rocket, bg: 'from-indigo-500 via-purple-500 to-pink-500' },
  { Icon: Crown, bg: 'from-yellow-400 via-amber-500 to-orange-600' },
  { Icon: Flame, bg: 'from-rose-500 via-orange-500 to-amber-400' },
  { Icon: Heart, bg: 'from-pink-500 via-rose-500 to-purple-600' },
  { Icon: Award, bg: 'from-emerald-400 via-teal-500 to-sky-500' },
];
const RATING_REACTIONS = {
  1: {
    emoji: '🫂',
    text: 'Обнимаю крепко-крепко! Завтра точно будет легче, котик.',
  },
  2: {
    emoji: '🧸',
    text: 'Непростой денёк, но ты выстоял! Пора закутаться в плед.',
  },
  3: {
    emoji: '🍵',
    text: 'Бывает и так. Завари вкусный чай и выдохни, солнышко.',
  },
  4: {
    emoji: '🌤️',
    text: 'Скромненько, но со вкусом! Главное — ты двигаешься вперёд.',
  },
  5: {
    emoji: '😊',
    text: 'Крепкая серединка! Спокойный и ровный день в копилку.',
  },
  6: {
    emoji: '✨',
    text: 'Хороший тёплый день! Уже чувствуется твой фирменный ритм.',
  },
  7: {
    emoji: '😎',
    text: 'Очень достойно, легенда! Много приятных моментов за день.',
  },
  8: {
    emoji: '🔥',
    text: 'Мощный день! Ты сегодня настоящая машина продуктивности и уюта!',
  },
  9: {
    emoji: '🚀',
    text: 'Почти идеал! Просто космос, горжусь тобой невероятно!',
  },
  10: { emoji: '🤩', text: '10 из 10! Абсолютная легенда, день на Оскар!' },
};

const formatHumanDate = (isoStr, todayIso) => {
  if (isoStr === todayIso) return 'сегодняшним днём';
  const parts = isoStr.split('-');
  if (parts.length !== 3) return isoStr;
  const months = [
    'января',
    'февраля',
    'марта',
    'апреля',
    'мая',
    'июня',
    'июля',
    'августа',
    'сентября',
    'октября',
    'ноября',
    'декабря',
  ];
  return (
    parseInt(parts.at(2), 10) +
    ' ' +
    (months[parseInt(parts.at(1), 10) - 1] || '')
  );
};

const formatHeaderDate = (isoStr, todayIso) => {
  if (isoStr === todayIso) return 'Сегодня';
  return formatHumanDate(isoStr, todayIso);
};

const getWeatherDescription = (code) => {
  if (code === 0) return 'ясно';
  if (code >= 1 && code <= 3) return 'облачно';
  if (code === 45 || code === 48) return 'туманно';
  if ((code >= 51 && code <= 65) || (code >= 80 && code <= 82)) return 'дождь';
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) return 'снег';
  return 'пасмурно';
};

const getDayOfWeekFromIso = (isoStr) => {
  const parts = isoStr.split('-');
  const d = new Date(
    parseInt(parts.at(0), 10),
    parseInt(parts.at(1), 10) - 1,
    parseInt(parts.at(2), 10)
  );
  return d.getDay();
};
export default function App() {
  const [statuses, setStatuses] = useState(() => {
    const saved = localStorage.getItem('flow_statuses_v15');
    return saved ? JSON.parse(saved) : DEFAULT_STATUSES;
  });
  const [activeStatusId, setActiveStatusId] = useState('home');

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('flow_tasks_v15');
    if (saved) return JSON.parse(saved);
    const today = new Date().toISOString().slice(0, 10);
    return [
      {
        id: 101,
        text: 'Выпить стакан чистой воды',
        comment: 'Для бодрого старта',
        time: '09:00',
        completed: false,
        date: today,
        statusId: 'home',
        repeatDays: [],
      },
      {
        id: 102,
        text: 'Разобрать главную задачу дня',
        comment: '',
        time: '11:30',
        completed: false,
        date: today,
        statusId: 'work',
        repeatDays: [],
      },
    ];
  });

  const [recurringRules, setRecurringRules] = useState(() => {
    const saved = localStorage.getItem('flow_recurring_v15');
    return saved ? JSON.parse(saved) : [];
  });

  const [customTemplates, setCustomTemplates] = useState(() => {
    const saved = localStorage.getItem('flow_custom_tpl_v15');
    return saved ? JSON.parse(saved) : [];
  });

  const [notes, setNotes] = useState(() => {
    const saved = localStorage.getItem('flow_notes_v15');
    return saved ? JSON.parse(saved) : [];
  });

  const [dayReviews, setDayReviews] = useState(() => {
    const saved = localStorage.getItem('flow_reviews_v15');
    return saved ? JSON.parse(saved) : {};
  });

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('flow_settings_v15');
    return saved
      ? JSON.parse(saved)
      : {
          appTitle: 'Мой Поток',
          userName: '',
          gender: 'male',
          city: '',
          lat: null,
          lon: null,
          morningTime: '08:30',
          eveningTime: '23:00',
          remindBeforeMinutes: 15,
          apiUrl: 'https://openrouter.ai',
          model: 'openrouter/free',
          apiKey: '',
        };
  });
  const todayIso = new Date().toISOString().slice(0, 10);
  const [selectedDateStr, setSelectedDateStr] = useState(todayIso);
  const [weather, setWeather] = useState({
    temp: null,
    desc: '',
    cityLabel: '',
  });
  const [gpsMessage, setGpsMessage] = useState('');
  const [companionGuidance, setCompanionGuidance] = useState('');
  const [isGeneratingGuidance, setIsGeneratingGuidance] = useState(true);
  const [aiStatus, setAiStatus] = useState('checking');
  const [aiTestText, setAiTestText] = useState('');
  const [isLocatingGPS, setIsLocatingGPS] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState([]);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [newStatusLabel, setNewStatusLabel] = useState('');
  const [newStatusEmoji, setNewStatusEmoji] = useState('✨');

  const [isAddTaskOpen, setIsAddTaskOpen] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [newTaskComment, setNewTaskComment] = useState('');
  const [newTaskTime, setNewTaskTime] = useState('12:00');
  const [newTaskRepeatDays, setNewTaskRepeatDays] = useState([]);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  const [isCreatingTemplate, setIsCreatingTemplate] = useState(false);
  const [tplText, setTplText] = useState('');
  const [tplComment, setTplComment] = useState('');
  const [tplTime, setTplTime] = useState('10:00');

  const [noteInput, setNoteInput] = useState('');
  const [noteVisibility, setNoteVisibility] = useState('open');
  const [isSendingNote, setIsSendingNote] = useState(false);
  const [isNotesExpanded, setIsNotesExpanded] = useState(false);
  const [revealedHiddenIds, setRevealedHiddenIds] = useState([]);

  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [praisePopup, setPraisePopup] = useState(null);

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isGoalsOpen, setIsGoalsOpen] = useState(false);
  const [isProcOpen, setIsProcOpen] = useState(false);
  const [dopamineBurst, setDopamineBurst] = useState(false);
  const [goals, setGoals] = useState(() =>
    JSON.parse(localStorage.getItem('flow_goals_v16') || '[]')
  );
  const [procItems, setProcItems] = useState(() =>
    JSON.parse(localStorage.getItem('flow_proc_v16') || '[]')
  );

  useEffect(
    () => localStorage.setItem('flow_goals_v16', JSON.stringify(goals)),
    [goals]
  );
  useEffect(
    () => localStorage.setItem('flow_proc_v16', JSON.stringify(procItems)),
    [procItems]
  );

  const startVoiceDictation = (onResult) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert('Голосовой ввод не поддерживается в этом браузере');
      return;
    }
    const rec = new SR();
    rec.lang = 'ru-RU';
    rec.onresult = (e) => {
      if (e.results && e.results[0] && e.results[0][0]) {
        onResult(e.results[0][0].transcript);
      }
    };
    rec.start();
  };

  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  const [swipedTaskId, setSwipedTaskId] = useState(null);
  const [swipedNoteId, setSwipedNoteId] = useState(null);
  const [dragTask, setDragTask] = useState({ id: null, offset: 0 });
  const [dragNote, setDragNote] = useState({ id: null, offset: 0 });
  const touchStartXRef = useRef(0);
  const noteTouchStartXRef = useRef(0);

  useEffect(
    () => localStorage.setItem('flow_statuses_v15', JSON.stringify(statuses)),
    [statuses]
  );
  useEffect(
    () => localStorage.setItem('flow_tasks_v15', JSON.stringify(tasks)),
    [tasks]
  );
  useEffect(
    () =>
      localStorage.setItem(
        'flow_recurring_v15',
        JSON.stringify(recurringRules)
      ),
    [recurringRules]
  );
  useEffect(
    () =>
      localStorage.setItem(
        'flow_custom_tpl_v15',
        JSON.stringify(customTemplates)
      ),
    [customTemplates]
  );
  useEffect(
    () => localStorage.setItem('flow_notes_v15', JSON.stringify(notes)),
    [notes]
  );
  useEffect(
    () => localStorage.setItem('flow_reviews_v15', JSON.stringify(dayReviews)),
    [dayReviews]
  );
  useEffect(
    () => localStorage.setItem('flow_settings_v15', JSON.stringify(settings)),
    [settings]
  );

  useEffect(() => {
    if (selectedDateStr < todayIso || recurringRules.length === 0) return;
    const dow = getDayOfWeekFromIso(selectedDateStr);
    const matchingRules = recurringRules.filter(
      (r) => r.days && r.days.includes(dow) && selectedDateStr >= r.startDate
    );
    if (matchingRules.length === 0) return;

    setTasks((prev) => {
      let changed = false;
      const next = prev.slice();
      matchingRules.forEach((rule) => {
        const exists = next.some(
          (t) => t.date === selectedDateStr && t.ruleId === rule.id
        );
        if (!exists) {
          changed = true;
          next.push({
            id: Date.now() + Math.random(),
            ruleId: rule.id,
            text: rule.text,
            comment: rule.comment || '',
            time: rule.time,
            completed: false,
            date: selectedDateStr,
            statusId: rule.statusId || activeStatusId,
            repeatDays: rule.days,
          });
        }
      });
      return changed ? next : prev;
    });
  }, [selectedDateStr, recurringRules]);

  const now = new Date();
  const currentStatus =
    statuses.find((s) => s.id === activeStatusId) || statuses.at(0);
  const isPastDay = selectedDateStr < todayIso;
  const isTodaySelected = selectedDateStr === todayIso;

  const isAfterEveningTime = () => {
    const parts = (settings.eveningTime || '23:00').split(':');
    const targetH = parseInt(parts.at(0), 10) || 23;
    const targetM = parseInt(parts.at(1), 10) || 0;
    return (
      now.getHours() > targetH ||
      (now.getHours() === targetH && now.getMinutes() >= targetM)
    );
  };
  const canRateSelectedDay =
    selectedDateStr < todayIso || (isTodaySelected && isAfterEveningTime());
  const timeContext = useMemo(() => {
    const hour = now.getHours();
    let timeLabel = 'день';
    if (hour >= 5 && hour < 12) timeLabel = 'утро';
    else if (hour >= 12 && hour < 17) timeLabel = 'день';
    else if (hour >= 17 && hour < 23) timeLabel = 'вечер';
    else timeLabel = 'ночь';

    const daysRu = [
      'Воскресенье',
      'Понедельник',
      'Вторник',
      'Среда',
      'Четверг',
      'Пятница',
      'Суббота',
    ];
    return { timeLabel: timeLabel, dayName: daysRu.at(now.getDay()) };
  }, []);

  const resolveCityName = async (lat, lon) => {
    try {
      const revUrl =
        'https://bigdatacloud.net' +
        lat +
        '&longitude=' +
        lon +
        '&localityLanguage=ru';
      const revRes = await fetch(revUrl);
      const revData = await revRes.json();
      const found =
        revData.city || revData.locality || revData.principalSubdivision || '';
      if (found) return found;
    } catch {}
    return '';
  };

  const fetchWeatherByCoords = async (lat, lon, knownCity) => {
    try {
      const wUrl =
        'https://open-meteo.com' +
        lat +
        '&longitude=' +
        lon +
        '&current_weather=true';
      const res = await fetch(wUrl);
      const data = await res.json();
      let detectedCity = knownCity || '';
      if (!detectedCity) detectedCity = await resolveCityName(lat, lon);
      if (data.current_weather) {
        const t = Math.round(data.current_weather.temperature);
        const desc = getWeatherDescription(data.current_weather.weathercode);
        const tempStr = t > 0 ? '+' + t + '°C' : t + '°C';
        setWeather({ temp: tempStr, desc: desc, cityLabel: detectedCity });
        setSettings((prev) => ({
          ...prev,
          lat: lat,
          lon: lon,
          city: detectedCity || prev.city,
        }));
        setGpsMessage(
          'Готово: ' + (detectedCity || 'координаты получены') + ', ' + tempStr
        );
        return true;
      }
    } catch {
      setGpsMessage('Не удалось загрузить погоду. Проверь интернет.');
    }
    return false;
  };

  const fetchWeatherByCityName = async (cityName) => {
    const searchCitySuggestions = async (queryText) => {
      setSettings((prev) => ({ ...prev, city: queryText }));
      if (!queryText || queryText.trim().length < 2) {
        setCitySuggestions([]);
        return;
      }
      try {
        const url =
          'https://open-meteo.com' +
          encodeURIComponent(queryText.trim()) +
          '&count=6&language=ru&format=json';
        const res = await fetch(url);
        const data = await res.json();
        setCitySuggestions(data && data.results ? data.results : []);
      } catch {
        setCitySuggestions([]);
      }
    };

    if (!cityName || !cityName.trim()) {
      setGpsMessage('Сначала впиши название города');
      return;
    }
    setIsLocatingGPS(true);
    setGpsMessage('Ищу город...');
    try {
      const geoUrl =
        'https://open-meteo.com' +
        encodeURIComponent(cityName.trim()) +
        '&count=1&language=ru&format=json';
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();
      if (geoData && geoData.results && geoData.results.length > 0) {
        const place = geoData.results.at(0);
        await fetchWeatherByCoords(place.latitude, place.longitude, place.name);
      } else {
        setGpsMessage(
          'Город «' + cityName.trim() + '» не найден. Попробуй написать иначе.'
        );
      }
    } catch {
      setGpsMessage('Ошибка сети при поиске города.');
    } finally {
      setIsLocatingGPS(false);
    }
  };

  const handleDetectGPS = () => {
    setGpsMessage('Запрашиваю GPS...');
    setIsLocatingGPS(true);
    if (!('geolocation' in navigator)) {
      setGpsMessage('GPS не поддерживается. Впиши город вручную ниже.');
      setIsLocatingGPS(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const cityFound = await resolveCityName(lat, lon);
        await fetchWeatherByCoords(lat, lon, cityFound);
        setIsLocatingGPS(false);
      },
      () => {
        setIsLocatingGPS(false);
        setGpsMessage(
          'iPhone заблокировал GPS для сайта. Просто впиши свой город в поле ниже и нажми «Найти»!'
        );
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  };

  useEffect(() => {
    if (settings.lat && settings.lon) {
      fetchWeatherByCoords(settings.lat, settings.lon, settings.city);
    } else if (settings.city) {
      fetchWeatherByCityName(settings.city);
    }
  }, []);
  const getDailyUsedPhrases = () => {
    const key = 'flow_used_' + new Date().toISOString().slice(0, 10);
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const saveDailyUsedPhrase = (phrase) => {
    const key = 'flow_used_' + new Date().toISOString().slice(0, 10);
    const list = getDailyUsedPhrases();
    const updated = list.slice(-15).concat(phrase.slice(0, 70));
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const buildDayContextSummary = (targetIso) => {
    const dTasks = tasks.filter((t) => t.date === targetIso);
    const done = dTasks.filter((t) => t.completed).map((t) => t.text);
    const pending = dTasks.filter((t) => !t.completed).map((t) => t.text);
    const dNotes = notes.filter((n) => n.date === targetIso);
    const openN = dNotes
      .filter((n) => n.visibility === 'open')
      .map((n) => n.text);
    const hiddenN = dNotes
      .filter((n) => n.visibility === 'hidden')
      .map((n) => n.text);

    return (
      'Контекст дня (' +
      targetIso +
      '): ' +
      'Выполненные задачи: ' +
      (done.length ? done.join(', ') : 'пока нет') +
      '. ' +
      'Невыполненные задачи: ' +
      (pending.length
        ? pending.join(', ')
        : 'все закрыты или не запланированы') +
      '. ' +
      'Открытые заметки: ' +
      (openN.length ? openN.join('; ') : 'нет') +
      '. ' +
      'Личные скрытые заметки (учитывай их смысл деликатно и тепло): ' +
      (hiddenN.length ? hiddenN.join('; ') : 'нет') +
      '.'
    );
  };

  const askLiveAI = async (userPrompt) => {
    const baseStyle =
      'Ты — самый милый, преданный лучший друг и главный фанат пользователя! Говори невероятно тепло, с юмором, нежностью и восторгом. Смешивай крутые слова (легенда, машина, чемпион) с очень милыми (котик, солнышко, золотце, звёздочка). Никогда не используй слово «товарищ».';
    const genderRule =
      settings.gender === 'female'
        ? 'Пользователь женского пола. Обращайся в женском роде («ты сделала», «ты умничка», «богиня»).'
        : 'Пользователь мужского пола. Обращайся в мужском роде («ты сделал», «ты красавчик»).';
    const nameRule =
      settings.userName && settings.userName.trim()
        ? 'Имя пользователя: ' +
          settings.userName.trim() +
          '. Иногда обращайся по имени.'
        : '';
    const usedToday = getDailyUsedPhrases();
    const avoidRule =
      usedToday.length > 0
        ? ' Не повторяй эти фразы: ' + usedToday.join(' | ')
        : '';
    const fullSystem =
      baseStyle + ' ' + genderRule + ' ' + nameRule + avoidRule;

    const cleanKey = (settings.apiKey || '').replace(/[^\x21-\x7E]/g, '');

    try {
      const res = await fetch('/.netlify/functions/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          apiKey: cleanKey,
          systemPrompt: fullSystem,
          userPrompt: userPrompt,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errMsg = data.error || 'Ошибка сервера ' + res.status;
        setAiTestText(errMsg);
        throw new Error(errMsg);
      }

      if (data.reply) {
        saveDailyUsedPhrase(data.reply);
        setAiTestText('Подключено (' + (data.model || 'OpenRouter') + ')');
        return data.reply;
      }
    } catch (err) {
      const msg = err && err.message ? err.message : 'Нет связи с сервером';
      setAiTestText(msg);
      throw err;
    }

    throw new Error('Empty AI response');
  };

  const generateLiveGuidance = async () => {
    setIsGeneratingGuidance(true);
    const contextInfo = buildDayContextSummary(todayIso);
    const prompt =
      contextInfo +
      ' Проанализируй задачи (сделанные и невыполненные) и заметки (открытые и скрытые), и на основе этого скажи пользователю одну живую, супер-милую и поддерживающую мысль прямо сейчас (строго 2 коротких предложения). Без упоминаний погоды. Код: ' +
      Date.now();
    try {
      const reply = await askLiveAI(prompt);
      setCompanionGuidance(reply);
      setAiStatus('online');
    } catch {
      setAiStatus('offline');
      const isF = settings.gender === 'female';
      const who =
        settings.userName && settings.userName.trim()
          ? settings.userName.trim()
          : isF
          ? 'солнышко'
          : 'легенда';
      const offlineList = [
        who +
          ', знаешь, за что я тебя обожаю? За то, что ты умеешь делать этот мир уютнее просто своей улыбкой.',
        'Слушай, ' +
          who +
          ', даже если сегодня ты просто вовремя попьёшь воды — я уже буду аплодировать стоя!',
        who +
          ', ты настоящая машина по созданию хорошего настроения! Просто двигайся в своём ритме и никуда не спеши.',
      ];
      setCompanionGuidance(
        offlineList[Math.floor(Math.random() * offlineList.length)]
      );
    } finally {
      setIsGeneratingGuidance(false);
    }
  };

  useEffect(() => {
    generateLiveGuidance();
  }, [settings.gender, settings.userName]);
  const handleCompleteTask = async (task) => {
    if (task.completed) return;
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, completed: true } : t))
    );

    triggerDopamineFeedback();
    setDopamineBurst(true);
    setTimeout(() => setDopamineBurst(false), 2200);

    const badgeIdx = Math.floor(Math.random() * PRAISE_BADGES.length);

    setPraisePopup({
      badgeIdx: badgeIdx,
      title: '',
      message: '',
      btnText: '',
      isLoading: true,
    });

    const contextInfo = buildDayContextSummary(task.date);
    const prompt =
      contextInfo +
      ' Пользователь только что выполнил задачу: «' +
      task.text +
      '». Обыграй в похвале смысл этой задачи и общий прогресс дня по задачам и заметкам! Будь максимально милым, смешным и восторженным другом-фанатом. Ответь строго в одну строку через разделитель ||| в формате: Яркий милый заголовок с эмодзи ||| 2 коротких восторженных предложения ||| Короткая весёлая фраза для кнопки с эмодзи.';
    try {
      const raw = await askLiveAI(prompt);
      setAiStatus('online');
      const parts = raw
        .split('|||')
        .map((s) => s.trim())
        .filter(Boolean);
      if (parts.length >= 3) {
        setPraisePopup({
          badgeIdx: badgeIdx,
          title: parts.at(0),
          message: parts.at(1),
          btnText: parts.at(2),
          isLoading: false,
        });
      } else {
        setPraisePopup({
          badgeIdx: badgeIdx,
          title: 'Победа! ✨',
          message: raw,
          btnText: 'Дальше! 🚀',
          isLoading: false,
        });
      }
    } catch {
      setAiStatus('offline');
      const isF = settings.gender === 'female';
      const who =
        settings.userName && settings.userName.trim()
          ? settings.userName.trim()
          : isF
          ? 'котик'
          : 'брат';
      const doneVerb = isF ? 'сделала' : 'сделал';
      const offlinePraises = [
        {
          title: isF ? 'Ты умничка! 💖' : 'Ты красавчик! 🔥',
          message:
            'Обалдеть, ' +
            who +
            '! Пункт «' +
            task.text +
            '» официально закрыт! Горжусь тобой невероятно!',
          btnText: 'Летим дальше! 🚀',
        },
        {
          title: 'Чистая победа! 🏆',
          message:
            'Так, стоп! Ты реально ' +
            doneVerb +
            ' «' +
            task.text +
            '»? ' +
            who +
            ', ну ты просто легенда!',
          btnText: 'Обнял, погнали! 🤗',
        },
        {
          title: isF
            ? 'Просто космос, солнышко! ✨'
            : 'Просто машина, котик! ⚡',
          message:
            'Минус одна забота: «' +
            task.text +
            '» готово! С таким настроем нам любые горы по колено.',
          btnText: 'В копилку побед! 👏',
        },
      ];
      const pick =
        offlinePraises[Math.floor(Math.random() * offlinePraises.length)];
      setPraisePopup({
        badgeIdx: badgeIdx,
        title: pick.title,
        message: pick.message,
        btnText: pick.btnText,
        isLoading: false,
      });
    }
  };

  const openAndGenerateSummary = async (targetDate) => {
    setSelectedDateStr(targetDate);
    setIsSummaryModalOpen(true);
    const existing = dayReviews[targetDate];
    if (existing && existing.summary) return;

    setIsGeneratingSummary(true);
    const contextInfo = buildDayContextSummary(targetDate);
    const humanDay = formatHumanDate(targetDate, todayIso);

    const prompt =
      contextInfo +
      ' Подведи милые, тёплые и местами смешные итоги дня (3-4 предложения). Начни с фразы «Подведём черту под ' +
      humanDay +
      '!». Обязательно проанализируй и выполненные задачи, и невыполненные дела (поддержи тепло без осуждения), а также учти открытые и личные скрытые заметки дня.';
    try {
      const summaryText = await askLiveAI(prompt);
      setAiStatus('online');
      setDayReviews((prev) => ({
        ...prev,
        [targetDate]: {
          rating: (prev[targetDate] && prev[targetDate].rating) || 0,
          summary: summaryText,
        },
      }));
    } catch {
      setAiStatus('offline');
      const isF = settings.gender === 'female';
      const who =
        settings.userName && settings.userName.trim()
          ? settings.userName.trim()
          : isF
          ? 'солнышко'
          : 'легенда';
      const dTasks = tasks.filter((t) => t.date === targetDate);
      const doneList = dTasks.filter((t) => t.completed).map((t) => t.text);
      const highlight =
        doneList.length > 0
          ? 'Особенно круто, что закрыто: ' + doneList.join(', ') + '!'
          : 'Главное, что этот день прожит в твоём уютном ритме.';
      setDayReviews((prev) => ({
        ...prev,
        [targetDate]: {
          rating: (prev[targetDate] && prev[targetDate].rating) || 0,
          summary:
            'Подведём черту под ' +
            humanDay +
            ', ' +
            who +
            '! ' +
            highlight +
            ' Теперь можно сладко отдохнуть.',
        },
      }));
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default')
      Notification.requestPermission().catch(() => {});
    const interval = setInterval(() => {
      const d = new Date();
      const iso = d.toISOString().slice(0, 10);
      const nowMins = d.getHours() * 60 + d.getMinutes();
      const curTime =
        String(d.getHours()).padStart(2, '0') +
        ':' +
        String(d.getMinutes()).padStart(2, '0');

      const remindOffset = Number(settings.remindBeforeMinutes || 0);
      if (
        remindOffset > 0 &&
        'Notification' in window &&
        Notification.permission === 'granted'
      ) {
        tasks.forEach((t) => {
          if (t.date === iso && !t.completed && t.time) {
            const tp = t.time.split(':');
            const taskMins =
              parseInt(tp.at(0), 10) * 60 + parseInt(tp.at(1), 10);
            const diff = taskMins - nowMins;
            const notifKey = 'notified_task_' + t.id + '_' + iso;
            if (
              diff > 0 &&
              diff <= remindOffset &&
              localStorage.getItem(notifKey) !== '1'
            ) {
              localStorage.setItem(notifKey, '1');
              new Notification('Скоро задача (' + t.time + ') ⏰', {
                body: t.text + (t.comment ? ' • ' + t.comment : ''),
              });
            }
          }
        });
      }

      if (
        curTime === (settings.morningTime || '08:30') &&
        localStorage.getItem('notified_morn_' + iso) !== '1'
      ) {
        localStorage.setItem('notified_morn_' + iso, '1');
        const todayList = tasks
          .filter((t) => t.date === iso && !t.completed)
          .map((t) => t.text);
        const tasksText =
          todayList.length > 0
            ? 'Задачи на сегодня: ' + todayList.join(', ') + '.'
            : 'На сегодня задач пока нет.';
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Доброе утро! ☀️', { body: tasksText });
        }
      }

      if (
        curTime === (settings.eveningTime || '23:00') &&
        localStorage.getItem('notified_eve_' + iso) !== '1'
      ) {
        localStorage.setItem('notified_eve_' + iso, '1');
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Итоги дня готовы ✨', {
            body: 'Зайди оценить сегодняшний день и почитать сводку от друга!',
          });
        }
        openAndGenerateSummary(iso);
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [tasks, notes, settings]);
  const calendarDays = useMemo(() => {
    const days = [];
    const shortDays = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    for (let i = -3; i <= 10; i++) {
      const d = new Date();
      d.setDate(now.getDate() + i);
      days.push({
        iso: d.toISOString().slice(0, 10),
        dayNum: d.getDate(),
        dayShort: shortDays.at(d.getDay()),
        isToday: i === 0,
      });
    }
    return days;
  }, []);

  const handleAddStatus = (e) => {
    e.preventDefault();
    if (!newStatusLabel.trim()) return;
    const created = {
      id: 'st_' + Date.now(),
      emoji: newStatusEmoji,
      label: newStatusLabel.trim(),
    };
    setStatuses(statuses.concat(created));
    setActiveStatusId(created.id);
    setNewStatusLabel('');
    setIsStatusModalOpen(false);
  };

  const toggleRepeatDay = (dayNum) => {
    setNewTaskRepeatDays((prev) =>
      prev.includes(dayNum)
        ? prev.filter((d) => d !== dayNum)
        : prev.concat(dayNum)
    );
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim() || isPastDay) return;
    const ruleId = newTaskRepeatDays.length > 0 ? 'rule_' + Date.now() : null;
    if (ruleId) {
      setRecurringRules((prev) =>
        prev.concat({
          id: ruleId,
          text: newTaskText.trim(),
          comment: newTaskComment.trim(),
          time: newTaskTime || '12:00',
          days: newTaskRepeatDays.slice(),
          startDate: selectedDateStr,
          statusId: activeStatusId,
        })
      );
    }
    const task = {
      id: Date.now(),
      ruleId: ruleId,
      text: newTaskText.trim(),
      comment: newTaskComment.trim(),
      time: newTaskTime || '12:00',
      completed: false,
      date: selectedDateStr,
      statusId: activeStatusId,
      repeatDays: newTaskRepeatDays.slice(),
    };
    setTasks((prev) => prev.concat(task));
    setNewTaskText('');
    setNewTaskComment('');
    setNewTaskRepeatDays([]);
    setIsAddTaskOpen(false);
  };

  const handleAddFromTemplate = (tpl) => {
    if (isPastDay) return;
    const task = {
      id: Date.now() + Math.random(),
      text: tpl.text,
      comment: tpl.comment || '',
      time: tpl.time,
      completed: false,
      date: selectedDateStr,
      statusId: activeStatusId,
      repeatDays: [],
    };
    setTasks((prev) => prev.concat(task));
    setIsTemplatesOpen(false);
  };

  const handleSaveCustomTemplate = (e) => {
    e.preventDefault();
    if (!tplText.trim()) return;
    const created = {
      id: 'tpl_' + Date.now(),
      text: tplText.trim(),
      comment: tplComment.trim(),
      time: tplTime || '10:00',
    };
    setCustomTemplates((prev) => prev.concat(created));
    setTplText('');
    setTplComment('');
    setIsCreatingTemplate(false);
  };

  const confirmDeleteTask = () => {
    if (!taskToDelete) return;
    if (taskToDelete.ruleId) {
      setRecurringRules((prev) =>
        prev.filter((r) => r.id !== taskToDelete.ruleId)
      );
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskToDelete.id));
    if (swipedTaskId === taskToDelete.id) setSwipedTaskId(null);
    setTaskToDelete(null);
  };

  const confirmDeleteNote = () => {
    if (!noteToDelete) return;
    setNotes((prev) => prev.filter((n) => n.id !== noteToDelete.id));
    if (swipedNoteId === noteToDelete.id) setSwipedNoteId(null);
    setNoteToDelete(null);
  };

  const handleShareText = async (titleStr, textBody) => {
    if (navigator.share) {
      try {
        await navigator.share({ title: titleStr, text: textBody });
        return;
      } catch {}
    }
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(textBody);
      alert('Текст заметки скопирован в буфер обмена!');
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || isSendingNote || !isTodaySelected) return;
    const textVal = noteInput.trim();
    const timeStr = new Date().toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
    const noteId = Date.now();
    const vis = noteVisibility;
    const newNote = {
      id: noteId,
      text: textVal,
      time: timeStr,
      date: todayIso,
      statusId: activeStatusId,
      visibility: vis,
      aiReply: '',
    };
    setNotes((prev) => [newNote].concat(prev));
    setNoteInput('');
    setIsSendingNote(true);
    try {
      const prompt =
        'Пользователь оставил короткую заметку дня (статус «' +
        currentStatus.label +
        '»): «' +
        textVal +
        '». Напиши очень короткий (1 предложение), милый и живой отклик от лица лучшего друга.';
      const reply = await askLiveAI(prompt);
      setAiStatus('online');
      setNotes((prev) =>
        prev.map((n) => (n.id === noteId ? { ...n, aiReply: reply } : n))
      );
    } catch {
      setAiStatus('offline');
    } finally {
      setIsSendingNote(false);
    }
  };

  const dayTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.date === selectedDateStr)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [tasks, selectedDateStr]
  );
  const dayNotes = useMemo(
    () => notes.filter((n) => n.date === selectedDateStr),
    [notes, selectedDateStr]
  );
  const completedCount = dayTasks.filter((t) => t.completed).length;
  const progressPercent =
    dayTasks.length > 0
      ? Math.round((completedCount / dayTasks.length) * 100)
      : 0;
  const currentReview = dayReviews[selectedDateStr] || {
    rating: 0,
    summary: '',
  };
  return (
    <div className="min-h-screen bg-[#0D0E14] text-white font-sans pb-28 overflow-x-hidden relative">
      <div className="fixed -top-24 -left-24 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed top-60 -right-24 w-80 h-80 bg-teal-500/15 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-10 left-10 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md mx-auto px-4 pt-5 relative z-10 space-y-5">
        <header className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-teal-400 via-indigo-400 to-amber-300 animate-pulse shrink-0" />
              <h1 className="text-xl font-bold tracking-tight text-white truncate">
                {settings.appTitle && settings.appTitle.trim()
                  ? settings.appTitle.trim()
                  : 'Мой Поток'}
              </h1>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <ActivityRings
                taskPct={progressPercent}
                notePct={
                  dayNotes.length > 0 ? Math.min(100, dayNotes.length * 50) : 0
                }
                goalPct={
                  goals.length > 0
                    ? Math.round(
                        (goals.filter((g) => g.completed).length /
                          goals.length) *
                          100
                      )
                    : 0
                }
              />
              <button
                onClick={() => setIsSettingsOpen(true)}
                className="p-2 rounded-full bg-[#171923] border border-white/10 text-zinc-300 hover:text-white"
              >
                <Settings className="w-4 h-4" />
              </button>
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="p-2 rounded-full bg-[#171923] border border-white/10 text-zinc-300 hover:text-white"
                >
                  <Menu className="w-4 h-4" />
                </button>
                {isMenuOpen && (
                  <>
                    <div
                      onClick={() => setIsMenuOpen(false)}
                      className="fixed inset-0 z-40"
                    />
                    <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-[#1A1C29] border border-white/15 shadow-2xl py-1.5 z-50">
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsStatsOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs text-zinc-200 hover:bg-white/10 flex items-center gap-2.5"
                      >
                        <BarChart3 className="w-4 h-4 text-teal-400" />
                        <span>Мой путь (статистика)</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsGoalsOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs text-zinc-200 hover:bg-white/10 flex items-center gap-2.5"
                      >
                        <Target className="w-4 h-4 text-amber-400" />
                        <span>Глобальные цели</span>
                      </button>
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsProcOpen(true);
                        }}
                        className="w-full px-4 py-2.5 text-left text-xs text-zinc-200 hover:bg-white/10 flex items-center gap-2.5"
                      >
                        <Hourglass className="w-4 h-4 text-rose-400" />
                        <span>Анти-прокрастинатор</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto py-1">
            {statuses.map((st) => {
              const active = st.id === activeStatusId;
              const cls = active
                ? 'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/20'
                : 'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-[#171923] text-zinc-300 border border-white/10';
              return (
                <button
                  key={st.id}
                  onClick={() => setActiveStatusId(st.id)}
                  className={cls}
                >
                  <span>{st.emoji}</span>
                  <span>{st.label}</span>
                </button>
              );
            })}
            <button
              onClick={() => setIsStatusModalOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap bg-white/5 text-zinc-300 border border-dashed border-white/20"
            >
              <Plus className="w-4 h-4 text-teal-400" />
              <span>Свой статус</span>
            </button>
          </div>
        </header>

        <section className="bg-gradient-to-br from-[#1A1C29] via-[#171923] to-[#1D1829] backdrop-blur-xl border border-indigo-400/20 rounded-3xl p-5 space-y-3.5 shadow-2xl">
          <div className="flex items-center gap-1.5 flex-wrap text-xs font-medium text-zinc-300">
            <span>
              {timeContext.dayName}, {timeContext.timeLabel}
            </span>
            <span>•</span>
            <span className="text-teal-300">
              {weather.temp
                ? (weather.cityLabel ? weather.cityLabel + ': ' : '') +
                  weather.temp +
                  ', ' +
                  weather.desc
                : 'город не выбран'}
            </span>
            <span>•</span>
            <span className="text-amber-300">
              {currentStatus.emoji} {currentStatus.label}
            </span>
          </div>
          {isGeneratingGuidance ? (
            <p className="text-sm text-zinc-400 animate-pulse">
              Друг анализирует твой день...
            </p>
          ) : (
            <p className="text-base leading-relaxed text-zinc-100">
              {companionGuidance}
            </p>
          )}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-full bg-black/25 border border-white/5">
              <span
                className={
                  aiStatus === 'online'
                    ? 'w-2 h-2 rounded-full bg-emerald-400 animate-pulse'
                    : 'w-2 h-2 rounded-full bg-amber-400'
                }
              />
              <span
                className={
                  aiStatus === 'online' ? 'text-emerald-300' : 'text-amber-300'
                }
              >
                {aiStatus === 'online' ? 'ИИ на связи' : 'Офлайн-режим'}
              </span>
            </div>
            <button
              onClick={generateLiveGuidance}
              disabled={isGeneratingGuidance}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-200 bg-indigo-500/15 hover:bg-indigo-500/25 px-3.5 py-1.5 rounded-full border border-indigo-400/25"
            >
              <RefreshCw
                className={
                  isGeneratingGuidance
                    ? 'w-3.5 h-3.5 animate-spin text-indigo-300'
                    : 'w-3.5 h-3.5'
                }
              />
              <span>Обновить мысль</span>
            </button>
          </div>
        </section>

        <section className="space-y-2">
          <div className="flex items-center gap-2 overflow-x-auto py-1">
            {calendarDays.map((day) => {
              const isSelected = day.iso === selectedDateStr;
              const hasTasks = tasks.some((t) => t.date === day.iso);
              const rev = dayReviews[day.iso];
              const dCls = isSelected
                ? 'flex flex-col items-center justify-center min-w-14 h-18 py-2 rounded-2xl bg-gradient-to-b from-teal-500/30 via-indigo-500/30 to-purple-500/30 border border-teal-400/70 text-white'
                : 'flex flex-col items-center justify-center min-w-14 h-18 py-2 rounded-2xl bg-[#171923] border border-white/5 text-zinc-400';
              return (
                <button
                  key={day.iso}
                  onClick={() => setSelectedDateStr(day.iso)}
                  className={dCls}
                >
                  <span className="text-xs uppercase">
                    {day.isToday ? 'Сег' : day.dayShort}
                  </span>
                  <span className="text-lg font-bold mt-0.5">{day.dayNum}</span>
                  {rev && rev.rating > 0 ? (
                    <span className="text-[10px] text-amber-300 font-bold mt-0.5">
                      ★{rev.rating}
                    </span>
                  ) : hasTasks ? (
                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1" />
                  ) : (
                    <span className="h-2" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
        <section className="space-y-3">
          <div className="space-y-2 px-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-200">
                Задачи на день
              </h2>
              <span className="text-xs font-medium text-teal-300">
                {completedCount} из {dayTasks.length} • {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-teal-400 via-indigo-500 to-amber-400 rounded-full transition-all duration-500"
                style={{ width: progressPercent + '%' }}
              />
            </div>
          </div>

          {!isPastDay && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setIsAddTaskOpen(true)}
                className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white text-sm font-semibold shadow-lg shadow-purple-500/20"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить задачу</span>
              </button>
              <button
                onClick={() => setIsTemplatesOpen(true)}
                className="flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-[#1A1C28] border border-amber-400/25 text-amber-200 text-sm font-medium"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>Быстрые шаблоны</span>
              </button>
            </div>
          )}

          <div className="space-y-2.5 pt-1">
            {dayTasks.length === 0 ? (
              <div className="text-center py-8 px-4 bg-[#171923]/60 border border-white/5 rounded-3xl">
                <p className="text-sm text-zinc-400">На этот день задач нет.</p>
              </div>
            ) : (
              dayTasks.map((task) => {
                const st = statuses.find((s) => s.id === task.statusId);
                const isDraggingThis = dragTask.id === task.id;
                const currentOffset = isDraggingThis
                  ? dragTask.offset
                  : swipedTaskId === task.id
                  ? 72
                  : 0;
                return (
                  <div
                    key={task.id}
                    onTouchStart={(e) => {
                      touchStartXRef.current = e.touches.at(0).clientX;
                      setDragTask({
                        id: task.id,
                        offset: swipedTaskId === task.id ? 72 : 0,
                      });
                    }}
                    onTouchMove={(e) => {
                      const diff =
                        touchStartXRef.current - e.touches.at(0).clientX;
                      const nextOffset = Math.max(0, Math.min(260, diff));
                      setDragTask({ id: task.id, offset: nextOffset });
                    }}
                    onTouchEnd={() => {
                      if (dragTask.id === task.id) {
                        if (dragTask.offset > 145) {
                          setSwipedTaskId(null);
                          setTaskToDelete(task);
                        } else if (dragTask.offset > 45) {
                          setSwipedTaskId(task.id);
                        } else {
                          setSwipedTaskId(null);
                        }
                      }
                      setDragTask({ id: null, offset: 0 });
                    }}
                    className="relative overflow-hidden rounded-2xl select-none"
                  >
                    <div
                      style={{
                        transform: 'translateX(-' + currentOffset + 'px)',
                      }}
                      className={
                        isDraggingThis
                          ? 'flex items-center justify-between gap-3 p-4 rounded-2xl border bg-[#171923] border-white/10 relative z-10'
                          : 'flex items-center justify-between gap-3 p-4 rounded-2xl border bg-[#171923] border-white/10 relative z-10 transition-transform duration-200'
                      }
                    >
                      <div className="flex items-start gap-2.5 flex-1 text-left">
                        <button
                          type="button"
                          onClick={() => handleCompleteTask(task)}
                          disabled={task.completed}
                          className="p-2.5 -m-2 shrink-0 disabled:cursor-default active:scale-90 transition"
                        >
                          <div
                            className={
                              task.completed
                                ? 'w-7 h-7 rounded-xl flex items-center justify-center bg-gradient-to-tr from-teal-400 to-emerald-400 text-black'
                                : 'w-7 h-7 rounded-xl border-2 border-zinc-500 hover:border-teal-400'
                            }
                          >
                            {task.completed && <Check className="w-4 h-4" />}
                          </div>
                        </button>
                        <div className="space-y-1 pt-0.5">
                          <p
                            className={
                              task.completed
                                ? 'text-base text-zinc-400'
                                : 'text-base text-zinc-100'
                            }
                          >
                            {task.text}
                          </p>
                          {task.comment && (
                            <p className="text-xs text-zinc-400 italic">
                              {task.comment}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-xs text-zinc-400 flex-wrap">
                            <span className="inline-flex items-center gap-1 text-sky-300">
                              <Clock className="w-3 h-3" />
                              <span>{task.time}</span>
                            </span>
                            {st && (
                              <span>
                                {st.emoji} {st.label}
                              </span>
                            )}
                            {task.repeatDays && task.repeatDays.length > 0 && (
                              <span className="inline-flex items-center gap-1 text-purple-300">
                                <Repeat className="w-3 h-3" />
                                <span>Повтор</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => setTaskToDelete(task)}
                        className="text-zinc-600 hover:text-rose-400 p-2 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => setTaskToDelete(task)}
                      style={{ width: Math.max(72, currentOffset) + 'px' }}
                      className="absolute right-0 top-0 bottom-0 bg-rose-500 text-white flex items-center justify-center rounded-r-2xl z-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-teal-400" />
              <h2 className="text-sm font-semibold text-zinc-200">
                Заметки дня
              </h2>
            </div>
            {dayNotes.length > 0 && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const allText = dayNotes
                      .map((n) => n.time + ' — ' + n.text)
                      .join('\n');
                    handleShareText(
                      'Заметки дня • ' +
                        formatHeaderDate(selectedDateStr, todayIso),
                      allText
                    );
                  }}
                  className="p-1.5 rounded-full bg-white/5 text-zinc-300 hover:text-white"
                  title="Поделиться всеми заметками"
                >
                  <Send className="w-3.5 h-3.5 -rotate-12" />
                </button>
                <button
                  onClick={() => setIsNotesExpanded(!isNotesExpanded)}
                  className="flex items-center gap-1 text-xs text-teal-300 bg-teal-500/15 border border-teal-400/25 px-3 py-1 rounded-full"
                >
                  <span>
                    {isNotesExpanded
                      ? 'Скрыть (' + dayNotes.length + ')'
                      : 'Показать (' + dayNotes.length + ')'}
                  </span>
                  {isNotesExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            )}
          </div>

          {isTodaySelected && (
            <form onSubmit={handleAddNote} className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Записать мысль или момент дня..."
                  className="flex-1 bg-[#171923] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white placeholder-zinc-500"
                />
                <button
                  type="button"
                  onClick={() =>
                    startVoiceDictation((txt) =>
                      setNoteInput((prev) => (prev ? prev + ' ' + txt : txt))
                    )
                  }
                  className="p-3.5 rounded-2xl bg-[#171923] border border-white/10 text-teal-300 shrink-0"
                  title="Надиктовать голосом"
                >
                  <Mic className="w-4 h-4" />
                </button>
                <button
                  type="submit"
                  disabled={isSendingNote}
                  className="p-3.5 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-500 text-black font-semibold shrink-0"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center gap-2 px-1">
                <span className="text-xs text-zinc-500">Группа:</span>
                <button
                  type="button"
                  onClick={() => setNoteVisibility('open')}
                  className={
                    noteVisibility === 'open'
                      ? 'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-400'
                  }
                >
                  <Eye className="w-3 h-3" />
                  <span>Открытая</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNoteVisibility('hidden')}
                  className={
                    noteVisibility === 'hidden'
                      ? 'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-400'
                  }
                >
                  <EyeOff className="w-3 h-3" />
                  <span>Скрытая</span>
                </button>
              </div>
            </form>
          )}

          {isNotesExpanded && dayNotes.length > 0 && (
            <div className="space-y-2.5">
              {dayNotes.map((note) => {
                const nSt = statuses.find((s) => s.id === note.statusId);
                const isHidden = note.visibility === 'hidden';
                const isRevealed = revealedHiddenIds.includes(note.id);
                const isDraggingNote = dragNote.id === note.id;
                const noteOffset = isDraggingNote
                  ? dragNote.offset
                  : swipedNoteId === note.id
                  ? 72
                  : 0;
                return (
                  <div
                    key={note.id}
                    onTouchStart={(e) => {
                      noteTouchStartXRef.current = e.touches.at(0).clientX;
                      setDragNote({
                        id: note.id,
                        offset: swipedNoteId === note.id ? 72 : 0,
                      });
                    }}
                    onTouchMove={(e) => {
                      const diff =
                        noteTouchStartXRef.current - e.touches.at(0).clientX;
                      const nextOffset = Math.max(0, Math.min(260, diff));
                      setDragNote({ id: note.id, offset: nextOffset });
                    }}
                    onTouchEnd={() => {
                      if (dragNote.id === note.id) {
                        if (dragNote.offset > 145) {
                          setSwipedNoteId(null);
                          setNoteToDelete(note);
                        } else if (dragNote.offset > 45) {
                          setSwipedNoteId(note.id);
                        } else {
                          setSwipedNoteId(null);
                        }
                      }
                      setDragNote({ id: null, offset: 0 });
                    }}
                    className="relative overflow-hidden rounded-2xl select-none"
                  >
                    <div
                      style={{ transform: 'translateX(-' + noteOffset + 'px)' }}
                      className={
                        isDraggingNote
                          ? 'p-4 rounded-2xl bg-[#171923] border border-white/10 space-y-2 relative z-10'
                          : 'p-4 rounded-2xl bg-[#171923] border border-white/10 space-y-2 relative z-10 transition-transform duration-200'
                      }
                    >
                      <div className="flex items-center justify-between text-xs text-zinc-400">
                        <div className="flex items-center gap-1.5">
                          <span>{note.time}</span>
                          {nSt && (
                            <span>
                              • {nSt.emoji} {nSt.label}
                            </span>
                          )}
                          <span
                            className={
                              isHidden ? 'text-amber-300' : 'text-emerald-400'
                            }
                          >
                            • {isHidden ? 'Скрытая' : 'Открытая'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() =>
                              handleShareText(
                                'Заметка (' + note.time + ')',
                                note.text
                              )
                            }
                            className="text-zinc-500 hover:text-teal-300 p-1"
                          >
                            <Send className="w-3.5 h-3.5 -rotate-12" />
                          </button>
                          <button
                            onClick={() => setNoteToDelete(note)}
                            className="text-zinc-600 hover:text-rose-400 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {isHidden && !isRevealed ? (
                        <button
                          onClick={() =>
                            setRevealedHiddenIds(
                              revealedHiddenIds.concat(note.id)
                            )
                          }
                          className="text-xs text-amber-300 bg-amber-500/10 px-3 py-1.5 rounded-xl"
                        >
                          Нажмите, чтобы прочитать скрытую заметку
                        </button>
                      ) : (
                        <p className="text-sm text-zinc-100">{note.text}</p>
                      )}
                      {note.aiReply && (
                        <div className="pt-1.5 border-t border-white/5 text-xs text-teal-300">
                          💬 {note.aiReply}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setNoteToDelete(note)}
                      style={{ width: Math.max(72, noteOffset) + 'px' }}
                      className="absolute right-0 top-0 bottom-0 bg-rose-500 text-white flex items-center justify-center rounded-r-2xl z-0"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {selectedDateStr <= todayIso && (
            <button
              onClick={() => openAndGenerateSummary(selectedDateStr)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-purple-500/15 to-pink-500/15 border border-amber-400/30 hover:border-amber-400/60 text-sm font-medium text-amber-200 flex items-center justify-center gap-2"
            >
              <Star className="w-4 h-4 text-amber-400" />
              <span>Итоги дня и оценка</span>
            </button>
          )}
        </section>
      </div>
      {praisePopup &&
        (() => {
          const badge =
            PRAISE_BADGES[praisePopup.badgeIdx % PRAISE_BADGES.length];
          const BadgeIcon = badge.Icon;
          return (
            <div
              onClick={() => setPraisePopup(null)}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-5"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md bg-[#171923] border border-purple-400/50 rounded-3xl p-7 shadow-2xl space-y-5 text-center relative"
              >
                <button
                  onClick={() => setPraisePopup(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full bg-white/10 text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
                <div
                  className={
                    'w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr ' +
                    badge.bg +
                    ' flex items-center justify-center shadow-lg'
                  }
                >
                  <BadgeIcon className="w-9 h-9 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white">
                  {praisePopup.isLoading
                    ? 'Секундочку, котик...'
                    : praisePopup.title}
                </h3>
                <p className="text-base leading-relaxed text-zinc-200">
                  {praisePopup.isLoading
                    ? 'Твой друг-фанат подбирает самые тёплые слова...'
                    : praisePopup.message}
                </p>
                {!praisePopup.isLoading && (
                  <button
                    onClick={() => setPraisePopup(null)}
                    className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-sm font-semibold text-white"
                  >
                    {praisePopup.btnText}
                  </button>
                )}
              </div>
            </div>
          );
        })()}

      {taskToDelete && (
        <div
          onClick={() => setTaskToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#171923] border border-white/15 rounded-3xl p-6 space-y-4 text-center"
          >
            <h3 className="text-lg font-bold">Удалить задачу?</h3>
            <p className="text-sm text-zinc-400">
              «{taskToDelete.text}» будет удалена из расписания.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => setTaskToDelete(null)}
                className="py-3 rounded-2xl bg-white/10 text-sm font-medium"
              >
                Отмена
              </button>
              <button
                onClick={confirmDeleteTask}
                className="py-3 rounded-2xl bg-rose-500 text-white text-sm font-semibold"
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}

      {noteToDelete && (
        <div
          onClick={() => setNoteToDelete(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#171923] border border-white/15 rounded-3xl p-6 space-y-4 text-center"
          >
            <h3 className="text-lg font-bold">Удалить заметку?</h3>
            <p className="text-sm text-zinc-400">
              Эта запись исчезнет из истории дня.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => setNoteToDelete(null)}
                className="py-3 rounded-2xl bg-white/10 text-sm font-medium"
              >
                Отмена
              </button>
              <button
                onClick={confirmDeleteNote}
                className="py-3 rounded-2xl bg-rose-500 text-white text-sm font-semibold"
              >
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}

      {isSummaryModalOpen && (
        <div
          onClick={() => setIsSummaryModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#171923] border border-amber-400/40 rounded-3xl p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Итоги дня • {formatHeaderDate(selectedDateStr, todayIso)}
              </h3>
              <button
                onClick={() => setIsSummaryModalOpen(false)}
                className="p-1.5 rounded-full bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-[#0D0E14] border border-white/10 text-sm leading-relaxed text-zinc-200">
              {isGeneratingSummary
                ? 'Друг анализирует задачи и заметки дня...'
                : currentReview.summary}
            </div>
            {canRateSelectedDay ? (
              <div className="space-y-3 text-center">
                <p className="text-xs text-zinc-400">Оцени прошедший день:</p>
                <div className="flex items-center justify-center gap-1">
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() =>
                        setDayReviews((prev) => ({
                          ...prev,
                          [selectedDateStr]: { ...currentReview, rating: num },
                        }))
                      }
                      className="p-1 transition active:scale-125"
                    >
                      <Star
                        className={
                          num <= currentReview.rating
                            ? 'w-6 h-6 fill-amber-400 text-amber-400'
                            : 'w-6 h-6 text-zinc-600'
                        }
                      />
                    </button>
                  ))}
                </div>
                {currentReview.rating > 0 &&
                  RATING_REACTIONS[currentReview.rating] && (
                    <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/25 flex items-center justify-center gap-2.5">
                      <span className="text-2xl">
                        {RATING_REACTIONS[currentReview.rating].emoji}
                      </span>
                      <span className="text-xs text-amber-200 text-left">
                        {RATING_REACTIONS[currentReview.rating].text}
                      </span>
                    </div>
                  )}
              </div>
            ) : (
              <p className="text-xs text-center text-zinc-500">
                Оценить сегодняшний день звёздами можно будет после{' '}
                {settings.eveningTime || '23:00'} ✨
              </p>
            )}
            <button
              onClick={() => setIsSummaryModalOpen(false)}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-pink-500 text-sm font-semibold"
            >
              Сохранить в историю
            </button>
          </div>
        </div>
      )}

      {isAddTaskOpen && (
        <div
          onClick={() => setIsAddTaskOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#171923] border border-white/15 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Новая задача</h3>
              <button
                onClick={() => setIsAddTaskOpen(false)}
                className="p-1.5 rounded-full bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateTask} className="space-y-3.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Название задачи..."
                  className="flex-1 bg-[#0D0E14] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() =>
                    startVoiceDictation((txt) =>
                      setNewTaskText((prev) => (prev ? prev + ' ' + txt : txt))
                    )
                  }
                  className="px-3.5 rounded-2xl bg-[#0D0E14] border border-white/10 text-purple-300 shrink-0"
                  title="Надиктовать задачу"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              <input
                type="text"
                value={newTaskComment}
                onChange={(e) => setNewTaskComment(e.target.value)}
                placeholder="Комментарий к задаче (необязательно)..."
                className="w-full bg-[#0D0E14] border border-white/10 rounded-2xl px-4 py-3 text-xs text-zinc-300"
              />
              <input
                type="time"
                value={newTaskTime}
                onChange={(e) => setNewTaskTime(e.target.value)}
                className="w-full bg-[#0D0E14] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white"
              />
              <div className="space-y-1.5">
                <span className="block text-xs text-zinc-400">Повтор:</span>
                <div className="grid grid-cols-7 gap-1.5">
                  {WEEKDAYS_ALARM.map((w) => {
                    const selected = newTaskRepeatDays.includes(w.day);
                    return (
                      <button
                        key={w.day}
                        type="button"
                        onClick={() => toggleRepeatDay(w.day)}
                        className={
                          selected
                            ? 'py-2 rounded-xl text-xs font-bold bg-indigo-500 text-white'
                            : 'py-2 rounded-xl text-xs bg-[#0D0E14] border border-white/10 text-zinc-400'
                        }
                      >
                        {w.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl font-semibold text-sm bg-gradient-to-r from-indigo-500 to-pink-500"
              >
                Добавить задачу
              </button>
            </form>
          </div>
        </div>
      )}
      {isTemplatesOpen && (
        <div
          onClick={() => {
            setIsTemplatesOpen(false);
            setIsCreatingTemplate(false);
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#171923] border border-amber-400/30 rounded-3xl p-6 max-h-[82vh] overflow-y-auto space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-300" />
                <span>Быстрые шаблоны</span>
              </h3>
              <button
                onClick={() => {
                  setIsTemplatesOpen(false);
                  setIsCreatingTemplate(false);
                }}
                className="p-1.5 rounded-full bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {!isCreatingTemplate ? (
              <button
                type="button"
                onClick={() => setIsCreatingTemplate(true)}
                className="w-full py-2.5 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-xs font-semibold text-amber-200 flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Создать свой шаблон</span>
              </button>
            ) : (
              <form
                onSubmit={handleSaveCustomTemplate}
                className="p-3.5 rounded-2xl bg-[#0D0E14] border border-amber-400/30 space-y-2.5"
              >
                <input
                  type="text"
                  value={tplText}
                  onChange={(e) => setTplText(e.target.value)}
                  placeholder="Название задачи..."
                  className="w-full bg-[#171923] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  autoFocus
                />
                <input
                  type="text"
                  value={tplComment}
                  onChange={(e) => setTplComment(e.target.value)}
                  placeholder="Комментарий (необязательно)..."
                  className="w-full bg-[#171923] border border-white/10 rounded-xl px-3 py-2 text-xs text-zinc-300"
                />
                <div className="flex gap-2">
                  <input
                    type="time"
                    value={tplTime}
                    onChange={(e) => setTplTime(e.target.value)}
                    className="bg-[#171923] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="flex-1 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold"
                  >
                    Сохранить
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCreatingTemplate(false)}
                    className="px-3 py-2 rounded-xl bg-white/10 text-xs"
                  >
                    Отмена
                  </button>
                </div>
              </form>
            )}

            {customTemplates.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase text-amber-300">
                  ⭐ Мои шаблоны
                </h4>
                {customTemplates.map((tpl) => (
                  <div key={tpl.id} className="flex items-center gap-2">
                    <button
                      onClick={() => handleAddFromTemplate(tpl)}
                      className="flex-1 flex items-center justify-between p-3 rounded-xl bg-[#0D0E14] border border-amber-400/20 text-left"
                    >
                      <div>
                        <p className="text-sm text-zinc-100">{tpl.text}</p>
                        {tpl.comment && (
                          <p className="text-xs text-zinc-400 italic">
                            {tpl.comment}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-amber-300 shrink-0 ml-2">
                        {tpl.time}
                      </span>
                    </button>
                    <button
                      onClick={() =>
                        setCustomTemplates((prev) =>
                          prev.filter((x) => x.id !== tpl.id)
                        )
                      }
                      className="p-2 text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {Object.entries(TASK_TEMPLATES).map(([cat, list]) => (
              <div key={cat} className="space-y-2">
                <h4 className="text-xs font-semibold uppercase text-zinc-400">
                  {cat}
                </h4>
                {list.map((tpl, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAddFromTemplate(tpl)}
                    className="w-full flex items-center justify-between p-3 rounded-xl bg-[#0D0E14] border border-white/5 text-left"
                  >
                    <span className="text-sm text-zinc-200">{tpl.text}</span>
                    <span className="text-xs text-zinc-500">{tpl.time}</span>
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {isStatusModalOpen && (
        <div
          onClick={() => setIsStatusModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm bg-[#171923] border border-white/15 rounded-3xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Новый статус</h3>
              <button
                onClick={() => setIsStatusModalOpen(false)}
                className="p-1.5 rounded-full bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStatus} className="space-y-4">
              <div className="grid grid-cols-5 gap-2 max-h-44 overflow-y-auto pr-1">
                {EMOJI_PRESETS.map((em) => (
                  <button
                    type="button"
                    key={em}
                    onClick={() => setNewStatusEmoji(em)}
                    className={
                      newStatusEmoji === em
                        ? 'text-xl py-2 rounded-xl bg-purple-500/30 border border-purple-400'
                        : 'text-xl py-2 rounded-xl bg-white/5'
                    }
                  >
                    {em}
                  </button>
                ))}
              </div>
              <input
                type="text"
                maxLength={20}
                value={newStatusLabel}
                onChange={(e) => setNewStatusLabel(e.target.value)}
                placeholder="Название статуса"
                className="w-full bg-[#0D0E14] border border-white/10 rounded-2xl px-4 py-3 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-2xl font-semibold text-sm bg-gradient-to-r from-indigo-500 to-pink-500"
              >
                Сохранить статус
              </button>
            </form>
          </div>
        </div>
      )}
      {isSettingsOpen && (
        <div
          onClick={() => setIsSettingsOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#171923] border border-white/15 rounded-3xl p-6 max-h-[88vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Настройки</h3>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-full bg-white/5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Название пространства (в шапке)
                </label>
                <input
                  type="text"
                  maxLength={22}
                  value={settings.appTitle}
                  onChange={(e) =>
                    setSettings({ ...settings, appTitle: e.target.value })
                  }
                  placeholder="Мой Поток"
                  className="w-full bg-[#0D0E14] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Ваше имя
                </label>
                <input
                  type="text"
                  maxLength={20}
                  value={settings.userName}
                  onChange={(e) =>
                    setSettings({ ...settings, userName: e.target.value })
                  }
                  placeholder="Как к вам обращаться?"
                  className="w-full bg-[#0D0E14] border border-white/10 rounded-xl px-3.5 py-2.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Ваш пол
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, gender: 'male' })}
                    className={
                      settings.gender === 'male'
                        ? 'py-2.5 rounded-xl text-xs font-semibold bg-purple-500/25 border border-purple-400 text-white'
                        : 'py-2.5 rounded-xl text-xs bg-[#0D0E14] border border-white/10 text-zinc-400'
                    }
                  >
                    Мужской
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSettings({ ...settings, gender: 'female' })
                    }
                    className={
                      settings.gender === 'female'
                        ? 'py-2.5 rounded-xl text-xs font-semibold bg-purple-500/25 border border-purple-400 text-white'
                        : 'py-2.5 rounded-xl text-xs bg-[#0D0E14] border border-white/10 text-zinc-400'
                    }
                  >
                    Женский
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                <Bell className="w-3.5 h-3.5 text-amber-300" />
                <span>Время уведомлений</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">
                    Утренний план
                  </label>
                  <input
                    type="time"
                    value={settings.morningTime || '08:30'}
                    onChange={(e) =>
                      setSettings({ ...settings, morningTime: e.target.value })
                    }
                    className="w-full bg-[#0D0E14] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-zinc-500 mb-1">
                    Итоги дня и оценка
                  </label>
                  <input
                    type="time"
                    value={settings.eveningTime || '23:00'}
                    onChange={(e) =>
                      setSettings({ ...settings, eveningTime: e.target.value })
                    }
                    className="w-full bg-[#0D0E14] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-500 mb-1">
                  Напоминать о предстоящей задаче
                </label>
                <select
                  value={settings.remindBeforeMinutes ?? 15}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      remindBeforeMinutes: Number(e.target.value),
                    })
                  }
                  className="w-full bg-[#0D0E14] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value={0}>Не напоминать</option>
                  <option value={5}>За 5 минут</option>
                  <option value={10}>За 10 минут</option>
                  <option value={15}>За 15 минут</option>
                  <option value={30}>За 30 минут</option>
                  <option value={60}>За 1 час</option>
                </select>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-col items-center justify-center gap-2 text-center">
              <button
                type="button"
                onClick={handleDetectGPS}
                disabled={isLocatingGPS}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-teal-500/15 border border-teal-400/30 text-xs font-medium text-teal-300"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>
                  {isLocatingGPS ? 'Определяю...' : 'Определить по GPS'}
                </span>
              </button>
              <div className="relative w-full text-left">
                <div className="flex gap-2 w-full">
                  <input
                    type="text"
                    value={settings.city || ''}
                    onChange={(e) => searchCitySuggestions(e.target.value)}
                    placeholder="Начните вводить город..."
                    className="flex-1 bg-[#0D0E14] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCitySuggestions([]);
                      fetchWeatherByCityName(settings.city);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-teal-500/20 text-teal-200 text-xs font-semibold"
                  >
                    Найти
                  </button>
                </div>
                {citySuggestions.length > 0 && (
                  <div className="mt-1.5 max-h-40 overflow-y-auto rounded-xl bg-[#0D0E14] border border-teal-400/30 divide-y divide-white/5 shadow-xl">
                    {citySuggestions.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setCitySuggestions([]);
                          fetchWeatherByCoords(
                            item.latitude,
                            item.longitude,
                            item.name
                          );
                        }}
                        className="w-full px-3 py-2 text-left hover:bg-teal-500/15 transition flex items-center justify-between gap-2"
                      >
                        <span className="text-xs font-medium text-white">
                          {item.name}
                        </span>
                        <span className="text-[11px] text-zinc-400 truncate">
                          {[item.admin1, item.country]
                            .filter(Boolean)
                            .join(', ')}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {gpsMessage && (
                <p className="text-[11px] text-teal-300 leading-snug">
                  {gpsMessage}
                </p>
              )}
            </div>

            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-purple-400" />
                  <span>Личный ключ ИИ (OpenRouter)</span>
                </span>
                <span
                  className={
                    aiStatus === 'online'
                      ? 'text-emerald-400'
                      : 'text-amber-400'
                  }
                >
                  {aiStatus === 'online' ? '🟢 Подключено' : '🟠 Офлайн'}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={settings.apiKey || ''}
                  onChange={(e) =>
                    setSettings({ ...settings, apiKey: e.target.value })
                  }
                  placeholder="Вставьте ключ sk-or-v1-..."
                  className="flex-1 bg-[#0D0E14] border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  onClick={async () => {
                    setAiTestText('Стучусь в OpenRouter...');
                    await generateLiveGuidance();
                  }}
                  className="px-3 py-2 rounded-xl bg-purple-500/25 text-purple-200 text-xs font-semibold"
                >
                  Тест
                </button>
              </div>
              {aiTestText && (
                <p className="text-[11px] text-zinc-400">{aiTestText}</p>
              )}
            </div>

            <button
              onClick={() => setIsSettingsOpen(false)}
              className="w-full py-3 rounded-2xl font-semibold text-sm bg-gradient-to-r from-indigo-500 to-pink-500"
            >
              Готово
            </button>
          </div>
        </div>
      )}

      <DopamineBurstOverlay active={dopamineBurst} />
      <StatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        tasks={tasks}
        notes={notes}
        dayReviews={dayReviews}
        statuses={statuses}
      />
      <GoalsModal
        isOpen={isGoalsOpen}
        onClose={() => setIsGoalsOpen(false)}
        goals={goals}
        setGoals={setGoals}
      />
      <ProcrastinationModal
        isOpen={isProcOpen}
        onClose={() => setIsProcOpen(false)}
        items={procItems}
        setItems={setProcItems}
        askLiveAI={askLiveAI}
      />
    </div>
  );
}
