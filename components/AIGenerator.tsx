import React, { useState } from 'react';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import { generateTicketTemplate } from '../services/geminiService';

interface AIGeneratorProps {
  onGenerate: (html: string) => void;
}

export const AIGenerator: React.FC<AIGeneratorProps> = ({ onGenerate }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const generatedHtml = await generateTicketTemplate(prompt);
      onGenerate(generatedHtml);
    } catch (err: any) {
      setError(err.message || "Ошибка генерации шаблона");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
      <div className="flex items-center gap-2 mb-3 text-indigo-900">
        <Sparkles className="w-5 h-5 text-indigo-600" />
        <h3 className="font-semibold text-lg">AI Дизайнер</h3>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Опишите желаемый стиль билета, и Gemini создаст для вас Tailwind шаблон.
      </p>

      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="Например: Темный билет в стиле киберпанк для ночного клуба, с неоновыми фиолетовыми границами и крупным заголовком..."
        className="w-full p-3 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none min-h-[100px] mb-3 bg-white"
        disabled={loading}
      />

      {error && (
        <div className="mb-3 flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        disabled={loading || !prompt.trim()}
        className={`w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-white font-medium transition-all ${
          loading || !prompt.trim()
            ? 'bg-indigo-300 cursor-not-allowed'
            : 'bg-indigo-600 hover:bg-indigo-700 shadow-md hover:shadow-lg'
        }`}
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Генерация...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            Создать шаблон
          </>
        )}
      </button>
      
      <p className="text-xs text-center text-gray-400 mt-2">
        Powered by Google Gemini 3 Flash
      </p>
    </div>
  );
};