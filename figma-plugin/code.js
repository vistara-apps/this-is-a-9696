// Figma plugin main code
figma.showUI(__html__, { 
  width: 400, 
  height: 600,
  themeColors: true 
});

// Handle messages from UI
figma.ui.onmessage = async (msg) => {
  switch (msg.type) {
    case 'apply-style':
      await applyStyleToSelection(msg.style);
      break;
    
    case 'get-selection':
      handleGetSelection();
      break;
    
    case 'create-text-node':
      await createTextNodeWithStyle(msg.style, msg.text);
      break;
    
    case 'get-text-styles':
      await getExistingTextStyles();
      break;
    
    case 'create-text-style':
      await createTextStyle(msg.style, msg.name);
      break;
    
    case 'close-plugin':
      figma.closePlugin();
      break;
    
    default:
      console.log('Unknown message type:', msg.type);
  }
};

// Apply style to selected text nodes
async function applyStyleToSelection(style) {
  const selection = figma.currentPage.selection;
  
  if (selection.length === 0) {
    figma.ui.postMessage({
      type: 'error',
      message: 'Please select at least one text layer'
    });
    return;
  }

  let appliedCount = 0;
  
  for (const node of selection) {
    if (node.type === 'TEXT') {
      try {
        await applyStyleToTextNode(node, style);
        appliedCount++;
      } catch (error) {
        console.error('Error applying style to node:', error);
      }
    }
  }

  if (appliedCount === 0) {
    figma.ui.postMessage({
      type: 'error',
      message: 'No text layers found in selection'
    });
  } else {
    figma.ui.postMessage({
      type: 'success',
      message: `Style applied to ${appliedCount} text layer${appliedCount !== 1 ? 's' : ''}`
    });
  }
}

// Apply style to a single text node
async function applyStyleToTextNode(textNode, style) {
  // Load fonts before applying styles
  const fontName = parseFontFamily(style.fontFamily);
  
  try {
    await figma.loadFontAsync(fontName);
  } catch (error) {
    console.warn('Could not load font:', fontName, error);
    // Try to load a fallback font
    await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  }

  // Apply font properties
  if (style.fontFamily) {
    textNode.fontName = fontName;
  }
  
  if (style.fontSize) {
    textNode.fontSize = parseFloat(style.fontSize);
  }
  
  if (style.fontWeight) {
    // Map CSS font weights to Figma font styles
    const fontStyle = mapFontWeight(style.fontWeight, style.fontStyle);
    try {
      await figma.loadFontAsync({ family: fontName.family, style: fontStyle });
      textNode.fontName = { family: fontName.family, style: fontStyle };
    } catch (error) {
      console.warn('Could not apply font weight:', fontStyle);
    }
  }
  
  if (style.color) {
    const color = parseColor(style.color);
    if (color) {
      textNode.fills = [{ type: 'SOLID', color }];
    }
  }
  
  if (style.lineHeight && style.lineHeight !== 'normal') {
    const lineHeight = parseLineHeight(style.lineHeight, textNode.fontSize);
    if (lineHeight) {
      textNode.lineHeight = lineHeight;
    }
  }
  
  if (style.letterSpacing && style.letterSpacing !== 'normal') {
    const letterSpacing = parseFloat(style.letterSpacing);
    if (!isNaN(letterSpacing)) {
      textNode.letterSpacing = { value: letterSpacing, unit: 'PIXELS' };
    }
  }
  
  if (style.textAlign) {
    textNode.textAlignHorizontal = mapTextAlign(style.textAlign);
  }
  
  if (style.textDecoration && style.textDecoration !== 'none') {
    textNode.textDecoration = mapTextDecoration(style.textDecoration);
  }
  
  if (style.textTransform && style.textTransform !== 'none') {
    textNode.textCase = mapTextTransform(style.textTransform);
  }
}

// Create new text node with style
async function createTextNodeWithStyle(style, text = 'Sample Text') {
  const textNode = figma.createText();
  
  // Position the text node
  textNode.x = figma.viewport.center.x - 50;
  textNode.y = figma.viewport.center.y - 10;
  
  // Set text content
  textNode.characters = text;
  
  // Apply style
  await applyStyleToTextNode(textNode, style);
  
  // Add to current page and select
  figma.currentPage.appendChild(textNode);
  figma.currentPage.selection = [textNode];
  
  figma.ui.postMessage({
    type: 'success',
    message: 'Text node created with applied style'
  });
}

// Get existing text styles in the document
async function getExistingTextStyles() {
  const textStyles = figma.getLocalTextStyles();
  
  const styles = textStyles.map(style => ({
    id: style.id,
    name: style.name,
    description: style.description
  }));
  
  figma.ui.postMessage({
    type: 'text-styles',
    styles
  });
}

// Create a new text style
async function createTextStyle(style, name) {
  try {
    const textStyle = figma.createTextStyle();
    textStyle.name = name;
    
    // Apply style properties to the text style
    const fontName = parseFontFamily(style.fontFamily);
    await figma.loadFontAsync(fontName);
    
    textStyle.fontName = fontName;
    textStyle.fontSize = parseFloat(style.fontSize) || 16;
    
    if (style.fontWeight) {
      const fontStyle = mapFontWeight(style.fontWeight, style.fontStyle);
      try {
        await figma.loadFontAsync({ family: fontName.family, style: fontStyle });
        textStyle.fontName = { family: fontName.family, style: fontStyle };
      } catch (error) {
        console.warn('Could not apply font weight to style:', fontStyle);
      }
    }
    
    if (style.color) {
      const color = parseColor(style.color);
      if (color) {
        textStyle.fills = [{ type: 'SOLID', color }];
      }
    }
    
    if (style.lineHeight && style.lineHeight !== 'normal') {
      const lineHeight = parseLineHeight(style.lineHeight, textStyle.fontSize);
      if (lineHeight) {
        textStyle.lineHeight = lineHeight;
      }
    }
    
    if (style.letterSpacing && style.letterSpacing !== 'normal') {
      const letterSpacing = parseFloat(style.letterSpacing);
      if (!isNaN(letterSpacing)) {
        textStyle.letterSpacing = { value: letterSpacing, unit: 'PIXELS' };
      }
    }
    
    if (style.textAlign) {
      textStyle.textAlignHorizontal = mapTextAlign(style.textAlign);
    }
    
    if (style.textDecoration && style.textDecoration !== 'none') {
      textStyle.textDecoration = mapTextDecoration(style.textDecoration);
    }
    
    if (style.textTransform && style.textTransform !== 'none') {
      textStyle.textCase = mapTextTransform(style.textTransform);
    }
    
    figma.ui.postMessage({
      type: 'success',
      message: `Text style "${name}" created successfully`
    });
    
  } catch (error) {
    figma.ui.postMessage({
      type: 'error',
      message: 'Error creating text style: ' + error.message
    });
  }
}

// Handle get selection request
function handleGetSelection() {
  const selection = figma.currentPage.selection;
  const textNodes = selection.filter(node => node.type === 'TEXT');
  
  figma.ui.postMessage({
    type: 'selection-info',
    totalSelected: selection.length,
    textNodesSelected: textNodes.length
  });
}

// Utility functions
function parseFontFamily(fontFamily) {
  if (!fontFamily) return { family: "Inter", style: "Regular" };
  
  // Remove quotes and get first font family
  const family = fontFamily.replace(/['"]/g, '').split(',')[0].trim();
  
  // Map common web fonts to Figma fonts
  const fontMap = {
    'Arial': 'Arial',
    'Helvetica': 'Helvetica',
    'Times': 'Times',
    'Georgia': 'Georgia',
    'Verdana': 'Verdana',
    'Courier': 'Courier',
    'system-ui': 'Inter',
    'sans-serif': 'Inter',
    'serif': 'Times',
    'monospace': 'Courier'
  };
  
  return { 
    family: fontMap[family] || family || 'Inter', 
    style: 'Regular' 
  };
}

function mapFontWeight(weight, style = 'normal') {
  const isItalic = style === 'italic';
  
  const weightMap = {
    '100': isItalic ? 'Thin Italic' : 'Thin',
    '200': isItalic ? 'Extra Light Italic' : 'Extra Light',
    '300': isItalic ? 'Light Italic' : 'Light',
    '400': isItalic ? 'Regular Italic' : 'Regular',
    '500': isItalic ? 'Medium Italic' : 'Medium',
    '600': isItalic ? 'Semi Bold Italic' : 'Semi Bold',
    '700': isItalic ? 'Bold Italic' : 'Bold',
    '800': isItalic ? 'Extra Bold Italic' : 'Extra Bold',
    '900': isItalic ? 'Black Italic' : 'Black',
    'normal': isItalic ? 'Regular Italic' : 'Regular',
    'bold': isItalic ? 'Bold Italic' : 'Bold'
  };
  
  return weightMap[weight] || (isItalic ? 'Regular Italic' : 'Regular');
}

function parseColor(colorString) {
  if (!colorString) return null;
  
  // Handle rgb/rgba
  const rgbMatch = colorString.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (rgbMatch) {
    return {
      r: parseInt(rgbMatch[1]) / 255,
      g: parseInt(rgbMatch[2]) / 255,
      b: parseInt(rgbMatch[3]) / 255
    };
  }
  
  // Handle hex colors
  const hexMatch = colorString.match(/^#([a-f\d]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    return {
      r: parseInt(hex.substr(0, 2), 16) / 255,
      g: parseInt(hex.substr(2, 2), 16) / 255,
      b: parseInt(hex.substr(4, 2), 16) / 255
    };
  }
  
  return null;
}

function parseLineHeight(lineHeight, fontSize) {
  if (!lineHeight || lineHeight === 'normal') return null;
  
  // Handle pixel values
  if (lineHeight.endsWith('px')) {
    return { value: parseFloat(lineHeight), unit: 'PIXELS' };
  }
  
  // Handle unitless values (multiply by font size)
  const value = parseFloat(lineHeight);
  if (!isNaN(value)) {
    return { value: value * fontSize, unit: 'PIXELS' };
  }
  
  return null;
}

function mapTextAlign(textAlign) {
  const alignMap = {
    'left': 'LEFT',
    'center': 'CENTER',
    'right': 'RIGHT',
    'justify': 'JUSTIFIED'
  };
  
  return alignMap[textAlign] || 'LEFT';
}

function mapTextDecoration(textDecoration) {
  if (textDecoration.includes('underline')) return 'UNDERLINE';
  if (textDecoration.includes('line-through')) return 'STRIKETHROUGH';
  return 'NONE';
}

function mapTextTransform(textTransform) {
  const transformMap = {
    'uppercase': 'UPPER',
    'lowercase': 'LOWER',
    'capitalize': 'TITLE'
  };
  
  return transformMap[textTransform] || 'ORIGINAL';
}
