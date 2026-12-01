import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMe, signOut } from '../services/auth';
import * as projectService from '../services/projectService';
import * as recordService from '../services/recordService';
import wsService from '../services/websocketService';
import ThemeToggle from '../components/ThemeToggle';
import { 
  Globe, LogOut, TrendingUp, TrendingDown, 
  Plus, Lock, KeyRound, Wrench,
  CheckCircle, AlertCircle, X, 
  Clock, Pencil, Upload, RefreshCw, Trash2, Paperclip, 
  ChevronLeft, Briefcase, DollarSign, Search, ArrowRight,
  ArrowUpRight, ArrowDownLeft
} from 'lucide-react';

/* ───── COMPONENTS ───── */

const StatCard = ({ title, value, icon: Icon, colorClass, tintClass }) => (
  <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-6 rounded-3xl flex items-center gap-5 transition-all hover:border-[var(--accent-green)]/30 group shadow-lg">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tintClass} group-hover:scale-110 transition-transform shrink-0`}>
      <Icon className={`w-6 h-6 ${colorClass}`} />
    </div>
    <div>
      <p className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-black text-[var(--text-primary)]">{value}</p>
    </div>
  </div>
);

const Modal = ({ isOpen, onClose, title, icon: Icon, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--modal-overlay)] backdrop-blur-sm" onClick={onClose} />
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] w-full max-w-lg rounded-3xl relative z-10 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)]">
          <div className="flex items-center gap-3">
            {Icon && <Icon className="w-5 h-5 text-[var(--accent-green)]" />}
            <h3 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const Toast = ({ message, type, isVisible, onClose }) => {
  useEffect(() => {
    if (isVisible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onClose]);

  const Icon = type === 'error' ? AlertCircle : CheckCircle;
  const color = type === 'error' ? 'text-red-400' : 'text-[var(--accent-green)]';

  return (
    <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] transition-all duration-500 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-2xl rounded-full px-6 py-3 flex items-center gap-3">
        <Icon className={`w-5 h-5 ${color}`} />
        <span className="text-[var(--text-primary)] text-sm font-medium">{message}</span>
      </div>
    </div>
  );
};

/* ───── MAIN COMPONENT ───── */

export default function WorkerDashboard() {
  const [projects, setProjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('incoming'); 
  const [showAddModal, setShowAddModal] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(null); 
  const [accessCode, setAccessCode] = useState('');
  const [modalError, setModalError] = useState('');
  const [toast, setToast] = useState({ message: '', isVisible: false, type: 'success' });
  const [currentTime, setCurrentTime] = useState(Date.now());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  // Form State
  const [newRecordData, setNewRecordData] = useState({ 
    item_name: '', 
    amount: '', 
    notes: '', 
    date: new Date().toISOString().split('T')[0],
    receipt_file: null 
  });

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await projectService.getProjects();
      setProjects(res.data);
    } catch (err) {
      triggerToast('Failed to load projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecords = async (projectId) => {
    try {
      const res = await recordService.getRecords(projectId);
      setRecords(res.data);
    } catch (err) {
      triggerToast('Failed to load your records', 'error');
    }
  };

  useEffect(() => {
    getMe().then(setUser).catch(() => navigate('/signin'));
    fetchProjects();
  }, [navigate]);

  // WebSocket Integration
  useEffect(() => {
    if (selectedProject && user) {
      const handlers = {
        onNewRecord: (record) => {
          if (record.user_id === user.id || record.added_by === user.id || record.project_id === selectedProject.id) {
            setRecords(prev => {
              if (prev.some(r => r.id === record.id)) return prev;
              return [record, ...prev];
            });
            projectService.getProject(selectedProject.id).then(res => {
              setSelectedProject(prev => ({ ...prev, ...res.data }));
            });
          }
        },
        onRecordUpdated: (record) => {
          setRecords(prev => prev.map(r => r.id === record.id ? record : r));
          projectService.getProject(selectedProject.id).then(res => {
            setSelectedProject(prev => ({ ...prev, ...res.data }));
          });
        },
        onRecordDeleted: (recordId) => {
          setRecords(prev => prev.filter(r => r.id !== recordId));
          projectService.getProject(selectedProject.id).then(res => {
            setSelectedProject(prev => ({ ...prev, ...res.data }));
          });
        },
        onProjectStatusChanged: (status) => {
          setSelectedProject(prev => ({ ...prev, status }));
          triggerToast(`Project status is now ${status.toUpperCase()}`);
        }
      };

      wsService.connect(selectedProject.id, localStorage.getItem('access_token'), handlers);
      return () => wsService.disconnect();
    }
  }, [selectedProject?.id, user?.id]);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  const triggerToast = (message, type = 'success') => {
    setToast({ message, type, isVisible: true });
  };

  const handleJoinProject = async () => {
    if (!accessCode) {
      setModalError('Please enter an access code');
      return;
    }
    try {
      setIsSubmitting(true);
      setModalError('');
      await projectService.joinProject(accessCode);
      triggerToast('Successfully joined workspace');
      setAccessCode('');
      setIsJoinModalOpen(false);
      fetchProjects();
    } catch (err) {
      setModalError(err.response?.data?.detail || 'Invalid code or access restricted');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddRecord = async () => {
    if (!newRecordData.item_name || !newRecordData.amount || parseFloat(newRecordData.amount) <= 0) {
      triggerToast('Valid name and positive amount required', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      let receipt_url = isEditing ? records.find(r => r.id === isEditing)?.receipt_url : null;

      if (newRecordData.receipt_file) {
        const upRes = await recordService.uploadReceipt(newRecordData.receipt_file);
        receipt_url = upRes.data.receipt_url || upRes.data.url;
      }

      const payload = {
        item_name: newRecordData.item_name,
        amount: parseFloat(newRecordData.amount),
        notes: newRecordData.notes,
        date: newRecordData.date || new Date().toISOString().split('T')[0],
        type: activeTab,
        receipt_url
      };

      if (isEditing) {
        await recordService.updateRecord(selectedProject.id, isEditing, payload);
        triggerToast('Record updated!');
      } else {
        await recordService.createRecord(selectedProject.id, payload);
        triggerToast('Record submitted!');
      }

      setShowAddModal(false);
      setIsEditing(null);
      setNewRecordData({ item_name: '', amount: '', notes: '', date: new Date().toISOString().split('T')[0], receipt_file: null });
      fetchRecords(selectedProject.id);
      const pRes = await projectService.getProject(selectedProject.id);
      setSelectedProject(pRes.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errMsg = Array.isArray(detail) ? detail[0]?.msg : (detail || 'Operation failed');
      triggerToast(errMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteRecord = async (recordId) => {
    if (!window.confirm('Delete this record?')) return;
    try {
      await recordService.deleteRecord(selectedProject.id, recordId);
      triggerToast('Record deleted');
      fetchRecords(selectedProject.id);
      const pRes = await projectService.getProject(selectedProject.id);
      setSelectedProject(pRes.data);
    } catch (err) {
      triggerToast('Failed to delete record', 'error');
    }
  };

  const openEdit = (record) => {
    setIsEditing(record.id);
    setActiveTab(record.type);
    setNewRecordData({
      item_name: record.item_name,
      amount: record.amount.toString(),
      notes: record.notes || '',
      date: record.date || new Date().toISOString().split('T')[0],
      receipt_file: null
    });
    setShowAddModal(true);
  };

  const handleSignOut = () => {
    signOut();
    navigate('/signin');
  };

  const getCountdown = (timestamp) => {
    if (!timestamp) return null;
    const expiresAt = new Date(timestamp).getTime() + (24 * 60 * 60 * 1000);
    const remaining = expiresAt - currentTime;
    if (remaining <= 0) return null;
    
    const hours = Math.floor(remaining / (60 * 60 * 1000));
    const minutes = Math.floor((remaining % (60 * 60 * 1000)) / (60 * 1000));
    return `EDITABLE FOR ${hours}H ${minutes}MIN MORE`;
  };

  const totals = projects.reduce((acc, p) => ({
    projects: acc.projects + 1
  }), { projects: 0 });

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openProject = async (project) => {
    setSelectedProject(project);
    try {
      setLoading(true);
      const res = await projectService.getProject(project.id);
      setSelectedProject(res.data);
      await fetchRecords(project.id);
    } catch (err) {
      triggerToast('Failed to load project details', 'error');
    } finally {
      setLoading(false);
    }
    window.scrollTo(0, 0);
  };

  if (loading && !selectedProject && projects.length === 0) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center">
        <RefreshCw className="w-12 h-12 text-[var(--accent-green)] animate-spin mb-6" />
        <p className="text-[var(--text-secondary)] font-bold tracking-widest uppercase text-xs animate-pulse">Initializing Portal...</p>
      </div>
    );
  }

  const filteredRecords = records.filter(r => r.type === activeTab);

  return (
    <div className="min-h-screen bg-background text-[var(--text-primary)] font-inter pb-20">
      
      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 bg-[var(--nav-bg)] backdrop-blur-md sticky top-0 z-50 border-b border-[var(--border-color)]">
        <Link to="/" className="flex items-center group">
          <img src="/src/assets/logo.svg" alt="FinanceTracker" className="h-9 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all text-sm font-medium">
            <Globe className="w-4 h-4" />
            <span>EN</span>
          </button>
          <ThemeToggle />
          <div className="flex items-center gap-3 pl-6 border-l border-[var(--border-color)]">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-[var(--text-primary)]">{user?.full_name || 'Worker'}</p>
              <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">WORKER PORTAL</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[var(--accent-green)] text-[#0a0a0f] flex items-center justify-center font-bold text-sm shadow-lg shadow-[var(--accent-green)]/20">
              {user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'W'}
            </div>
            <button 
              onClick={handleSignOut} 
              className="p-2 hover:bg-red-500/10 rounded-xl text-red-400 transition-all ml-2" 
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10">
        
        {!selectedProject ? (
          /* SCREEN 1 — PROJECTS LIST */
          <div className="animate-in fade-in duration-500 space-y-10">
            
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Joined Workspaces" value={totals.projects} icon={Briefcase} colorClass="text-[var(--accent-blue)]" tintClass="bg-[var(--accent-blue-bg)]" />
            </div>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-6 flex-1">
                <h2 className="text-3xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>My Workspaces</h2>
                <div className="relative flex-1 max-w-md hidden sm:block">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  <input 
                    type="text" 
                    placeholder="Search workspaces..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[var(--accent-green)]/50 transition-all text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-color)]">
                  {['all', 'active', 'locked'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${statusFilter === status ? 'bg-white/10 text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setIsJoinModalOpen(true)}
                  className="bg-[var(--accent-green)] text-background px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-[var(--accent-green)]/20 hover:scale-[1.03] transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Join Workspace
                </button>
              </div>
            </div>

            {/* Projects Grid */}
            {filteredProjects.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredProjects.map(project => (
                  <div 
                    key={project.id} 
                    onClick={() => openProject(project)}
                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-[32px] hover:border-[var(--accent-green)]/30 cursor-pointer transition-all group relative overflow-hidden shadow-lg"
                  >
                    <div className="flex justify-between items-start mb-6">
                      <h3 className="text-2xl font-bold group-hover:text-[var(--accent-green)] transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>{project.name}</h3>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${project.status === 'active' ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)] border-[var(--accent-green)]/20' : 'bg-[var(--accent-orange-bg)] text-[var(--accent-orange)] border-[var(--accent-orange)]/20'}`}>
                        {project.status === 'active' ? '● ACTIVE' : '🔒 LOCKED'}
                      </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-6 mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400 shrink-0">
                          <TrendingUp className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">Incoming</p>
                          <p className="text-lg font-bold text-[var(--text-primary)]">${(project.total_incoming || 0).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[var(--accent-orange-bg)] flex items-center justify-center text-[var(--accent-orange)] shrink-0">
                          <TrendingDown className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-[10px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">Outgoing</p>
                          <p className="text-lg font-bold text-[var(--text-primary)]">${(project.total_outgoing || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                      <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                        <Briefcase className="w-4 h-4" />
                        <span className="text-xs font-semibold">{project.member_count || 0} Members</span>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[var(--accent-green)]/10 transition-colors">
                        <ArrowRight className="w-4 h-4 text-[var(--text-secondary)] group-hover:text-[var(--accent-green)] transition-colors" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-[var(--text-secondary)] font-bold uppercase tracking-widest text-sm mb-6">You haven't joined any workspaces yet</p>
                <button 
                  onClick={() => setIsJoinModalOpen(true)}
                  className="bg-[var(--accent-green)] text-background px-10 py-4 rounded-2xl font-black text-sm shadow-xl shadow-[var(--accent-green)]/20 hover:scale-[1.03] transition-all"
                >
                  Join a Workspace
                </button>
              </div>
            )}
          </div>
        ) : (
          /* SCREEN 2 — PROJECT DETAIL */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-10">
            
            {/* Header */}
            <div>
              <button 
                onClick={() => setSelectedProject(null)}
                className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all mb-6 text-sm font-semibold"
              >
                <ChevronLeft className="w-4 h-4" />
                Back to Workspaces
              </button>
              <div className="flex items-center gap-4">
                <h1 className="text-4xl md:text-5xl font-black tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                  {selectedProject.name}
                </h1>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${selectedProject.status === 'active' ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)] border-[var(--accent-green)]/20' : 'bg-[var(--accent-orange-bg)] text-[var(--accent-orange)] border-[var(--accent-orange)]/20'}`}>
                  {selectedProject.status === 'active' ? '● ACTIVE' : '🔒 LOCKED'}
                </span>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-[var(--bg-secondary)] border-l-4 border-[var(--accent-green)] border-y border-r border-[var(--border-color)] p-6 rounded-2xl flex items-center gap-5 shadow-lg">
               <div className="w-12 h-12 rounded-xl bg-[var(--accent-orange-bg)] flex items-center justify-center text-[var(--accent-orange)] shrink-0">
                  <Wrench className="w-6 h-6" />
               </div>
               <div>
                  <p className="text-lg font-bold text-[var(--text-primary)] mb-0.5" style={{ fontFamily: 'Syne, sans-serif' }}>Worker View</p>
                  <p className="text-[var(--text-secondary)] text-sm font-medium">You can add records and edit entries within a 24-hour window.</p>
               </div>
            </div>

            {/* Action Cards / Locked Banner */}
            {selectedProject.status === 'active' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div 
                  onClick={() => { setActiveTab('incoming'); setShowAddModal(true); }}
                  className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-[32px] group hover:border-[var(--accent-green)]/40 cursor-pointer transition-all relative overflow-hidden shadow-lg"
                >
                  <div className="flex items-center gap-6 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-400 group-hover:scale-110 transition-transform shrink-0">
                      <TrendingUp className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-[var(--accent-green)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>+ Add Incoming</h3>
                      <p className="text-[var(--text-secondary)] text-sm font-medium">Record money received</p>
                    </div>
                  </div>
                </div>

                <div 
                  onClick={() => { setActiveTab('outgoing'); setShowAddModal(true); }}
                  className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-[32px] group hover:border-[var(--accent-orange)]/40 cursor-pointer transition-all relative overflow-hidden shadow-lg"
                >
                  <div className="flex items-center gap-6 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-[var(--accent-orange-bg)] flex items-center justify-center text-[var(--accent-orange)] group-hover:scale-110 transition-transform shrink-0">
                      <TrendingDown className="w-8 h-8" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-[var(--accent-orange)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>+ Add Outgoing</h3>
                      <p className="text-[var(--text-secondary)] text-sm font-medium">Record money spent</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[var(--accent-orange-bg)] border border-[var(--accent-orange)]/20 p-6 rounded-2xl flex items-center gap-5 shadow-lg">
                <div className="w-12 h-12 rounded-xl bg-[var(--accent-orange-bg)] flex items-center justify-center text-[var(--accent-orange)] shrink-0">
                  <Lock className="w-6 h-6" />
                </div>
                <p className="text-lg font-bold text-[var(--accent-orange)]" style={{ fontFamily: 'Syne, sans-serif' }}>🔒 This project is locked. You cannot add new records.</p>
              </div>
            )}

            {/* Records Section */}
            <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] overflow-hidden shadow-2xl">
              <div className="flex border-b border-[var(--border-color)]">
                <button 
                  onClick={() => setActiveTab('incoming')}
                  className={`flex-1 py-6 text-xs font-black uppercase tracking-[0.2em] relative transition-all ${activeTab === 'incoming' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                >
                  Incoming Records
                  {activeTab === 'incoming' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-[var(--accent-green)] rounded-t-full" />}
                </button>
                <button 
                  onClick={() => setActiveTab('outgoing')}
                  className={`flex-1 py-6 text-xs font-black uppercase tracking-[0.2em] relative transition-all ${activeTab === 'outgoing' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                >
                  Outgoing Records
                  {activeTab === 'outgoing' && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/2 h-1 bg-[var(--accent-orange)] rounded-t-full" />}
                </button>
              </div>

              <div className="p-8 space-y-4 min-h-[300px]">
                {filteredRecords.length > 0 ? (
                  filteredRecords.map((record) => {
                    const countdown = getCountdown(record.added_at || record.created_at);
                    const isEditable = countdown && selectedProject.status === 'active';
                    
                    return (
                      <div key={record.id} className="bg-[var(--bg-primary)] border border-[var(--border-color)] p-6 rounded-2xl flex items-center justify-between group hover:border-white/10 transition-all shadow-md">
                        <div className="flex items-center gap-5">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${record.type === 'incoming' ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)]' : 'bg-[var(--accent-orange-bg)] text-[var(--accent-orange)]'}`}>
                            {record.type === 'incoming' ? <ArrowUpRight className="w-6 h-6" /> : <ArrowDownLeft className="w-6 h-6" />}
                          </div>
                          <div>
                            <p className="text-lg font-bold text-[var(--text-primary)] mb-1 tracking-tight">{record.item_name}</p>
                            <p className="text-[var(--text-secondary)] text-sm mb-2">{record.notes || 'No description'}</p>
                            {countdown ? (
                              <p className="text-[var(--accent-green)] text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                                <Clock className="w-3 h-3" />
                                {countdown}
                              </p>
                            ) : (
                              <span className="bg-white/5 text-[var(--text-secondary)] text-[9px] font-black px-2.5 py-1 rounded uppercase tracking-widest border border-[var(--border-color)]">Submitted</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-6">
                          <p className={`text-2xl font-black ${record.type === 'incoming' ? 'text-[var(--accent-green)]' : 'text-[var(--accent-orange)]'}`}>
                            {record.type === 'incoming' ? '+' : '-'}${record.amount.toLocaleString()}
                          </p>
                          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            {isEditable && (
                              <>
                                <button onClick={() => openEdit(record)} className="p-2.5 bg-white/5 hover:bg-[var(--accent-green-bg)] rounded-xl text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-all" title="Edit Record">
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button onClick={() => handleDeleteRecord(record.id)} className="p-2.5 bg-white/5 hover:bg-red-500/10 rounded-xl text-[var(--text-secondary)] hover:text-red-400 transition-all" title="Delete Record">
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                            {record.receipt_url && (
                              <a href={record.receipt_url} target="_blank" rel="noopener noreferrer" className="p-2.5 bg-white/5 hover:bg-blue-500/10 rounded-xl text-[var(--text-secondary)] hover:text-blue-400 transition-all" title="View Receipt">
                                <Paperclip className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 opacity-40">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6">
                      <Briefcase className="w-10 h-10 text-[var(--text-secondary)]" />
                    </div>
                    <p className="text-[var(--text-secondary)] font-black text-xs uppercase tracking-widest">No records yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODALS */}
      <Modal 
        isOpen={showAddModal} 
        onClose={() => { setShowAddModal(false); setIsEditing(null); }} 
        title={isEditing ? (activeTab === 'incoming' ? 'Edit Incoming Record' : 'Edit Outgoing Record') : (activeTab === 'incoming' ? '+ Add Incoming Record' : '+ Add Outgoing Record')}
        icon={isEditing ? Pencil : Plus}
      >
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Item Name</label>
            <input 
              type="text" 
              placeholder="e.g. Concrete mix, Monthly Salary..."
              value={newRecordData.item_name}
              onChange={(e) => setNewRecordData({ ...newRecordData, item_name: e.target.value })}
              className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/40 transition-all font-medium" 
            />
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Amount ($)</label>
              <input 
                type="number" 
                placeholder="0.00"
                value={newRecordData.amount}
                onChange={(e) => setNewRecordData({ ...newRecordData, amount: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/40 transition-all font-bold text-lg" 
              />
            </div>
            <div>
              <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Upload Receipt</label>
              <label className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 flex items-center justify-center gap-2 cursor-pointer hover:bg-white/5 transition-all text-[var(--text-secondary)] hover:text-white">
                <Upload className="w-4 h-4" />
                <span className="text-xs font-bold truncate max-w-[120px]">{newRecordData.receipt_file ? newRecordData.receipt_file.name : 'Upload'}</span>
                <input 
                  type="file" 
                  className="hidden" 
                  onChange={(e) => setNewRecordData({ ...newRecordData, receipt_file: e.target.files[0] })}
                />
              </label>
            </div>
          </div>
          <div className="opacity-50 pointer-events-none">
            <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Date (Today)</label>
            <input 
              type="text" 
              disabled 
              value={new Date().toLocaleDateString()}
              className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-secondary)] outline-none font-medium" 
            />
          </div>
          <div>
            <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Notes</label>
            <textarea 
              rows="3"
              placeholder="Any extra details..."
              value={newRecordData.notes}
              onChange={(e) => setNewRecordData({ ...newRecordData, notes: e.target.value })}
              className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/40 transition-all font-medium resize-none"
            />
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => { setShowAddModal(false); setIsEditing(null); }}
              className="flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-[var(--text-secondary)] hover:text-[var(--text-primary)] bg-white/5 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleAddRecord}
              disabled={isSubmitting}
              className={`flex-[2] py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-xl flex items-center justify-center gap-3 ${activeTab === 'incoming' ? 'bg-[var(--accent-green)] text-[#0a0a0f] shadow-[var(--accent-green)]/20 hover:bg-[var(--accent-green)]/90' : 'bg-[var(--accent-orange)] text-[#0a0a0f] shadow-[var(--accent-orange)]/20 hover:bg-[var(--accent-orange)]/90'}`}
            >
              {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
              {isEditing ? 'Save Changes' : `Save Record`}
            </button>
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isJoinModalOpen} 
        onClose={() => setIsJoinModalOpen(false)} 
        title="Join a Workspace" 
        icon={Lock}
      >
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] mb-3">Enter access code from your manager</label>
            <div className="relative group">
              <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] group-focus-within:text-[var(--accent-green)] transition-all" />
              <input 
                type="text" 
                placeholder="e.g. WRK-4821" 
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 pl-14 pr-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/40 transition-all font-mono tracking-widest" 
              />
            </div>
          </div>
          {modalError && (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/20">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-xs text-red-400 font-bold">{modalError}</p>
            </div>
          )}
          <button 
            onClick={handleJoinProject}
            disabled={isSubmitting}
            className="w-full bg-[var(--accent-green)] text-[#0a0a0f] py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-[var(--accent-green)]/20 disabled:opacity-50"
          >
            {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Plus className="w-5 h-5" />}
            Join Workspace
          </button>
        </div>
      </Modal>

      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={() => setToast({ ...toast, isVisible: false })} />
      
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    </div>
  );
}
