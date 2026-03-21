import { useState, useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';

interface Reminder {
  id: string;
  text: string;
  createdAt: number;
}

const STORAGE_KEY = 'habitual-reminders';

function loadReminders(): Reminder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveReminders(reminders: Reminder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders));
}

interface ReminderPopupProps {
  onClose: () => void;
}

type SortMode = 'newest' | 'oldest' | 'custom';

function formatShortDate(ts: number): string {
  const d = new Date(ts);
  const day = d.getDate();
  const mon = d.toLocaleDateString('en-IN', { month: 'short' });
  const h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, '0');
  const ampm = h >= 12 ? 'pm' : 'am';
  const h12 = h % 12 || 12;
  return `${day} ${mon} \u00B7 ${h12}:${m} ${ampm}`;
}

export default function ReminderPopup({ onClose }: ReminderPopupProps) {
  const [reminders, setReminders] = useState<Reminder[]>(loadReminders);
  const [input, setInput] = useState('');
  const [visible, setVisible] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('newest');
  const [dismissingIds, setDismissingIds] = useState<Set<string>>(new Set());
  const popupRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Drag state
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [insertIdx, setInsertIdx] = useState<number | null>(null);
  const [floatPos, setFloatPos] = useState<{ x: number; y: number } | null>(null);
  const [floatSize, setFloatSize] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [itemHeight, setItemHeight] = useState(0);
  const dragOffsetY = useRef(0);
  const dragOffsetX = useRef(0);
  const itemRects = useRef<DOMRect[]>([]);

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true));
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(e.target as Node)) {
        handleClose();
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 150);
  };

  const addReminder = () => {
    const text = input.trim();
    if (!text) return;
    const newReminder: Reminder = {
      id: crypto.randomUUID(),
      text,
      createdAt: Date.now(),
    };
    const updated = [newReminder, ...reminders];
    setReminders(updated);
    saveReminders(updated);
    setInput('');
  };

  const finishReminder = (id: string) => {
    if (dismissingIds.has(id)) return;
    setDismissingIds(prev => new Set(prev).add(id));
    setTimeout(() => {
      const updated = reminders.filter(r => r.id !== id);
      setReminders(updated);
      saveReminders(updated);
      setDismissingIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }, 1000);
  };

  const cycleSortMode = () => {
    setSortMode(prev =>
      prev === 'newest' ? 'oldest' : prev === 'oldest' ? 'custom' : 'newest'
    );
  };

  const getSorted = useCallback((): Reminder[] => {
    if (sortMode === 'custom') return reminders;
    return [...reminders].sort((a, b) =>
      sortMode === 'newest' ? b.createdAt - a.createdAt : a.createdAt - b.createdAt
    );
  }, [reminders, sortMode]);

  const sorted = getSorted();

  // --- Pointer-based drag-and-drop ---
  const snapshotRects = () => {
    if (!listRef.current) return;
    const items = listRef.current.querySelectorAll('[data-reminder-item]');
    itemRects.current = Array.from(items).map(el => el.getBoundingClientRect());
  };

  const calcInsertIndex = (clientY: number): number => {
    const rects = itemRects.current;
    for (let i = 0; i < rects.length; i++) {
      const mid = rects[i].top + rects[i].height / 2;
      if (clientY < mid) return i;
    }
    return rects.length;
  };

  // Compute translateY for each item during drag
  const getItemTransform = (idx: number): string => {
    if (dragIdx === null || insertIdx === null) return 'none';
    if (idx === dragIdx) return 'none'; // dragged item is hidden

    // Effective insert position (adjusted like the drop logic)
    const effectiveInsert = insertIdx > dragIdx ? insertIdx - 1 : insertIdx;

    if (dragIdx < effectiveInsert) {
      // Dragging down: items between dragIdx+1 and effectiveInsert shift up
      if (idx > dragIdx && idx <= effectiveInsert) {
        return `translateY(-${itemHeight}px)`;
      }
    } else if (dragIdx > effectiveInsert) {
      // Dragging up: items between effectiveInsert and dragIdx-1 shift down
      if (idx >= effectiveInsert && idx < dragIdx) {
        return `translateY(${itemHeight}px)`;
      }
    }
    return 'none';
  };

  const handlePointerDown = (e: React.PointerEvent, idx: number) => {
    if ((e.target as HTMLElement).closest('[data-checkbox]')) return;
    e.preventDefault();
    snapshotRects();

    const rect = itemRects.current[idx];
    if (!rect) return;

    dragOffsetY.current = e.clientY - rect.top;
    dragOffsetX.current = e.clientX - rect.left;
    setFloatSize({ w: rect.width, h: rect.height });
    setItemHeight(rect.height);
    setFloatPos({ x: e.clientX - dragOffsetX.current, y: e.clientY - dragOffsetY.current });
    setDragIdx(idx);
    setInsertIdx(idx);

    const onMove = (ev: PointerEvent) => {
      setFloatPos({ x: ev.clientX - dragOffsetX.current, y: ev.clientY - dragOffsetY.current });
      setInsertIdx(calcInsertIndex(ev.clientY));
    };

    const onUp = () => {
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);

      setFloatPos(null);
      setDragIdx(prev => {
        setInsertIdx(insert => {
          if (prev !== null && insert !== null && prev !== insert && prev !== insert - 1) {
            const list = getSorted();
            const reordered = [...list];
            const [moved] = reordered.splice(prev, 1);
            const adjustedIdx = insert > prev ? insert - 1 : insert;
            reordered.splice(adjustedIdx, 0, moved);
            setReminders(reordered);
            saveReminders(reordered);
            setSortMode('custom');
          }
          return null;
        });
        return null;
      });
    };

    document.addEventListener('pointermove', onMove);
    document.addEventListener('pointerup', onUp);
  };

  const sortLabel = sortMode === 'newest' ? 'Newest first' : sortMode === 'oldest' ? 'Oldest first' : 'Custom order';
  const draggedReminder = dragIdx !== null ? sorted[dragIdx] : null;

  return (
    <>
      <div
        ref={popupRef}
        className={`absolute top-full right-0 mt-2 bg-white dark:bg-[#0a0a0a] rounded-2xl shadow-2xl dark:shadow-[0_25px_50px_rgba(0,0,0,0.5)] border border-gray-200/80 dark:border-[#1c1c1c]/80 z-[100] w-[340px] transition-all duration-150 origin-top-right ${
          visible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-2">
          <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">Reminders</h3>
          <button
            onClick={cycleSortMode}
            className="text-[10px] font-semibold text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 uppercase tracking-wider transition-colors"
            aria-label="Toggle sort order"
          >
            {sortLabel}
          </button>
        </div>

        {/* Input */}
        <div className="px-4 pb-3">
          <form
            onSubmit={(e) => { e.preventDefault(); addReminder(); }}
            className="flex gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Add a reminder..."
              className="flex-1 text-xs px-3 py-2 rounded-lg border border-gray-200 dark:border-[#1c1c1c] bg-gray-50 dark:bg-[#050505] text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-400 dark:focus:ring-indigo-500 transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="px-3 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            >
              Add
            </button>
          </form>
        </div>

        {/* Reminder list */}
        <div ref={listRef} className="px-4 pb-3 max-h-[280px] overflow-y-auto">
          {sorted.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-xs text-gray-400 dark:text-gray-500">No reminders yet</p>
            </div>
          ) : (
            <div className="relative">
              {sorted.map((r, idx) => {
                const isDismissing = dismissingIds.has(r.id);
                const isDragging = dragIdx === idx;

                return (
                  <div
                    key={r.id}
                    data-reminder-item
                    onPointerDown={(e) => handlePointerDown(e, idx)}
                    className={`flex items-center gap-2.5 group px-3 py-2.5 rounded-xl select-none ${
                      isDismissing
                        ? 'opacity-40 scale-[0.97] transition-all duration-300'
                        : isDragging
                          ? 'opacity-0 transition-none'
                          : 'hover:bg-gray-50 dark:hover:bg-white/[0.02] cursor-grab active:cursor-grabbing'
                    }`}
                    style={{
                      touchAction: 'none',
                      transform: getItemTransform(idx),
                      transition: dragIdx !== null ? 'transform 200ms cubic-bezier(0.2, 0, 0, 1)' : 'none',
                    }}
                  >
                    <button
                      data-checkbox
                      onClick={(e) => { e.stopPropagation(); finishReminder(r.id); }}
                      disabled={isDismissing}
                      className={`w-[18px] h-[18px] rounded border-2 shrink-0 flex items-center justify-center transition-all cursor-pointer ${
                        isDismissing
                          ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-500/10'
                          : 'border-gray-300 dark:border-gray-600 hover:border-indigo-400 dark:hover:border-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 group/check'
                      }`}
                      aria-label="Mark as finished"
                    >
                      <svg
                        width="8"
                        height="8"
                        viewBox="0 0 10 10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={isDismissing
                          ? 'text-emerald-500 opacity-100'
                          : 'opacity-0 group-hover/check:opacity-100 text-indigo-500 transition-opacity'
                        }
                      >
                        <path d="M2 5L4.5 7.5L8 2.5" />
                      </svg>
                    </button>
                    <p className={`flex-1 min-w-0 text-xs font-medium leading-snug break-words transition-all duration-300 ${
                      isDismissing
                        ? 'line-through text-gray-400 dark:text-gray-500'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}>
                      {r.text}
                    </p>
                    <span className="text-[9px] text-gray-300 dark:text-gray-600 shrink-0 tabular-nums">
                      {formatShortDate(r.createdAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer count */}
        {reminders.length > 0 && (
          <div className="px-4 pb-3 pt-1 border-t border-gray-100 dark:border-[#141414]">
            <p className="text-[10px] text-gray-400 dark:text-gray-500 font-medium">
              {reminders.length} reminder{reminders.length !== 1 ? 's' : ''} pending
            </p>
          </div>
        )}
      </div>

      {/* Floating dragged tile — rendered via portal so it's above everything */}
      {floatPos && draggedReminder && createPortal(
        <div
          className="fixed z-[9999] pointer-events-none"
          style={{
            left: floatPos.x,
            top: floatPos.y,
            width: floatSize.w,
          }}
        >
          <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-white dark:bg-[#0a0a0a] shadow-xl dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] border border-indigo-200 dark:border-indigo-500/30 ring-1 ring-indigo-400/30 scale-[1.02] opacity-95">
            <div className="w-[18px] h-[18px] rounded border-2 border-gray-300 dark:border-gray-600 shrink-0" />
            <p className="flex-1 min-w-0 text-xs font-medium leading-snug break-words text-gray-700 dark:text-gray-300">
              {draggedReminder.text}
            </p>
            <span className="text-[9px] text-gray-300 dark:text-gray-600 shrink-0 tabular-nums">
              {formatShortDate(draggedReminder.createdAt)}
            </span>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
