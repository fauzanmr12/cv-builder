import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  loadDrafts, saveDrafts, loadActiveDraftId, saveActiveDraftId,
  createDraft, DEFAULT_DATA,
} from './drafts';

// ─── ATS-friendly CV Preview ────────────────────────────────────────────────
const CvPreview = React.forwardRef(({ profile, experiences, projects, skills }, ref) => (
  <div ref={ref} id="cv-preview" style={{ fontFamily: 'Arial, sans-serif', color: '#111', background: '#fff', padding: '40px', maxWidth: '680px', margin: '0 auto', fontSize: '12px', lineHeight: '1.5' }}>
    <header style={{ borderBottom: '2px solid #111', paddingBottom: '12px', marginBottom: '20px' }}>
      <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>{profile.name || 'YOUR NAME'}</h1>
      <p style={{ margin: '4px 0 0', fontSize: '13px', color: '#444' }}>{profile.title || 'Professional Title'}</p>
      {(profile.email || profile.phone || profile.location) && (
        <p style={{ margin: '6px 0 0', fontSize: '11px', color: '#555' }}>
          {[profile.email, profile.phone, profile.location].filter(Boolean).join(' • ')}
        </p>
      )}
    </header>

    {profile.summary && (
      <section style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '8px' }}>Summary</h2>
        <p style={{ margin: 0, color: '#333' }}>{profile.summary}</p>
      </section>
    )}

    {experiences.length > 0 && (
      <section style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '12px' }}>Work Experience</h2>
        {experiences.map(exp => (
          <div key={exp.id} style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
              <strong style={{ fontSize: '13px' }}>{exp.role}</strong>
              <span style={{ fontSize: '11px', color: '#555' }}>{exp.duration}</span>
            </div>
            <div style={{ color: '#555', fontSize: '11px', marginBottom: '4px' }}>{exp.company}</div>
            <p style={{ margin: 0, color: '#333' }}>{exp.description}</p>
          </div>
        ))}
      </section>
    )}

    {projects.length > 0 && (
      <section style={{ marginBottom: '20px' }}>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '12px' }}>Projects</h2>
        {projects.map(proj => (
          <div key={proj.id} style={{ marginBottom: '12px' }}>
            <strong style={{ fontSize: '13px' }}>{proj.title}</strong>
            <p style={{ margin: '4px 0 0', color: '#333' }}>{proj.description}</p>
          </div>
        ))}
      </section>
    )}

    {skills.trim() && (
      <section>
        <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', borderBottom: '1px solid #ccc', paddingBottom: '4px', marginBottom: '8px' }}>Skills</h2>
        <p style={{ margin: 0, color: '#333' }}>{skills}</p>
      </section>
    )}
  </div>
));
CvPreview.displayName = 'CvPreview';

// ─── Archives Modal ──────────────────────────────────────────────────────────
function ArchivesModal({ drafts, activeDraftId, onSelect, onCreate, onDelete, onRename, onClose }) {
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');

  const startRename = (draft) => { setRenamingId(draft.id); setRenameValue(draft.name); };
  const commitRename = () => { if (renameValue.trim()) onRename(renamingId, renameValue.trim()); setRenamingId(null); };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
          <h2 className="font-semibold text-base">Your CV Drafts</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">✕</button>
        </div>

        <div className="p-4 max-h-80 overflow-y-auto">
          {drafts.length === 0 && <p className="text-sm text-gray-400 text-center py-8">No drafts yet.</p>}
          {drafts.map(draft => (
            <div key={draft.id}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg mb-1 cursor-pointer group transition-colors ${draft.id === activeDraftId ? 'bg-black text-white' : 'hover:bg-gray-50'}`}
              onClick={() => { onSelect(draft.id); onClose(); }}>
              <div className="flex-1 min-w-0">
                {renamingId === draft.id ? (
                  <input
                    autoFocus
                    className="text-sm border border-gray-300 rounded px-2 py-0.5 text-black w-full"
                    value={renameValue}
                    onChange={e => setRenameValue(e.target.value)}
                    onBlur={commitRename}
                    onKeyDown={e => { if (e.key === 'Enter') commitRename(); if (e.key === 'Escape') setRenamingId(null); }}
                    onClick={e => e.stopPropagation()}
                  />
                ) : (
                  <>
                    <div className="font-medium text-sm truncate">{draft.name}</div>
                    <div className={`text-xs mt-0.5 ${draft.id === activeDraftId ? 'text-gray-300' : 'text-gray-400'}`}>
                      Saved {new Date(draft.updatedAt).toLocaleString()}
                    </div>
                  </>
                )}
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
                <button title="Rename" onClick={() => startRename(draft)}
                  className={`p-1 rounded hover:bg-white/20 text-xs ${draft.id === activeDraftId ? 'text-white' : 'text-gray-400'}`}>✏️</button>
                <button title="Delete" onClick={() => onDelete(draft.id)}
                  className={`p-1 rounded hover:bg-red-50 text-xs ${draft.id === activeDraftId ? 'text-white' : 'text-gray-400'} hover:text-red-500`}>🗑️</button>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 pb-4">
          <button onClick={onCreate}
            className="w-full border-2 border-dashed border-gray-200 text-gray-500 py-3 rounded-lg text-sm font-medium hover:border-gray-400 hover:text-gray-700 transition-colors">
            + New CV
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main App ────────────────────────────────────────────────────────────────
function App() {
  const cvRef = useRef(null);
  const [activeSection, setActiveSection] = useState('profile');
  const [isExporting, setIsExporting] = useState(false);
  const [showArchives, setShowArchives] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  // Draft list & active draft id
  const [drafts, setDrafts] = useState(() => {
    const existing = loadDrafts();
    if (existing.length > 0) return existing;
    const first = createDraft('My First CV');
    saveDrafts([first]);
    return [first];
  });

  const [activeDraftId, setActiveDraftId] = useState(() => {
    const saved = loadActiveDraftId();
    const existing = loadDrafts();
    if (saved && existing.find(d => d.id === saved)) return saved;
    return existing[0]?.id || null;
  });

  const activeDraft = drafts.find(d => d.id === activeDraftId) || drafts[0];

  // Local editable state — loaded from active draft
  const [profile, setProfile] = useState(() => activeDraft?.data?.profile || DEFAULT_DATA().profile);
  const [experiences, setExperiences] = useState(() => activeDraft?.data?.experiences || []);
  const [projects, setProjects] = useState(() => activeDraft?.data?.projects || []);
  const [skills, setSkills] = useState(() => activeDraft?.data?.skills || '');

  // Switch to a different draft
  const switchDraft = useCallback((id) => {
    const draft = drafts.find(d => d.id === id);
    if (!draft) return;
    setActiveDraftId(id);
    saveActiveDraftId(id);
    setProfile(draft.data.profile);
    setExperiences(draft.data.experiences);
    setProjects(draft.data.projects);
    setSkills(draft.data.skills);
  }, [drafts]);

  // Save current state into active draft
  const saveDraft = useCallback(() => {
    const updated = drafts.map(d => d.id === activeDraftId
      ? { ...d, updatedAt: new Date().toISOString(), data: { profile, experiences, projects, skills } }
      : d
    );
    setDrafts(updated);
    saveDrafts(updated);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  }, [drafts, activeDraftId, profile, experiences, projects, skills]);

  // Create new blank CV
  const createNew = useCallback(() => {
    const draft = createDraft('Untitled CV');
    const updated = [...drafts, draft];
    setDrafts(updated);
    saveDrafts(updated);
    switchDraft(draft.id);
    // reset state explicitly since switchDraft reads from drafts which isn't updated yet
    setActiveDraftId(draft.id);
    saveActiveDraftId(draft.id);
    setProfile(DEFAULT_DATA().profile);
    setExperiences([]);
    setProjects([]);
    setSkills('');
    setShowArchives(false);
  }, [drafts, switchDraft]);

  const deleteDraft = useCallback((id) => {
    if (drafts.length === 1) return; // keep at least one
    const updated = drafts.filter(d => d.id !== id);
    setDrafts(updated);
    saveDrafts(updated);
    if (id === activeDraftId) switchDraft(updated[0].id);
  }, [drafts, activeDraftId, switchDraft]);

  const renameDraft = useCallback((id, name) => {
    const updated = drafts.map(d => d.id === id ? { ...d, name } : d);
    setDrafts(updated);
    saveDrafts(updated);
  }, [drafts]);

  // Form helpers
  const updateProfile = (f, v) => setProfile(p => ({ ...p, [f]: v }));
  const updateExperience = (id, f, v) => setExperiences(exps => exps.map(e => e.id === id ? { ...e, [f]: v } : e));
  const updateProject = (id, f, v) => setProjects(projs => projs.map(p => p.id === id ? { ...p, [f]: v } : p));
  const addExperience = () => setExperiences(exps => [...exps, { id: Date.now(), role: '', company: '', duration: '', description: '' }]);
  const addProject = () => setProjects(projs => [...projs, { id: Date.now(), title: '', description: '' }]);
  const removeExperience = (id) => setExperiences(exps => exps.filter(e => e.id !== id));
  const removeProject = (id) => setProjects(projs => projs.filter(p => p.id !== id));

  const exportPdf = async () => {
    setIsExporting(true);
    try {
      const html2pdf = (await import('html2pdf.js')).default;
      await html2pdf().set({
        margin: [10, 10, 10, 10],
        filename: `${(profile.name || 'CV').replace(/\s+/g, '_')}_CV.pdf`,
        image: { type: 'jpeg', quality: 1 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
      }).from(cvRef.current).save();
    } catch (err) { console.error(err); }
    finally { setIsExporting(false); }
  };

  const navItems = [
    { id: 'profile', label: 'Profile', icon: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></> },
    { id: 'experience', label: 'Experience', icon: <><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></> },
    { id: 'projects', label: 'Projects', icon: <><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2l.5-.5a5.4 5.4 0 0 0 1-4.64L7.86 13a5.4 5.4 0 0 0-4.64 1z"/><path d="m3.5 11.5 8-8s1-1 3-1 2.5 1 4 2.5 1 3-1 3-8 8"/></> },
    { id: 'skills', label: 'Skills', icon: <><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></> },
  ];

  const inputCls = 'w-full border border-gray-200 rounded px-3 py-2 text-sm focus:outline-none focus:border-gray-500 focus:ring-1 focus:ring-gray-300 transition-all';
  const labelCls = 'block text-xs font-medium text-gray-500 mb-1';

  return (
    <div className="h-screen bg-gray-50 text-gray-900 font-sans flex flex-col overflow-hidden">
      {/* Toast */}
      {savedToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-black text-white text-sm px-5 py-2.5 rounded-full shadow-xl z-50 animate-bounce">
          ✓ Draft saved
        </div>
      )}

      {/* Archives Modal */}
      {showArchives && (
        <ArchivesModal
          drafts={drafts}
          activeDraftId={activeDraftId}
          onSelect={switchDraft}
          onCreate={createNew}
          onDelete={deleteDraft}
          onRename={renameDraft}
          onClose={() => setShowArchives(false)}
        />
      )}

      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 shrink-0">
        <div className="flex items-center gap-10 h-full">
          <div className="font-bold text-xl tracking-tight">FolioCraft</div>
          <div className="flex gap-6 text-sm font-medium text-gray-500 h-full">
            {['Dashboard'].map(t => (
              <a key={t} href="#" className={`flex items-center h-full border-b-2 transition-colors ${t === 'Dashboard' ? 'text-black border-black' : 'border-transparent hover:text-black'}`}>{t}</a>
            ))}
            <button onClick={() => setShowArchives(true)}
              className="flex items-center h-full border-b-2 border-transparent hover:text-black transition-colors relative">
              Archives
              {drafts.length > 1 && <span className="ml-1.5 bg-black text-white text-xs rounded-full w-4 h-4 flex items-center justify-center leading-none">{drafts.length}</span>}
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Active draft name */}
          <span className="text-xs text-gray-400 font-medium hidden md:block truncate max-w-[120px]">{activeDraft?.name}</span>
          <button onClick={saveDraft}
            className="border border-gray-300 px-4 py-1.5 text-sm font-medium rounded hover:bg-gray-50 transition-colors">
            Save Draft
          </button>
          <button onClick={exportPdf} disabled={isExporting}
            className="bg-black text-white px-4 py-1.5 text-sm font-medium rounded hover:opacity-90 disabled:opacity-60 flex items-center gap-2">
            {isExporting ? <><span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>Exporting...</> : 'Print to PDF'}
          </button>
          <div className="w-8 h-8 rounded-full bg-slate-700 ml-1 shrink-0"></div>
        </div>
      </nav>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-60 bg-white border-r border-gray-200 flex flex-col shrink-0">
          <div className="p-5 flex items-center gap-3 border-b border-gray-100">
            <div className="w-9 h-9 bg-gray-100 rounded flex items-center justify-center text-gray-600">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>
            </div>
            <div>
              <div className="font-semibold text-sm truncate max-w-[110px]" title={activeDraft?.name}>{activeDraft?.name}</div>
              <div className="text-xs text-gray-400">v1.0.4</div>
            </div>
          </div>
          <nav className="flex-1 py-3">
            {navItems.map(item => (
              <button key={item.id} onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center gap-3 px-5 py-3 font-medium text-sm text-left transition-colors ${activeSection === item.id ? 'bg-gray-50 border-r-2 border-black text-black' : 'text-gray-500 hover:bg-gray-50 hover:text-black'}`}>
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{item.icon}</svg>
                {item.label}
              </button>
            ))}
          </nav>
          <div className="p-5 space-y-2">
            <button onClick={createNew} className="w-full border border-gray-200 text-gray-600 py-2 rounded text-sm font-medium hover:bg-gray-50 transition-colors">+ New CV</button>
          </div>
        </aside>

        {/* Form Area */}
        <main className="flex-1 overflow-y-auto p-10 bg-gray-50 border-r border-gray-200">
          <div className="max-w-lg mx-auto">

            {activeSection === 'profile' && (
              <section>
                <h2 className="text-lg font-semibold mb-6">Profile</h2>
                <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm space-y-4">
                  {[['name','Full Name'],['title','Job Title'],['email','Email'],['phone','Phone'],['location','Location']].map(([f, lbl]) => (
                    <div key={f}><label className={labelCls}>{lbl}</label><input className={inputCls} value={profile[f]} onChange={e => updateProfile(f, e.target.value)} /></div>
                  ))}
                  <div>
                    <label className={labelCls}>Professional Summary</label>
                    <textarea className={`${inputCls} resize-none`} rows="4" value={profile.summary} onChange={e => updateProfile('summary', e.target.value)} />
                  </div>
                </div>
              </section>
            )}

            {activeSection === 'experience' && (
              <section>
                <h2 className="text-lg font-semibold mb-6">Experience</h2>
                {experiences.map(exp => (
                  <div key={exp.id} className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm mb-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-medium text-gray-700 truncate">{exp.role || 'New Position'}</span>
                      <button onClick={() => removeExperience(exp.id)} className="text-xs text-red-400 hover:text-red-600 shrink-0 ml-2">Remove</button>
                    </div>
                    <div className="space-y-3">
                      {[['role','Role'],['company','Company'],['duration','Duration (e.g. 2021 - Present)']].map(([f, lbl]) => (
                        <div key={f}><label className={labelCls}>{lbl}</label><input className={inputCls} value={exp[f]} onChange={e => updateExperience(exp.id, f, e.target.value)} /></div>
                      ))}
                      <div>
                        <label className={labelCls}>Description</label>
                        <textarea className={`${inputCls} resize-none`} rows="4" value={exp.description} onChange={e => updateExperience(exp.id, 'description', e.target.value)} />
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={addExperience} className="text-sm font-medium text-gray-600 hover:text-black flex items-center gap-1">
                  <span className="text-lg leading-none">+</span> Add Experience
                </button>
              </section>
            )}

            {activeSection === 'projects' && (
              <section>
                <h2 className="text-lg font-semibold mb-6">Projects</h2>
                {projects.map(proj => (
                  <div key={proj.id} className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm mb-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm font-medium text-gray-700 truncate">{proj.title || 'New Project'}</span>
                      <button onClick={() => removeProject(proj.id)} className="text-xs text-red-400 hover:text-red-600 shrink-0 ml-2">Remove</button>
                    </div>
                    <div className="space-y-3">
                      <div><label className={labelCls}>Project Title</label><input className={inputCls} value={proj.title} onChange={e => updateProject(proj.id, 'title', e.target.value)} /></div>
                      <div><label className={labelCls}>Description</label><textarea className={`${inputCls} resize-none`} rows="4" value={proj.description} onChange={e => updateProject(proj.id, 'description', e.target.value)} /></div>
                    </div>
                  </div>
                ))}
                <button onClick={addProject} className="text-sm font-medium text-gray-600 hover:text-black flex items-center gap-1">
                  <span className="text-lg leading-none">+</span> Add Project
                </button>
              </section>
            )}

            {activeSection === 'skills' && (
              <section>
                <h2 className="text-lg font-semibold mb-6">Skills</h2>
                <div className="bg-white p-6 rounded-lg border border-gray-100 shadow-sm">
                  <label className={labelCls}>Skills (comma-separated)</label>
                  <textarea className={`${inputCls} resize-none`} rows="5" value={skills} onChange={e => setSkills(e.target.value)} placeholder="React, TypeScript, Node.js..." />
                  <p className="text-xs text-gray-400 mt-2">💡 Tip: Plain keywords are best for ATS compatibility.</p>
                </div>
              </section>
            )}

          </div>
        </main>

        {/* Live Preview */}
        <aside className="w-[520px] bg-white overflow-y-auto relative shrink-0 flex flex-col">
          <div className="flex justify-between items-center px-8 pt-6 pb-4 border-b border-gray-100 shrink-0">
            <span className="text-xs tracking-widest font-semibold text-gray-400">LIVE PREVIEW</span>
            <div className="flex gap-1">{[0,1,2].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-gray-300"/>)}</div>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-6">
            <CvPreview ref={cvRef} profile={profile} experiences={experiences} projects={projects} skills={skills} />
          </div>
          <div className="p-6 border-t border-gray-100 shrink-0">
            <button onClick={exportPdf} disabled={isExporting}
              className="w-full bg-black text-white py-3 rounded-lg font-medium hover:-translate-y-0.5 transition-all disabled:opacity-60 flex items-center justify-center gap-2 shadow-lg">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
              {isExporting ? 'Exporting PDF...' : 'Export as PDF (ATS-Friendly)'}
            </button>
            <p className="text-center text-xs text-gray-400 mt-2">Plain text — readable by all ATS systems</p>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default App;
