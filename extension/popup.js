// Popup script for Style Weaver extension
let isCapturing = false;

// DOM elements
const captureBtn = document.getElementById('captureBtn');
const captureText = document.getElementById('captureText');
const stylesList = document.getElementById('stylesList');
const styleCount = document.getElementById('styleCount');
const openWebAppBtn = document.getElementById('openWebApp');
const settingsLink = document.getElementById('settingsLink');

// Initialize popup
document.addEventListener('DOMContentLoaded', async () => {
  await loadStoredStyles();
  setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
  captureBtn.addEventListener('click', handleCaptureClick);
  openWebAppBtn.addEventListener('click', handleOpenWebApp);
  settingsLink.addEventListener('click', handleSettings);
}

// Handle capture button click
async function handleCaptureClick() {
  if (isCapturing) {
    await stopCapture();
  } else {
    await startCapture();
  }
}

// Start capture mode
async function startCapture() {
  try {
    // Get current active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab) {
      showError('No active tab found');
      return;
    }

    // Send message to background script to start capture
    const response = await chrome.runtime.sendMessage({ action: 'startCapture' });
    
    if (response.success) {
      isCapturing = true;
      updateCaptureButton();
      
      // Close popup to allow interaction with page
      window.close();
    } else {
      showError('Failed to start capture mode');
    }
  } catch (error) {
    console.error('Error starting capture:', error);
    showError('Error starting capture: ' + error.message);
  }
}

// Stop capture mode
async function stopCapture() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'stopCapture' });
    
    if (response.success) {
      isCapturing = false;
      updateCaptureButton();
    } else {
      showError('Failed to stop capture mode');
    }
  } catch (error) {
    console.error('Error stopping capture:', error);
    showError('Error stopping capture: ' + error.message);
  }
}

// Update capture button state
function updateCaptureButton() {
  if (isCapturing) {
    captureBtn.classList.add('capturing');
    captureText.textContent = 'Stop Capture';
    captureBtn.innerHTML = `
      <span class="status-indicator status-active"></span>
      <span>Capture Active</span>
    `;
  } else {
    captureBtn.classList.remove('capturing');
    captureText.textContent = 'Start Capture';
    captureBtn.innerHTML = `
      <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
      <span>Start Capture</span>
    `;
  }
}

// Load stored styles from extension storage
async function loadStoredStyles() {
  try {
    const response = await chrome.runtime.sendMessage({ action: 'getStoredStyles' });
    
    if (response.styles) {
      displayStyles(response.styles);
    } else {
      displayEmptyState();
    }
  } catch (error) {
    console.error('Error loading styles:', error);
    displayEmptyState();
  }
}

// Display styles in the popup
function displayStyles(styles) {
  if (!styles || styles.length === 0) {
    displayEmptyState();
    return;
  }

  // Update count
  styleCount.textContent = `${styles.length} style${styles.length !== 1 ? 's' : ''}`;

  // Create styles list
  const stylesHtml = styles.slice(0, 5).map(style => createStyleItem(style)).join('');
  
  stylesList.innerHTML = stylesHtml;

  // Add click handlers
  stylesList.querySelectorAll('.style-item').forEach((item, index) => {
    item.addEventListener('click', () => handleStyleClick(styles[index]));
  });
}

// Create HTML for a style item
function createStyleItem(style) {
  const fontFamily = style.fontFamily?.replace(/"/g, '') || 'Unknown';
  const fontSize = style.fontSize || 'Unknown';
  const sourceUrl = style.sourceUrl || '';
  const domain = sourceUrl ? new URL(sourceUrl).hostname : 'Unknown';
  const timeAgo = getTimeAgo(style.capturedAt);

  return `
    <div class="style-item" data-style-id="${style.id}">
      <div class="style-preview" style="font-family: ${style.fontFamily}; font-size: ${Math.min(parseInt(style.fontSize) || 14, 16)}px; font-weight: ${style.fontWeight};">
        ${style.elementText || 'Sample text preview'}
      </div>
      <div class="style-info">
        <div>
          <div>${fontFamily} • ${fontSize}</div>
          <div class="style-source">${domain}</div>
        </div>
        <div>${timeAgo}</div>
      </div>
    </div>
  `;
}

// Handle style item click
function handleStyleClick(style) {
  // Copy CSS to clipboard
  const css = generateCSS(style);
  
  navigator.clipboard.writeText(css).then(() => {
    showSuccess('CSS copied to clipboard!');
  }).catch(() => {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = css;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    showSuccess('CSS copied to clipboard!');
  });
}

// Generate CSS from style object
function generateCSS(style) {
  return `
font-family: ${style.fontFamily};
font-size: ${style.fontSize};
font-weight: ${style.fontWeight};
font-style: ${style.fontStyle};
color: ${style.color};
line-height: ${style.lineHeight};
letter-spacing: ${style.letterSpacing};
text-align: ${style.textAlign};
text-decoration: ${style.textDecoration};
text-transform: ${style.textTransform};
  `.trim();
}

// Display empty state
function displayEmptyState() {
  styleCount.textContent = '0 styles';
  stylesList.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">
        <svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      </div>
      <div>No styles captured yet</div>
      <div style="font-size: 11px; margin-top: 4px;">Use the capture button to get started</div>
    </div>
  `;
}

// Handle open web app
function handleOpenWebApp() {
  chrome.tabs.create({ url: 'https://styleweaver.app' });
  window.close();
}

// Handle settings
function handleSettings() {
  chrome.runtime.openOptionsPage();
  window.close();
}

// Utility function to get time ago
function getTimeAgo(dateString) {
  const now = new Date();
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes}m ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours}h ago`;
  } else {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days}d ago`;
  }
}

// Show success message
function showSuccess(message) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: #10b981;
    color: white;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 12px;
    z-index: 1000;
    animation: slideDown 0.3s ease-out;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 2000);
}

// Show error message
function showError(message) {
  const toast = document.createElement('div');
  toast.style.cssText = `
    position: fixed;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: #ef4444;
    color: white;
    padding: 8px 16px;
    border-radius: 6px;
    font-size: 12px;
    z-index: 1000;
    animation: slideDown 0.3s ease-out;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'styleExtracted') {
    // Reload styles when a new style is captured
    loadStoredStyles();
  }
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
  @keyframes slideDown {
    0% { transform: translateX(-50%) translateY(-20px); opacity: 0; }
    100% { transform: translateX(-50%) translateY(0); opacity: 1; }
  }
`;
document.head.appendChild(style);
