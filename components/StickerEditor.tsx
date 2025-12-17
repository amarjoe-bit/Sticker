import React, { useState } from 'react';
import { StickerImage } from '../types';
import { editImage } from '../services/geminiService';
import { downloadImage } from '../utils/fileUtils';

interface StickerEditorProps {
  sticker: StickerImage;
  onClose: () => void;
  onUpdate: (id: string, newImageData: string) => void;
}

const StickerEditor: React.FC<StickerEditorProps> = ({ sticker, onClose, onUpdate }) => {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // We use the 'current' image state to show what we are editing.
  // Initially it's the generated sticker, or original if none generated yet (edge case).
  const displayImage = sticker.generatedData || sticker.originalData;

  const handleEdit = async () => {
    if (!prompt.trim() || !displayImage) return;
    
    setLoading(true);
    setError(null);
    try {
      const newImageBase64 = await editImage(displayImage, sticker.mimeType, prompt);
      onUpdate(sticker.id, newImageBase64);
      setPrompt(''); // Clear prompt after successful edit
    } catch (err: any) {
      setError(err.message || "Failed to edit image");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row">
        
        {/* Image Preview Section */}
        <div className="flex-1 bg-slate-100 p-8 flex items-center justify-center relative min-h-[300px]">
          <div className="relative group">
             <img 
              src={`data:${sticker.mimeType};base64,${displayImage}`} 
              alt="Sticker being edited" 
              className="max-w-full max-h-[60vh] object-contain rounded-lg shadow-md"
            />
            {loading && (
              <div className="absolute inset-0 bg-white/50 flex items-center justify-center backdrop-blur-[2px] rounded-lg">
                <div className="flex flex-col items-center">
                  <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-2"></div>
                  <span className="font-bold text-purple-800 text-sm">Magic in progress...</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls Section */}
        <div className="w-full md:w-96 p-6 flex flex-col border-l border-slate-100 bg-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">Edit Sticker</h2>
              <p className="text-slate-500 text-sm">Using Gemini 2.5 Flash Image</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
               <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>

          <div className="flex-1 flex flex-col gap-4">
            <div className="bg-purple-50 p-4 rounded-xl text-sm text-purple-800">
              <span className="font-bold block mb-1">Tip:</span>
              Try prompts like "Add a retro sunset background", "Make it black and white", or "Add sunglasses".
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                What would you like to change?
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Change the border color to pink..."
                className="w-full h-32 p-3 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none text-slate-700 transition-all"
                disabled={loading}
              />
            </div>
            
            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-col gap-3">
            <button
              onClick={handleEdit}
              disabled={loading || !prompt.trim()}
              className="w-full py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-purple-200 transition-all disabled:opacity-50 disabled:shadow-none flex justify-center items-center gap-2"
            >
              {loading ? 'Processing...' : (
                <>
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Apply Edits
                </>
              )}
            </button>
            
            <button
               onClick={() => downloadImage(`data:${sticker.mimeType};base64,${displayImage}`, sticker.mimeType, `sticker-${sticker.id}.png`)}
               className="w-full py-3 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl font-semibold transition-all"
            >
              Save Current Version
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StickerEditor;
