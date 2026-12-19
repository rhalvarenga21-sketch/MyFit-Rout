import React from 'react';
import { ChevronLeft, ShieldCheck } from 'lucide-react';
import { Language } from '../types';

interface ApiTesterProps {
  lang: Language;
  onBack: () => void;
}

/**
 * Kept only as a safe placeholder for old imports. Provider keys must never
 * be tested or displayed in the browser.
 */
export const ApiTester: React.FC<ApiTesterProps> = ({ lang, onBack }) => (
  <div className="space-y-6 p-6 text-white">
    <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold text-slate-300">
      <ChevronLeft size={18} /> {lang === Language.PT ? 'Voltar' : lang === Language.ES ? 'Volver' : 'Back'}
    </button>
    <div className="rounded-3xl border border-slate-700 bg-slate-800 p-8 text-center">
      <ShieldCheck className="mx-auto mb-4 text-emerald-400" size={40} />
      <h2 className="text-xl font-black uppercase">Coach API</h2>
      <p className="mt-3 text-sm text-slate-400">
        {lang === Language.PT
          ? 'O Coach roda no servidor. Nenhuma chave é exibida ou testada no navegador.'
          : lang === Language.ES
            ? 'El Coach se ejecuta en el servidor. Ninguna clave se muestra ni se prueba en el navegador.'
            : 'The Coach runs on the server. No key is displayed or tested in the browser.'}
      </p>
    </div>
  </div>
);
