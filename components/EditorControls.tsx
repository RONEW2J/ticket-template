import React, { useRef } from 'react';
import { Copy, Upload, FileCode } from 'lucide-react';

interface EditorControlsProps {
  htmlCode: string;
  onCodeChange: (code: string) => void;
}

export const EditorControls: React.FC<EditorControlsProps> = ({ htmlCode, onCodeChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        if (content) {
          onCodeChange(content);
        }
      };
      reader.readAsText(file);
    }
    if (event.target) event.target.value = '';
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };
  
  return (
    <div className="flex flex-col h-full gap-4">
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept=".html,.htm,.txt" 
        className="hidden" 
      />

      <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
             <FileCode className="w-4 h-4 text-indigo-600" />
             <span className="text-sm font-semibold text-gray-700">Код шаблона</span>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
                onClick={triggerFileUpload}
                className="text-xs flex items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 transition-colors shadow-sm"
            >
                <Upload className="w-3 h-3" /> Загрузить файл
            </button>
            <button 
                onClick={() => navigator.clipboard.writeText(htmlCode)}
                className="text-xs flex items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 hover:bg-gray-100 text-gray-700 transition-colors shadow-sm"
            >
                <Copy className="w-3 h-3" /> Копировать
            </button>
          </div>
        </div>
        <textarea
          value={htmlCode}
          onChange={(e) => onCodeChange(e.target.value)}
          placeholder="Вставьте HTML код шаблона здесь..."
          className="flex-1 w-full p-4 font-mono text-xs sm:text-sm resize-none focus:outline-none text-gray-800 leading-relaxed bg-gray-50/30"
          spellCheck={false}
        />
      </div>
    </div>
  );
};