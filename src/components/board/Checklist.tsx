import { Check } from 'lucide-react';
import { boardProgress } from '../../lib/stats';
import type { Item } from '../../lib/types';

interface ChecklistProps {
  items: Item[];
  maxVisible?: number;
  onToggleTask: (id: string) => void;
}

export function Checklist({ items, maxVisible = 4, onToggleTask }: ChecklistProps) {
  const tasks = items.filter((i) => i.type === 'task');
  if (tasks.length === 0) return null;

  const progress = boardProgress(items);
  const visible = tasks.slice(0, maxVisible);

  return (
    <div className="mt-3.5">
      <div className="flex items-center gap-2.5">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EDE9FE]">
          <div
            className="h-full rounded-full bg-[#7C3AED] transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="tabular-nums text-xs font-semibold text-[#524B6B]">{progress}%</span>
      </div>

      <ul className="mt-3 space-y-2">
        {visible.map((task) => (
          <li key={task.id}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleTask(task.id);
              }}
              aria-pressed={task.done}
              className="group/item flex w-full items-center gap-2.5 text-left text-[13px] transition"
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition ${
                  task.done
                    ? 'border-[#7C3AED] bg-[#7C3AED] text-white'
                    : 'border-[#CFC7E8] bg-white group-hover/item:border-[#7C3AED]'
                }`}
              >
                {task.done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
              </span>
              <span
                className={`truncate ${
                  task.done ? 'text-[#8B83A6] line-through' : 'text-[#322C4A]'
                }`}
              >
                {task.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {tasks.length > maxVisible && (
        <div className="mt-2 text-[11px] font-medium text-[#7C7594]">
          +{tasks.length - maxVisible} more tasks
        </div>
      )}
    </div>
  );
}
