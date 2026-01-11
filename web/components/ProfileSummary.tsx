'use client';

import { useState } from 'react';
import { Edit2, Save, X, Plus, Trash2 } from 'lucide-react';
import { useProfile } from '@/hooks/useProfile';
import { useApp } from '@/contexts/AppContext';
import Button from './ui/Button';
import Card from './ui/Card';
import { cn } from '@/lib/utils';

/**
 * ProfileSummary - View and edit user profile sections
 * Supports editing summary, skills, experience, and projects
 */
export default function ProfileSummary() {
  const { profile, setSummary, addSkill, addExperience, addProject, isLoading } = useProfile();
  const { error, success } = useApp();
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [editValues, setEditValues] = useState<any>({});

  if (isLoading && !profile) {
    return (
      <Card>
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mx-auto"></div>
          <p className="mt-4 text-gray-400">Loading profile...</p>
        </div>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card>
        <div className="text-center py-8">
          <p className="text-gray-400">No profile data available</p>
        </div>
      </Card>
    );
  }

  const startEditing = (section: string, currentValue?: any) => {
    setEditingSection(section);
    setEditValues(currentValue || {});
  };

  const cancelEditing = () => {
    setEditingSection(null);
    setEditValues({});
  };

  const handleSaveSummary = async () => {
    if (editValues.summary !== undefined) {
      await setSummary(editValues.summary);
      cancelEditing();
    }
  };

  const handleAddSkill = async () => {
    if (editValues.skill?.trim()) {
      await addSkill(editValues.skill);
      setEditValues({ skill: '' });
    }
  };

  const handleAddExperience = async () => {
    if (editValues.role && editValues.company) {
      await addExperience({
        role: editValues.role,
        company: editValues.company,
        startDate: editValues.startDate || '',
        endDate: editValues.endDate || 'Present',
        bullets: editValues.bullets?.split('\n').filter((b: string) => b.trim()) || [],
      });
      cancelEditing();
    }
  };

  const handleAddProject = async () => {
    if (editValues.name && editValues.description) {
      await addProject({
        name: editValues.name,
        description: editValues.description,
        technologies: editValues.technologies?.split(',').map((t: string) => t.trim()) || [],
      });
      cancelEditing();
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <Card className="bg-red-500/10 border-red-500/50">
          <p className="text-red-400">{error}</p>
        </Card>
      )}
      {success && (
        <Card className="bg-green-500/10 border-green-500/50">
          <p className="text-green-400">{success}</p>
        </Card>
      )}

      {/* Summary Section */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Professional Summary</h2>
          {editingSection !== 'summary' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => startEditing('summary', { summary: profile.summary })}
            >
              <Edit2 className="w-4 h-4 mr-2" />
              Edit
            </Button>
          )}
        </div>
        {editingSection === 'summary' ? (
          <div className="space-y-3">
            <textarea
              value={editValues.summary || ''}
              onChange={(e) => setEditValues({ ...editValues, summary: e.target.value })}
              className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={4}
              placeholder="Enter your professional summary..."
            />
            <div className="flex gap-2">
              <Button onClick={handleSaveSummary} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button variant="outline" onClick={cancelEditing} size="sm">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-gray-300 whitespace-pre-wrap">{profile.summary || 'No summary provided'}</p>
        )}
      </Card>

      {/* Skills Section */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Skills</h2>
          {editingSection !== 'addSkill' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => startEditing('addSkill', { skill: '' })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Skill
            </Button>
          )}
        </div>
        {editingSection === 'addSkill' && (
          <div className="space-y-3 mb-4">
            <input
              type="text"
              value={editValues.skill || ''}
              onChange={(e) => setEditValues({ ...editValues, skill: e.target.value })}
              className="w-full bg-[#2d2d44] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Enter a skill..."
              onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
            />
            <div className="flex gap-2">
              <Button onClick={handleAddSkill} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Add
              </Button>
              <Button variant="outline" onClick={cancelEditing} size="sm">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {profile.skills.length > 0 ? (
            profile.skills.map((skill, index) => (
              <span
                key={index}
                className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-sm border border-indigo-500/30"
              >
                {skill}
              </span>
            ))
          ) : (
            <p className="text-gray-400">No skills added yet</p>
          )}
        </div>
      </Card>

      {/* Experience Section */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Experience</h2>
          {editingSection !== 'addExperience' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => startEditing('addExperience', {
                role: '',
                company: '',
                startDate: '',
                endDate: 'Present',
                bullets: '',
              })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Experience
            </Button>
          )}
        </div>
        {editingSection === 'addExperience' && (
          <div className="space-y-3 mb-4 p-4 bg-[#2d2d44] rounded-lg">
            <input
              type="text"
              value={editValues.role || ''}
              onChange={(e) => setEditValues({ ...editValues, role: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Job Title"
            />
            <input
              type="text"
              value={editValues.company || ''}
              onChange={(e) => setEditValues({ ...editValues, company: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Company"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={editValues.startDate || ''}
                onChange={(e) => setEditValues({ ...editValues, startDate: e.target.value })}
                className="bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Start Date"
              />
              <input
                type="text"
                value={editValues.endDate || ''}
                onChange={(e) => setEditValues({ ...editValues, endDate: e.target.value })}
                className="bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="End Date"
              />
            </div>
            <textarea
              value={editValues.bullets || ''}
              onChange={(e) => setEditValues({ ...editValues, bullets: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={3}
              placeholder="Bullet points (one per line)"
            />
            <div className="flex gap-2">
              <Button onClick={handleAddExperience} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Add
              </Button>
              <Button variant="outline" onClick={cancelEditing} size="sm">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
        <div className="space-y-4">
          {profile.experience.length > 0 ? (
            profile.experience.map((exp, index) => (
              <div key={index} className="p-4 bg-[#2d2d44] rounded-lg">
                <h3 className="text-lg font-semibold text-white">{exp.role}</h3>
                <p className="text-indigo-400">{exp.company}</p>
                <p className="text-sm text-gray-400">{exp.startDate} - {exp.endDate}</p>
                <ul className="mt-2 space-y-1">
                  {exp.bullets.map((bullet, i) => (
                    <li key={i} className="text-gray-300 text-sm list-disc list-inside">
                      {bullet}
                    </li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="text-gray-400">No experience added yet</p>
          )}
        </div>
      </Card>

      {/* Projects Section */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold text-white">Projects</h2>
          {editingSection !== 'addProject' && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => startEditing('addProject', {
                name: '',
                description: '',
                technologies: '',
              })}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Project
            </Button>
          )}
        </div>
        {editingSection === 'addProject' && (
          <div className="space-y-3 mb-4 p-4 bg-[#2d2d44] rounded-lg">
            <input
              type="text"
              value={editValues.name || ''}
              onChange={(e) => setEditValues({ ...editValues, name: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Project Name"
            />
            <textarea
              value={editValues.description || ''}
              onChange={(e) => setEditValues({ ...editValues, description: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d54] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
              rows={3}
              placeholder="Project Description"
            />
            <input
              type="text"
              value={editValues.technologies || ''}
              onChange={(e) => setEditValues({ ...editValues, technologies: e.target.value })}
              className="w-full bg-[#1a1a2e] border border-[#3d3d44] rounded-lg px-4 py-2 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Technologies (comma-separated)"
            />
            <div className="flex gap-2">
              <Button onClick={handleAddProject} size="sm">
                <Save className="w-4 h-4 mr-2" />
                Add
              </Button>
              <Button variant="outline" onClick={cancelEditing} size="sm">
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </div>
        )}
        <div className="space-y-4">
          {profile.projects.length > 0 ? (
            profile.projects.map((project, index) => (
              <div key={index} className="p-4 bg-[#2d2d44] rounded-lg">
                <h3 className="text-lg font-semibold text-white">{project.name}</h3>
                <p className="text-gray-300 mt-1">{project.description}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  {project.technologies.map((tech, i) => (
                    <span
                      key={i}
                      className="px-2 py-1 bg-purple-500/20 text-purple-300 rounded text-xs border border-purple-500/30"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400">No projects added yet</p>
          )}
        </div>
      </Card>
    </div>
  );
}

