// Content script for Style Weaver extension
let isCapturing = false;
let captureOverlay = null;
let highlightedElement = null;

// Initialize content script
function init() {
  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    switch (request.action) {
      case 'startCapture':
        startCapture();
        sendResponse({ success: true });
        break;
      
      case 'stopCapture':
        stopCapture();
        sendResponse({ success: true });
        break;
      
      default:
        sendResponse({ error: 'Unknown action' });
    }
  });
}

// Start style capture mode
function startCapture() {
  if (isCapturing) return;
  
  isCapturing = true;
  createCaptureOverlay();
  addEventListeners();
  showCaptureInstructions();
}

// Stop style capture mode
function stopCapture() {
  if (!isCapturing) return;
  
  isCapturing = false;
  removeCaptureOverlay();
  removeEventListeners();
  clearHighlight();
  hideCaptureInstructions();
}

// Create overlay for capture mode
function createCaptureOverlay() {
  captureOverlay = document.createElement('div');
  captureOverlay.id = 'style-weaver-overlay';
  captureOverlay.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.1);
    z-index: 999999;
    pointer-events: none;
    backdrop-filter: blur(1px);
  `;
  document.body.appendChild(captureOverlay);
}

// Remove capture overlay
function removeCaptureOverlay() {
  if (captureOverlay) {
    captureOverlay.remove();
    captureOverlay = null;
  }
}

// Add event listeners for capture mode
function addEventListeners() {
  document.addEventListener('mouseover', handleMouseOver, true);
  document.addEventListener('mouseout', handleMouseOut, true);
  document.addEventListener('click', handleClick, true);
  document.addEventListener('keydown', handleKeyDown, true);
}

// Remove event listeners
function removeEventListeners() {
  document.removeEventListener('mouseover', handleMouseOver, true);
  document.removeEventListener('mouseout', handleMouseOut, true);
  document.removeEventListener('click', handleClick, true);
  document.removeEventListener('keydown', handleKeyDown, true);
}

// Handle mouse over events
function handleMouseOver(event) {
  if (!isCapturing) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const element = event.target;
  if (element && element !== captureOverlay && !isStyleWeaverElement(element)) {
    highlightElement(element);
  }
}

// Handle mouse out events
function handleMouseOut(event) {
  if (!isCapturing) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  clearHighlight();
}

// Handle click events
function handleClick(event) {
  if (!isCapturing) return;
  
  event.preventDefault();
  event.stopPropagation();
  
  const element = event.target;
  if (element && !isStyleWeaverElement(element)) {
    captureElementStyle(element);
  }
}

// Handle keyboard events
function handleKeyDown(event) {
  if (!isCapturing) return;
  
  if (event.key === 'Escape') {
    event.preventDefault();
    stopCapture();
    chrome.runtime.sendMessage({ action: 'stopCapture' });
  }
}

// Check if element is part of Style Weaver UI
function isStyleWeaverElement(element) {
  return element.id?.startsWith('style-weaver-') || 
         element.closest('#style-weaver-overlay') ||
         element.closest('#style-weaver-instructions');
}

// Highlight element
function highlightElement(element) {
  clearHighlight();
  
  highlightedElement = element;
  element.style.outline = '2px solid #3b82f6';
  element.style.outlineOffset = '2px';
  element.style.backgroundColor = 'rgba(59, 130, 246, 0.1)';
  
  // Show element info tooltip
  showElementInfo(element);
}

// Clear element highlight
function clearHighlight() {
  if (highlightedElement) {
    highlightedElement.style.outline = '';
    highlightedElement.style.outlineOffset = '';
    highlightedElement.style.backgroundColor = '';
    highlightedElement = null;
  }
  
  hideElementInfo();
}

// Show element information tooltip
function showElementInfo(element) {
  const computedStyle = window.getComputedStyle(element);
  const fontFamily = computedStyle.fontFamily.replace(/"/g, '');
  const fontSize = computedStyle.fontSize;
  
  let tooltip = document.getElementById('style-weaver-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'style-weaver-tooltip';
    tooltip.style.cssText = `
      position: fixed;
      background: #1f2937;
      color: white;
      padding: 8px 12px;
      border-radius: 6px;
      font-size: 12px;
      font-family: system-ui, sans-serif;
      z-index: 1000000;
      pointer-events: none;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
      max-width: 300px;
    `;
    document.body.appendChild(tooltip);
  }
  
  tooltip.innerHTML = `
    <div><strong>Font:</strong> ${fontFamily}</div>
    <div><strong>Size:</strong> ${fontSize}</div>
    <div style="margin-top: 4px; font-size: 10px; opacity: 0.8;">Click to capture this style</div>
  `;
  
  // Position tooltip near cursor
  const rect = element.getBoundingClientRect();
  tooltip.style.left = Math.min(rect.left, window.innerWidth - tooltip.offsetWidth - 10) + 'px';
  tooltip.style.top = Math.max(rect.top - tooltip.offsetHeight - 10, 10) + 'px';
}

// Hide element information tooltip
function hideElementInfo() {
  const tooltip = document.getElementById('style-weaver-tooltip');
  if (tooltip) {
    tooltip.remove();
  }
}

// Capture element style
function captureElementStyle(element) {
  const computedStyle = window.getComputedStyle(element);
  
  const styleData = {
    fontFamily: computedStyle.fontFamily,
    fontSize: computedStyle.fontSize,
    fontWeight: computedStyle.fontWeight,
    fontStyle: computedStyle.fontStyle,
    color: computedStyle.color,
    lineHeight: computedStyle.lineHeight,
    letterSpacing: computedStyle.letterSpacing,
    textAlign: computedStyle.textAlign,
    textDecoration: computedStyle.textDecoration,
    textTransform: computedStyle.textTransform,
    sourceUrl: window.location.href,
    elementText: element.textContent?.substring(0, 100) || '',
    elementTag: element.tagName.toLowerCase(),
    elementClasses: Array.from(element.classList).join(' ')
  };
  
  // Send to background script
  chrome.runtime.sendMessage({
    action: 'styleExtracted',
    data: styleData
  });
  
  // Show success feedback
  showCaptureSuccess(element);
  
  // Stop capture mode
  setTimeout(() => {
    stopCapture();
    chrome.runtime.sendMessage({ action: 'stopCapture' });
  }, 1000);
}

// Show capture success feedback
function showCaptureSuccess(element) {
  const rect = element.getBoundingClientRect();
  
  const successIndicator = document.createElement('div');
  successIndicator.style.cssText = `
    position: fixed;
    left: ${rect.left + rect.width / 2 - 25}px;
    top: ${rect.top + rect.height / 2 - 25}px;
    width: 50px;
    height: 50px;
    background: #10b981;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000001;
    animation: styleWeaverPulse 0.6s ease-out;
  `;
  
  successIndicator.innerHTML = `
    <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
      <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/>
    </svg>
  `;
  
  document.body.appendChild(successIndicator);
  
  setTimeout(() => {
    successIndicator.remove();
  }, 600);
}

// Show capture instructions
function showCaptureInstructions() {
  const instructions = document.createElement('div');
  instructions.id = 'style-weaver-instructions';
  instructions.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: #1f2937;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    font-family: system-ui, sans-serif;
    font-size: 14px;
    z-index: 1000000;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    animation: styleWeaverSlideDown 0.3s ease-out;
  `;
  
  instructions.innerHTML = `
    <div style="text-align: center;">
      <div style="font-weight: 600; margin-bottom: 4px;">Style Capture Mode Active</div>
      <div style="font-size: 12px; opacity: 0.8;">Hover over text elements and click to capture their styles</div>
      <div style="font-size: 11px; opacity: 0.6; margin-top: 4px;">Press ESC to cancel</div>
    </div>
  `;
  
  document.body.appendChild(instructions);
}

// Hide capture instructions
function hideCaptureInstructions() {
  const instructions = document.getElementById('style-weaver-instructions');
  if (instructions) {
    instructions.remove();
  }
}

// Add CSS animations
function addAnimations() {
  if (document.getElementById('style-weaver-animations')) return;
  
  const style = document.createElement('style');
  style.id = 'style-weaver-animations';
  style.textContent = `
    @keyframes styleWeaverPulse {
      0% { transform: scale(0.8); opacity: 0; }
      50% { transform: scale(1.1); opacity: 1; }
      100% { transform: scale(1); opacity: 1; }
    }
    
    @keyframes styleWeaverSlideDown {
      0% { transform: translateX(-50%) translateY(-20px); opacity: 0; }
      100% { transform: translateX(-50%) translateY(0); opacity: 1; }
    }
  `;
  document.head.appendChild(style);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    init();
    addAnimations();
  });
} else {
  init();
  addAnimations();
}
