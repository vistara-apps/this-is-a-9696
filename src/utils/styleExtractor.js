// Style extraction utilities
export const extractStyleFromElement = (element) => {
  if (!element) return null;
  
  const computedStyle = window.getComputedStyle(element);
  
  return {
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
    capturedAt: new Date().toISOString(),
  };
};

export const convertToDesignToken = (style) => {
  return {
    fontFamily: style.fontFamily.replace(/"/g, ''),
    fontSize: parseFloat(style.fontSize),
    fontWeight: parseInt(style.fontWeight) || style.fontWeight,
    fontStyle: style.fontStyle,
    color: style.color,
    lineHeight: style.lineHeight === 'normal' ? 1.2 : parseFloat(style.lineHeight),
    letterSpacing: style.letterSpacing === 'normal' ? 0 : parseFloat(style.letterSpacing),
    textAlign: style.textAlign,
    textDecoration: style.textDecoration,
    textTransform: style.textTransform,
  };
};

export const generateCSS = (style) => {
  const token = convertToDesignToken(style);
  
  return `
font-family: ${token.fontFamily};
font-size: ${token.fontSize}px;
font-weight: ${token.fontWeight};
font-style: ${token.fontStyle};
color: ${token.color};
line-height: ${token.lineHeight};
letter-spacing: ${token.letterSpacing}px;
text-align: ${token.textAlign};
text-decoration: ${token.textDecoration};
text-transform: ${token.textTransform};
  `.trim();
};

export const generateTailwindClasses = (style) => {
  const token = convertToDesignToken(style);
  const classes = [];
  
  // Font family mapping (simplified)
  if (token.fontFamily.includes('serif')) classes.push('font-serif');
  else if (token.fontFamily.includes('mono')) classes.push('font-mono');
  else classes.push('font-sans');
  
  // Font size mapping (simplified)
  if (token.fontSize <= 12) classes.push('text-xs');
  else if (token.fontSize <= 14) classes.push('text-sm');
  else if (token.fontSize <= 16) classes.push('text-base');
  else if (token.fontSize <= 18) classes.push('text-lg');
  else if (token.fontSize <= 20) classes.push('text-xl');
  else if (token.fontSize <= 24) classes.push('text-2xl');
  else classes.push('text-3xl');
  
  // Font weight
  if (token.fontWeight <= 300) classes.push('font-light');
  else if (token.fontWeight <= 400) classes.push('font-normal');
  else if (token.fontWeight <= 500) classes.push('font-medium');
  else if (token.fontWeight <= 600) classes.push('font-semibold');
  else if (token.fontWeight <= 700) classes.push('font-bold');
  else classes.push('font-extrabold');
  
  // Text align
  if (token.textAlign === 'center') classes.push('text-center');
  else if (token.textAlign === 'right') classes.push('text-right');
  else if (token.textAlign === 'justify') classes.push('text-justify');
  
  // Text decoration
  if (token.textDecoration.includes('underline')) classes.push('underline');
  if (token.textDecoration.includes('line-through')) classes.push('line-through');
  
  // Text transform
  if (token.textTransform === 'uppercase') classes.push('uppercase');
  else if (token.textTransform === 'lowercase') classes.push('lowercase');
  else if (token.textTransform === 'capitalize') classes.push('capitalize');
  
  return classes.join(' ');
};