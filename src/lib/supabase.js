import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database schema types
export const TABLES = {
  USERS: 'users',
  EXTRACTED_STYLES: 'extracted_styles',
  STYLE_PRESETS: 'style_presets',
  TEAMS: 'teams',
  TEAM_MEMBERS: 'team_members',
  TEAM_STYLE_PRESETS: 'team_style_presets',
};

// Auth helpers
export const auth = {
  signUp: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: metadata
      }
    });
    return { data, error };
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },

  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Database helpers
export const db = {
  // Users
  createUser: async (userData) => {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .insert([userData])
      .select()
      .single();
    return { data, error };
  },

  getUser: async (userId) => {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .select('*')
      .eq('user_id', userId)
      .single();
    return { data, error };
  },

  updateUser: async (userId, updates) => {
    const { data, error } = await supabase
      .from(TABLES.USERS)
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
    return { data, error };
  },

  // Extracted Styles
  createExtractedStyle: async (styleData) => {
    const { data, error } = await supabase
      .from(TABLES.EXTRACTED_STYLES)
      .insert([styleData])
      .select()
      .single();
    return { data, error };
  },

  getExtractedStyles: async (userId, limit = 50) => {
    const { data, error } = await supabase
      .from(TABLES.EXTRACTED_STYLES)
      .select('*')
      .eq('user_id', userId)
      .order('captured_at', { ascending: false })
      .limit(limit);
    return { data, error };
  },

  deleteExtractedStyle: async (styleId) => {
    const { error } = await supabase
      .from(TABLES.EXTRACTED_STYLES)
      .delete()
      .eq('style_id', styleId);
    return { error };
  },

  // Style Presets
  createPreset: async (presetData) => {
    const { data, error } = await supabase
      .from(TABLES.STYLE_PRESETS)
      .insert([presetData])
      .select()
      .single();
    return { data, error };
  },

  getPresets: async (userId) => {
    const { data, error } = await supabase
      .from(TABLES.STYLE_PRESETS)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    return { data, error };
  },

  updatePreset: async (presetId, updates) => {
    const { data, error } = await supabase
      .from(TABLES.STYLE_PRESETS)
      .update(updates)
      .eq('preset_id', presetId)
      .select()
      .single();
    return { data, error };
  },

  deletePreset: async (presetId) => {
    const { error } = await supabase
      .from(TABLES.STYLE_PRESETS)
      .delete()
      .eq('preset_id', presetId);
    return { error };
  },

  // Teams
  createTeam: async (teamData) => {
    const { data, error } = await supabase
      .from(TABLES.TEAMS)
      .insert([teamData])
      .select()
      .single();
    return { data, error };
  },

  getTeam: async (teamId) => {
    const { data, error } = await supabase
      .from(TABLES.TEAMS)
      .select('*')
      .eq('team_id', teamId)
      .single();
    return { data, error };
  },

  getUserTeams: async (userId) => {
    const { data, error } = await supabase
      .from(TABLES.TEAM_MEMBERS)
      .select(`
        *,
        teams (*)
      `)
      .eq('user_id', userId);
    return { data, error };
  },

  // Team Members
  addTeamMember: async (memberData) => {
    const { data, error } = await supabase
      .from(TABLES.TEAM_MEMBERS)
      .insert([memberData])
      .select()
      .single();
    return { data, error };
  },

  getTeamMembers: async (teamId) => {
    const { data, error } = await supabase
      .from(TABLES.TEAM_MEMBERS)
      .select(`
        *,
        users (email, created_at)
      `)
      .eq('team_id', teamId);
    return { data, error };
  },

  removeTeamMember: async (userId, teamId) => {
    const { error } = await supabase
      .from(TABLES.TEAM_MEMBERS)
      .delete()
      .eq('user_id', userId)
      .eq('team_id', teamId);
    return { error };
  },

  // Team Style Presets
  createTeamPreset: async (presetData) => {
    const { data, error } = await supabase
      .from(TABLES.TEAM_STYLE_PRESETS)
      .insert([presetData])
      .select()
      .single();
    return { data, error };
  },

  getTeamPresets: async (teamId) => {
    const { data, error } = await supabase
      .from(TABLES.TEAM_STYLE_PRESETS)
      .select('*')
      .eq('team_id', teamId)
      .order('shared_at', { ascending: false });
    return { data, error };
  },

  deleteTeamPreset: async (presetId) => {
    const { error } = await supabase
      .from(TABLES.TEAM_STYLE_PRESETS)
      .delete()
      .eq('preset_id', presetId);
    return { error };
  }
};
