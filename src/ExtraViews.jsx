import React, { useState, useEffect } from 'react';
import {
  X,
  Trophy,
  Sparkles,
  Target,
  Hourglass,
  Plus,
  Trash2,
  Check,
  Flame,
  BarChart3,
  Clock,
} from 'lucide-react';

export const triggerDopamineFeedback = () => {
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate([40, 30, 80]);
  }
};


export function DopamineBurstOverlay({ active }) {
  if (!active) return null;
  const particles = Array.from({ length: 24 }, (_, i) => ({
    id: i,
    left: ((i * 37) % 92) + 4,
    top: ((i * 19) % 13) + 4,
    delay: (i % 6) * 0.07,
    emoji: ['✨', '🎉', '🔥', '⭐', '💖', '🚀', '🏆'][i % 7],
  }));

  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-purple-500/15 via-teal-400/10 to-amber-400/15 animate-pulse" />
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            left: p.left + '%',
            top: p.top + '%',
            animationDelay: p.delay + 's',
          }}
          className="absolute text-2xl animate-bounce"
        >
          {p.emoji}
        </div>
      ))}
    </div>
  );
}

export function ActivityRings({ taskPct, notePct, goalPct }) {
  const renderRing = (r, pct, color) => {
    const c = 2 * Math.PI * r;
    const offset = c - (Math.min(100, Math.max(0, pct)) / 100) * c;
    return (
      <>
        <circle
          cx="24"
          cy="24"
          r={r}
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="3.5"
          fill="none"
        />
        <circle
          cx="24"
          cy="24"
          r={r}
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          className="transition-all duration-500"
        />
      </>
    );
  };

  return (
    <div
      className="relative w-11 h-11 flex items-center justify-center shrink-0"
      title="Кольца: Задачи, Заметки, Цели"
    >
      <svg className="w-11 h-11 -rotate-90" viewBox="0 0 48 48">
        {renderRing(20, taskPct, '#2dd4bf')}
        {renderRing(15, notePct, '#a855f7')}
        {renderRing(10, goalPct, '#fbbf24')}
      </svg>
    </div>
  );
}
export function StatsModal({
  isOpen,
  onClose,
  tasks,
  notes,
  dayReviews,
  statuses,
}) {
  const [period, setPeriod] = useState('week');
  if (!isOpen) return null;

  const daysBack = period === 'week' ? 7 : 30;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysBack);
  const cutoffIso = cutoff.toISOString().slice(0, 10);

  const periodTasks = tasks.filter((t) => t.date >= cutoffIso);
  const completedTasks = periodTasks.filter((t) => t.completed);
  const periodNotes = notes.filter((n) => n.date >= cutoffIso);

  const reviewEntries = Object.entries(dayReviews)
    .filter(([d, r]) => d >= cutoffIso && r && r.rating > 0)
    .sort(([a], [b]) => a.localeCompare(b));

  const avgRating =
    reviewEntries.length > 0
      ? (
          reviewEntries.reduce((acc, [, r]) => acc + r.rating, 0) /
          reviewEntries.length
        ).toFixed(1)
      : '—';

  const statusCounts = {};
  completedTasks.forEach((t) => {
    statusCounts[t.statusId] = (statusCounts[t.statusId] || 0) + 1;
  });
  periodNotes.forEach((n) => {
    statusCounts[n.statusId] = (statusCounts[n.statusId] || 0) + 1;
  });
  const totalActions =
    Object.values(statusCounts).reduce((a, b) => a + b, 0) || 1;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#171923] border border-teal-400/30 rounded-3xl p-6 max-h-[88vh] overflow-y-auto space-y-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-400" />
            <span>Мой путь</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 bg-[#0D0E14] p-1 rounded-2xl">
          <button
            onClick={() => setPeriod('week')}
            className={
              period === 'week'
                ? 'py-2 rounded-xl bg-teal-500/20 text-teal-300 text-xs font-semibold'
                : 'py-2 text-xs text-zinc-400'
            }
          >
            За 7 дней
          </button>
          <button
            onClick={() => setPeriod('month')}
            className={
              period === 'month'
                ? 'py-2 rounded-xl bg-teal-500/20 text-teal-300 text-xs font-semibold'
                : 'py-2 text-xs text-zinc-400'
            }
          >
            За 30 дней
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          <div className="p-3 rounded-2xl bg-[#0D0E14] border border-white/5">
            <div className="text-xl font-bold text-teal-300">
              {completedTasks.length}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Побед</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#0D0E14] border border-white/5">
            <div className="text-xl font-bold text-amber-300">
              ★ {avgRating}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Рейтинг</div>
          </div>
          <div className="p-3 rounded-2xl bg-[#0D0E14] border border-white/5">
            <div className="text-xl font-bold text-purple-300">
              {periodNotes.length}
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">Заметок</div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-zinc-300">
            Где и чем мы занимались
          </h4>
          {statuses.map((st) => {
            const cnt = statusCounts[st.id] || 0;
            const pct = Math.round((cnt / totalActions) * 100);
            return (
              <div key={st.id} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span>
                    {st.emoji} {st.label}
                  </span>
                  <span className="text-zinc-400">
                    {cnt} ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-teal-400 rounded-full"
                    style={{ width: pct + '%' }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <h4 className="text-xs font-semibold text-zinc-300">
            График настроения по звёздам
          </h4>
          {reviewEntries.length === 0 ? (
            <p className="text-xs text-zinc-500">
              Пока нет оценок за выбранный период.
            </p>
          ) : (
            <div className="flex items-end gap-1.5 h-24 pt-4 px-2 bg-[#0D0E14] rounded-2xl border border-white/5">
              {reviewEntries.slice(-14).map(([d, r]) => (
                <div
                  key={d}
                  className="flex-1 flex flex-col items-center gap-1"
                >
                  <div
                    className="w-full bg-gradient-to-t from-amber-500 to-pink-500 rounded-t-md"
                    style={{ height: r.rating * 6 + 'px' }}
                  />
                  <span className="text-[9px] text-zinc-500">{d.slice(8)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export function GoalsModal({ isOpen, onClose, goals, setGoals }) {
  const [title, setTitle] = useState('');
  if (!isOpen) return null;

  const addGoal = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGoals((prev) =>
      prev.concat({ id: Date.now(), text: title.trim(), completed: false })
    );
    setTitle('');
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#171923] border border-amber-400/30 rounded-3xl p-6 max-h-[85vh] overflow-y-auto space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-400" />
            <span>Глобальные цели</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={addGoal} className="flex gap-2">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Большая цель без привязки ко дню..."
            className="flex-1 bg-[#0D0E14] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="px-3.5 py-2.5 rounded-xl bg-amber-500 text-black font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-2">
          {goals.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4">
              Добавь свою первую большую мечту или цель.
            </p>
          ) : (
            goals.map((g) => (
              <div
                key={g.id}
                className="flex items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#0D0E14] border border-white/10"
              >
                <button
                  onClick={() =>
                    setGoals((prev) =>
                      prev.map((x) =>
                        x.id === g.id ? { ...x, completed: !x.completed } : x
                      )
                    )
                  }
                  className="flex items-center gap-3 flex-1 text-left"
                >
                  <div
                    className={
                      g.completed
                        ? 'w-6 h-6 rounded-lg bg-amber-400 text-black flex items-center justify-center'
                        : 'w-6 h-6 rounded-lg border border-zinc-600'
                    }
                  >
                    {g.completed && <Check className="w-4 h-4" />}
                  </div>
                  <span
                    className={
                      g.completed
                        ? 'text-sm text-zinc-500 line-through'
                        : 'text-sm text-zinc-100'
                    }
                  >
                    {g.text}
                  </span>
                </button>
                <button
                  onClick={() =>
                    setGoals((prev) => prev.filter((x) => x.id !== g.id))
                  }
                  className="text-zinc-600 hover:text-rose-400 p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function ProcrastinationModal({
  isOpen,
  onClose,
  items,
  setItems,
  askLiveAI,
}) {
  const [text, setText] = useState('');
  const [loadingId, setLoadingId] = useState(null);
  if (!isOpen) return null;

  const addItem = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setItems((prev) =>
      prev.concat({
        id: Date.now(),
        text: text.trim(),
        createdAt: Date.now(),
        aiTip: '',
      })
    );
    setText('');
  };

  const getNudge = async (item) => {
    setLoadingId(item.id);
    const prompt =
      'Пользователь прокрастинирует над задачей: «' +
      item.text +
      '». Придумай хитрый, добрый психологический трюк и самообман (например, правило 2 минут, разрешение сделать ужасно кривой черновик или только открыть файл), чтобы мягко подтолкнуть начать прямо сейчас (2 коротких предложения).';
    try {
      const tip = await askLiveAI(prompt);
      setItems((prev) =>
        prev.map((x) => (x.id === item.id ? { ...x, aiTip: tip } : x))
      );
    } catch {
      setItems((prev) =>
        prev.map((x) =>
          x.id === item.id
            ? {
                ...x,
                aiTip:
                  'Договоримся так: поделай это ровно 2 минуты максимально криво и неидеально, а потом разрешаю бросить!',
              }
            : x
        )
      );
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-[#171923] border border-rose-400/30 rounded-3xl p-6 max-h-[85vh] overflow-y-auto space-y-4"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Hourglass className="w-5 h-5 text-rose-400" />
            <span>Отложенные дела</span>
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full bg-white/10">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={addItem} className="flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Что давно откладываешь?..."
            className="flex-1 bg-[#0D0E14] border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
          />
          <button
            type="submit"
            className="px-3.5 py-2.5 rounded-xl bg-rose-500 text-white font-bold text-xs"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>

        <div className="space-y-3">
          {items.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-4">
              Список пуст — ты ни от чего не бегаешь!
            </p>
          ) : (
            items.map((item) => {
              const days = Math.max(
                1,
                Math.floor((Date.now() - item.createdAt) / 86400000) + 1
              );
              return (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-[#0D0E14] border border-white/10 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium text-zinc-100">
                        {item.text}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-rose-300 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>Откладывается: {days} дн.</span>
                      </span>
                    </div>
                    <button
                      onClick={() =>
                        setItems((prev) => prev.filter((x) => x.id !== item.id))
                      }
                      className="text-zinc-600 hover:text-emerald-400 p-1"
                      title="Победил прокрастинацию!"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                  {item.aiTip && (
                    <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-400/20 text-xs text-purple-200">
                      🧠 {item.aiTip}
                    </div>
                  )}
                  <button
                    onClick={() => getNudge(item)}
                    disabled={loadingId === item.id}
                    className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-amber-300 flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {loadingId === item.id
                        ? 'Придумываю уловку...'
                        : 'Подтолкнуть меня (психологический трюк)'}
                    </span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
