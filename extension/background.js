// Background script for Style Weaver extension
let isCapturing = false;

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('Style Weaver extension installed');
});

// Handle messages from content script and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  switch (request.action) {
    case 'startCapture':
      handleStartCapture(sender.tab.id);
      sendResponse({ success: true });
      break;
    
    case 'stopCapture':
      handleStopCapture(sender.tab.id);
      sendResponse({ success: true });
      break;
    
    case 'styleExtracted':
      handleStyleExtracted(request.data);
      sendResponse({ success: true });
      break;
    
    case 'getStoredStyles':
      getStoredStyles().then(styles => {
        sendResponse({ styles });
      });
      return true; // Keep message channel open for async response
    
    case 'saveStyle':
      saveStyle(request.style).then(() => {
        sendResponse({ success: true });
      });
      return true;
    
    case 'deleteStyle':
      deleteStyle(request.styleId).then(() => {
        sendResponse({ success: true });
      });
      return true;
    
    default:
      sendResponse({ error: 'Unknown action' });
  }
});

// Start style capture mode
async function handleStartCapture(tabId) {
  isCapturing = true;
  
  try {
    // Inject content script if not already present
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ['content.js']
    });
    
    // Send message to content script to start capture
    chrome.tabs.sendMessage(tabId, { action: 'startCapture' });
    
    // Update extension icon to indicate capture mode
    chrome.action.setIcon({
      tabId,
      path: {
        16: 'icons/icon16-active.png',
        32: 'icons/icon32-active.png',
        48: 'icons/icon48-active.png',
        128: 'icons/icon128-active.png'
      }
    });
    
  } catch (error) {
    console.error('Error starting capture:', error);
    isCapturing = false;
  }
}

// Stop style capture mode
async function handleStopCapture(tabId) {
  isCapturing = false;
  
  try {
    // Send message to content script to stop capture
    chrome.tabs.sendMessage(tabId, { action: 'stopCapture' });
    
    // Reset extension icon
    chrome.action.setIcon({
      tabId,
      path: {
        16: 'icons/icon16.png',
        32: 'icons/icon32.png',
        48: 'icons/icon48.png',
        128: 'icons/icon128.png'
      }
    });
    
  } catch (error) {
    console.error('Error stopping capture:', error);
  }
}

// Handle extracted style data
async function handleStyleExtracted(styleData) {
  try {
    // Save to local storage
    await saveStyle(styleData);
    
    // Send to web app if user is logged in
    const userData = await getUserData();
    if (userData && userData.apiKey) {
      await syncStyleToWebApp(styleData, userData);
    }
    
    // Show notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'Style Captured!',
      message: `Font: ${styleData.fontFamily.replace(/"/g, '')}, Size: ${styleData.fontSize}`
    });
    
  } catch (error) {
    console.error('Error handling extracted style:', error);
  }
}

// Storage functions
async function getStoredStyles() {
  const result = await chrome.storage.local.get(['extractedStyles']);
  return result.extractedStyles || [];
}

async function saveStyle(style) {
  const styles = await getStoredStyles();
  const newStyle = {
    ...style,
    id: Date.now().toString(),
    capturedAt: new Date().toISOString()
  };
  
  styles.unshift(newStyle);
  
  // Keep only last 100 styles
  if (styles.length > 100) {
    styles.splice(100);
  }
  
  await chrome.storage.local.set({ extractedStyles: styles });
  return newStyle;
}

async function deleteStyle(styleId) {
  const styles = await getStoredStyles();
  const filteredStyles = styles.filter(style => style.id !== styleId);
  await chrome.storage.local.set({ extractedStyles: filteredStyles });
}

// User data functions
async function getUserData() {
  const result = await chrome.storage.local.get(['userData']);
  return result.userData;
}

async function setUserData(userData) {
  await chrome.storage.local.set({ userData });
}

// Sync with web app
async function syncStyleToWebApp(styleData, userData) {
  try {
    const response = await fetch(`${userData.apiUrl}/api/styles`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${userData.apiKey}`
      },
      body: JSON.stringify(styleData)
    });
    
    if (!response.ok) {
      throw new Error('Failed to sync style to web app');
    }
    
  } catch (error) {
    console.error('Error syncing to web app:', error);
  }
}

// Handle tab updates to reset capture state
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && isCapturing) {
    // Reset capture state when page loads
    isCapturing = false;
    chrome.action.setIcon({
      tabId,
      path: {
        16: 'icons/icon16.png',
        32: 'icons/icon32.png',
        48: 'icons/icon48.png',
        128: 'icons/icon128.png'
      }
    });
  }
});
