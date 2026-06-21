import React, { useState, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import DocumentationPanel from "./components/DocumentationPanel";
import PreLoader from "./components/PreLoader";
import { 
  Shield, 
  Menu, 
  X, 
  ArrowRight, 
  Check, 
  Code, 
  Play, 
  Sparkles, 
  Database,
  Lock,
  Mail,
  Zap,
  TrendingUp,
  Cpu,
  Bookmark,
  Chrome,
  Github,
  Linkedin,
  Sun,
  Moon,
  Coins,
  Wallet
} from "lucide-react";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"home" | "pricing" | "dashboard" | "docs">("home");
  const [lastTab, setLastTab] = useState<"home" | "pricing" | "dashboard" | "docs">("home");
  
  // Dark Mode State with local storage caching
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("cashgenius_theme") === "dark";
  });

  // Dark Mode DOM hydration synchronization
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("cashgenius_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  // Transition Pre-Loader State
  const [navigating, setNavigating] = useState(false);
  const [navMessage, setNavMessage] = useState("");

  // Auth State
  const [token, setToken] = useState<string>(() => localStorage.getItem("cashgenius_token") || "");
  const [email, setEmail] = useState<string>(() => localStorage.getItem("cashgenius_email") || "");
  const [authEmailInput, setAuthEmailInput] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [simulatedVerificationLink, setSimulatedVerificationLink] = useState<string | null>(null);
  const [authFeedback, setAuthFeedback] = useState<string | null>(null);
  const [socialLoading, setSocialLoading] = useState<string | null>(null);

  // Mobile navigation trigger
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Listen for success message from popup (cross-origin callback completes)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const origin = event.origin;
      if (!origin.endsWith('.run.app') && !origin.includes('localhost') && !origin.includes('127.0.0.1')) {
        return;
      }
      
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const receivedToken = event.data.token;
        const receivedEmail = event.data.email;
        if (receivedToken && receivedEmail) {
          localStorage.setItem("cashgenius_token", receivedToken);
          localStorage.setItem("cashgenius_email", receivedEmail);
          setToken(receivedToken);
          setEmail(receivedEmail);
          
          setNavigating(true);
          setNavMessage("DECODING CRYPTOGRAPHIC HMAC SIGNATURES...");
          setTimeout(() => {
            setCurrentTab("dashboard");
            setNavigating(false);
          }, 1100);
        }
      }
    };
    
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  // Social trigger Popup handler
  const handleSocialConnect = async (provider: "google" | "github" | "linkedin" | "microsoft") => {
    try {
      setSocialLoading(provider);
      const redirectUri = `${window.location.origin}/auth/callback`;
      const res = await fetch(`/api/v1/auth/url?provider=${provider}&redirectUri=${encodeURIComponent(redirectUri)}`);
      if (!res.ok) {
        throw new Error("Failed to compile provider authorization redirect URL.");
      }
      const data = await res.json();
      const popupUrl = data.configured ? data.url : data.simulatedUrl;
      
      const width = 600;
      const height = 700;
      const left = window.screen.width / 2 - width / 2;
      const top = window.screen.height / 2 - height / 2;
      
      const authWindow = window.open(
        popupUrl,
        "cashgenius_oauth_popup",
        `width=${width},height=${height},top=${top},left=${left},resizable=yes,scrollbars=yes,status=yes`
      );
      
      if (!authWindow) {
        alert("The pop-up was blocked. Please permit pop-ups for this domain to authenticate.");
      }
    } catch(err: any) {
      alert("Authentication dispatch failure: " + err.message);
    } finally {
      setSocialLoading(null);
    }
  };

  // Parse path or token on bootstrap (Self-Verification Link handling)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const verifyToken = params.get("token");
    
    if (verifyToken) {
      const executeVerification = async () => {
        setNavigating(true);
        setNavMessage("DECODING CRYPTOGRAPHIC HMAC SIGNATURES...");
        try {
          const res = await fetch(`/api/v1/auth/verify?token=${verifyToken}`);
          if (res.ok) {
            const data = await res.json();
            // Cache token locally
            localStorage.setItem("cashgenius_token", data.token);
            localStorage.setItem("cashgenius_email", data.user.email);
            setToken(data.token);
            setEmail(data.user.email);
            
            // Clean URL query
            window.history.replaceState({}, document.title, window.location.pathname);
            
            // Redirect to dashboard
            setTimeout(() => {
              setCurrentTab("dashboard");
              setNavigating(false);
            }, 1000);
          } else {
            alert("Verification token has expired or is invalid.");
            setNavigating(false);
          }
        } catch (e) {
          console.error(e);
          setNavigating(false);
        }
      };
      executeVerification();
    }
  }, []);

  // Emulate page transition delay with loader
  const navigateTo = (tabName: "home" | "pricing" | "dashboard" | "docs") => {
    if (tabName === currentTab) return;
    setMobileMenuOpen(false);
    setNavigating(true);
    
    const messages = {
      home: "COMPILING HOMEPAGE NODE MODULES...",
      pricing: "SYNCHRONIZING PRICING TIERS...",
      dashboard: "RECOVERING FINANCIAL RECORDS DATABASE...",
      docs: "BOOTING SWAGGER DOCUMENTATION ENGINE..."
    };
    
    setNavMessage(messages[tabName]);
    setLastTab(currentTab);
    
    setTimeout(() => {
      setCurrentTab(tabName);
      setNavigating(false);
    }, 900);
  };

  // Disposable email checker client-side
  const checkIsDisposable = (emailStr: string): boolean => {
    if (!emailStr || typeof emailStr !== "string") return false;
    const parts = emailStr.split("@");
    if (parts.length < 2) return false;
    const domain = parts[1].toLowerCase().trim();
    
    const disposableDomains = [
      "mailinator.com", "tempmail.com", "10minutemail.com", "guerrillamail.com",
      "yopmail.com", "dispostable.com", "sharklasers.com", "guerrillamailblock.com",
      "guerrillamail.net", "guerrillamail.org", "guerrillamail.biz", "getairmail.com",
      "burnermail.io", "throwawaymail.com", "temp-mail.org", "fakeinbox.com",
      "mytrashmail.com", "trashmail.com", "maildrop.cc", "tempail.com",
      "getnada.com", "moakt.com", "owlymail.com", "boun.cr", "inboxkitten.com",
      "temp-mail.io", "tempmailo.com", "duck.com", "burner.com", "throwaway.com",
      "tempmailaddress.com", "disposable.com", "tempmail.net", "generator.email",
      "disposalby.com", "vintomaper.com", "chapsmail.com", "10minutemail.co.za",
      "10minutemail.net", "tempmail.la", "guerillamail.com"
    ];
    
    if (disposableDomains.includes(domain)) return true;
    
    const keywords = ["tempmail", "temp-mail", "throwaway", "disposable", "mailinator", "10minutemail", "guerrillamail", "fakeinbox", "trashmail"];
    for (const keyword of keywords) {
      if (domain.includes(keyword)) return true;
    }
    return false;
  };

  // Sign in triggers
  const handleRequestAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = authEmailInput.trim();
    if (!cleanEmail) return;

    setAuthFeedback(null);
    setSimulatedVerificationLink(null);

    // Client-side disposable check
    if (checkIsDisposable(cleanEmail)) {
      setAuthFeedback("Disposable email addresses are strictly prohibited on CashGenius.");
      return;
    }

    setAuthLoading(true);

    try {
      const res = await fetch("/api/v1/auth/send-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail })
      });

      if (res.ok) {
        const data = await res.json();
        setAuthFeedback("A verification hmac link has been compiled. Check below.");
        
        // Expose link immediately for local developer simulation ease!
        if (data.simulatedLink) {
          setSimulatedVerificationLink(data.simulatedLink);
        }
      } else {
        const errData = await res.json().catch(() => ({}));
        setAuthFeedback(errData.error || "Server authentication module pipeline is busy. Try again.");
      }
    } catch (err) {
      setAuthFeedback("Connection timeout to Express API container.");
    } finally {
      setAuthLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("cashgenius_token");
    localStorage.removeItem("cashgenius_email");
    setToken("");
    setEmail("");
    navigateTo("home");
  };

  return (
    <div className="min-h-screen flex flex-col font-sans antialiased text-black select-text bg-neo-bg">
      {/* 1. VISUAL PAGE NAVIGATING PRELOADER */}
      {navigating && (
        <PreLoader message={navMessage} duration={900} />
      )}

      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white border-b-4 border-black">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo element with CashGenius theme */}
          <div 
            onClick={() => navigateTo("home")}
            className="flex items-center gap-2 cursor-pointer py-1 px-3 neo-border bg-neo-yellow text-black select-none neo-clickable font-extrabold text-xl tracking-tight uppercase"
            id="brand-logo-desktop"
          >
            <Coins className="w-5 h-5 text-black stroke-[2.5]" />
            <span>CASHGENIUS</span>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 font-mono font-bold text-sm">
            <button 
              onClick={() => navigateTo("home")} 
              className={`hover:text-neo-pink transition-colors relative cursor-pointer uppercase ${
                currentTab === "home" ? "text-neo-pink underline decoration-2 underline-offset-4" : "text-black"
              }`}
            >
              FEAtures
            </button>
            <button 
              onClick={() => navigateTo("pricing")} 
              className={`hover:text-neo-pink transition-colors relative cursor-pointer uppercase ${
                currentTab === "pricing" ? "text-neo-pink underline decoration-2 underline-offset-4" : "text-black"
              }`}
            >
              PRICING PLANS
            </button>
            <button 
              onClick={() => navigateTo("docs")} 
              className={`hover:text-neo-pink transition-colors relative cursor-pointer uppercase ${
                currentTab === "docs" ? "text-neo-pink underline decoration-2 underline-offset-4" : "text-black"
              }`}
            >
              developer docs
            </button>
          </nav>

          {/* Console Action trigger */}
          <div className="hidden md:flex items-center gap-4">
            {/* Theme Toggle Button Desktop */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="neo-border bg-white text-black p-2 neo-clickable cursor-pointer flex items-center justify-center h-10 w-10 shrink-0"
              title="Toggle Dark Mode"
              id="theme-toggle-desktop"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5 text-black" />}
            </button>

            {token ? (
              <>
                <button
                  onClick={() => navigateTo("dashboard")}
                  className="neo-border bg-neo-cyan text-black font-extrabold px-4 py-2 text-xs tracking-wider uppercase neo-clickable cursor-pointer"
                >
                  Active Console
                </button>
                <button
                  onClick={logout}
                  className="font-mono text-xs font-bold hover:text-neo-pink underline uppercase"
                >
                  SHUT DOWN
                </button>
              </>
            ) : (
              <a
                href="#signup"
                onClick={() => navigateTo("home")}
                className="neo-border bg-neo-pink text-white font-extrabold px-5 py-2.5 text-xs tracking-wider uppercase neo-clickable cursor-pointer"
              >
                Sign In Console
              </a>
            )}
          </div>

          {/* Mobile Theme Toggle and Hamburger row */}
          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 neo-border bg-white text-black neo-clickable cursor-pointer flex items-center justify-center h-10 w-10 shrink-0"
              title="Toggle Dark Mode"
              id="theme-toggle-mobile"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 neo-border bg-white text-black neo-clickable cursor-pointer flex items-center justify-center h-10 w-10"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu toggle panel */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t-4 border-black bg-white p-6 space-y-4 font-mono font-bold text-sm">
            <button 
              onClick={() => navigateTo("home")} 
              className="block w-full text-left py-2 border-b border-gray-100 uppercase"
            >
              Features
            </button>
            <button 
              onClick={() => navigateTo("pricing")} 
              className="block w-full text-left py-2 border-b border-gray-100 uppercase"
            >
              Pricing Plans
            </button>
            <button 
              onClick={() => navigateTo("docs")} 
              className="block w-full text-left py-2 border-b border-gray-100 uppercase"
            >
              Developer Docs
            </button>
            
            <div className="pt-4 flex flex-col gap-3">
              {token ? (
                <>
                  <button
                    onClick={() => navigateTo("dashboard")}
                    className="w-full neo-border text-center bg-neo-cyan p-3 text-xs uppercase font-extrabold neo-clickable"
                  >
                    Go To Console
                  </button>
                  <button
                    onClick={logout}
                    className="w-full text-center text-xs underline uppercase text-gray-600 font-bold"
                  >
                    Shut down session
                  </button>
                </>
              ) : (
                <a
                  href="#signup"
                  onClick={() => navigateTo("home")}
                  className="w-full neo-border text-center bg-neo-pink text-white p-3 text-xs uppercase font-extrabold neo-clickable"
                >
                  Sign In / Verify
                </a>
              )}
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-12">
        
        {/* VIEWPORTS RENDERING */}
        
        {/* TAB 1: LANDING PAGE */}
        {currentTab === "home" && (
          <div className="space-y-16">
            
            {/* HERO SECTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                
                <div className="inline-flex gap-2 items-center neo-border bg-white px-3 py-1 neo-shadow-sm self-start">
                  <Sparkles className="w-4 h-4 text-neo-pink fill-neo-pink" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-black">
                    CASHGENIUS RETRO FLUIDITY
                  </span>
                </div>

                <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none text-black uppercase">
                  FINANCIAL <span className="bg-neo-yellow px-2 py-0.5 border-4 border-black inline-block transform -rotate-1">ACCOUNTING</span> WITHOUT SLOP.
                </h1>

                <p className="text-lg font-medium text-gray-800 max-w-xl leading-relaxed">
                  Track expenses, manage accumulated savings, and generate detailed comparatives over 3 months, 6 months, and 1 year cycles. Pure HTML borders. Real JWT authenticity. Absolute data clarity.
                </p>

                <div className="flex flex-wrap gap-4 pt-2">
                  <a
                    href="#signup"
                    className="neo-border bg-neo-pink text-white font-extrabold px-6 py-3.5 text-sm uppercase tracking-wide neo-clickable flex items-center gap-2"
                  >
                    Open Console terminal <ArrowRight className="w-4 h-4" />
                  </a>
                  <button
                    onClick={() => navigateTo("docs")}
                    className="neo-border bg-white text-black font-extrabold px-6 py-3.5 text-sm uppercase tracking-wide neo-clickable flex items-center gap-2"
                  >
                    <Code className="w-4 h-4" /> API Controller Schema
                  </button>
                </div>
              </div>

              {/* DEMO VIDEO / YOUTUBE SECTION WITH CASHGENIUS STATIC STYLE */}
              <div className="lg:col-span-5">
                <div className="neo-border bg-white p-3 neo-shadow-lg rounded-none relative">
                  <div className="absolute top-4 left-4 bg-black text-white px-3 py-1 font-mono text-[10px] uppercase font-bold z-10 neo-border-thin">
                    DEMO VIDEO WALKTHROUGH
                  </div>
                  
                  {/* YouTube Embed Player Placeholder */}
                  <div className="w-full aspect-video neo-border-thin bg-black relative flex items-center justify-center overflow-hidden">
                    <iframe
                      className="w-full h-full"
                      src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0&mute=1"
                      title="CashGenius Finance Walkthrough on YouTube"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="no-referrer"
                    ></iframe>
                  </div>

                  <div className="p-3 bg-gray-50 border-t-2 border-black flex items-center justify-between mt-2">
                    <span className="font-mono text-xs font-bold text-black uppercase">COMMERCIAL WALKTHROUGH</span>
                    <span className="font-mono text-[9px] px-2 py-1 bg-neo-green inline-block border border-black font-bold text-black uppercase">LIVE ACTION</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BENTO FEATURES GRID */}
            <div className="space-y-6 pt-10">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h2 className="text-3xl font-black text-black uppercase tracking-tight">Features Console</h2>
                <p className="font-mono text-xs text-semi-dark block uppercase">GRID DEPLOYS OF HIGHEST COMPILATION CAPABILITY</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Feature 1 */}
                <div className="neo-border bg-white p-6 neo-shadow rounded-none space-y-4">
                  <div className="w-12 h-12 bg-neo-yellow neo-border-thin flex items-center justify-center text-black">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-tight">Ranged Analytics</h3>
                  <p className="text-sm text-gray-700 leading-normal">
                    Pivot your financial history cleanly between last 3 months, 6 months, 1 year or historical year benchmarks with interactive indicators.
                  </p>
                </div>

                {/* Feature 2 */}
                <div className="neo-border bg-white p-6 neo-shadow rounded-none space-y-4">
                  <div className="w-12 h-12 bg-neo-pink text-white neo-border-thin flex items-center justify-center">
                    <Database className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-tight">CSV Excel Interchange</h3>
                  <p className="text-sm text-gray-700 leading-normal">
                    Export your complete records with a single click, or download structured templates to bulk ingest data using secure streaming parsers.
                  </p>
                </div>

                {/* Feature 3 */}
                <div className="neo-border bg-white p-6 neo-shadow rounded-none space-y-4">
                  <div className="w-12 h-12 bg-neo-cyan text-black neo-border-thin flex items-center justify-center">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold uppercase tracking-tight">HMAC Passwordless Link</h3>
                  <p className="text-sm text-gray-700 leading-normal">
                    No weak passwords allowed. Secure verification links generated with server-side crypto secrets maintain absolute session assurance.
                  </p>
                </div>

              </div>
            </div>

            {/* DYNAMIC USER TESTIMONIALS */}
            <div className="space-y-6 pt-12 overflow-hidden">
              <div className="text-center max-w-xl mx-auto space-y-2">
                <h2 className="text-3xl font-black text-black uppercase tracking-tight">OPERATOR FEEDBACK</h2>
                <p className="font-mono text-xs text-semi-dark block uppercase">Verified reviews from full stack users</p>
              </div>

              <div className="neo-marquee-container -mx-6 md:-mx-12 lg:-mx-16">
                <div className="neo-marquee-content">
                  {[
                    {
                      quote: "The interface is snappy and clear. No unnecessary cloud bloat. I exported my entire savings file straight to Excel instantly.",
                      author: "Alex Rivers",
                      role: "Capital Integrator",
                      avatarColor: "bg-neo-yellow"
                    },
                    {
                      quote: "JWT links make absolute sense. Secure, passwordless logins which load with skeleton pre-loaders matching CashGenius high-contrast colors perfectly.",
                      author: "Dana Thorne",
                      role: "Risk Assessor",
                      avatarColor: "bg-neo-pink"
                    },
                    {
                      quote: "Dynamic analytics comparisons for last 6 months allowed me to pinpoint utility leaks and raise my savings ratio to 45%.",
                      author: "Marcus Chen",
                      role: "Financial Auditor",
                      avatarColor: "bg-neo-cyan"
                    }
                  ].concat([
                    {
                      quote: "The interface is snappy and clear. No unnecessary cloud bloat. I exported my entire savings file straight to Excel instantly.",
                      author: "Alex Rivers",
                      role: "Capital Integrator",
                      avatarColor: "bg-neo-yellow"
                    },
                    {
                      quote: "JWT links make absolute sense. Secure, passwordless logins which load with skeleton pre-loaders matching CashGenius high-contrast colors perfectly.",
                      author: "Dana Thorne",
                      role: "Risk Assessor",
                      avatarColor: "bg-neo-pink"
                    },
                    {
                      quote: "Dynamic analytics comparisons for last 6 months allowed me to pinpoint utility leaks and raise my savings ratio to 45%.",
                      author: "Marcus Chen",
                      role: "Financial Auditor",
                      avatarColor: "bg-neo-cyan"
                    }
                  ]).map((t, i) => (
                    <div key={i} className="w-[300px] sm:w-[350px] md:w-[400px] flex-shrink-0 neo-border bg-white p-6 neo-shadow rounded-none flex flex-col justify-between space-y-4">
                      <p className="font-medium text-sm text-gray-800 leading-relaxed italic">
                        "{t.quote}"
                      </p>
                      <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                        <div className={`w-10 h-10 neo-border-thin ${t.avatarColor} text-black font-extrabold flex items-center justify-center uppercase font-mono text-xs`}>
                          {t.author.substring(0, 2)}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs uppercase text-black">{t.author}</h4>
                          <p className="font-mono text-[9px] text-gray-500 uppercase">{t.role}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* SIGN IN / REGISTRATION SECTION */}
            <div id="signup" className="pt-12 scroll-mt-24">
              <div className="max-w-2xl mx-auto neo-border bg-white p-8 neo-shadow-lg rounded-none relative">
                {/* Accent colored tab */}
                <div className="absolute top-0 left-0 right-0 h-4 bg-neo-cyan border-b-4 border-black"></div>

                <div className="text-center space-y-2 mb-8 mt-4">
                  <h3 className="text-3xl font-black text-black uppercase tracking-tight">Authentication Terminal</h3>
                  <p className="font-mono text-xs text-gray-500 uppercase leading-none">
                    Enter email to retrieve cryptographic verify link
                  </p>
                </div>

                {token ? (
                  <div className="text-center space-y-4 py-4">
                    <div className="inline-flex p-3 bg-neo-green/20 text-neo-green font-mono text-xs font-bold neo-border">
                      STATUS ONLINE: CONNECTED AS {email}
                    </div>
                    <p className="text-sm font-medium">You are already verified and signed in!</p>
                    <div className="flex justify-center gap-4">
                      <button
                        onClick={() => navigateTo("dashboard")}
                        className="neo-border bg-neo-yellow text-black font-extrabold px-6 py-3 text-xs uppercase tracking-wide neo-clickable"
                      >
                        Launch Console Dashboard
                      </button>
                      <button
                        onClick={logout}
                        className="neo-border bg-white text-black font-extrabold px-6 py-3 text-xs uppercase tracking-wide neo-clickable"
                      >
                        Disconnect Link
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleRequestAuth} className="space-y-6">
                    <div>
                      <label className="block text-xs font-mono font-bold uppercase mb-2">EMAIL ADDRESS</label>
                      <div className="relative">
                        <Mail className="absolute left-3.5 top-3.5 w-5 h-5 text-black" />
                        <input
                          type="email"
                          required
                          placeholder="operator@domain.com"
                          value={authEmailInput}
                          onChange={(e) => setAuthEmailInput(e.target.value)}
                          className="w-full neo-input pl-12 h-12"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full neo-border bg-neo-pink text-white p-3.5 font-black uppercase text-xs tracking-wider neo-clickable flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
                    >
                      <Zap className="w-4 h-4 fill-white" />
                      {authLoading ? "COMPILING LINK..." : "TRANSMIT VERIFICATION REQUEST"}
                    </button>

                    {/* Brand Identifier Division Block */}
                    <div className="relative my-6 flex items-center justify-center pt-2">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t-2 border-black"></div>
                      </div>
                      <span className="relative px-3 bg-white text-[10px] font-mono font-bold uppercase text-gray-500">
                        OR ACCESS VIA PORTAL TICKET
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Google */}
                      <button
                        type="button"
                        onClick={() => handleSocialConnect("google")}
                        disabled={!!socialLoading}
                        className="neo-clickable neo-border-thin bg-neo-yellow text-black font-extrabold p-3 text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                      >
                        <Chrome className="w-4.5 h-4.5 text-black" />
                        <span className="font-mono text-[9px] font-bold">
                          {socialLoading === "google" ? "LOADING..." : "GOOGLE KEY"}
                        </span>
                      </button>

                      {/* GitHub */}
                      <button
                        type="button"
                        onClick={() => handleSocialConnect("github")}
                        disabled={!!socialLoading}
                        className="neo-clickable neo-border-thin bg-white text-black font-extrabold p-3 text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                      >
                        <Github className="w-4.5 h-4.5 text-black" />
                        <span className="font-mono text-[9px] font-bold">
                          {socialLoading === "github" ? "LOADING..." : "GITHUB KEY"}
                        </span>
                      </button>

                      {/* LinkedIn */}
                      <button
                        type="button"
                        onClick={() => handleSocialConnect("linkedin")}
                        disabled={!!socialLoading}
                        className="neo-clickable neo-border-thin bg-neo-cyan text-black font-extrabold p-3 text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                      >
                        <Linkedin className="w-4.5 h-4.5 text-black" />
                        <span className="font-mono text-[9px] font-bold">
                          {socialLoading === "linkedin" ? "LOADING..." : "LINKEDIN KEY"}
                        </span>
                      </button>

                      {/* Microsoft */}
                      <button
                        type="button"
                        onClick={() => handleSocialConnect("microsoft")}
                        disabled={!!socialLoading}
                        className="neo-clickable neo-border-thin bg-neo-green text-black font-extrabold p-3 text-xs uppercase tracking-wide flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                      >
                        <Sparkles className="w-4.5 h-4.5 text-black fill-black" />
                        <span className="font-mono text-[9px] font-bold">
                          {socialLoading === "microsoft" ? "LOADING..." : "MS KEY"}
                        </span>
                      </button>
                    </div>

                    {authFeedback && (
                      <div className={`p-4 neo-border font-mono text-xs uppercase text-center ${
                        authFeedback.includes("compiled") ? "bg-neo-green/20 text-black border-neo-green" : "bg-neo-pink/20 text-neo-pink border-neo-pink font-bold"
                      }`}>
                        {authFeedback}
                      </div>
                    )}

                    {/* Highly interactive simulation box for sandbox env */}
                    {simulatedVerificationLink && (
                      <div className="p-4 bg-neo-yellow/20 border-2 border-black space-y-3">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase text-black">
                          <Bookmark className="w-4 h-4 text-black fill-neo-yellow" />
                          <span>📬 Simulated Verification Mail System</span>
                        </div>
                        <p className="text-[11px] font-mono text-gray-700 leading-normal">
                          In real cloud deployments, this transacts a cryptographic verify link directly to your inbox. In AI Studio's preview sandbox, click the button below to instantly complete registration!
                        </p>
                        <a
                          href={simulatedVerificationLink}
                          className="inline-block w-full text-center neo-border bg-white text-black p-2 text-xs font-black uppercase tracking-wider neo-clickable"
                        >
                          Complete Verification Integration →
                        </a>
                      </div>
                    )}
                  </form>
                )}
              </div>
            </div>

          </div>
        )}

        {/* TAB 2: PRICING PLANS */}
        {currentTab === "pricing" && (
          <div className="space-y-12">
            <div className="text-center max-w-xl mx-auto space-y-2">
              <h2 className="text-4xl font-black text-black uppercase tracking-tight">PRICING TIERS</h2>
              <p className="font-mono text-xs text-gray-500 uppercase">Deploy custom plans with instant access modules</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6">
              
              {/* Plan 1 */}
              <div className="neo-border bg-white p-8 neo-shadow rounded-none flex flex-col justify-between relative">
                <div>
                  <span className="bg-gray-100 text-black px-2.5 py-1 font-mono text-[10px] uppercase font-bold text-center border border-black inline-block">
                    BASIC CONTAINER
                  </span>
                  <h3 className="text-2xl font-bold uppercase tracking-tight mt-4">Free Access</h3>
                  <div className="my-4 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-black">$0</span>
                    <span className="font-mono text-xs text-gray-600">/ MONTHLY</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-normal">
                    Perfect to manually track expenses, log savings items, and review standard 3-month comparison indicators.
                  </p>
                  
                  <ul className="space-y-2.5 mt-6 font-mono text-xs text-black">
                    <li className="flex items-center gap-2">✓ MANUAL RECORD LOGGER</li>
                    <li className="flex items-center gap-2">✓ 3-MONTH ANALYTICS WINDOW</li>
                    <li className="flex items-center gap-2">✓ DOCK SKELETON LOADERS</li>
                    <li className="flex items-center gap-2 text-gray-400">✗ EXCEL MIGRATIONS</li>
                  </ul>
                </div>
                <div className="pt-8">
                  <a
                    href="#signup"
                    onClick={() => navigateTo("home")}
                    className="block w-full text-center neo-border bg-white text-black p-3 text-xs font-bold uppercase tracking-wider neo-clickable"
                  >
                    SELECT PLAN
                  </a>
                </div>
              </div>

              {/* Plan 2 - Featured */}
              <div className="neo-border bg-white p-8 neo-shadow-lg rounded-none flex flex-col justify-between relative border-neo-pink">
                <div className="absolute -top-3.5 right-6 bg-neo-pink text-white px-3 py-1 font-mono text-[10px] uppercase font-extrabold neo-border-thin shadow-sm">
                  HIGHEST COMPILATION
                </div>
                <div>
                  <span className="bg-neo-yellow text-black px-2.5 py-1 font-mono text-[10px] uppercase font-bold text-center border border-black inline-block">
                    OPERATOR PREMIUM
                  </span>
                  <h3 className="text-2xl font-bold uppercase tracking-tight mt-4">Genius Premium</h3>
                  <div className="my-4 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-black">$5</span>
                    <span className="font-mono text-xs text-gray-600">/ MONTHLY</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-normal">
                    Designed for heavy data loggers. Ingest whole CSV streams instantly, view 6-month & 1-year comparatives, and export database files seamlessly.
                  </p>

                  <ul className="space-y-2.5 mt-6 font-mono text-xs text-black">
                    <li className="flex items-center gap-2">✓ ALL MANUAL REGISTER CAPABILITIES</li>
                    <li className="flex items-center gap-2">✓ 6-MONTH & 1-YEAR TIMELINE SHAPES</li>
                    <li className="flex items-center gap-2">✓ BULK CSV IMPORTING PIPELINES</li>
                    <li className="flex items-center gap-2">✓ ONE-CLICK EXCEL EXPORTS</li>
                  </ul>
                </div>
                <div className="pt-8">
                  <a
                    href="#signup"
                    onClick={() => navigateTo("home")}
                    className="block w-full text-center neo-border bg-neo-pink text-white p-3 text-xs font-bold uppercase tracking-wider neo-clickable"
                  >
                    SELECT PLAN
                  </a>
                </div>
              </div>

              {/* Plan 3 */}
              <div className="neo-border bg-white p-8 neo-shadow rounded-none flex flex-col justify-between relative">
                <div>
                  <span className="bg-gray-100 text-black px-2.5 py-1 font-mono text-[10px] uppercase font-bold text-center border border-black inline-block">
                    DEVELOPER CLOUD
                  </span>
                  <h3 className="text-2xl font-bold uppercase tracking-tight mt-4">Genius Dev Pro</h3>
                  <div className="my-4 flex items-baseline gap-1">
                    <span className="text-4xl font-black text-black">$19</span>
                    <span className="font-mono text-xs text-gray-600">/ MONTHLY</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-normal">
                    Geared for power users and web developers. Full Swagger OpenAPI controller access, rate status views, and sandbox test utilities.
                  </p>

                  <ul className="space-y-2.5 mt-6 font-mono text-xs text-black">
                    <li className="flex items-center gap-2">✓ POWER PACK BULK INGESTIONS</li>
                    <li className="flex items-center gap-2">✓ REST API SWAGGER REFERENCE CONSOLE</li>
                    <li className="flex items-center gap-2">✓ SYSTEM RATE LIMITERS VIEWER</li>
                    <li className="flex items-center gap-2">✓ UNIT TEST METHODS & OVERVIEW LOGS</li>
                  </ul>
                </div>
                <div className="pt-8">
                  <a
                    href="#signup"
                    onClick={() => navigateTo("home")}
                    className="block w-full text-center neo-border bg-white text-black p-3 text-xs font-bold uppercase tracking-wider neo-clickable"
                  >
                    SELECT PLAN
                  </a>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: SIGNED IN EXPENSE TRACKER DASHBOARD */}
        {currentTab === "dashboard" && (
          token ? (
            <Dashboard token={token} email={email} />
          ) : (
            <div className="neo-border bg-white p-12 text-center neo-shadow-lg max-w-2xl mx-auto space-y-6">
              <div className="inline-flex p-4 bg-neo-pink/20 text-neo-pink font-mono text-xs font-bold border-2 border-neo-pink tracking-tight uppercase">
                CRITICAL SECURITY RESTRICTION: AUTH_REQUIRED
              </div>
              <h2 className="text-3xl font-black uppercase text-black">Active Session Required</h2>
              <p className="text-sm text-gray-700 leading-normal max-w-md mx-auto">
                Only authenticated operators are authorized to synchronize financial files or ingest bulk datasets. Return to Features and dispatch a verification ticket.
              </p>
              <button
                onClick={() => navigateTo("home")}
                className="neo-border bg-neo-yellow text-black font-extrabold px-6 py-3 text-xs uppercase tracking-wide neo-clickable inline-block"
              >
                Access Sign In Terminal
              </button>
            </div>
          )
        )}

        {/* TAB 4: SWAGGER DOCS & COMPILER TESTING DETAILS */}
        {currentTab === "docs" && (
          <DocumentationPanel token={token} />
        )}

      </main>

      {/* FOOTER DISCLAIMERS */}
      <footer className="bg-white border-t-4 border-black py-12 mt-12">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="md:col-span-2 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 neo-border bg-neo-yellow text-black font-black uppercase tracking-tight text-md" id="brand-logo-footer">
              <Coins className="w-4 h-4 text-black" />
              <span>CASHGENIUS</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed font-mono uppercase">
              DEPLOYS EXCLUSIVELY SECURED TRANSACTIONS NATIVELY. All files processed server-side under full JWT protection.
            </p>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <p className="font-bold text-black uppercase">RESOURCES</p>
            <ul className="space-y-2 text-gray-700 uppercase">
              <li>
                <button onClick={() => navigateTo("docs")} className="hover:text-neo-pink hover:underline uppercase text-left">
                  DEVELOPER SECRETS
                </button>
              </li>
              <li>
                <a href="/api/v1/openapi.json" target="_blank" className="hover:text-neo-pink hover:underline">
                  OPENAPI SPECS
                </a>
              </li>
              <li>
                <a href="#signup" onClick={() => navigateTo("home")} className="hover:text-neo-pink hover:underline">
                  AUTHENTICATOR LINK
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3 font-mono text-xs">
            <p className="font-bold text-black uppercase">LEGALITIES</p>
            <ul className="space-y-2 text-gray-700 uppercase">
              <li>
                <span className="hover:text-neo-pink cursor-pointer">TERMS OF SERVICE</span>
              </li>
              <li>
                <span className="hover:text-neo-pink cursor-pointer">PRIVACY PROTOCOL</span>
              </li>
              <li>
                <span className="hover:text-neo-pink cursor-pointer">SUPPORT SUBSYSTEMS</span>
              </li>
            </ul>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 mt-8 border-t-2 border-black flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] text-gray-500 uppercase">
          <p>© 2026 CASHGENIUS FINANCE STACKS. ALL DIRECT SYSTEM PERMISSIONS REGISTERED.</p>
          <p>FRAME INGRESS: Port 3000 (SECURE)</p>
        </div>
      </footer>
    </div>
  );
}
