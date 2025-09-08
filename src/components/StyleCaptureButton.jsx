import { useState } from 'react';
import { Target, Check, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { extractStyleFromElement } from '../utils/styleExtractor';
import toast from 'react-hot-toast';

export default function StyleCaptureButton({ variant = 'default' }) {
  const [isActive, setIsActive] = useState(false);
  const [captured, setCaptured] = useState(false);
  const { addExtractedStyle, subscriptionTier, extractedStyles } = useStore();

  const handleCapture = () => {
    if (subscriptionTier === 'free' && extractedStyles.length >= 5) {
      toast.error('Free plan limited to 5 extractions. Upgrade to Pro for unlimited!');
      return;
    }

    setIsActive(true);
    toast.success('Click on any text element to capture its style!');

    const handleClick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      
      const element = e.target;
      const style = extractStyleFromElement(element);
      
      if (style) {
        addExtractedStyle(style);
        setCaptured(true);
        toast.success('Style captured successfully!');
        
        setTimeout(() => setCaptured(false), 2000);
      } else {
        toast.error('Could not extract style from this element');
      }
      
      setIsActive(false);
      document.removeEventListener('click', handleClick, true);
    };

    // Add capture listener
    document.addEventListener('click', handleClick, true);

    // Auto-cancel after 10 seconds
    setTimeout(() => {
      if (isActive) {
        setIsActive(false);
        document.removeEventListener('click', handleClick, true);
        toast.error('Capture cancelled');
      }
    }, 10000);
  };

  const buttonClass = variant === 'active' 
    ? 'btn-primary bg-green-600 hover:bg-green-700' 
    : variant === 'inactive'
    ? 'btn-secondary opacity-50 cursor-not-allowed'
    : 'btn-primary';

  return (
    <button
      onClick={handleCapture}
      disabled={isActive || variant === 'inactive'}
      className={`${buttonClass} flex items-center space-x-2 transition-all duration-200`}
    >
      {captured ? (
        <>
          <Check className="w-4 h-4" />
          <span>Captured!</span>
        </>
      ) : isActive ? (
        <>
          <Target className="w-4 h-4 animate-pulse" />
          <span>Click text to capture...</span>
        </>
      ) : (
        <>
          <Target className="w-4 h-4" />
          <span>Capture Style</span>
        </>
      )}
    </button>
  );
}