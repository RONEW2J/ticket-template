import React, { useState } from 'react';
import { Layout, Save, Download, Ticket, FileText, Check, Plus, Trash2, X, AlertTriangle, Pencil } from 'lucide-react';
import { Template } from './types';
import { DEFAULT_TEMPLATE_HTML, BLANK_TEMPLATE_HTML, MOCK_TICKET_DATA, SAVED_TEMPLATES_MOCK } from './constants';
import { TicketPreview } from './components/TicketPreview';
import { EditorControls } from './components/EditorControls';

const App: React.FC = () => {
  const [templates, setTemplates] = useState<Template[]>(SAVED_TEMPLATES_MOCK);
  
  // If currentTemplateId is null, we are creating a new template
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>('1');
  const [htmlCode, setHtmlCode] = useState<string>(SAVED_TEMPLATES_MOCK[0].html);
  
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  // Modals state
  const [showNameModal, setShowNameModal] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [templateToDelete, setTemplateToDelete] = useState<string | null>(null);

  const handleHtmlChange = (newHtml: string) => {
    setHtmlCode(newHtml);
  };

  const handleSelectTemplate = (template: Template) => {
    setCurrentTemplateId(template.id);
    setHtmlCode(template.html);
  };

  const handleCreateNew = () => {
    setCurrentTemplateId(null);
    setHtmlCode(BLANK_TEMPLATE_HTML);
  };

  const handleSaveClick = () => {
    // If it's a new template, or user wants to save changes to existing
    if (currentTemplateId) {
        // Just save directly if it already has a name, or user can click edit icon to rename
        const currentTemplate = templates.find(t => t.id === currentTemplateId);
        if (currentTemplate) {
            setNewTemplateName(currentTemplate.name);
            handleConfirmSave(currentTemplate.name); 
        } else {
            setNewTemplateName('');
            setShowNameModal(true);
        }
    } else {
        setNewTemplateName('');
        setShowNameModal(true);
    }
  };

  const handleRenameClick = (e: React.MouseEvent, template: Template) => {
      e.stopPropagation();
      setCurrentTemplateId(template.id);
      // Ensure HTML code matches selection before renaming if we weren't already on it
      // actually, just renaming doesn't need to change editor state, but for simplicity let's select it
      setHtmlCode(template.html); 
      setNewTemplateName(template.name);
      setShowNameModal(true);
  };

  const handleConfirmSave = (nameOverride?: string) => {
    const nameToUse = nameOverride || newTemplateName;
    if (!nameToUse.trim()) return;
    
    setSaveStatus('saving');
    setShowNameModal(false);

    // Mock API delay
    setTimeout(() => {
        const today = new Date().toISOString().split('T')[0];

        if (currentTemplateId) {
            // Update existing
            const updatedTemplates = templates.map(t => 
                t.id === currentTemplateId 
                    ? { ...t, name: nameToUse, html: htmlCode, lastModified: today } 
                    : t
            );
            setTemplates(updatedTemplates);
        } else {
            // Create new
            const newId = Date.now().toString();
            const newTemplate: Template = {
                id: newId,
                name: nameToUse,
                html: htmlCode,
                lastModified: today
            };
            setTemplates([...templates, newTemplate]);
            setCurrentTemplateId(newId);
        }

        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 2000);
    }, 600);
  };

  const handleRequestDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation(); // Prevent selecting the template when clicking delete
    setTemplateToDelete(id);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    if (!templateToDelete) return;
    
    const newTemplates = templates.filter(t => t.id !== templateToDelete);
    setTemplates(newTemplates);
    
    // If we deleted the current template, select the first one available or clear
    if (currentTemplateId === templateToDelete) {
        if (newTemplates.length > 0) {
            setCurrentTemplateId(newTemplates[0].id);
            setHtmlCode(newTemplates[0].html);
        } else {
            handleCreateNew();
        }
    }
    
    setShowDeleteModal(false);
    setTemplateToDelete(null);
  };

  const handleExport = () => {
    const blob = new Blob([htmlCode], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket_template_${currentTemplateId || 'new'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-20 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-600 rounded-lg text-white">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">Хранилище шаблонов билетов</h1>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-900 transition-colors"
          >
            <Download className="w-4 h-4" />
            Экспорт
          </button>
          <button 
            onClick={handleSaveClick}
            className={`flex items-center gap-2 px-6 py-2 text-sm font-medium text-white rounded-lg shadow-sm transition-all ${
                saveStatus === 'saved' ? 'bg-green-600' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {saveStatus === 'saved' ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            {saveStatus === 'idle' ? 'Сохранить' : saveStatus === 'saving' ? '...' : 'Сохранено'}
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden relative">
        
        {/* Sidebar: Saved Templates */}
        <aside className="w-72 bg-white border-r border-gray-200 flex flex-col overflow-y-auto z-10 hidden md:flex">
            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Мои Шаблоны</h3>
                <button 
                    onClick={handleCreateNew}
                    className="p-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-md transition-colors"
                    title="Создать новый"
                >
                    <Plus className="w-4 h-4" />
                </button>
            </div>
            <div className="p-3 space-y-2">
                {currentTemplateId === null && (
                    <div className="w-full text-left p-3 rounded-lg border bg-indigo-50 border-indigo-200 border-dashed">
                         <div className="flex items-center gap-3">
                            <div className="mt-1 p-1.5 rounded bg-indigo-200 text-indigo-700">
                                <Plus className="w-4 h-4" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-indigo-900 italic">
                                    Новый шаблон...
                                </p>
                            </div>
                        </div>
                    </div>
                )}
                {templates.map(tmpl => (
                    <div
                        key={tmpl.id}
                        onClick={() => handleSelectTemplate(tmpl)}
                        className={`group relative w-full text-left p-3 rounded-lg border transition-all cursor-pointer ${
                            currentTemplateId === tmpl.id 
                            ? 'bg-indigo-50 border-indigo-200 shadow-sm' 
                            : 'bg-white border-transparent hover:bg-gray-50 hover:border-gray-200'
                        }`}
                    >
                        <div className="flex items-start gap-3 pr-14">
                            <div className={`mt-1 p-1.5 rounded ${currentTemplateId === tmpl.id ? 'bg-indigo-200 text-indigo-700' : 'bg-gray-100 text-gray-500 group-hover:bg-white'}`}>
                                <FileText className="w-4 h-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-medium truncate ${currentTemplateId === tmpl.id ? 'text-indigo-900' : 'text-gray-700'}`}>
                                    {tmpl.name}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">Изм: {tmpl.lastModified}</p>
                            </div>
                        </div>
                        
                        <div className="absolute right-2 top-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                                onClick={(e) => handleRenameClick(e, tmpl)}
                                className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded"
                                title="Переименовать"
                            >
                                <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button 
                                onClick={(e) => handleRequestDelete(e, tmpl.id)}
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded"
                                title="Удалить"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-73px)]">
            
            {/* Editor Section */}
            <div className="flex-1 lg:w-1/2 p-4 lg:p-6 border-r border-gray-200 bg-white flex flex-col min-h-[300px]">
                <EditorControls 
                    htmlCode={htmlCode} 
                    onCodeChange={handleHtmlChange}
                />
            </div>

            {/* Preview Section */}
            <div className="flex-1 lg:w-1/2 bg-gray-50 p-4 lg:p-6 flex flex-col">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <Layout className="w-4 h-4" />
                        Предпросмотр (Статичные данные)
                    </h2>
                </div>
                <div className="flex-1">
                    <TicketPreview htmlTemplate={htmlCode} data={MOCK_TICKET_DATA} />
                </div>
            </div>

        </main>

        {/* --- MODALS --- */}

        {/* Name Modal */}
        {showNameModal && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-semibold text-gray-800">
                            {currentTemplateId ? 'Переименовать шаблон' : 'Сохранить новый шаблон'}
                        </h3>
                        <button onClick={() => setShowNameModal(false)} className="text-gray-400 hover:text-gray-600">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="p-6">
                        <label className="block text-sm text-gray-600 mb-2">Название шаблона</label>
                        <input 
                            type="text" 
                            autoFocus
                            value={newTemplateName}
                            onChange={(e) => setNewTemplateName(e.target.value)}
                            placeholder="Например: VIP Билет 2024"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                            onKeyDown={(e) => e.key === 'Enter' && handleConfirmSave()}
                        />
                    </div>
                    <div className="p-4 bg-gray-50 flex justify-end gap-3">
                        <button 
                            onClick={() => setShowNameModal(false)}
                            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg"
                        >
                            Отмена
                        </button>
                        <button 
                            onClick={() => handleConfirmSave()}
                            disabled={!newTemplateName.trim()}
                            className="px-4 py-2 text-sm text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg disabled:opacity-50"
                        >
                            Сохранить
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteModal && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
                <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in duration-200">
                    <div className="p-6 text-center">
                        <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 mb-2">Удалить шаблон?</h3>
                        <p className="text-sm text-gray-500">
                            Вы уверены, что хотите удалить этот шаблон? Это действие нельзя отменить.
                        </p>
                    </div>
                    <div className="p-4 bg-gray-50 flex justify-center gap-3">
                        <button 
                            onClick={() => setShowDeleteModal(false)}
                            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded-lg font-medium"
                        >
                            Отмена
                        </button>
                        <button 
                            onClick={handleConfirmDelete}
                            className="px-4 py-2 text-sm text-white bg-red-600 hover:bg-red-700 rounded-lg font-medium"
                        >
                            Да, удалить
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

export default App;