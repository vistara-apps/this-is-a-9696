import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // User state
  user: null,
  subscriptionTier: 'free',
  
  // Extracted styles
  extractedStyles: [],
  
  // Style presets
  presets: [],
  teamPresets: [],
  
  // UI state
  isCapturing: false,
  selectedStyle: null,
  currentTeam: null,
  
  // Actions
  setUser: (user) => set({ user }),
  setSubscriptionTier: (tier) => set({ subscriptionTier: tier }),
  
  addExtractedStyle: (style) => set((state) => ({
    extractedStyles: [{ ...style, id: Date.now() }, ...state.extractedStyles]
  })),
  
  addPreset: (preset) => set((state) => ({
    presets: [{ ...preset, id: Date.now(), createdAt: new Date() }, ...state.presets]
  })),
  
  addTeamPreset: (preset) => set((state) => ({
    teamPresets: [{ ...preset, id: Date.now(), sharedAt: new Date() }, ...state.teamPresets]
  })),
  
  setIsCapturing: (capturing) => set({ isCapturing: capturing }),
  setSelectedStyle: (style) => set({ selectedStyle: style }),
  setCurrentTeam: (team) => set({ currentTeam: team }),
  
  removePreset: (id) => set((state) => ({
    presets: state.presets.filter(p => p.id !== id)
  })),
  
  removeExtractedStyle: (id) => set((state) => ({
    extractedStyles: state.extractedStyles.filter(s => s.id !== id)
  })),
}));