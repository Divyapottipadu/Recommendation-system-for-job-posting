import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  User, 
  Settings, 
  BarChart2, 
  Search, 
  Moon, 
  Sun, 
  BrainCircuit, 
  Plus, 
  Trash2,
  CheckCircle,
  AlertCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { INITIAL_JOBS } from './constants';
import { JobPosting, UserProfile, Recommendation, AIModel } from './types';
import { fetchSupportedModels, getJobRecommendations } from './services/geminiService';

// --- Components ---

const Sidebar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'jobs', label: 'Job Database', icon: Briefcase },
    { id: 'recommend', label: 'AI Matcher', icon: BrainCircuit },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="w-64 bg-white dark:bg-slate-800 border-r border-gray-200 dark:border-slate-700 flex flex-col h-screen fixed left-0 top-0 z-10 transition-colors duration-200">
      <div className="p-6 flex items-center gap-3 border-b border-gray-100 dark:border-slate-700">
        <div className="bg-blue-600 p-2 rounded-lg">
          <BrainCircuit className="w-6 h-6 text-white" />
        </div>
        <h1 className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">JobMatch AI</h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
              activeTab === item.id
                ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-700/50'
            }`}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-4 border-t border-gray-100 dark:border-slate-700">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50 dark:bg-slate-700/50">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold text-xs">
            JD
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-white">Jane Doe</p>
            <p className="text-xs text-gray-500 dark:text-slate-400">Candidate</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Header = ({ 
  toggleTheme, 
  isDark 
}: { 
  toggleTheme: () => void, 
  isDark: boolean 
}) => {
  return (
    <header className="h-16 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-200 dark:border-slate-700 flex items-center justify-end px-8 sticky top-0 z-10 transition-colors duration-200">
      <button
        onClick={toggleTheme}
        className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-600 dark:text-slate-400 transition-colors"
      >
        {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
      </button>
    </header>
  );
};

const StatCard = ({ title, value, icon: Icon, color }: any) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-sm font-medium text-gray-500 dark:text-slate-400">{title}</h3>
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
    </div>
    <p className="text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
  </div>
);

// --- Views ---

const DashboardView = ({ jobs, recommendations }: { jobs: JobPosting[], recommendations: Recommendation[] }) => {
  const skillsCount: Record<string, number> = {};
  jobs.forEach(job => {
    job.skills.forEach(skill => {
      skillsCount[skill] = (skillsCount[skill] || 0) + 1;
    });
  });
  
  const topSkills = Object.entries(skillsCount)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  const matchData = [
    { name: 'High Match (>80%)', value: recommendations.filter(r => r.matchScore > 80).length },
    { name: 'Medium Match (50-80%)', value: recommendations.filter(r => r.matchScore >= 50 && r.matchScore <= 80).length },
    { name: 'Low Match (<50%)', value: recommendations.filter(r => r.matchScore < 50).length },
  ];
  const COLORS = ['#10b981', '#f59e0b', '#ef4444'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Jobs" value={jobs.length} icon={Briefcase} color="bg-blue-500" />
        <StatCard title="Active Recommendations" value={recommendations.length} icon={BrainCircuit} color="bg-purple-500" />
        <StatCard title="Avg. Match Score" value={`${recommendations.length > 0 ? Math.round(recommendations.reduce((acc, r) => acc + r.matchScore, 0) / recommendations.length) : 0}%`} icon={BarChart2} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">Top Demanded Skills</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topSkills}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                    cursor={{fill: 'transparent'}}
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700">
          <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">Recommendation Quality</h3>
          <div className="h-64 flex items-center justify-center">
            {recommendations.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                    data={matchData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    >
                    {matchData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#fff' }} />
                </PieChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-gray-400">No recommendations generated yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const JobsView = ({ jobs, setJobs }: { jobs: JobPosting[], setJobs: React.Dispatch<React.SetStateAction<JobPosting[]>> }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newJob, setNewJob] = useState<Partial<JobPosting>>({
    title: '', company: '', description: '', skills: [], location: '', type: 'Full-time'
  });
  const [skillInput, setSkillInput] = useState('');

  const handleAddJob = () => {
    if (!newJob.title || !newJob.company) return;
    const job: JobPosting = {
      id: Math.random().toString(36).substr(2, 9),
      title: newJob.title || 'Untitled',
      company: newJob.company || 'Unknown',
      location: newJob.location || 'Remote',
      type: (newJob.type as any) || 'Full-time',
      skills: newJob.skills || [],
      description: newJob.description || '',
      postedDate: new Date().toISOString().split('T')[0]
    };
    setJobs(prev => [job, ...prev]);
    setShowAddForm(false);
    setNewJob({ title: '', company: '', description: '', skills: [], location: '', type: 'Full-time' });
  };

  const addSkill = () => {
    if (skillInput.trim()) {
      setNewJob(prev => ({ ...prev, skills: [...(prev.skills || []), skillInput.trim()] }));
      setSkillInput('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Job Postings</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
        >
          {showAddForm ? 'Cancel' : <><Plus className="w-4 h-4" /> Add Job</>}
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-blue-200 dark:border-blue-900/50 shadow-lg animate-in slide-in-from-top-4">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Add New Job</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <input 
              placeholder="Job Title" 
              className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              value={newJob.title}
              onChange={e => setNewJob({...newJob, title: e.target.value})}
            />
            <input 
              placeholder="Company" 
              className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              value={newJob.company}
              onChange={e => setNewJob({...newJob, company: e.target.value})}
            />
             <input 
              placeholder="Location" 
              className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              value={newJob.location}
              onChange={e => setNewJob({...newJob, location: e.target.value})}
            />
             <select 
              className="p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              value={newJob.type}
              onChange={e => setNewJob({...newJob, type: e.target.value as any})}
            >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Remote</option>
            </select>
          </div>
          <div className="mb-4">
            <div className="flex gap-2 mb-2">
                <input 
                placeholder="Add skill (e.g. Python)" 
                className="flex-1 p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()}
                />
                <button onClick={addSkill} className="px-4 bg-gray-200 dark:bg-slate-600 rounded-lg text-gray-700 dark:text-white">Add</button>
            </div>
            <div className="flex flex-wrap gap-2">
                {newJob.skills?.map(s => (
                    <span key={s} className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded text-sm">{s}</span>
                ))}
            </div>
          </div>
          <textarea 
            placeholder="Job Description..." 
            className="w-full p-3 bg-gray-50 dark:bg-slate-700 rounded-lg border border-gray-200 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4 h-32 dark:text-white"
            value={newJob.description}
            onChange={e => setNewJob({...newJob, description: e.target.value})}
          />
          <button onClick={handleAddJob} className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors">
            Post Job
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobs.map(job => (
          <div key={job.id} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-gray-100 dark:border-slate-700 hover:shadow-lg transition-all duration-300 group">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{job.title}</h3>
                <p className="text-gray-500 dark:text-slate-400 text-sm">{job.company}</p>
              </div>
              <span className="px-3 py-1 bg-gray-100 dark:bg-slate-700 text-xs rounded-full text-gray-600 dark:text-slate-300">
                {job.type}
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
              {job.skills.slice(0, 3).map(skill => (
                <span key={skill} className="text-xs px-2 py-1 rounded bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium">
                  {skill}
                </span>
              ))}
              {job.skills.length > 3 && <span className="text-xs px-2 py-1 text-gray-400">+ {job.skills.length - 3}</span>}
            </div>
            <div className="flex items-center text-xs text-gray-400 dark:text-slate-500 mb-4">
                <span className="truncate max-w-[150px]">{job.location}</span>
                <span className="mx-2">•</span>
                <span>{job.salaryRange || 'Competitive'}</span>
            </div>
            <p className="text-sm text-gray-600 dark:text-slate-300 line-clamp-2">{job.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

const RecommendView = ({ jobs, recommendations, setRecommendations, modelName }: { 
    jobs: JobPosting[], 
    recommendations: Recommendation[], 
    setRecommendations: (r: Recommendation[]) => void,
    modelName: string
}) => {
  const [profile, setProfile] = useState<UserProfile>({
    name: 'Jane Doe',
    title: 'Software Developer',
    skills: ['React', 'JavaScript', 'HTML'],
    experienceYears: 3,
    preferences: 'Looking for a full-time role in a collaborative team.'
  });
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');

  const handleRecommend = async () => {
    setLoading(true);
    try {
        const results = await getJobRecommendations(profile, jobs, modelName);
        setRecommendations(results);
    } catch (err) {
        console.error(err);
        alert('Failed to generate recommendations. Check console for details or API key.');
    } finally {
        setLoading(false);
    }
  };

  const addSkill = () => {
      if(skillInput.trim()){
          setProfile(p => ({...p, skills: [...p.skills, skillInput.trim()]}));
          setSkillInput('');
      }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-8rem)]">
      {/* Left: Input Profile */}
      <div className="lg:col-span-4 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 p-6 overflow-y-auto">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-gray-900 dark:text-white">
            <User className="w-5 h-5 text-blue-500" /> Candidate Profile
        </h2>
        
        <div className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Current Title</label>
                <input 
                    className="w-full p-2 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    value={profile.title}
                    onChange={e => setProfile({...profile, title: e.target.value})}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Years of Experience</label>
                <input 
                    type="number"
                    className="w-full p-2 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                    value={profile.experienceYears}
                    onChange={e => setProfile({...profile, experienceYears: Number(e.target.value)})}
                />
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Skills</label>
                <div className="flex gap-2 mb-2">
                    <input 
                        className="flex-1 p-2 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && addSkill()}
                        placeholder="Add a skill"
                    />
                    <button onClick={addSkill} className="p-2 bg-gray-200 dark:bg-slate-600 rounded-lg text-gray-600 dark:text-white hover:bg-gray-300 dark:hover:bg-slate-500"><Plus className="w-4 h-4"/></button>
                </div>
                <div className="flex flex-wrap gap-2">
                    {profile.skills.map((s, i) => (
                        <span key={i} className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-sm flex items-center gap-1">
                            {s}
                            <button onClick={() => setProfile({...profile, skills: profile.skills.filter((_, idx) => idx !== i)})}><Trash2 className="w-3 h-3" /></button>
                        </span>
                    ))}
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Preferences</label>
                <textarea 
                    className="w-full p-2 rounded-lg bg-gray-50 dark:bg-slate-700 border border-gray-200 dark:border-slate-600 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none h-24"
                    value={profile.preferences}
                    onChange={e => setProfile({...profile, preferences: e.target.value})}
                />
            </div>

            <button 
                onClick={handleRecommend}
                disabled={loading}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-500/30 transition-all transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
            >
                {loading ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                ) : (
                    <>
                        <BrainCircuit className="w-5 h-5" />
                        Analyze & Recommend
                    </>
                )}
            </button>
        </div>
      </div>

      {/* Right: Results */}
      <div className="lg:col-span-8 overflow-y-auto pr-2">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">AI Recommendations</h2>
            <div className="text-sm text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-800 px-3 py-1 rounded-full">
                Model: <span className="font-semibold text-blue-600 dark:text-blue-400">{modelName}</span>
            </div>
        </div>
        
        {recommendations.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed border-gray-200 dark:border-slate-700 rounded-2xl">
                <BrainCircuit className="w-12 h-12 mb-4 opacity-50" />
                <p>Enter your profile and click analyze to see job matches.</p>
            </div>
        ) : (
            <div className="space-y-4">
                {recommendations.map((rec, idx) => {
                    const job = jobs.find(j => j.id === rec.jobId);
                    if (!job) return null;
                    return (
                        <div key={rec.jobId} className="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-gray-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-all animate-in slide-in-from-bottom-2" style={{animationDelay: `${idx * 100}ms`}}>
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                        {job.title}
                                        <ExternalLink className="w-4 h-4 text-gray-400 cursor-pointer hover:text-blue-500" />
                                    </h3>
                                    <p className="text-gray-500 dark:text-slate-400">{job.company} • {job.location}</p>
                                </div>
                                <div className="flex flex-col items-end">
                                    <div className={`text-2xl font-bold ${rec.matchScore > 80 ? 'text-green-500' : rec.matchScore > 50 ? 'text-yellow-500' : 'text-red-500'}`}>
                                        {rec.matchScore}%
                                    </div>
                                    <span className="text-xs text-gray-400">Match Score</span>
                                </div>
                            </div>
                            
                            <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl mb-4">
                                <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-1 flex items-center gap-2">
                                    <BrainCircuit className="w-4 h-4" /> AI Analysis
                                </h4>
                                <p className="text-sm text-blue-700 dark:text-blue-200/80 leading-relaxed">{rec.explanation}</p>
                            </div>

                            {rec.skillGap.length > 0 && (
                                <div className="flex items-start gap-2">
                                    <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5" />
                                    <div>
                                        <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 uppercase tracking-wider">Skill Gap Analysis</span>
                                        <div className="flex flex-wrap gap-2 mt-1">
                                            {rec.skillGap.map(gap => (
                                                <span key={gap} className="px-2 py-0.5 rounded text-xs bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800">
                                                    Missing: {gap}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        )}
      </div>
    </div>
  );
};

const SettingsView = ({ activeModel, setActiveModel }: { activeModel: string, setActiveModel: (m: string) => void }) => {
    const [models, setModels] = useState<AIModel[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleFetchModels = async () => {
        setLoading(true);
        setError('');
        try {
            const list = await fetchSupportedModels();
            setModels(list);
        } catch (e: any) {
            setError(e.message);
        } finally {
            setLoading(false);
        }
    };

    // Auto-fetch on mount
    useEffect(() => {
        handleFetchModels();
    }, []);

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="bg-white dark:bg-slate-800 p-8 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm">
                <h2 className="text-xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
                    <Settings className="w-5 h-5" /> Model Configuration
                </h2>

                <div className="space-y-6">
                    <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-xl border border-gray-100 dark:border-slate-600">
                        <label className="block text-sm font-medium text-gray-500 dark:text-slate-400 mb-2">API Key Source</label>
                        <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium text-sm">
                            <CheckCircle className="w-4 h-4" />
                            Loaded from Environment (process.env.API_KEY)
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-sm font-medium text-gray-700 dark:text-slate-300">Select Gemini Model</label>
                            <button onClick={handleFetchModels} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">
                                Refresh List
                            </button>
                        </div>
                        
                        {loading ? (
                            <div className="h-12 w-full bg-gray-100 dark:bg-slate-700 animate-pulse rounded-lg"></div>
                        ) : (
                            <div className="grid grid-cols-1 gap-2">
                                {models.length > 0 ? models.map(model => (
                                    <div 
                                        key={model.name}
                                        onClick={() => setActiveModel(model.name)}
                                        className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                                            activeModel === model.name 
                                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 dark:border-blue-500' 
                                            : 'border-gray-200 dark:border-slate-600 hover:border-blue-300 dark:hover:border-slate-500'
                                        }`}
                                    >
                                        <div>
                                            <p className={`font-medium text-sm ${activeModel === model.name ? 'text-blue-700 dark:text-blue-300' : 'text-gray-700 dark:text-slate-300'}`}>
                                                {model.displayName || model.name}
                                            </p>
                                            <p className="text-xs text-gray-400">{model.name}</p>
                                        </div>
                                        {activeModel === model.name && <CheckCircle className="w-4 h-4 text-blue-500" />}
                                    </div>
                                )) : (
                                    <p className="text-sm text-red-500">{error || "No models found."}</p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="pt-4 border-t border-gray-100 dark:border-slate-700">
                        <p className="text-xs text-gray-400 text-center">
                            Powered by Google Gemini API • JobMatch AI v1.0.0
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- Main Layout ---

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDark, setIsDark] = useState(false);
  const [jobs, setJobs] = useState<JobPosting[]>(INITIAL_JOBS);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [activeModel, setActiveModel] = useState('gemini-3-flash-preview');

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  return (
    <div className={`min-h-screen font-sans bg-gray-50 dark:bg-slate-900 flex`}>
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 ml-64 flex flex-col">
        <Header toggleTheme={() => setIsDark(!isDark)} isDark={isDark} />
        
        <main className="flex-1 p-8 overflow-y-auto">
          {activeTab === 'dashboard' && <DashboardView jobs={jobs} recommendations={recommendations} />}
          {activeTab === 'jobs' && <JobsView jobs={jobs} setJobs={setJobs} />}
          {activeTab === 'recommend' && (
            <RecommendView 
                jobs={jobs} 
                recommendations={recommendations} 
                setRecommendations={setRecommendations} 
                modelName={activeModel}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsView activeModel={activeModel} setActiveModel={setActiveModel} />
          )}
        </main>
      </div>
    </div>
  );
}
