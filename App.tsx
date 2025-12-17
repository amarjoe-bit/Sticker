import React, { useState, useCallback } from 'react';
import { StickerImage } from './types';
import { fileToBase64, downloadImage } from './utils/fileUtils';
import { generateSticker } from './services/geminiService';
import ChatBot from './components/ChatBot';
import StickerEditor from './components/StickerEditor';
import StickerPreview from './components/StickerPreview';

const App: React.FC = () => {
  const [stickers, setStickers] = useState<StickerImage[]>([]);
  const [globalPrompt, setGlobalPrompt] = useState('');
  const [editingStickerId, setEditingStickerId] = useState<string | null>(null);
  const [previewStickerId, setPreviewStickerId] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      
      const newStickersPromises = files.map(async (file) => {
        const fileObj = file as File;
        const base64 = await fileToBase64(fileObj);
        return {
          id: Math.random().toString(36).substring(2, 9),
          originalData: base64,
          mimeType: fileObj.type,
          prompt: globalPrompt,
          status: 'idle',
          timestamp: Date.now()
        } as StickerImage;
      });

      const newStickers = await Promise.all(newStickersPromises);
      setStickers(prev => [...newStickers, ...prev]);
    }
  };

  const handleGenerate = async (id: string) => {
    const sticker = stickers.find(s => s.id === id);
    if (!sticker) return;

    setStickers(prev => prev.map(s => s.id === id ? { ...s, status: 'generating', error: undefined } : s));

    try {
      const promptToUse = sticker.prompt || "Make it super cute!";
      const generatedData = await generateSticker(sticker.originalData, sticker.mimeType, promptToUse);
      
      setStickers(prev => prev.map(s => s.id === id ? { 
        ...s, 
        generatedData, 
        status: 'complete' 
      } : s));
    } catch (error: any) {
      setStickers(prev => prev.map(s => s.id === id ? { 
        ...s, 
        status: 'error', 
        error: error.message || "Generation failed" 
      } : s));
    }
  };

  const handleDelete = (id: string) => {
    setStickers(prev => prev.filter(s => s.id !== id));
  };

  const handleUpdateStickerImage = (id: string, newData: string) => {
    setStickers(prev => prev.map(s => s.id === id ? { ...s, generatedData: newData } : s));
  };

  const activeEditorSticker = stickers.find(s => s.id === editingStickerId);
  const activePreviewSticker = stickers.find(s => s.id === previewStickerId);

  return (
    <div className="min-h-screen pb-20">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-30 border-b border-purple-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-tr from-purple-500 to-pink-500 p-2.5 rounded-xl text-white shadow-lg shadow-purple-200">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h1 className="text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-purple-600 to-pink-600">
              Stickify AI
            </h1>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Upload Section */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-12 border border-purple-50">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1 w-full">
              <h2 className="text-2xl font-bold text-slate-800 mb-2">Create New Stickers</h2>
              <p className="text-slate-500 mb-6">Upload your photos, describe the vibe, and let AI do the magic.</p>
              
              <div className="mb-6">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Sticker Description (applied to all uploads)
                </label>
                <input 
                  type="text" 
                  value={globalPrompt}
                  onChange={(e) => setGlobalPrompt(e.target.value)}
                  placeholder="e.g., A cute cat eating pizza, kawaii style, pastel colors"
                  className="w-full px-5 py-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-purple-500 outline-none transition-all"
                />
              </div>

              <div className="relative group">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                />
                <div className="border-3 border-dashed border-purple-200 rounded-2xl bg-purple-50 p-10 text-center transition-all group-hover:border-purple-400 group-hover:bg-purple-100/50">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm text-purple-500">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                  </div>
                  <p className="text-lg font-bold text-purple-900">Click to upload photos</p>
                  <p className="text-purple-600/70 text-sm mt-1">Supports JPG, PNG (Max 5MB)</p>
                </div>
              </div>
            </div>
            
            <div className="w-full md:w-80 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
              <h3 className="font-bold text-lg mb-2">How it works</h3>
              <ul className="space-y-4 text-sm text-white/90">
                <li className="flex gap-3">
                  <span className="bg-white/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</span>
                  Upload one or more photos.
                </li>
                <li className="flex gap-3">
                  <span className="bg-white/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</span>
                  Add a prompt to describe the style (e.g., "Retro", "Pixel Art").
                </li>
                <li className="flex gap-3">
                  <span className="bg-white/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</span>
                  Click "Generate" on each card.
                </li>
                <li className="flex gap-3">
                  <span className="bg-white/20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0">4</span>
                  Preview and Download!
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stickers.map((sticker) => (
            <div key={sticker.id} className="bg-white rounded-3xl shadow-lg overflow-hidden border border-slate-100 flex flex-col group hover:shadow-xl transition-shadow">
              {/* Image Area */}
              <div 
                className="relative h-64 bg-slate-100 p-4 flex items-center justify-center cursor-pointer overflow-hidden"
                onClick={() => {
                  if (sticker.generatedData) {
                    setPreviewStickerId(sticker.id);
                  }
                }}
              >
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:16px_16px]"></div>
                
                <img 
                  src={`data:${sticker.mimeType};base64,${sticker.generatedData || sticker.originalData}`} 
                  alt="Sticker" 
                  className={`max-w-full max-h-full object-contain drop-shadow-xl transition-all duration-500 ${sticker.status === 'generating' ? 'scale-95 opacity-50 blur-sm' : 'scale-100 group-hover:scale-105'}`}
                />
                
                {sticker.status === 'generating' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white/90 backdrop-blur px-6 py-3 rounded-full shadow-lg flex items-center gap-3">
                      <div className="w-5 h-5 border-2 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-purple-800 font-bold text-sm">Generating...</span>
                    </div>
                  </div>
                )}

                {sticker.generatedData && (
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => setPreviewStickerId(sticker.id)}
                      className="bg-white text-blue-600 p-2 rounded-xl shadow-lg hover:bg-blue-50 hover:scale-105 transition-all"
                      title="Preview"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => setEditingStickerId(sticker.id)}
                      className="bg-white text-purple-600 p-2 rounded-xl shadow-lg hover:bg-purple-50 hover:scale-105 transition-all"
                      title="Edit with AI"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                    </button>
                    <button 
                       onClick={() => downloadImage(sticker.generatedData!, sticker.mimeType, `sticker-${sticker.id}.png`)}
                      className="bg-white text-green-600 p-2 rounded-xl shadow-lg hover:bg-green-50 hover:scale-105 transition-all"
                      title="Quick Download"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    </button>
                  </div>
                )}
                
                {/* Original/Generated Toggle Badge */}
                <div className="absolute bottom-4 left-4 bg-black/40 text-white text-xs font-bold px-3 py-1 rounded-full backdrop-blur-sm pointer-events-none">
                  {sticker.generatedData ? '✨ Sticker' : '📷 Original'}
                </div>
              </div>

              {/* Action Area */}
              <div className="p-5 flex flex-col gap-3 flex-1">
                <div className="flex-1">
                  <input
                    type="text"
                    value={sticker.prompt}
                    onChange={(e) => {
                       const val = e.target.value;
                       setStickers(prev => prev.map(s => s.id === sticker.id ? { ...s, prompt: val } : s));
                    }}
                    placeholder="Describe specific details for this one..."
                    className="w-full text-sm bg-slate-50 border-none rounded-lg px-3 py-2 text-slate-600 focus:ring-1 focus:ring-purple-300"
                  />
                </div>
                
                <div className="flex items-center justify-between mt-2">
                  <button 
                    onClick={() => handleDelete(sticker.id)}
                    className="text-red-400 hover:text-red-600 text-sm font-semibold px-2"
                  >
                    Delete
                  </button>
                  
                  {sticker.status !== 'complete' ? (
                     <button
                      onClick={() => handleGenerate(sticker.id)}
                      disabled={sticker.status === 'generating'}
                      className="bg-purple-600 text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-purple-700 disabled:opacity-50 transition-all"
                    >
                      {sticker.status === 'generating' ? 'Wait...' : 'Make Sticker'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleGenerate(sticker.id)} // Regenerate
                      className="text-purple-600 hover:bg-purple-50 px-4 py-2 rounded-xl text-sm font-bold transition-all border border-purple-100"
                    >
                      Regenerate
                    </button>
                  )}
                </div>
                {sticker.error && (
                  <p className="text-red-500 text-xs mt-1">{sticker.error}</p>
                )}
              </div>
            </div>
          ))}
          
          {stickers.length === 0 && (
            <div className="col-span-full py-20 text-center opacity-50">
               <div className="w-24 h-24 bg-slate-200 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl">🎨</div>
               <p className="text-xl font-bold text-slate-400">No projects yet</p>
               <p className="text-slate-400">Upload an image to get started</p>
            </div>
          )}
        </div>
      </main>

      {/* Components */}
      <ChatBot />
      {activeEditorSticker && (
        <StickerEditor 
          sticker={activeEditorSticker} 
          onClose={() => setEditingStickerId(null)} 
          onUpdate={handleUpdateStickerImage}
        />
      )}
      {activePreviewSticker && (
        <StickerPreview
          sticker={activePreviewSticker}
          onClose={() => setPreviewStickerId(null)}
        />
      )}
    </div>
  );
};

export default App;