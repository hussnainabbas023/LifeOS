import React, { useState } from 'react';
import { Check, Copy, Download, Edit3, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { Button, ConfirmDialog, Modal } from '../ui/ThemeComponents';

export const ProfilesTab: React.FC = () => {
  const {
    profiles,
    activeProfileId,
    switchProfile,
    createProfile,
    updateProfileMeta,
    duplicateProfile,
    deleteProfile,
    saveCurrentToActiveProfile,
    exportSettingsJson,
    importSettingsJson,
    restoreDefaultAppearance,
    pushToast,
  } = useLifeOS();

  const [createOpen, setCreateOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [descInput, setDescInput] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [importError, setImportError] = useState('');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim()) return;
    createProfile(nameInput, descInput);
    setNameInput('');
    setDescInput('');
    setCreateOpen(false);
  };

  const handleEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editId || !nameInput.trim()) return;
    updateProfileMeta(editId, nameInput, descInput);
    setEditId(null);
    pushToast({ title: 'Profile details updated', variant: 'success' });
  };

  const handleDownloadJson = () => {
    const data = exportSettingsJson();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifeos-personalization-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Exported personalization settings JSON', variant: 'success' });
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = importSettingsJson(jsonInput);
    if (!res.ok) {
      setImportError(res.error ?? 'Invalid JSON');
      return;
    }
    setImportError('');
    setJsonInput('');
    setImportOpen(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setJsonInput(String(reader.result ?? ''));
      setImportError('');
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="lifeos-card flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold">Personalization Profiles</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Save complete combinations of theme, colors, fonts, layout, and accessibility settings—and switch instantly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={saveCurrentToActiveProfile}>
            <Save className="w-3.5 h-3.5" />
            Update Active Profile
          </Button>
          <Button
            size="sm"
            onClick={() => {
              setNameInput('');
              setDescInput('');
              setCreateOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Profile
          </Button>
        </div>
      </div>

      {/* Profiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {profiles.map((prof) => {
          const active = prof.id === activeProfileId;
          const colors = prof.appearance.colors;
          return (
            <div
              key={prof.id}
              className="lifeos-card flex flex-col justify-between gap-4"
              style={{
                borderColor: active ? 'var(--lifeos-accent)' : 'var(--lifeos-border)',
              }}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold truncate">{prof.name}</h4>
                      {active && (
                        <span className="text-xs font-semibold" style={{ color: 'var(--lifeos-accent)' }}>
                          Active
                        </span>
                      )}
                    </div>
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--lifeos-muted)' }}>
                      {prof.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {[colors.background, colors.sidebar, colors.accent, colors.button].map((c, idx) => (
                      <span
                        key={idx}
                        className="w-4 h-4 rounded-sm border"
                        style={{ backgroundColor: c, borderColor: 'var(--lifeos-border)' }}
                      />
                    ))}
                  </div>
                </div>
                <div className="text-[11px]" style={{ color: 'var(--lifeos-muted)' }}>
                  {prof.appearance.typography.headingFont} / {prof.appearance.typography.bodyFont} ·{' '}
                  {prof.appearance.typography.baseFontSizePx}px · {prof.appearance.layout.density}
                </div>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-2 pt-3"
                style={{ borderTop: '1px solid var(--lifeos-border)' }}
              >
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setEditId(prof.id);
                      setNameInput(prof.name);
                      setDescInput(prof.description);
                    }}
                    aria-label={`Edit ${prof.name}`}
                    className="p-1.5 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                    title="Edit name & description"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => duplicateProfile(prof.id)}
                    aria-label={`Duplicate ${prof.name}`}
                    className="p-1.5 rounded cursor-pointer"
                    style={{ color: 'var(--lifeos-muted)' }}
                    title="Duplicate profile"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(prof.id)}
                    aria-label={`Delete ${prof.name}`}
                    disabled={profiles.length <= 1}
                    className="p-1.5 rounded cursor-pointer disabled:opacity-30"
                    style={{ color: 'var(--lifeos-error)' }}
                    title="Delete profile"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <Button
                  size="sm"
                  variant={active ? 'secondary' : 'primary'}
                  onClick={() => switchProfile(prof.id)}
                >
                  {active ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Selected
                    </>
                  ) : (
                    'Switch Profile'
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Export / Import / Restore */}
      <div className="lifeos-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold">Portability & Backup (JSON)</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--lifeos-muted)' }}>
            Export your appearance profiles and preferences to JSON or import a configuration on another browser.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" onClick={handleDownloadJson}>
            <Download className="w-3.5 h-3.5" />
            Export JSON
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setJsonInput('');
              setImportError('');
              setImportOpen(true);
            }}
          >
            <Upload className="w-3.5 h-3.5" />
            Import JSON
          </Button>
          <Button variant="secondary" size="sm" onClick={restoreDefaultAppearance}>
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Defaults
          </Button>
        </div>
      </div>

      {/* Create Profile Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Save Current Workspace as New Profile"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Profile Name</span>
            <input
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="e.g., My Deep Research Mode"
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Description</span>
            <input
              type="text"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              placeholder="When you use this workspace"
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Profile</Button>
          </div>
        </form>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal
        open={Boolean(editId)}
        onClose={() => setEditId(null)}
        title="Edit Profile Details"
      >
        <form onSubmit={handleEdit} className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Profile Name</span>
            <input
              type="text"
              required
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Description</span>
            <input
              type="text"
              value={descInput}
              onChange={(e) => setDescInput(e.target.value)}
              className="w-full px-3 py-2 text-sm"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setEditId(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>

      {/* Import JSON Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Personalization Settings (JSON)"
      >
        <form onSubmit={handleImportSubmit} className="space-y-4">
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Upload .json File</span>
            <input
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="block w-full text-xs"
            />
          </label>
          <label className="block text-xs space-y-1.5">
            <span className="font-medium">Or Paste JSON Contents</span>
            <textarea
              rows={6}
              required
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='{"version": "lifeos-settings-1", ...}'
              className="w-full p-2.5 text-xs font-mono-tabular"
              style={{
                backgroundColor: 'var(--lifeos-bg)',
                border: '1px solid var(--lifeos-border)',
                borderRadius: '6px',
              }}
            />
          </label>
          {importError && (
            <p className="text-xs font-medium" style={{ color: 'var(--lifeos-error)' }}>
              {importError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setImportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Import Settings</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => {
          if (deleteId) deleteProfile(deleteId);
        }}
        title="Delete Personalization Profile"
        message="Are you sure you want to delete this saved workspace profile? This cannot be undone."
        confirmLabel="Delete Profile"
      />
    </div>
  );
};
