import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  ShieldCheck, 
  BrainCircuit, 
  Activity, 
  FileText, 
  CheckCircle, 
  AlertTriangle, 
  ChevronRight, 
  Lock,
  Mail,
  Users,
  Settings,
  Search,
  Sun,
  Moon
} from 'lucide-react';

const Home = () => {
  const { user, login } = useAuth();
  const { isLightMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Remove auto-redirect so logged in users can still view the homepage

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid email or password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-50 font-sans selection:bg-cyan-500/30 transition-colors duration-300">
      
      {/* Navbar (Landing Specific) */}
      <nav className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 bg-transparent">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-8 h-8 text-cyan-500 dark:text-cyan-400" />
          <span className="text-xl font-bold tracking-tight text-white">Incident Report Analyzer</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-200 dark:text-slate-300">
          <a href="#about" className="hover:text-cyan-300 dark:hover:text-cyan-400 transition-colors">Platform</a>
          <a href="#how-it-works" className="hover:text-cyan-300 dark:hover:text-cyan-400 transition-colors">How it Works</a>
          <a href="#features" className="hover:text-cyan-300 dark:hover:text-cyan-400 transition-colors">Features</a>
          <a href="#contact" className="hover:text-cyan-300 dark:hover:text-cyan-400 transition-colors">Contact</a>
          <button onClick={toggleTheme} className="text-white hover:text-cyan-300 dark:hover:text-cyan-400 transition-colors">
            {isLightMode ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden min-h-[90vh] flex items-center">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src="/assets/hero-bg.png" 
            alt="Safety Facility" 
            className="w-full h-full object-cover object-center opacity-40 dark:opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/50 to-slate-50 dark:from-slate-900/80 dark:via-slate-900/60 dark:to-slate-900 z-10 transition-colors duration-300"></div>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-900/30 via-transparent to-transparent z-10"></div>
        </div>

        <div className="container mx-auto px-6 relative z-20">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            {/* Hero Copy */}
            <div className="w-full lg:w-3/5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 dark:bg-cyan-500/10 border border-cyan-500/30 dark:border-cyan-500/20 text-cyan-300 dark:text-cyan-400 text-sm font-medium mb-6 backdrop-blur-sm">
                <SparklesIcon className="w-4 h-4" />
                <span>Next-Gen Safety Intelligence</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-tight text-white">
                AI-Powered Workplace <br className="hidden lg:block"/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-400 dark:from-cyan-400 dark:to-blue-500">
                  Safety Intelligence Platform
                </span>
              </h1>
              <p className="text-lg lg:text-xl text-slate-200 dark:text-slate-300 mb-10 max-w-2xl leading-relaxed drop-shadow-md">
                Transform incident reporting with advanced Artificial Intelligence. 
                Our platform automatically analyzes accident, incident, and near-miss reports 
                to instantly generate Root Cause Analyses, Corrective Actions, and predictive Risk Assessments.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {user ? (
                  <Link to="/dashboard" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-[0_0_20px_rgba(14,165,233,0.3)]">
                    Return to Dashboard
                    <ChevronRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <a href="#login-form" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-bold rounded-lg transition-all duration-200 transform hover:scale-105 shadow-[0_0_20px_rgba(14,165,233,0.3)]">
                    Access Platform
                    <ChevronRight className="w-5 h-5" />
                  </a>
                )}
                <a href="#how-it-works" className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white/20 dark:bg-slate-800/50 hover:bg-white/30 dark:hover:bg-slate-700/50 border border-white/30 dark:border-slate-700 text-white font-medium rounded-lg backdrop-blur-md transition-all duration-200">
                  See How It Works
                </a>
              </div>
            </div>

            {/* Login Form Module */}
            <div className="w-full lg:w-2/5" id="login-form">
              <div className="bg-white/90 dark:bg-slate-800/60 backdrop-blur-xl border border-slate-200 dark:border-slate-700/50 p-8 rounded-2xl shadow-2xl relative overflow-hidden transition-colors duration-300">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-600"></div>
                {user ? (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-cyan-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-cyan-500/30">
                      <ShieldCheck className="w-10 h-10 text-cyan-600 dark:text-cyan-400" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Welcome Back, {user.name}</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-8">Your safety session is active.</p>
                    <Link to="/dashboard" className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2">
                      Enter Safety Dashboard <ChevronRight className="w-5 h-5" />
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className="mb-8 text-center">
                      <div className="w-16 h-16 bg-slate-100 dark:bg-slate-900/80 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-200 dark:border-slate-700">
                        <Lock className="w-8 h-8 text-cyan-600 dark:text-cyan-400" />
                      </div>
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Secure Portal Login</h2>
                      <p className="text-slate-500 dark:text-slate-400 text-sm">Enter your credentials to access the safety intelligence dashboard.</p>
                    </div>

                    {error && (
                      <div className="mb-6 p-4 bg-red-100 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-lg flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                      </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-5">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Corporate Email</label>
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                          <input 
                            type="email" 
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg py-3 pl-12 pr-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                            placeholder="officer@company.com"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Password</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500" />
                          <input 
                            type="password" 
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-50 dark:bg-slate-900/50 border border-slate-300 dark:border-slate-700 rounded-lg py-3 pl-12 pr-4 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                            placeholder="••••••••"
                          />
                        </div>
                      </div>
                      <button 
                        type="submit" 
                        disabled={isSubmitting}
                        className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-lg transition-colors flex justify-center items-center gap-2 mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <span className="flex items-center gap-2"><svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Authenticating...</span>
                        ) : (
                          'Authenticate & Enter'
                        )}
                      </button>
                    </form>
                    <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                      Don't have an account? <Link to="/register" className="text-cyan-600 dark:text-cyan-400 hover:text-cyan-700 dark:hover:text-cyan-300 font-medium">Request Access</Link>
                    </div>
                  </>
                )}
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-slate-50 dark:bg-slate-900 relative transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold mb-6 text-slate-900 dark:text-white">Redefining Incident Investigation</h2>
            <p className="text-lg text-slate-600 dark:text-slate-400 leading-relaxed">
              Traditional incident reporting is slow, manual, and prone to oversight. 
              Our platform empowers organizations to use Large Language Models (LLMs) to ingest complex incident reports (PDF, DOCX, TXT) 
              and instantly extract structured, actionable safety intelligence to prevent future occurrences.
            </p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 bg-white dark:bg-slate-800/50 border-y border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">How the Platform Works</h2>
            <p className="text-slate-600 dark:text-slate-400">A seamless, AI-driven workflow for safety officers.</p>
          </div>

          <div className="grid md:grid-cols-5 gap-8 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-slate-200 dark:bg-slate-700 -z-10 -translate-y-1/2"></div>
            
            {[
              { step: "01", title: "Submit Report", desc: "Upload PDF, DOCX, or text descriptions of the incident." },
              { step: "02", title: "AI Extraction", desc: "System extracts key facts, entities, and timelines." },
              { step: "03", title: "Root Cause Gen", desc: "AI identifies primary and contributing failure points." },
              { step: "04", title: "Risk Assessment", desc: "Automatic severity scoring and predictive risk levels." },
              { step: "05", title: "Action Plan", desc: "Preventive measures and strategic recommendations generated." }
            ].map((item, i) => (
              <div key={i} className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-6 text-center shadow-md dark:shadow-lg relative z-10 group hover:-translate-y-2 transition-transform duration-300">
                <div className="w-12 h-12 rounded-full bg-cyan-100 dark:bg-cyan-500/10 border border-cyan-200 dark:border-cyan-500/30 text-cyan-600 dark:text-cyan-400 flex items-center justify-center font-bold text-lg mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-slate-900 dark:text-white font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Features */}
      <section id="features" className="py-24 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">Enterprise Intelligence Features</h2>
            <p className="text-slate-600 dark:text-slate-400">Everything you need to audit, analyze, and prevent workplace incidents.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: <BrainCircuit/>, title: "AI-Powered Analysis", text: "Leverage state-of-the-art LLMs (Gemini, Grok, Ollama) for deep semantic understanding of reports." },
              { icon: <Search/>, title: "Root Cause Identification", text: "Go beyond surface-level symptoms to find the systemic failures causing incidents." },
              { icon: <Activity/>, title: "Risk Level Assessment", text: "Automated calculation of safety scores and severity tracking." },
              { icon: <CheckCircle/>, title: "Corrective Actions", text: "Generate immediate and long-term preventive strategies instantly." },
              { icon: <FileText/>, title: "Document Support", text: "Native parsing of PDF and DOCX incident reports without manual entry." },
              { icon: <Users/>, title: "Similar Incident Tracking", text: "Lexical and semantic matching to find previously recorded similar events." },
              { icon: <ShieldCheck/>, title: "Audit & Security", text: "Comprehensive logging of all AI queries and system interactions." },
              { icon: <Settings/>, title: "Interactive Dashboards", text: "Dynamic charting of department risks, historical trends, and predictive analytics." },
            ].map((feature, i) => (
              <div key={i} className="bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 p-6 rounded-xl shadow-sm hover:shadow-md dark:hover:bg-slate-800/60 transition-all duration-300">
                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-cyan-600 dark:text-cyan-400 mb-4 border border-slate-200 dark:border-slate-700">
                  {React.cloneElement(feature.icon, { size: 20 })}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{feature.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Roles */}
      <section className="py-24 bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4 text-slate-900 dark:text-white">Built for the Entire Safety Team</h2>
            <p className="text-slate-600 dark:text-slate-400">Role-based access control ensures data privacy and operational efficiency.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl transition-colors duration-300">
              <div className="text-cyan-600 dark:text-cyan-400 mb-4"><Settings size={32} /></div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Administrator</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Manages user access, configures LLM API integrations, and audits system operation logs for compliance.</p>
            </div>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-8 rounded-2xl shadow-[0_0_30px_rgba(14,165,233,0.1)] transform md:-translate-y-4 transition-colors duration-300">
              <div className="text-cyan-600 dark:text-cyan-400 mb-4"><ShieldCheck size={32} /></div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Safety Officer</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Uploads incident reports, reviews AI-generated findings, interacts with the XAI chat, and enforces corrective actions.</p>
            </div>
            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-8 rounded-2xl transition-colors duration-300">
              <div className="text-cyan-600 dark:text-cyan-400 mb-4"><Activity size={32} /></div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Analyst</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm">Reviews high-level trends, dashboard analytics, predictive safety insights, and department-wise risk distributions.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-slate-50 dark:bg-slate-900 relative overflow-hidden transition-colors duration-300">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-cyan-500/5 dark:bg-cyan-900/10 blur-[100px] rounded-full pointer-events-none"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="flex flex-col lg:flex-row gap-16 max-w-6xl mx-auto">
            <div className="w-full lg:w-1/2">
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6">Ready to upgrade your safety operations?</h2>
              <p className="text-slate-600 dark:text-slate-400 mb-8 text-lg">Contact our enterprise sales team to schedule a demo or inquire about custom model integrations.</p>
              
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-cyan-600 dark:text-cyan-400 shadow-sm">
                    <Mail size={20} />
                  </div>
                  <div>
                    <div className="text-sm text-slate-500 font-medium">Email Support</div>
                    <div className="text-slate-800 dark:text-slate-300">enterprise@safety-ai.platform</div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full flex items-center justify-center text-cyan-600 dark:text-cyan-400 shadow-sm">
                    <Users size={20} />
                  </div>
                  <div>
                    <div className="text-sm text-slate-500 font-medium">Sales Department</div>
                    <div className="text-slate-800 dark:text-slate-300">1-800-SAFE-TECH</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="w-full lg:w-1/2">
              <form className="bg-white dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-2xl p-8 shadow-sm" onSubmit={(e) => e.preventDefault()}>
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">First Name</label>
                    <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors" placeholder="John" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Last Name</label>
                    <input type="text" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors" placeholder="Doe" />
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Work Email</label>
                  <input type="email" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors" placeholder="john@company.com" />
                </div>
                <div className="mb-6">
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-400 mb-1.5">Message</label>
                  <textarea rows="4" className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg py-2.5 px-4 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-500 transition-colors resize-none" placeholder="Tell us about your requirements..."></textarea>
                </div>
                <button type="button" className="w-full py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors">
                  Send Inquiry
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 py-12 transition-colors duration-300">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-slate-400 dark:text-slate-500" />
              <span className="font-semibold text-slate-500 dark:text-slate-400">Safety Intelligence</span>
            </div>
            <div className="flex gap-6 text-sm text-slate-500">
              <a href="#" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-cyan-600 dark:hover:text-cyan-400 transition-colors">System Status</a>
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-600">
              &copy; {new Date().getFullYear()} Incident Report Analyzer. All rights reserved.
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

// Helper Icon for generic sparkles since lucide-react Sparkles might not be imported if skipped above
const SparklesIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>
  </svg>
);

export default Home;
