import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      // User state
      user: null,
      subscriptionTier: 'free',
      usageCount: 0,
      
      // Extracted styles
      extractedStyles: [],
      
      // Style presets
      presets: [],
      teamPresets: [],
      
      // Team data
      currentTeam: null,
      teamMembers: [],
      
      // UI state
      isCapturing: false,
      selectedStyle: null,
      isLoading: false,
      error: null,
      
      // Actions
      setUser: (user) => set({ user }),
      setSubscriptionTier: (tier) => set({ subscriptionTier: tier }),
      setUsageCount: (count) => set({ usageCount: count }),
      
      incrementUsage: () => set((state) => ({ 
        usageCount: state.usageCount + 1 
      })),
      
      addExtractedStyle: (style) => set((state) => ({
        extractedStyles: [{ ...style, id: Date.now() }, ...state.extractedStyles].slice(0, 100)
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
      setTeamMembers: (members) => set({ teamMembers: members }),
      setLoading: (loading) => set({ isLoading: loading }),
      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
      
      removePreset: (id) => set((state) => ({
        presets: state.presets.filter(p => p.id !== id)
      })),
      
      removeExtractedStyle: (id) => set((state) => ({
        extractedStyles: state.extractedStyles.filter(s => s.id !== id)
      })),
      
      updatePreset: (presetId, updates) => set((state) => ({
        presets: state.presets.map(p => 
          p.id === presetId ? { ...p, ...updates } : p
        )
      })),
      
      clearExtractedStyles: () => set({ extractedStyles: [] }),
      
      // Computed values
      canExtractStyles: () => {
        const state = get();
        const limits = {
          free: 10,
          pro: Infinity,
          team: Infinity
        };
        return state.usageCount < limits[state.subscriptionTier];
      },
      
      getRemainingExtractions: () => {
        const state = get();
        const limits = {
          free: 10,
          pro: Infinity,
          team: Infinity
        };
        const limit = limits[state.subscriptionTier];
        return limit === Infinity ? Infinity : Math.max(0, limit - state.usageCount);
      },
      
      // Reset state (for logout)
      reset: () => set({
        user: null,
        subscriptionTier: 'free',
        usageCount: 0,
        extractedStyles: [],
        presets: [],
        teamPresets: [],
        currentTeam: null,
        teamMembers: [],
        isCapturing: false,
        selectedStyle: null,
        isLoading: false,
        error: null
      })
    }),
    {
      name: 'style-weaver-store',
      partialize: (state) => ({
        user: state.user,
        subscriptionTier: state.subscriptionTier,
        usageCount: state.usageCount,
        extractedStyles: state.extractedStyles,
        presets: state.presets,
        currentTeam: state.currentTeam
      })
    }
  )
);
