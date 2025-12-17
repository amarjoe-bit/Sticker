import React from 'react';
import { StickerImage } from '../types';
import { downloadImage } from '../utils/fileUtils';

interface StickerPreviewProps {
  sticker: StickerImage;
  onClose: () => void;
}

const StickerPreview: React.FC<StickerPreviewProps> = ({ sticker, onClose }) => {
  const imageSrc = `data:${sticker.mimeType};base64,${sticker.generatedData || sticker.originalData}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-100 flex justify-between items-center">
          <h3 className="font-bold text-slate-800 text-lg">Sticker Preview</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors text-slate-500">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <div className="flex-1 bg-slate-100 p-8 flex items-center justify-center min-h-[400px] relative overflow-hidden">
           {/* Transparency Grid Pattern */}
           <div className="absolute inset-0 opacity-10" style={{ 
               backgroundImage: 'linear-gradient(45deg, #334155 25%, transparent 25%), linear-gradient(-45deg, #334155 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #334155 75%), linear-gradient(-45deg, transparent 75%, #334155 75%)',
               backgroundSize: '20px 20px',
               backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px'
           }}></div>

           <img 
            src={imageSrc} 
            alt="Sticker Preview" 
            className="relative z-10 max-w-full max-h-[60vh] object-contain drop-shadow-2xl transform transition-transform hover:scale-105 duration-300"
          />
        </div>

        <div className="p-6 border-t border-slate-100 bg-white flex justify-end gap-3">
           <button 
             onClick={onClose}
             className="px-6 py-3 rounded-xl font-bold text-slate-600 hover:bg-slate-50 transition-colors"
           >
             Close
           </button>
           <button 
             onClick={() => downloadImage(sticker.generatedData || sticker.originalData, sticker.mimeType, `sticker-${sticker.id}.png`)}
             className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-purple-200 transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
           >
             <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
             Download Sticker
           </button>
        </div>
      </div>
    </div>
  );
};

export default StickerPreview;