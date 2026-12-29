import React from 'react';
import { AlertTriangle, CheckCircle2, ImageIcon } from 'lucide-react';
import { Exercise, Language } from '../types';
import { getWeek2ExerciseGuide } from '../data/week2ExerciseGuides';

const copy = {
  [Language.PT]: {
    title: 'Como executar',
    cue: 'Foco',
    mistake: 'Evite',
    review: 'Imagem em revisão técnica',
    fallback: 'Instruções guiadas · sequência de imagens em revisão',
  },
  [Language.EN]: {
    title: 'How to perform',
    cue: 'Focus',
    mistake: 'Avoid',
    review: 'Image under technique review',
    fallback: 'Guided instructions · image sequence under review',
  },
  [Language.ES]: {
    title: 'Cómo ejecutar',
    cue: 'Enfoque',
    mistake: 'Evita',
    review: 'Imagen en revisión técnica',
    fallback: 'Instrucciones guiadas · secuencia de imágenes en revisión',
  },
};

export const ExerciseGuide: React.FC<{ exercise?: Exercise; lang: Language }> = ({ exercise, lang }) => {
  if (!exercise) return null;
  const guide = getWeek2ExerciseGuide(exercise.id);
  const text = copy[lang];
  const steps = guide?.steps[lang] || exercise.executionTips.slice(0, 4);
  const cue = guide?.cue[lang] || exercise.executionTips[0];
  const mistake = guide?.mistake[lang] || exercise.commonMistakes[0];

  return (
    <section className="space-y-4" aria-label={text.title}>
      {guide?.image ? (
        <figure className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-950">
          <img
            src={guide.image}
            alt={`${exercise.name[lang]} — ${guide.frames[lang].join(', ')}`}
            className="block aspect-square w-full object-cover"
            loading="lazy"
          />
          <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2">
            {guide.frames[lang].map((frame, index) => (
              <span key={frame} className={`flex p-2 ${index % 2 ? 'justify-end' : 'justify-start'} ${index > 1 ? 'items-end' : 'items-start'}`}>
                <span className="rounded-full bg-slate-950/75 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-white">
                  {index + 1}. {frame}
                </span>
              </span>
            ))}
          </div>
          <figcaption className="flex items-center gap-2 bg-slate-950/90 px-4 py-2 text-[10px] font-black uppercase tracking-wider text-amber-300">
            <ImageIcon size={13} /> {text.review}
          </figcaption>
        </figure>
      ) : (
        <div className="rounded-3xl border border-dashed border-indigo-500/40 bg-indigo-500/10 p-4 text-xs font-bold text-indigo-200">
          {text.fallback}
        </div>
      )}

      <div>
        <h4 className="mb-3 text-xs font-black uppercase tracking-widest text-slate-300">{text.title}</h4>
        <ol className="space-y-2">
          {steps.map((step, index) => (
            <li key={`${step}-${index}`} className="flex gap-3 rounded-2xl bg-slate-900/70 p-3 text-sm leading-relaxed text-slate-200">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-black text-white">
                {index + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      {cue && (
        <div className="flex gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
          <CheckCircle2 className="mt-0.5 shrink-0 text-emerald-400" size={18} />
          <p><strong className="uppercase">{text.cue}: </strong>{cue}</p>
        </div>
      )}
      {mistake && (
        <div className="flex gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-100">
          <AlertTriangle className="mt-0.5 shrink-0 text-amber-400" size={18} />
          <p><strong className="uppercase">{text.mistake}: </strong>{mistake}</p>
        </div>
      )}
    </section>
  );
};
