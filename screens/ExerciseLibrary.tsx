import React, { useMemo, useState } from 'react';
import { Search, PlayCircle, ChevronLeft, X } from 'lucide-react';
import { BETA_EXERCISES } from '../data/betaCatalog';
import { ExerciseVideoPlayer } from '../components/ExerciseVideoPlayer';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { Language } from '../types';

interface ExerciseLibraryProps {
  lang: Language;
  onBack: () => void;
}

/**
 * Biblioteca beta: apoio escondido, não caminho principal.
 * Só mostra exercícios essenciais da rota com vídeo coerente.
 * Avançados, Bro Split/HIIT, duplicados e variantes redundantes ficam
 * arquivados fora da experiência até nova curadoria.
 */
export const ExerciseLibrary: React.FC<ExerciseLibraryProps> = ({ lang, onBack }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<(typeof BETA_EXERCISES)[number] | null>(null);
  const [showVideo, setShowVideo] = useState(false);

  const filteredExercises = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return BETA_EXERCISES;
    return BETA_EXERCISES.filter(
      (exercise) =>
        exercise.name[lang].toLowerCase().includes(term) ||
        exercise.name[Language.EN].toLowerCase().includes(term) ||
        exercise.muscleGroup.toLowerCase().includes(term),
    );
  }, [lang, searchTerm]);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6 pb-32 animate-in fade-in relative">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={onBack} className="p-3 bg-slate-800 rounded-2xl border border-slate-700" aria-label="Voltar">
          <ChevronLeft size={20} />
        </button>
        <div>
          <h2 className="text-2xl font-black italic uppercase tracking-tighter">Biblioteca</h2>
          <p className="text-[10px] font-black uppercase opacity-40 tracking-widest">
            {BETA_EXERCISES.length} exercícios essenciais com vídeo
          </p>
        </div>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
        <input
          type="text"
          placeholder="Buscar exercício..."
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-2xl py-4 pl-12 pr-4 font-bold outline-none focus:border-indigo-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filteredExercises.map((exercise) => (
          <button
            key={exercise.id}
            onClick={() => { setSelectedExercise(exercise); setShowVideo(false); }}
            className="p-4 rounded-2xl border bg-slate-800 border-slate-700 hover:border-emerald-500 flex items-center justify-between text-left transition-all"
          >
            <span>
              <span className="block font-bold text-sm mb-1">{exercise.name[lang]}</span>
              <span className="block text-[10px] uppercase opacity-40 tracking-wider">
                {exercise.muscleGroup} · {exercise.equipment}
              </span>
            </span>
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
              <PlayCircle size={20} />
            </span>
          </button>
        ))}
      </div>

      {selectedExercise && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 w-full max-w-lg rounded-[40px] border border-slate-700 overflow-hidden relative animate-in zoom-in-95">
            <button
              onClick={() => setSelectedExercise(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-black/50 rounded-full text-white backdrop-blur-md"
              aria-label="Fechar"
            >
              <X size={20} />
            </button>
            <div className="p-6 pb-0">
              <h3 className="text-xl font-black italic uppercase tracking-tighter mb-4 pr-10">
                {selectedExercise.name[lang]}
              </h3>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-4">
              <ExerciseGuide exercise={selectedExercise} lang={lang} />
              {selectedExercise.videoUrl && (
                <button
                  onClick={() => setShowVideo(!showVideo)}
                  className="mt-4 w-full rounded-2xl border border-slate-700 bg-slate-900 p-4 text-xs font-black uppercase"
                >
                  {showVideo
                    ? (lang === Language.PT ? 'Ocultar movimento' : lang === Language.ES ? 'Ocultar movimiento' : 'Hide movement')
                    : (lang === Language.PT ? 'Ver movimento' : lang === Language.ES ? 'Ver movimiento' : 'Watch movement')}
                </button>
              )}
              {showVideo && selectedExercise.videoUrl && (
                <div className="mt-4 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
                  <ExerciseVideoPlayer
                    videoUrl={selectedExercise.videoUrl}
                    exerciseName={selectedExercise.name[lang]}
                    lang={lang}
                  />
                </div>
              )}
            </div>
            <div className="p-6 pt-2 space-y-4">
              <div className="flex gap-2">
                <div className="bg-slate-800 px-3 py-2 rounded-lg">
                  <p className="text-[9px] font-black uppercase opacity-40">Grupo</p>
                  <p className="text-xs font-bold">{selectedExercise.muscleGroup}</p>
                </div>
                <div className="bg-slate-800 px-3 py-2 rounded-lg">
                  <p className="text-[9px] font-black uppercase opacity-40">Equipamento</p>
                  <p className="text-xs font-bold">{selectedExercise.equipment}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
