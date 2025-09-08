import { useState } from 'react';
import { Search, Plus, Users, User } from 'lucide-react';
import { useStore } from '../store/useStore';
import StylePreviewCard from './StylePreviewCard';

export default function PresetList({ variant = 'default' }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const { presets, teamPresets, removePreset, subscriptionTier } = useStore();

  const isTeamView = variant === 'team';
  const displayPresets = isTeamView ? teamPresets : presets;

  const filteredPresets = displayPresets.filter(preset =>
    preset.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-2">
          {isTeamView ? <Users className="w-5 h-5" /> : <User className="w-5 h-5" />}
          <h2 className="text-xl font-semibold">
            {isTeamView ? 'Team Presets' : 'My Presets'}
          </h2>
          <span className="bg-accent/20 text-accent px-2 py-1 rounded text-sm">
            {filteredPresets.length}
          </span>
        </div>

        {!isTeamView && (
          <button className="btn-primary flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>New Preset</span>
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-accent" />
        <input
          type="text"
          placeholder="Search presets..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-surface border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      {/* Team upgrade prompt */}
      {isTeamView && subscriptionTier !== 'team' && (
        <div className="card bg-primary/10 border-primary/20">
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upgrade to Team Plan</h3>
            <p className="text-accent mb-4">
              Share presets with your team and collaborate on design systems.
            </p>
            <button className="btn-primary">
              Upgrade to Team - $20/mo
            </button>
          </div>
        </div>
      )}

      {/* Presets Grid */}
      {filteredPresets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPresets.map((preset) => (
            <div key={preset.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">{preset.name}</h3>
                <span className="text-xs text-accent">
                  {new Date(preset.createdAt || preset.sharedAt).toLocaleDateString()}
                </span>
              </div>
              <StylePreviewCard 
                style={preset.styleProperties}
                onDelete={() => removePreset(preset.id)}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-accent mb-2">
            {searchTerm ? 'No presets found' : 'No presets yet'}
          </div>
          <div className="text-sm text-accent/70">
            {searchTerm 
              ? 'Try adjusting your search terms' 
              : isTeamView 
                ? 'Team presets will appear here when shared'
                : 'Capture styles and save them as presets to get started'
            }
          </div>
        </div>
      )}
    </div>
  );
}