import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getMe, signOut } from '../services/auth';
import * as projectService from '../services/projectService';
import * as recordService from '../services/recordService';
import wsService from '../services/websocketService';
import ThemeToggle from '../components/ThemeToggle';
import { 
  Globe, LogOut, Briefcase, TrendingUp, TrendingDown, DollarSign, 
  Plus, Search, Lock, KeyRound, Eye, ClipboardList, 
  FileText, Download, Printer, ChevronLeft, LogIn,
  CheckCircle, AlertCircle, X, FolderOpen, Paperclip,
  Clock, Info, RefreshCw, Layers
} from 'lucide-react';

/* ───── COMPONENTS ───── */

const StatCard = ({ title, value, icon: Icon, colorClass, tintClass }) => (
  <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-6 rounded-3xl flex items-center gap-5 group hover:border-[var(--accent-green)]/30 transition-all">
    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${tintClass}`}>
      <Icon className={`w-6 h-6 ${colorClass}`} />
    </div>
    <div>
      <p className="text-[var(--text-secondary)] text-xs font-semibold uppercase tracking-widest mb-1">{title}</p>
      <p className="text-2xl font-bold text-[var(--text-primary)]">{value}</p>
    </div>
  </div>
);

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

export default function ClientDashboard() {
  const [projects, setProjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeTab, setActiveTab] = useState('incoming'); 
  const activeTabRef = useRef(activeTab);
  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [modalError, setModalError] = useState('');
  const [initialLastVisit, setInitialLastVisit] = useState(null);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', isVisible: false, type: 'success' });
  const [currentView, setCurrentView] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const navigate = useNavigate();

  const totals = projects.reduce((acc, p) => ({
    projects: acc.projects + 1,
    incoming: acc.incoming + (p.total_incoming || 0),
    outgoing: acc.outgoing + (p.total_outgoing || 0),
    net: acc.net + (p.net_balance || 0)
  }), { projects: 0, incoming: 0, outgoing: 0, net: 0 });

  const filteredProjects = projects.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const openProject = (project) => {
    setSelectedProject(project);
    setCurrentView('project');
  };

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

  const fetchRecords = async (projectId, type) => {
    try {
      const res = await recordService.getRecords(projectId, { type });
      setRecords(res.data);
    } catch (err) {
      triggerToast('Failed to load records', 'error');
    }
  };

  useEffect(() => {
    getMe().then(setUser).catch(() => navigate('/signin'));
    fetchProjects();
  }, [navigate]);

  useEffect(() => {
    if (selectedProject) {
      const key = `client_last_visit_${selectedProject.id}`;
      const lastVisit = localStorage.getItem(key);
      setInitialLastVisit(lastVisit ? parseInt(lastVisit) : 0);
      
      fetchRecords(selectedProject.id, activeTab);

      const timer = setTimeout(() => {
        localStorage.setItem(key, Date.now().toString());
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [selectedProject?.id, activeTab]);

  // WebSocket Integration — connect once per project, use refs for current tab
  useEffect(() => {
    if (selectedProject) {
      const projectId = selectedProject.id;

      const updateProjectTotals = () => {
        projectService.getProject(projectId, { t: Date.now() }).then(res => {
          setSelectedProject(prev => prev ? { ...prev, ...res.data } : prev);
          setProjects(prevProjects => prevProjects.map(p => p.id === res.data.id ? { ...p, ...res.data } : p));
        });
        // Also refresh the current tab's records so the table is in sync
        const currentTab = activeTabRef.current;
        if (currentTab === 'incoming' || currentTab === 'outgoing') {
          fetchRecords(projectId, currentTab);
        }
      };

      const handlers = {
        onNewRecord: (record) => {
          const currentTab = activeTabRef.current;
          if (record.type === currentTab) {
            setRecords(prev => {
              if (prev.some(r => r.id === record.id)) return prev;
              return [record, ...prev];
            });
          }
          updateProjectTotals();
        },
        onRecordUpdated: (record) => {
          const currentTab = activeTabRef.current;
          setRecords(prev => {
            const exists = prev.some(r => r.id === record.id);
            if (record.type === currentTab) {
              if (exists) return prev.map(r => r.id === record.id ? record : r);
              return [record, ...prev];
            } else {
              if (exists) return prev.filter(r => r.id !== record.id);
              return prev;
            }
          });
          updateProjectTotals();
        },
        onRecordDeleted: (recordId) => {
          setRecords(prev => prev.filter(r => r.id !== recordId));
          updateProjectTotals();
        },
        onProjectStatusChanged: (status) => {
          setSelectedProject(prev => prev ? { ...prev, status } : prev);
          triggerToast(`Notice: Project status is now ${status}`);
        }
      };

      wsService.connect(projectId, localStorage.getItem('access_token'), handlers);
      return () => wsService.disconnect();
    }
  }, [selectedProject?.id]);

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
      triggerToast('Successfully joined project');
      setAccessCode('');
      setIsJoinModalOpen(false);
      fetchProjects();
    } catch (err) {
      setModalError(err.response?.data?.detail || 'Invalid code or project is locked');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignOut = () => {
    signOut();
    navigate('/signin');
  };

  const JoinProjectModal = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--modal-overlay)] backdrop-blur-sm" onClick={() => setIsJoinModalOpen(false)} />
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] w-full max-w-md rounded-3xl relative z-10 shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)]">
          <h3 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>Join a Project</h3>
          <button onClick={() => setIsJoinModalOpen(false)} className="p-2 hover:bg-white/5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-8 space-y-6">
          <p className="text-[var(--text-secondary)] text-sm">Enter the access code given by your manager to start tracking financial records.</p>
          <div className="space-y-4">
            <div className="relative group">
              <KeyRound className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-[var(--text-secondary)] group-focus-within:text-[var(--accent-green)] transition-all" />
              <input 
                type="text" 
                placeholder="e.g. CLI-4821" 
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 pl-14 pr-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/40 transition-all font-mono tracking-widest" 
              />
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
              className="w-full bg-[var(--accent-green)] text-background py-4 rounded-2xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-[var(--accent-green)]/20 disabled:opacity-50"
            >
              {isSubmitting ? <RefreshCw className="w-5 h-5 animate-spin" /> : <LogIn className="w-5 h-5" />}
              Join Project
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <RefreshCw className="w-10 h-10 text-[var(--accent-green)] animate-spin mb-4" />
        <p className="text-[var(--text-secondary)] font-medium animate-pulse">Syncing financial data...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-[var(--text-primary)] font-inter pb-20">
      
      {/* NAVBAR */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 bg-[var(--nav-bg)] backdrop-blur-md sticky top-0 z-50 border-b border-[var(--border-color)]">
        <Link to="/" className="flex items-center group">
          <img src="/src/assets/logo.svg" alt="Finance Tracker" className="h-9 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>
        <div className="flex items-center gap-6">
          <ThemeToggle />
          <div className="flex items-center gap-3 pl-6 border-l border-[var(--border-color)]">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-[var(--text-primary)]">{user?.full_name}</p>
              <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{user?.role}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold text-sm shadow-lg shadow-blue-500/20">
              {user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase()}
            </div>
            <button 
              onClick={handleSignOut} 
              className="p-2 hover:bg-red-500/10 rounded-xl text-red-400 transition-all ml-2" 
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-10 py-10 space-y-10">
        
        {currentView === 'home' ? (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              <StatCard title="Joined Projects" value={totals.projects} icon={Briefcase} colorClass="text-[var(--accent-blue)]" tintClass="bg-[var(--accent-blue-bg)]" />
              <StatCard title="Total Incoming" value={`$${totals.incoming.toLocaleString()}`} icon={TrendingUp} colorClass="text-green-400" tintClass="bg-green-400/10" />
              <StatCard title="Total Outgoing" value={`$${totals.outgoing.toLocaleString()}`} icon={TrendingDown} colorClass="text-orange-400" tintClass="bg-orange-400/10" />
              <StatCard title="Net Balance" value={`$${totals.net.toLocaleString()}`} icon={DollarSign} colorClass="text-[var(--accent-green)]" tintClass="bg-[var(--accent-green-bg)]" />
            </div>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div className="flex items-center gap-4 flex-1 max-w-2xl">
                <h2 className="text-3xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>My Projects</h2>
                <div className="relative flex-1 hidden sm:block">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                  <input 
                    type="text" 
                    placeholder="Search projects..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3 pl-11 pr-4 text-sm outline-none focus:border-[var(--accent-green)]/50 focus:ring-1 focus:ring-[var(--accent-green)]/20 transition-all text-[var(--text-primary)]"
                  />
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex bg-[var(--bg-secondary)] p-1 rounded-xl border border-[var(--border-color)]">
                  {['all', 'active', 'locked'].map(status => (
                    <button 
                      key={status}
                      onClick={() => setStatusFilter(status)}
                      className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${statusFilter === status ? 'bg-white/10 text-[var(--text-primary)] shadow-sm' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setIsJoinModalOpen(true)}
                  className="bg-[var(--accent-green)] text-background px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-[var(--accent-green)]/20 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Join Project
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
                    className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-[32px] hover:border-[var(--accent-green)]/30 hover:shadow-[0_0_40px_rgba(26,255,156,0.03)] cursor-pointer transition-all group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-8">
                      {project.status === 'active' ? (
                        <span className="flex items-center gap-2 bg-green-400/10 text-green-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-green-400/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                          Active
                        </span>
                      ) : (
                        <span className="flex items-center gap-2 bg-orange-400/10 text-orange-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-orange-400/20">
                          <Lock className="w-3 h-3" />
                          Locked
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold mb-3 group-hover:text-[var(--accent-green)] transition-colors" style={{ fontFamily: 'Syne, sans-serif' }}>{project.name}</h3>
                    <p className="text-[var(--text-secondary)] text-sm mb-8 line-clamp-2 max-w-md">{project.description}</p>
                    
                    <div className="flex items-center gap-8 mb-8">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-green-400/10 flex items-center justify-center">
                          <TrendingUp className="w-5 h-5 text-green-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">Incoming</p>
                          <p className="text-lg font-bold text-[var(--text-primary)]">${(project.total_incoming || 0).toLocaleString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-orange-400/10 flex items-center justify-center">
                          <TrendingDown className="w-5 h-5 text-orange-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-[var(--text-secondary)] uppercase font-bold tracking-widest">Outgoing</p>
                          <p className="text-lg font-bold text-[var(--text-primary)]">${(project.total_outgoing || 0).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-6 border-t border-[var(--border-color)]">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                          <Briefcase className="w-4 h-4" />
                          <span className="text-xs font-semibold">{project.member_count || 0} Members</span>
                        </div>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-[var(--accent-green)]/10 transition-colors">
                        <ChevronLeft className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent-green)] rotate-180 transition-colors" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State */
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8">
                  <Briefcase className="w-10 h-10 text-[var(--text-muted)]" />
                </div>
                <h3 className="text-2xl font-bold mb-2">No projects found</h3>
                <p className="text-[var(--text-secondary)] mb-8 max-w-sm">Join a project using an access code from your manager.</p>
                <button 
                  onClick={() => setIsJoinModalOpen(true)}
                  className="bg-[var(--accent-green)] text-background px-8 py-4 rounded-2xl font-bold shadow-lg shadow-[var(--accent-green)]/20 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Join a Project
                </button>
              </div>
            )}
          </>
        ) : (
          /* PROJECT DETAIL VIEW */
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <button 
                  onClick={() => setCurrentView('home')}
                  className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all mb-4 text-sm font-semibold"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Back to Projects
                </button>
                <div className="flex items-center gap-4">
                  <h1 className="text-4xl md:text-5xl font-black tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>
                    {selectedProject?.name}
                  </h1>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${selectedProject?.status === 'active' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}`}>
                    {selectedProject?.status === 'active' ? <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> : <Lock className="w-3 h-3" />}
                    {selectedProject?.status}
                  </span>
                </div>
              </div>
            </div>

            {/* Info Banner */}
            <div className="bg-[var(--bg-secondary)] border border-[var(--accent-blue)] p-6 rounded-2xl flex items-center gap-5 shadow-lg mb-8">
              <div className="w-12 h-12 rounded-xl bg-[var(--accent-blue-bg)] flex items-center justify-center text-[var(--accent-blue)] shrink-0">
                <Eye className="w-6 h-6" />
              </div>
              <div>
                <p className="text-lg font-bold text-[var(--text-primary)] mb-0.5" style={{ fontFamily: "Syne, sans-serif" }}>Client View</p>
                <p className="text-[var(--text-secondary)] text-sm font-medium">You have read-only access. You can view all financial records and receipts.</p>
              </div>
            </div>

            {/* Locked Banner */}
            {selectedProject?.status === 'locked' && (
              <div className="bg-orange-500/10 border border-orange-500/20 p-6 rounded-[32px] flex items-center gap-6 mb-8">
                <div className="w-14 h-14 rounded-2xl bg-orange-500/20 flex items-center justify-center text-orange-400 shrink-0 shadow-lg">
                  <Lock className="w-7 h-7" />
                </div>
                <div>
                  <p className="text-xl font-bold text-[var(--text-primary)] mb-1" style={{ fontFamily: 'Syne, sans-serif' }}>Project Locked</p>
                  <p className="text-orange-300/80 font-medium leading-relaxed">This project is currently locked by the manager. Access to financial records is restricted until the project is unlocked.</p>
                </div>
              </div>
            )}

            {selectedProject?.status !== 'locked' && (
              <>
                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                  <StatCard 
                    title="Total Incoming" 
                    value={`$${(selectedProject.total_incoming || 0).toLocaleString()}`} 
                    icon={TrendingUp} 
                    colorClass="text-green-400" 
                    tintClass="bg-green-400/10" 
                  />
                  <StatCard 
                    title="Total Outgoing" 
                    value={`$${(selectedProject.total_outgoing || 0).toLocaleString()}`} 
                    icon={TrendingDown} 
                    colorClass="text-orange-400" 
                    tintClass="bg-orange-400/10" 
                  />
                  <StatCard 
                    title="Net Balance" 
                    value={`$${(selectedProject.net_balance || 0).toLocaleString()}`} 
                    icon={DollarSign} 
                    colorClass="text-[var(--accent-green)]" 
                    tintClass="bg-[var(--accent-green-bg)]" 
                  />
                  <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-6 rounded-3xl flex items-center gap-5">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[var(--accent-blue-bg)]">
                      <Layers className="w-6 h-6 text-[var(--accent-blue)]" />
                    </div>
                    <div>
                      <p className="text-[var(--text-secondary)] text-xs font-semibold uppercase tracking-widest mb-1">Records</p>
                      <p className="text-2xl font-bold text-[var(--text-primary)]">{records.length}</p>
                    </div>
                  </div>
                </div>

                {/* Records Table */}
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] overflow-hidden shadow-2xl relative">
                  <div className="p-8 border-b border-[var(--border-color)] flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                      <div className="flex bg-[var(--input-bg)] p-1.5 rounded-2xl border border-[var(--input-border)]">
                        <button 
                          onClick={() => setActiveTab('incoming')}
                          className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'incoming' ? 'bg-[var(--accent-green)] text-background shadow-lg shadow-[var(--accent-green)]/10' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                        >
                          Incoming
                        </button>
                        <button 
                          onClick={() => setActiveTab('outgoing')}
                          className={`px-8 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === 'outgoing' ? 'bg-[var(--accent-green)] text-background shadow-lg shadow-[var(--accent-green)]/10' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                        >
                          Outgoing
                        </button>
                      </div>
                      <div className="w-px h-8 bg-[var(--border-color)] hidden md:block" />
                      <button 
                        onClick={() => fetchRecords(selectedProject.id, activeTab)}
                        className="p-3 bg-[var(--bg-primary)] border border-[var(--border-color)] hover:bg-white/10 rounded-xl text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-all"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    </div>
                    
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-secondary)]" />
                      <input 
                        type="text" 
                        placeholder="Filter records..." 
                        className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 pl-12 pr-6 text-sm outline-none focus:border-[var(--accent-green)]/30 transition-all font-medium text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[var(--table-header-bg)]">
                          <th className="px-8 py-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Status</th>
                          <th className="px-8 py-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Item / Description</th>
                          <th className="px-8 py-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Date</th>
                          <th className="px-8 py-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em]">Amount</th>
                          <th className="px-8 py-5 text-[10px] font-black text-[var(--text-secondary)] uppercase tracking-[0.2em] text-right">Evidence</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-color)]">
                        {records.length > 0 ? (
                          records.map((record) => {
                            const isNew = initialLastVisit && new Date(record.added_at).getTime() > initialLastVisit;
                            return (
                              <tr key={record.id} className={`group hover:bg-[var(--bg-primary)] transition-all ${isNew ? 'border-l-2 border-[var(--accent-green)]' : ''}`}>
                                <td className="px-8 py-6">
                                  {isNew ? (
                                    <span className="bg-[var(--accent-green-bg)] text-[var(--accent-green)] text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border border-[var(--accent-green)]/20 shadow-sm animate-pulse">
                                      NEW
                                    </span>
                                  ) : (
                                    <span className="text-[var(--text-secondary)] text-[9px] font-bold px-2.5 py-1 rounded-full border border-[var(--border-color)] uppercase tracking-widest bg-[var(--bg-primary)]">
                                      {activeTab === 'incoming' ? 'Received' : 'Paid'}
                                    </span>
                                  )}
                                </td>
                                <td className="px-8 py-6">
                                  <div>
                                    <p className="text-[var(--text-primary)] font-bold mb-1 tracking-tight">{record.item_name}</p>
                                    <p className="text-[var(--text-secondary)] text-xs line-clamp-1">{record.notes || 'No description provided'}</p>
                                  </div>
                                </td>
                                <td className="px-8 py-6">
                                  <div className="flex items-center gap-2 text-[var(--text-secondary)]">
                                    <Clock className="w-3.5 h-3.5" />
                                    <span className="text-xs font-bold">{new Date(record.added_at).toLocaleDateString()}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-6">
                                  <span className={`text-lg font-black ${activeTab === 'incoming' ? 'text-green-400' : 'text-orange-400'}`}>
                                    {activeTab === 'incoming' ? '+' : '-'}${record.amount.toLocaleString()}
                                  </span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                  {record.receipt_url ? (
                                    <a 
                                      href={record.receipt_url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="p-3 bg-[var(--accent-green-bg)] hover:bg-[var(--accent-green-bg)]/80 rounded-xl text-[var(--accent-green)] transition-all group/btn border border-[var(--accent-green)]/10 inline-block"
                                    >
                                      <Eye className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                                    </a>
                                  ) : (
                                    <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">No file</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        ) : (
                          <tr>
                            <td colSpan="5" className="px-8 py-20 text-center">
                              <div className="flex flex-col items-center justify-center grayscale opacity-50">
                                <FolderOpen className="w-12 h-12 text-[var(--text-secondary)] mb-4" />
                                <p className="text-[var(--text-secondary)] font-bold tracking-widest uppercase text-xs">No records found in this category</p>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {isJoinModalOpen && <JoinProjectModal />}
      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} onClose={() => setToast({ ...toast, isVisible: false })} />
      
      {/* Font Loader */}
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    </div>
  );
}
