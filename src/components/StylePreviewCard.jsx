import { useState } from 'react';
import { Copy, Download, Save, Trash2, ExternalLink } from 'lucide-react';
import { generateCSS, generateTailwindClasses } from '../utils/styleExtractor';
import { useStore } from '../store/useStore';
import toast from 'react-hot-toast';

export default function StylePreviewCard({ style, showActions = true, onSave, onDelete }) {
  const [copied, setCopied] = useState(false);
  const [format, setFormat] = useState('css');
  const { addPreset } = useStore();

  const handleCopy = async () => {
    const content = format === 'css' ? generateCSS(style) : generateTailwindClasses(style);
    
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      toast.success(`${format.toUpperCase()} copied to clipboard!`);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('Failed to copy to clipboard');
    }
  };

  const handleSavePreset = () => {
    const presetName = prompt('Enter a name for this preset:');
    if (presetName) {
      addPreset({
        name: presetName,
        styleProperties: style,
      });
      toast.success('Preset saved!');
      if (onSave) onSave();
    }
  };

  const previewText = "The quick brown fox jumps over the lazy dog";

  return (
    <div className="card">
      <div className="space-y-4">
        {/* Preview */}
        <div className="p-4 bg-bg rounded-md border border-border">
          <div
            style={{
              fontFamily: style.fontFamily,
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
              fontStyle: style.fontStyle,
              color: style.color,
              lineHeight: style.lineHeight,
              letterSpacing: style.letterSpacing,
              textAlign: style.textAlign,
              textDecoration: style.textDecoration,
              textTransform: style.textTransform,
            }}
          >
            {previewText}
          </div>
        </div>

        {/* Style Info */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-accent">Font:</span>
            <div className="font-medium">{style.fontFamily?.replace(/"/g, '')}</div>
          </div>
          <div>
            <span className="text-accent">Size:</span>
            <div className="font-medium">{style.fontSize}</div>
          </div>
          <div>
            <span className="text-accent">Weight:</span>
            <div className="font-medium">{style.fontWeight}</div>
          </div>
          <div>
            <span className="text-accent">Color:</span>
            <div className="flex items-center space-x-2">
              <div 
                className="w-4 h-4 rounded border border-border"
                style={{ backgroundColor: style.color }}
              />
              <span className="font-medium">{style.color}</span>
            </div>
          </div>
        </div>

        {/* Source URL */}
        {style.sourceUrl && (
          <div className="text-xs text-accent">
            <span>Source: </span>
            <a 
              href={style.sourceUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="hover:text-text transition-colors inline-flex items-center space-x-1"
            >
              <span className="truncate max-w-48">{style.sourceUrl}</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        )}

        {/* Format Toggle */}
        <div className="flex space-x-2">
          <button
            onClick={() => setFormat('css')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              format === 'css' ? 'bg-primary text-white' : 'bg-surface border border-border'
            }`}
          >
            CSS
          </button>
          <button
            onClick={() => setFormat('tailwind')}
            className={`px-3 py-1 text-xs rounded transition-colors ${
              format === 'tailwind' ? 'bg-primary text-white' : 'bg-surface border border-border'
            }`}
          >
            Tailwind
          </button>
        </div>

        {/* Code Output */}
        <div className="bg-bg rounded-md p-3 text-xs font-mono">
          <pre className="whitespace-pre-wrap break-all">
            {format === 'css' ? generateCSS(style) : generateTailwindClasses(style)}
          </pre>
        </div>

        {/* Actions */}
        {showActions && (
          <div className="flex justify-between items-center pt-2 border-t border-border">
            <div className="flex space-x-2">
              <button
                onClick={handleCopy}
                className="btn-secondary text-xs px-3 py-1 flex items-center space-x-1"
              >
                <Copy className="w-3 h-3" />
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>
              <button
                onClick={handleSavePreset}
                className="btn-secondary text-xs px-3 py-1 flex items-center space-x-1"
              >
                <Save className="w-3 h-3" />
                <span>Save Preset</span>
              </button>
            </div>
            
            {onDelete && (
              <button
                onClick={onDelete}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}