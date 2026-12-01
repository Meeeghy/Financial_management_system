import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Globe, User, Briefcase, TrendingUp, TrendingDown, DollarSign, 
  Plus, Search, Lock, Unlock, Settings, ChevronLeft, 
  Eye, EyeOff, Copy, RefreshCw, List, FileText, 
  Users, Edit, Trash2, Paperclip, X, CheckCircle, 
  AlertTriangle, Clock, Info, Upload, Printer, Download,
  ArrowRight, LogOut
} from 'lucide-react';
import { getMe, signOut } from '../services/auth';
import * as projectService from '../services/projectService';
import * as recordService from '../services/recordService';
import wsService from '../services/websocketService';
import ThemeToggle from '../components/ThemeToggle';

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

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[var(--modal-overlay)] backdrop-blur-sm" onClick={onClose} />
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] w-full max-w-lg rounded-3xl relative z-10 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-[var(--border-color)]">
          <h3 className="text-xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

const SlideOver = ({ isOpen, onClose, title, children }) => {
  return (
    <div className={`fixed inset-0 z-[100] transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
      <div className="absolute inset-0 bg-[var(--modal-overlay)] backdrop-blur-sm" onClick={onClose} />
      <div className={`absolute right-0 top-0 h-full w-full max-w-md bg-[var(--bg-secondary)] border-l border-[var(--border-color)] shadow-2xl transition-transform duration-500 transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex items-center justify-between p-8 border-b border-[var(--border-color)]">
          <h3 className="text-2xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8 overflow-y-auto h-[calc(100%-88px)]">
          {children}
        </div>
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

  return (
    <div className={`fixed bottom-8 left-1/2 -translate-x-1/2 z-[200] transition-all duration-500 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] shadow-2xl rounded-full px-6 py-3 flex items-center gap-3">
        <CheckCircle className="w-5 h-5 text-[var(--accent-green)]" />
        <span className="text-[var(--text-primary)] text-sm font-medium">{message}</span>
      </div>
    </div>
  );
};

/* ───── MAIN COMPONENT ───── */

export default function ManagerDashboard() {
  const [projects, setProjects] = useState([]);
  const [currentView, setCurrentView] = useState('home'); // 'home', 'detail'
  const [selectedProject, setSelectedProject] = useState(null);
  const [records, setRecords] = useState([]);
  const [members, setMembers] = useState([]);
  const [membersLastSeen, setMembersLastSeen] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('incoming');
  const activeTabRef = useRef(activeTab);
  useEffect(() => { activeTabRef.current = activeTab; }, [activeTab]);
  const [showCodes, setShowCodes] = useState(false);
  const [receiptPreview, setReceiptPreview] = useState(null);
  const [toast, setToast] = useState({ message: '', isVisible: false, type: 'success' });
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  // Fetch projects on mount
  useEffect(() => {
    fetchProjects();
    getMe().then(setUser).catch(() => navigate('/signin'));
  }, [navigate]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await projectService.getProjects();
      setProjects(res.data);
      setError(null);
    } catch (err) {
      setError('Failed to load projects');
      triggerToast('Error loading projects', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchProjectDetail = async (projectId) => {
    try {
      setLoading(true);
      const res = await projectService.getProject(projectId);
      setSelectedProject(res.data);
      // Fetch initial records (incoming by default)
      fetchRecords(projectId, 'incoming');
    } catch (err) {
      triggerToast('Failed to load project details', 'error');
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

  const fetchMembers = async (projectId) => {
    try {
      const [mRes, lsRes] = await Promise.all([
        projectService.getMembers(projectId),
        projectService.getMembersLastSeen(projectId)
      ]);
      setMembers(mRes.data);
      
      // Transform last seen array to object {userId: timestamp}
      const lsMap = {};
      lsRes.data.forEach(item => {
        lsMap[item.user_id] = item.last_seen_at;
      });
      setMembersLastSeen(lsMap);
    } catch (err) {
      triggerToast('Failed to load members', 'error');
    }
  };

  // WebSocket Integration — connect once per project, use refs for current tab
  useEffect(() => {
    if (currentView === 'detail' && selectedProject) {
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
          triggerToast(`New record: ${record.item_name} added by ${record.added_by_name || 'a member'}`);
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
          triggerToast(`Project is now ${status.toUpperCase()}`);
        }
      };

      wsService.connect(projectId, localStorage.getItem('access_token'), handlers);
      return () => wsService.disconnect();
    }
  }, [currentView, selectedProject?.id]);

  // Sync tab data
  useEffect(() => {
    if (currentView === 'detail' && selectedProject) {
      if (activeTab === 'incoming' || activeTab === 'outgoing') {
        fetchRecords(selectedProject.id, activeTab);
      } else if (activeTab === 'members') {
        fetchMembers(selectedProject.id);
      }
    }
  }, [activeTab, currentView]);

  // Modals state
  const [modals, setModals] = useState({
    newProject: false,
    addRecord: false,
    editRecord: false,
    confirmRegen: false,
    confirmBlock: false,
  });
  const [newProjectData, setNewProjectData] = useState({ name: '', description: '', initial_budget: '', client_names: [] });
  const [newRecordData, setNewRecordData] = useState({ item_name: '', amount: '', notes: '', date: new Date().toISOString().split('T')[0], receipt_file: null });
  const [editingRecord, setEditingRecord] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [numClients, setNumClients] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [initialLastVisit, setInitialLastVisit] = useState(null);
  const [viewedTabs, setViewedTabs] = useState([]);

  // Visit Tracking Logic
  useEffect(() => {
    if (currentView === 'detail' && selectedProject) {
      const key = `managerLastVisit_${selectedProject.id}`;
      const lastVisit = localStorage.getItem(key);
      setInitialLastVisit(lastVisit ? parseInt(lastVisit) : 0);
      
      // Mark initial tab as viewed
      setViewedTabs([activeTab]);

      const timer = setTimeout(() => {
        const now = Date.now();
        localStorage.setItem(key, now.toString());
      }, 5000);

      return () => clearTimeout(timer);
    } else {
      setInitialLastVisit(null);
      setViewedTabs([]);
    }
  }, [currentView, selectedProject?.id]);

  // Track tab viewing
  useEffect(() => {
    if (activeTab && !viewedTabs.includes(activeTab)) {
      setViewedTabs(prev => [...prev, activeTab]);
    }
  }, [activeTab]);

  const markAllAsSeen = () => {
    if (selectedProject) {
      const key = `managerLastVisit_${selectedProject.id}`;
      const now = Date.now();
      localStorage.setItem(key, now.toString());
      setInitialLastVisit(now);
      triggerToast('All items marked as seen');
    }
  };
  const formatLastSeen = (timestamp, role) => {
    const label = role === 'Worker' ? 'Last submitted' : 'Last seen';
    if (!timestamp) return { text: 'Never opened', classes: 'bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap' };
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / 1000 / 60);

    if (diffInMinutes < 5) return { text: 'Just now', classes: 'bg-green-500/10 text-green-400 border border-green-400/20 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap' };

    const isToday = date.toDateString() === now.toDateString();
    if (isToday) {
      const hours = date.getHours();
      const minutes = date.getMinutes().toString().padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hour12 = hours % 12 || 12;
      return { text: `Today ${hour12}:${minutes} ${ampm}`, classes: 'text-[var(--accent-green)] text-[11px] font-medium' };
    }

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) return { text: 'Yesterday', classes: 'text-orange-400 text-[11px] font-medium' };

    const diffInDays = Math.floor(diffInMinutes / 60 / 24);
    if (diffInDays < 7) return { text: `${diffInDays} days ago`, classes: 'text-orange-400 text-[11px] font-medium' };

    return { text: date.toLocaleDateString(), classes: 'text-[var(--text-secondary)] text-[11px] font-medium' };
  };

  const triggerToast = (message, type = 'success') => {
    setToast({ message, isVisible: true, type });
  };

  const closeToast = () => setToast({ ...toast, isVisible: false });

  const toggleProjectLock = async (projectId, currentStatus) => {
    try {
      if (currentStatus === 'active') {
        await projectService.lockProject(projectId);
        triggerToast('Project Locked Successfully');
      } else {
        await projectService.unlockProject(projectId);
        triggerToast('Project Unlocked Successfully');
      }
      fetchProjects();
      if (selectedProject?.id === projectId) {
        setSelectedProject({ ...selectedProject, status: currentStatus === 'active' ? 'locked' : 'active' });
      }
    } catch (err) {
      triggerToast('Action failed', 'error');
    }
  };

  const handleCreateProject = async () => {
    if (!newProjectData.name) {
      triggerToast('Project name is required', 'error');
      return;
    }
    try {
      setIsSubmitting(true);
      await projectService.createProject(newProjectData);
      triggerToast('Project created successfully');
      setModals({ ...modals, newProject: false });
      setNewProjectData({ name: '', description: '', initial_budget: '', client_names: [] });
      fetchProjects();
    } catch (err) {
      triggerToast('Failed to create project', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAddRecord = async (type) => {
    if (!newRecordData.item_name || !newRecordData.amount) {
      triggerToast('Item name and amount are required', 'error');
      return;
    }
    try {
      setIsSubmitting(true);
      let receipt_url = null;
      if (newRecordData.receipt_file) {
        const upRes = await recordService.uploadReceipt(newRecordData.receipt_file);
        receipt_url = upRes.data.receipt_url || upRes.data.url;
      }

      await recordService.createRecord(selectedProject.id, {
        ...newRecordData,
        type,
        receipt_url
      });

      triggerToast('Record saved successfully');
      setModals({ ...modals, addRecord: false });
      setNewRecordData({ item_name: '', amount: '', notes: '', date: new Date().toISOString().split('T')[0], receipt_file: null });
      // fetchRecords(selectedProject.id, type); // Managed by WS
    } catch (err) {
      triggerToast('Failed to save record', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditRecord = async (type) => {
    if (!editingRecord.item_name || !editingRecord.amount) {
      triggerToast('Item name and amount are required', 'error');
      return;
    }
    try {
      setIsSubmitting(true);
      let receipt_url = editingRecord.receipt_url;
      if (editingRecord.new_receipt_file) {
        const upRes = await recordService.uploadReceipt(editingRecord.new_receipt_file);
        receipt_url = upRes.data.receipt_url || upRes.data.url;
      }

      await recordService.updateRecord(selectedProject.id, editingRecord.id, {
        item_name: editingRecord.item_name,
        amount: editingRecord.amount,
        notes: editingRecord.notes,
        date: editingRecord.date,
        receipt_url: receipt_url
      });

      triggerToast('Record updated successfully');
      setModals({ ...modals, editRecord: false });
      setEditingRecord(null);
      // Data sync handled by WS
    } catch (err) {
      triggerToast('Failed to update record', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openProject = (project) => {
    setCurrentView('detail');
    fetchProjectDetail(project.id);
    window.scrollTo(0, 0);
  };

  const filteredProjects = Array.isArray(projects) ? projects.filter(p => {
    const projectName = p.name || '';
    const projectStatus = p.status || 'active';
    const matchesSearch = projectName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || projectStatus === statusFilter;
    return matchesSearch && matchesStatus;
  }) : [];

  const totals = {
    projects: Array.isArray(projects) ? projects.length : 0,
    incoming: Array.isArray(projects) ? projects.reduce((acc, p) => acc + (p.total_incoming || 0), 0) : 0,
    outgoing: Array.isArray(projects) ? projects.reduce((acc, p) => acc + (p.total_outgoing || 0), 0) : 0,
    net: Array.isArray(projects) ? projects.reduce((acc, p) => acc + (p.net_balance || 0), 0) : 0,
  };

  return (
    <div className="min-h-screen bg-background text-[var(--text-primary)] font-inter pb-20">
      
      {/* ── TOP NAVBAR ── */}
      <nav className="flex items-center justify-between px-6 md:px-10 py-5 bg-[var(--nav-bg)] backdrop-blur-md sticky top-0 z-50 border-b border-[var(--border-color)]">
        <Link to="/" className="flex items-center group">
          <img src="/src/assets/logo.svg" alt="Finance Tracker" className="h-9 w-auto" style={{ overflow: 'visible', width: 'auto' }} />
        </Link>
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all text-sm font-medium">
            <Globe className="w-4 h-4" />
            <span>EN</span>
          </button>
          <ThemeToggle />
          <div className="flex items-center gap-3 pl-6 border-l border-[var(--border-color)]">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-[var(--text-primary)]">{user?.full_name || 'Loading...'}</p>
              <p className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest">{user?.role || 'User'}</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-[var(--accent-green)] text-background flex items-center justify-center font-bold text-sm shadow-lg shadow-[var(--accent-green)]/20">
              {user?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || '??'}
            </div>
            <button 
              onClick={() => { signOut(); window.location.href = '/signin'; }} 
              className="p-2 hover:bg-red-500/10 rounded-xl text-red-400 transition-all ml-2" 
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-6 md:px-10 pt-8">
        
        {currentView === 'home' ? (
          /* SCREEN 1 — PROJECTS HOME */
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
              <StatCard title="Total Projects" value={totals.projects} icon={Briefcase} colorClass="text-[var(--accent-blue)]" tintClass="bg-[var(--accent-blue-bg)]" />
              <StatCard title="Total Incoming" value={`$${totals.incoming.toLocaleString()}`} icon={TrendingUp} colorClass="text-green-400" tintClass="bg-green-400/10" />
              <StatCard title="Total Outgoing" value={`$${totals.outgoing.toLocaleString()}`} icon={TrendingDown} colorClass="text-orange-400" tintClass="bg-orange-400/10" />
              <StatCard title="Net Balance" value={`$${totals.net.toLocaleString()}`} icon={DollarSign} colorClass="text-[var(--accent-green)]" tintClass="bg-[var(--accent-green-bg)]" />
            </div>

            {/* Toolbar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div className="flex items-center gap-4 flex-1 max-w-2xl">
                <h2 className="text-3xl font-bold" style={{ fontFamily: 'Syne, sans-serif' }}>Projects</h2>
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
                  onClick={() => setModals({ ...modals, newProject: true })}
                  className="bg-[var(--accent-green)] text-background px-6 py-3 rounded-2xl font-bold text-sm shadow-lg shadow-[var(--accent-green)]/20 hover:scale-[1.03] active:scale-[0.98] transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Project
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
                          <Users className="w-4 h-4" />
                          <span className="text-xs font-semibold">{project.member_count || 0} Members</span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-[var(--text-muted)] group-hover:text-[var(--accent-green)] group-hover:translate-x-1 transition-all" />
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
                <p className="text-[var(--text-secondary)] mb-8 max-w-sm">Start by creating your first project to track finances and manage your team.</p>
                <button 
                  onClick={() => setModals({ ...modals, newProject: true })}
                  className="bg-[var(--accent-green)] text-background px-8 py-4 rounded-2xl font-bold shadow-lg shadow-[var(--accent-green)]/20 hover:scale-[1.03] active:scale-[0.98] transition-all"
                >
                  Create your first project
                </button>
              </div>
            )}
          </>
        ) : (
          /* SCREEN 2 — PROJECT DETAIL */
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
                  <h1 className="text-5xl font-bold tracking-tight" style={{ fontFamily: 'Syne, sans-serif' }}>{selectedProject?.name}</h1>
                  {selectedProject?.status === 'active' ? (
                    <span className="flex items-center gap-2 bg-green-400/10 text-green-400 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-green-400/20">
                      Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 bg-orange-400/10 text-orange-400 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest border border-orange-400/20">
                      Locked
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => toggleProjectLock(selectedProject.id, selectedProject.status)}
                  className={`px-8 py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center gap-2 shadow-lg ${selectedProject?.status === 'active' ? 'bg-orange-500/10 text-orange-500 border border-orange-500/20 shadow-orange-500/10 hover:bg-orange-500/20' : 'bg-[var(--accent-green)] text-background shadow-[var(--accent-green)]/20 hover:scale-[1.02]'}`}
                >
                  {selectedProject?.status === 'active' ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  {selectedProject?.status === 'active' ? 'Lock Project' : 'Unlock Project'}
                </button>
              </div>
            </div>

            {/* Lock Banner */}
            {selectedProject?.status === 'locked' && (
              <div className="mb-8 bg-orange-400/10 border border-orange-400/20 rounded-2xl p-4 flex items-center gap-4 text-orange-400">
                <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                <p className="text-sm font-bold">This project is locked. Unlock to add records or manage members.</p>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Main Sidebar-ish Col */}
              <div className="lg:col-span-1 space-y-8">
                {/* Access Codes Card */}
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] p-8 rounded-[32px] relative overflow-hidden">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                        <Lock className="w-5 h-5 text-blue-500" />
                      </div>
                      <h3 className="text-lg font-bold text-[var(--text-primary)]">Access Codes</h3>
                    </div>
                    <button 
                      onClick={() => setModals({ ...modals, confirmRegen: true })}
                      className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all"
                      title="Regenerate Codes"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-3">Client Access Code</p>
                      <div className="bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl px-5 py-4 flex items-center justify-between">
                        <span className="font-mono text-lg tracking-wider text-[var(--text-primary)]">
                          {showCodes ? selectedProject?.client_code_prefix : '••••••••'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setShowCodes(!showCodes)}
                            className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-secondary)] transition-all"
                          >
                            {showCodes ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(selectedProject?.client_code_prefix);
                              triggerToast('Client Code Copied');
                            }}
                            className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-secondary)] transition-all"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest mb-3">Worker Access Code</p>
                      <div className="bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl px-5 py-4 flex items-center justify-between">
                        <span className="font-mono text-lg tracking-wider text-[var(--text-primary)]">
                          {showCodes ? selectedProject?.worker_code_prefix : '••••••••'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => setShowCodes(!showCodes)}
                            className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-secondary)] transition-all"
                          >
                            {showCodes ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                          <button 
                            onClick={() => {
                              navigator.clipboard.writeText(selectedProject?.worker_code_prefix);
                              triggerToast('Worker Code Copied');
                            }}
                            className="p-2 hover:bg-white/5 rounded-lg text-[var(--text-secondary)] transition-all"
                          >
                            <Copy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Summary */}
                <div className="space-y-4">
                  <div className="bg-green-400/5 border border-green-400/10 p-6 rounded-3xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-green-400/60 uppercase tracking-widest mb-1">Total Incoming</p>
                      <p className="text-2xl font-bold text-green-400">${(selectedProject?.total_incoming || 0).toLocaleString()}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-400/20" />
                  </div>
                  <div className="bg-orange-400/5 border border-orange-400/10 p-6 rounded-3xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-orange-400/60 uppercase tracking-widest mb-1">Total Outgoing</p>
                      <p className="text-2xl font-bold text-orange-400">${(selectedProject?.total_outgoing || 0).toLocaleString()}</p>
                    </div>
                    <TrendingDown className="w-8 h-8 text-orange-400/20" />
                  </div>
                  <div className="bg-[var(--accent-green-bg)] border border-[var(--accent-green)]/10 p-6 rounded-3xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold text-[var(--accent-green)]/60 uppercase tracking-widest mb-1">Net Balance</p>
                      <p className="text-2xl font-bold text-[var(--accent-green)]">${(selectedProject?.net_balance || 0).toLocaleString()}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-[var(--accent-green)]/20" />
                  </div>
                </div>
              </div>

              {/* Main Content Col */}
              <div className="lg:col-span-2">
                <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] overflow-hidden min-h-[600px] flex flex-col relative">
                  {/* Tabs Header */}
                  <div className="flex border-b border-[var(--border-color)] px-8 pt-6">
                    {[
                      { id: 'incoming', label: 'Incoming', color: 'var(--accent-green)' },
                      { id: 'outgoing', label: 'Outgoing', color: 'var(--accent-orange)' },
                      { id: 'members', label: 'Workers / Clients', color: 'var(--accent-blue)' }
                    ].map(tab => {
                      const newCount = (tab.id === 'incoming' || tab.id === 'outgoing') 
                        ? records.filter(r => initialLastVisit !== null && new Date(r.added_at).getTime() > initialLastVisit).length 
                        : 0;
                      const showBadge = newCount > 0 && !viewedTabs.includes(tab.id);

                      return (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`px-6 py-4 text-sm font-bold transition-all relative flex items-center gap-2 ${activeTab === tab.id ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}
                        >
                          {tab.label}
                          {showBadge && (
                            <span className="flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--accent-green)] text-background text-[10px] font-black animate-pulse">
                              {newCount}
                            </span>
                          )}
                          {activeTab === tab.id && (
                            <div className="absolute bottom-0 left-0 w-full h-1 rounded-t-full" style={{ backgroundColor: tab.color }} />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Tab Content */}
                  <div className="p-8 flex-1">
                    {activeTab === 'incoming' || activeTab === 'outgoing' ? (
                      /* Records Table */
                      <div className="overflow-x-auto">
                        {records.some(r => initialLastVisit !== null && new Date(r.added_at).getTime() > initialLastVisit) && (
                          <div className="flex justify-end mb-4">
                            <button 
                              onClick={markAllAsSeen}
                              className="text-[10px] font-bold text-[var(--accent-green)] uppercase tracking-widest hover:underline transition-all"
                            >
                              Mark all as seen
                            </button>
                          </div>
                        )}
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-[var(--text-secondary)] text-[10px] font-bold uppercase tracking-[0.2em] border-b border-[var(--border-color)]">
                              <th className="pb-4 pr-4">#</th>
                              <th className="pb-4 pr-4">Item Name</th>
                              <th className="pb-4 pr-4">Amount</th>
                              <th className="pb-4 pr-4">Receipt</th>
                              <th className="pb-4 pr-4">Date</th>
                              <th className="pb-4 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--border-color)]">
                            {records.map((record, idx) => {
                              const isNew = initialLastVisit !== null && new Date(record.added_at).getTime() > initialLastVisit;
                              return (
                                <tr 
                                  key={record.id} 
                                  className={`group transition-all border-l-2 ${isNew ? 'border-[var(--accent-green)] bg-[var(--accent-green-bg)]' : 'border-transparent hover:bg-[var(--bg-primary)]'}`}
                                >
                                  <td className="py-5 pr-4 text-sm text-[var(--text-secondary)] font-mono pl-4">{idx + 1}</td>
                                  <td className={`py-5 pr-4 text-sm font-bold flex items-center gap-2 ${isNew ? 'text-[var(--text-primary)]' : 'text-[var(--text-primary)]/80'}`}>
                                    {record.item_name}
                                    {isNew && (
                                      <span className="bg-[var(--accent-green)] text-background text-[8px] font-black px-1.5 py-0.5 rounded-sm uppercase tracking-tighter">
                                        NEW
                                      </span>
                                    )}
                                  </td>
                                  <td className={`py-5 pr-4 text-sm font-bold ${activeTab === 'incoming' ? 'text-green-400' : 'text-orange-400'}`}>
                                    ${record.amount.toLocaleString()}
                                  </td>
                                  <td className="py-5 pr-4">
                                    {record.receipt_url ? (
                                      <button 
                                        onClick={() => setReceiptPreview(record)}
                                        className="p-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-secondary)] hover:text-[var(--accent-green)] hover:bg-[var(--accent-green-bg)] transition-all"
                                      >
                                        <Paperclip className="w-4 h-4" />
                                      </button>
                                    ) : (
                                      <span className="text-[var(--text-muted)] ml-2">—</span>
                                    )}
                                  </td>
                                  <td className="py-5 pr-4 text-sm text-[var(--text-secondary)] font-medium">{record.date}</td>
                                  <td className="py-5 text-right pr-4">
                                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                      <button 
                                        onClick={() => {
                                          setEditingRecord({ ...record, date: record.date.split('T')[0], new_receipt_file: null });
                                          setModals({ ...modals, editRecord: true });
                                        }}
                                        className="p-2 hover:bg-blue-500/10 rounded-lg text-[var(--text-secondary)] hover:text-blue-400 transition-all"
                                      >
                                        <Edit className="w-4 h-4" />
                                      </button>
                                      <button 
                                        onClick={async () => {
                                          try {
                                            await recordService.deleteRecord(selectedProject.id, record.id);
                                            triggerToast('Record deleted');
                                            // Records & totals update handled by WS broadcast
                                          } catch (err) {
                                            triggerToast('Failed to delete', 'error');
                                          }
                                        }}
                                        className="p-2 hover:bg-red-500/10 rounded-lg text-[var(--text-secondary)] hover:text-red-400 transition-all"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {records.length === 0 && (
                          <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                            <Clock className="w-10 h-10 mb-4" />
                            <p className="text-sm font-medium">No records found for this category.</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Members View */
                      <div className="space-y-10">
                        <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">
                          <p>{members.length} members total</p>
                          <div className="flex items-center gap-4">
                            <p className="text-red-400">{members.filter(m => m.status === 'blocked').length} blocked</p>
                            <button 
                              onClick={() => fetchMembers(selectedProject.id)}
                              className="p-1.5 hover:bg-white/5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--accent-green)] transition-all"
                              title="Refresh activity"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        {/* Members List */}
                        <div className="space-y-3">
                          {members.map(member => (
                            <div 
                              key={member.id}
                              onClick={() => setModals({ ...modals, confirmBlock: member })}
                              className={`flex items-center justify-between p-4 rounded-2xl bg-[var(--bg-primary)] border transition-all cursor-pointer group ${member.status === 'blocked' ? 'border-red-500/30 border-l-4 border-l-red-500' : 'border-[var(--border-color)] hover:border-white/10'}`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs ${member.role === 'Worker' ? 'bg-[var(--accent-green-bg)] text-[var(--accent-green)]' : 'bg-blue-400/20 text-blue-400'}`}>
                                  {member.full_name.split(' ').map(n => n[0]).join('').toUpperCase()}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-[var(--text-primary)]">{member.full_name}</p>
                                  <span className="text-[10px] text-[var(--text-secondary)] uppercase tracking-widest font-bold">{member.role}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-8">
                                <div className="flex flex-col items-end min-w-[100px]">
                                  <p className="text-[9px] text-[var(--text-secondary)] uppercase tracking-widest mb-1">Activity</p>
                                  {(() => {
                                    const ts = membersLastSeen[member.id];
                                    const info = formatLastSeen(ts, member.role);
                                    return <span className={info.classes}>{info.text}</span>;
                                  })()}
                                </div>
                                <div className="min-w-[80px] text-right">
                                  {member.status === 'active' ? (
                                    <span className="text-[10px] font-bold text-green-400 uppercase tracking-widest flex items-center justify-end gap-1.5">
                                      <span className="w-1 h-1 rounded-full bg-green-400" />
                                      Active
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest flex items-center justify-end gap-1.5">
                                      <span className="w-1 h-1 rounded-full bg-red-400" />
                                      Blocked
                                    </span>
                                  )}
                                </div>
                                <ChevronLeft className="w-4 h-4 text-white/10 group-hover:text-white/30 rotate-180 transition-all" />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Floating Action Buttons */}
                  {selectedProject?.status === 'active' && activeTab !== 'members' && (
                    <button 
                      onClick={() => setModals({ ...modals, addRecord: true })}
                      className={`absolute bottom-8 right-8 p-6 rounded-2xl shadow-2xl transition-all hover:scale-110 active:scale-95 flex items-center gap-3 font-bold text-sm ${activeTab === 'incoming' ? 'bg-[var(--accent-green)] text-background shadow-[var(--accent-green)]/20' : 'bg-[var(--accent-orange)] text-background shadow-[var(--accent-orange)]/20'}`}
                    >
                      <Plus className="w-6 h-6" />
                      <span>Add {activeTab === 'incoming' ? 'Incoming' : 'Outgoing'} Record</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS & OVERLAYS ── */}

      {/* Slide-over: New Project */}
      <SlideOver 
        isOpen={modals.newProject} 
        onClose={() => setModals({ ...modals, newProject: false })}
        title="New Project"
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Project Name</label>
              <input 
                type="text" 
                placeholder="e.g. Metropolis Tower" 
                value={newProjectData.name}
                onChange={(e) => setNewProjectData({ ...newProjectData, name: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all text-lg font-bold" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Description</label>
              <textarea 
                placeholder="Brief project overview..." 
                value={newProjectData.description}
                onChange={(e) => setNewProjectData({ ...newProjectData, description: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all h-32 resize-none" 
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-[var(--border-color)]">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Number of Clients</label>
              <select 
                value={numClients}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  setNumClients(val);
                  const names = [...newProjectData.client_names];
                  if (val > names.length) {
                    for (let i = names.length; i < val; i++) names.push('');
                  } else {
                    names.length = val;
                  }
                  setNewProjectData({ ...newProjectData, client_names: names });
                }}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all appearance-none cursor-pointer"
              >
                {[...Array(11).keys()].map(i => <option key={i} value={i}>{i} {i === 1 ? 'Client' : 'Clients'}</option>)}
              </select>
            </div>

            {/* Dynamic Client Name Fields */}
            {numClients > 0 && (
              <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                {Array.from({ length: numClients }).map((_, i) => (
                  <div key={i} className="space-y-2">
                    <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1 flex items-center gap-2">
                      <span className="w-5 h-5 rounded-md bg-[var(--accent-green-bg)] text-[var(--accent-green)] flex items-center justify-center text-[8px]">{i + 1}</span>
                      Client {i + 1} Name
                    </label>
                    <input 
                      type="text" 
                      placeholder={`Enter Client ${i + 1} Name (Optional)`} 
                      value={newProjectData.client_names[i] || ''}
                      onChange={(e) => {
                        const names = [...newProjectData.client_names];
                        names[i] = e.target.value;
                        setNewProjectData({ ...newProjectData, client_names: names });
                      }}
                      className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all text-sm" 
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Initial Budget (Optional)</label>
              <div className="relative">
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] font-bold">$</span>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  value={newProjectData.initial_budget}
                  onChange={(e) => setNewProjectData({ ...newProjectData, initial_budget: e.target.value })}
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-4 pl-10 pr-6 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all" 
                />
              </div>
            </div>
          </div>

          <button 
            onClick={handleCreateProject}
            disabled={isSubmitting}
            className="w-full bg-[var(--accent-green)] text-background py-5 rounded-2xl font-bold text-lg shadow-xl shadow-[var(--accent-green)]/20 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
          >
            {isSubmitting && <RefreshCw className="w-5 h-5 animate-spin" />}
            {isSubmitting ? 'Creating...' : 'Create Project'}
          </button>
        </div>
      </SlideOver>

      {/* Modal: Add Record */}
      <Modal 
        isOpen={modals.addRecord} 
        onClose={() => setModals({ ...modals, addRecord: false })}
        title={`Add ${activeTab === 'incoming' ? 'Incoming' : 'Outgoing'} Record`}
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Item Name</label>
            <input 
              type="text" 
              placeholder="e.g. Material Invoice #402" 
              value={newRecordData.item_name}
              onChange={(e) => setNewRecordData({ ...newRecordData, item_name: e.target.value })}
              className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all" 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Amount</label>
              <input 
                type="number" 
                placeholder="0.00" 
                value={newRecordData.amount}
                onChange={(e) => setNewRecordData({ ...newRecordData, amount: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all font-bold" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Date</label>
              <input 
                type="date" 
                value={newRecordData.date}
                onChange={(e) => setNewRecordData({ ...newRecordData, date: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all" 
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Notes</label>
            <textarea 
              placeholder="Additional details..." 
              value={newRecordData.notes}
              onChange={(e) => setNewRecordData({ ...newRecordData, notes: e.target.value })}
              className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all h-24 resize-none" 
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Upload Receipt</label>
            <div className="relative border-2 border-dashed border-[var(--border-color)] rounded-2xl p-8 flex flex-col items-center gap-3 hover:bg-white/5 cursor-pointer transition-all overflow-hidden">
              <input 
                type="file" 
                onChange={(e) => setNewRecordData({ ...newRecordData, receipt_file: e.target.files[0] })}
                className="absolute inset-0 opacity-0 cursor-pointer" 
              />
              {newRecordData.receipt_file ? (
                <>
                  <CheckCircle className="w-8 h-8 text-[var(--accent-green)]" />
                  <p className="text-xs text-[var(--text-primary)] font-medium">{newRecordData.receipt_file.name}</p>
                </>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-[var(--text-muted)]" />
                  <p className="text-xs text-[var(--text-secondary)] font-medium">Click or drag to upload receipt</p>
                </>
              )}
            </div>
          </div>
          <div className="flex gap-4 pt-4">
            <button onClick={() => setModals({ ...modals, addRecord: false })} className="flex-1 py-4 rounded-2xl font-bold text-[var(--text-secondary)] hover:bg-white/5 transition-all">Cancel</button>
            <button 
              onClick={() => handleAddRecord(activeTab)}
              disabled={isSubmitting}
              className={`flex-1 py-4 rounded-2xl font-bold text-background transition-all disabled:opacity-50 flex items-center justify-center gap-2 ${activeTab === 'incoming' ? 'bg-[var(--accent-green)]' : 'bg-[var(--accent-orange)]'}`}
            >
              {isSubmitting && <RefreshCw className="w-4 h-4 animate-spin" />}
              Save Record
            </button>
          </div>
        </div>
      </Modal>

      {/* Modal: Edit Record */}
      <Modal 
        isOpen={modals.editRecord} 
        onClose={() => setModals({ ...modals, editRecord: false })}
        title={`Edit Record`}
      >
        {editingRecord && (
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Item Name</label>
              <input 
                type="text" 
                placeholder="e.g. Material Invoice #402" 
                value={editingRecord.item_name}
                onChange={(e) => setEditingRecord({ ...editingRecord, item_name: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all" 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Amount</label>
                <input 
                  type="number" 
                  placeholder="0.00" 
                  value={editingRecord.amount}
                  onChange={(e) => setEditingRecord({ ...editingRecord, amount: e.target.value })}
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all font-bold" 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Date</label>
                <input 
                  type="date" 
                  value={editingRecord.date}
                  onChange={(e) => setEditingRecord({ ...editingRecord, date: e.target.value })}
                  className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all" 
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Notes</label>
              <textarea 
                placeholder="Additional details..." 
                value={editingRecord.notes || ''}
                onChange={(e) => setEditingRecord({ ...editingRecord, notes: e.target.value })}
                className="w-full bg-[var(--input-bg)] border border-[var(--input-border)] rounded-2xl py-3.5 px-4 text-[var(--text-primary)] outline-none focus:border-[var(--accent-green)]/50 transition-all h-24 resize-none" 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest ml-1">Update Receipt</label>
              <div className="relative border-2 border-dashed border-[var(--border-color)] rounded-2xl p-8 flex flex-col items-center gap-3 hover:bg-white/5 cursor-pointer transition-all overflow-hidden">
                <input 
                  type="file" 
                  onChange={(e) => setEditingRecord({ ...editingRecord, new_receipt_file: e.target.files[0] })}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
                {editingRecord.new_receipt_file ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-[var(--accent-green)]" />
                    <p className="text-xs text-[var(--text-primary)] font-medium">{editingRecord.new_receipt_file.name}</p>
                  </>
                ) : editingRecord.receipt_url ? (
                  <>
                    <CheckCircle className="w-8 h-8 text-blue-500" />
                    <p className="text-xs text-[var(--text-secondary)] font-medium">Existing receipt attached. Click to replace.</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-[var(--text-muted)]" />
                    <p className="text-xs text-[var(--text-secondary)] font-medium">Click or drag to upload receipt</p>
                  </>
                )}
              </div>
            </div>
            <div className="flex gap-4 pt-4">
              <button onClick={() => { setModals({ ...modals, editRecord: false }); setEditingRecord(null); }} className="flex-1 py-4 rounded-2xl font-bold text-[var(--text-secondary)] hover:bg-white/5 transition-all">Cancel</button>
              <button 
                onClick={() => handleEditRecord(activeTab)}
                disabled={isSubmitting}
                className={`flex-1 py-4 rounded-2xl font-bold text-background transition-all disabled:opacity-50 flex items-center justify-center gap-2 bg-blue-500`}
              >
                {isSubmitting && <RefreshCw className="w-4 h-4 animate-spin" />}
                Update Record
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Confirmation: Regenerate Codes */}
      <Modal 
        isOpen={modals.confirmRegen} 
        onClose={() => setModals({ ...modals, confirmRegen: false })}
        title="Regenerate Codes"
      >
        <div className="text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-orange-500/10 flex items-center justify-center mx-auto">
            <RefreshCw className="w-8 h-8 text-orange-500" />
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            Regenerating codes will disconnect all current members from this project. They will need the new codes to rejoin. Are you sure?
          </p>
          <div className="flex gap-4">
            <button onClick={() => setModals({ ...modals, confirmRegen: false })} className="flex-1 py-4 rounded-2xl font-bold text-[var(--text-secondary)] hover:bg-white/5 transition-all">Cancel</button>
            <button 
              onClick={async () => {
                try {
                  await projectService.regenerateCodes(selectedProject.id);
                  triggerToast('Codes Regenerated Successfully');
                  setModals({ ...modals, confirmRegen: false });
                  fetchProjectDetail(selectedProject.id);
                } catch (err) {
                  triggerToast('Action failed', 'error');
                }
              }}
              className="flex-1 py-4 bg-orange-500 text-white rounded-2xl font-bold shadow-lg shadow-orange-500/20"
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>

      {/* Confirmation: Block Member */}
      <Modal 
        isOpen={modals.confirmBlock} 
        onClose={() => setModals({ ...modals, confirmBlock: false })}
        title={modals.confirmBlock?.status === 'active' ? 'Block Member' : 'Unblock Member'}
      >
        <div className="text-center space-y-6">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto ${modals.confirmBlock?.status === 'active' ? 'bg-red-500/10' : 'bg-[var(--accent-green-bg)]'}`}>
            <AlertTriangle className={`w-8 h-8 ${modals.confirmBlock?.status === 'active' ? 'text-red-500' : 'text-[var(--accent-green)]'}`} />
          </div>
          <p className="text-[var(--text-secondary)] leading-relaxed">
            {modals.confirmBlock?.status === 'active' 
              ? `Block ${modals.confirmBlock?.full_name} from this project? They will lose access until you unblock them.`
              : `Unblock ${modals.confirmBlock?.full_name}? They will regain access to this project immediately.`
            }
          </p>
          <div className="flex gap-4">
            <button onClick={() => setModals({ ...modals, confirmBlock: false })} className="flex-1 py-4 rounded-2xl font-bold text-[var(--text-secondary)] hover:bg-white/5 transition-all">Cancel</button>
            <button 
              onClick={async () => {
                try {
                  const isBlocking = modals.confirmBlock.status === 'active';
                  if (isBlocking) {
                    await projectService.blockMember(selectedProject.id, modals.confirmBlock.id);
                  } else {
                    await projectService.unblockMember(selectedProject.id, modals.confirmBlock.id);
                  }
                  triggerToast(`${modals.confirmBlock.full_name} ${isBlocking ? 'Blocked' : 'Unblocked'}`);
                  setModals({ ...modals, confirmBlock: false });
                  fetchMembers(selectedProject.id);
                } catch (err) {
                  triggerToast('Action failed', 'error');
                }
              }}
              className={`flex-1 py-4 rounded-2xl font-bold text-white shadow-lg ${modals.confirmBlock?.status === 'active' ? 'bg-red-500 shadow-red-500/20' : 'bg-[var(--accent-green)] text-background shadow-[var(--accent-green)]/20'}`}
            >
              {modals.confirmBlock?.status === 'active' ? 'Block' : 'Unblock'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Receipt Lightbox */}
      {receiptPreview && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-10">
          <div className="absolute inset-0 bg-background/95 backdrop-blur-xl" onClick={() => setReceiptPreview(null)} />
          <div className="relative z-10 max-w-4xl w-full h-full flex flex-col items-center justify-center">
            <button onClick={() => setReceiptPreview(null)} className="absolute top-0 right-0 p-4 text-[var(--text-primary)] hover:text-[var(--accent-green)] transition-all">
              <X className="w-10 h-10" />
            </button>
            <div className="bg-[var(--bg-secondary)] p-4 rounded-3xl border border-[var(--border-color)] shadow-2xl overflow-hidden max-h-full">
              <div className="flex flex-col items-center text-center mb-8 pt-4 px-10">
                <h3 className="text-2xl font-bold mb-1 text-[var(--text-primary)]" style={{ fontFamily: 'Syne, sans-serif' }}>Receipt Preview</h3>
                <p className="text-[var(--text-secondary)] text-sm">{receiptPreview.item_name} · {receiptPreview.date}</p>
              </div>
              <div className="w-full aspect-[3/4] max-h-[60vh] bg-white/[0.03] rounded-2xl flex flex-col items-center justify-center border border-[var(--border-color)] overflow-hidden">
                {receiptPreview.receipt_url ? (
                  <img src={receiptPreview.receipt_url} alt="Receipt" className="w-full h-full object-contain" />
                ) : (
                  <>
                    <Paperclip className="w-16 h-16 text-white/5 mb-4" />
                    <p className="text-[var(--text-secondary)] font-mono text-xs">NO RECEIPT ATTACHED</p>
                  </>
                )}
              </div>
              <div className="mt-8 flex gap-4">
                <a 
                  href={receiptPreview.receipt_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex-1 bg-white/5 hover:bg-white/10 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all text-white"
                >
                  <Eye className="w-4 h-4" />
                  View Original
                </a>
                <button 
                  onClick={() => window.print()}
                  className="flex-1 bg-[var(--accent-green)] text-background py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Global Toast */}
      <Toast message={toast.message} isVisible={toast.isVisible} onClose={closeToast} />

      {/* Font Loader - Syne */}
      <link href="https://fonts.googleapis.com/css2?family=Syne:wght@700;800&display=swap" rel="stylesheet" />
    </div>
  );
}
