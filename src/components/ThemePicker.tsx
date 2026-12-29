import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Moon, Palette, Sun } from 'lucide-react';
import { THEMES, ThemeId, ThemeOption } from '../lib/theme';

export function ThemePicker({ theme, onChange }: { theme: ThemeOption; onChange: (id: ThemeId) => void }) {
  const light = theme.mode === 'light';
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      trigger.current?.focus();
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Change theme (now ${theme.name})`}
        aria-expanded={open}
        className="relative w-16 h-9 rounded-full bg-surface border border-line/20 text-ink-3 cursor-pointer overflow-hidden"
      >
        <Palette className={`absolute top-[9px] w-4 h-4 ${light ? 'left-2.5' : 'right-2.5'}`} />
        <motion.span
          className="absolute top-1 w-7 h-7 rounded-full bg-primary text-onbright flex items-center justify-center"
          initial={false}
          animate={{ left: light ? 32 : 4, rotate: light ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 400, damping: 26 }}
        >
          {light ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </motion.span>
      </button>
      {open && (
        <div
          role="group"
          aria-label="Themes"
          className="fixed sm:absolute top-[60px] sm:top-12 left-4 right-4 sm:left-auto sm:right-0 z-20 sm:w-[340px] p-3 rounded-2xl bg-surface border border-line/20 shadow-xl"
        >
          <p className="px-1 pb-2 text-sm font-semibold text-ink">Pick your theme</p>
          <div className="grid grid-cols-2 gap-2">
            {THEMES.map((t) => {
              const on = t.id === theme.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => onChange(t.id)}
                  className={`p-2 rounded-xl border-2 text-left cursor-pointer ${on ? 'border-primary' : 'border-transparent hover:bg-raised'}`}
                >
                  <span
                    aria-hidden="true"
                    className="h-11 px-2 rounded-lg border border-line/20 flex items-center gap-1.5"
                    style={{ background: t.swatch[0] }}
                  >
                    <span className="flex-1 h-6 rounded" style={{ background: t.swatch[1] }} />
                    <span className="w-4 h-4 rounded-full" style={{ background: t.swatch[2] }} />
                    <span className="w-4 h-4 rounded-full" style={{ background: t.swatch[3] }} />
                  </span>
                  <span className="mt-1.5 flex items-center justify-between gap-1 text-sm font-semibold text-ink">
                    {t.name}
                    {on && <Check className="w-4 h-4 text-t-primary shrink-0" />}
                  </span>
                  <span className="block text-xs text-ink-4">{t.hint}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
