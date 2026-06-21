import React, { useState, useEffect, useTransition, useMemo } from "react";
import { Expense, Savings, PeriodType, EXPENSE_CATEGORIES, SAVINGS_CATEGORIES, RateLimitData } from "../types";
import CustomChart from "./CustomChart";
import SkeletonLoader from "./SkeletonLoader";
import { 
  DollarSign, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  TrendingUp, 
  ArrowRight, 
  Calculator, 
  AlertTriangle,
  RefreshCw,
  FileSpreadsheet
} from "lucide-react";

interface DashboardProps {
  token: string;
  email: string;
}

export default function Dashboard({ token, email }: DashboardProps) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [savings, setSavings] = useState<Savings[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"logs" | "import">("logs");
  const [period, setPeriod] = useState<PeriodType>("6months");
  
  // Rate limits dynamic response state
  const [rateLimit, setRateLimit] = useState<RateLimitData | null>(null);

  // New Record Forms State
  const [expAmount, setExpAmount] = useState("");
  const [expCategory, setExpCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [expDate, setExpDate] = useState(new Date().toISOString().split("T")[0]);
  const [expDesc, setExpDesc] = useState("");

  const [savAmount, setSavAmount] = useState("");
  const [savCategory, setSavCategory] = useState(SAVINGS_CATEGORIES[0]);
  const [savDate, setSavDate] = useState(new Date().toISOString().split("T")[0]);
  const [savDesc, setSavDesc] = useState("");

  // Import State
  const [importType, setImportType] = useState<"expenses" | "savings">("expenses");
  const [csvText, setCsvText] = useState("");
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Helper to capture rate limit headers
  const updateRateLimits = (headers: Headers) => {
    const limit = headers.get("X-RateLimit-Limit");
    const remaining = headers.get("X-RateLimit-Remaining");
    const reset = headers.get("X-RateLimit-Reset");
    if (limit && remaining && reset) {
      setRateLimit({
        limit: Number(limit),
        remaining: Number(remaining),
        reset: Number(reset)
      });
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const authHeader = { Authorization: `Bearer ${token}` };
      
      const [resExp, resSav] = await Promise.all([
        fetch("/api/v1/expenses", { headers: authHeader }),
        fetch("/api/v1/savings", { headers: authHeader })
      ]);

      updateRateLimits(resExp.headers);

      if (resExp.ok && resSav.ok) {
        const dataExp = await resExp.json();
        const dataSav = await resSav.json();
        setExpenses(dataExp);
        setSavings(dataSav);
      }
    } catch (e) {
      console.error("Failed to compile financial state", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  // Form Submissions (Using Reactive Form style states)
  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || isNaN(Number(expAmount))) return;

    try {
      const res = await fetch("/api/v1/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: Number(expAmount),
          category: expCategory,
          date: expDate,
          description: expDesc
        })
      });
      updateRateLimits(res.headers);

      if (res.ok) {
        const newItem = await res.json();
        setExpenses((prev) => [newItem, ...prev]);
        setExpAmount("");
        setExpDesc("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSavings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!savAmount || isNaN(Number(savAmount))) return;

    try {
      const res = await fetch("/api/v1/savings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: Number(savAmount),
          category: savCategory,
          date: savDate,
          description: savDesc
        })
      });
      updateRateLimits(res.headers);

      if (res.ok) {
        const newItem = await res.json();
        setSavings((prev) => [newItem, ...prev]);
        setSavAmount("");
        setSavDesc("");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/expenses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      updateRateLimits(res.headers);
      if (res.ok) {
        setExpenses((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteSavings = async (id: string) => {
    try {
      const res = await fetch(`/api/v1/savings/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      updateRateLimits(res.headers);
      if (res.ok) {
        setSavings((prev) => prev.filter((item) => item.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Export CSV functions
  const triggerCsvDownload = (headers: string[], rows: any[], fileName: string) => {
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.map((val: any) => `"${val.toString().replace(/"/g, '""')}"`).join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportExpenses = () => {
    const headers = ["ID", "Category", "Date", "Description", "Amount (USD)"];
    const rows = expenses.map((e) => [e.id, e.category, e.date, e.description, e.amount]);
    triggerCsvDownload(headers, rows, `CashGeniusExpenseReport_${period}.csv`);
  };

  const exportSavings = () => {
    const headers = ["ID", "Category", "Date", "Description", "Amount (USD)"];
    const rows = savings.map((s) => [s.id, s.category, s.date, s.description, s.amount]);
    triggerCsvDownload(headers, rows, `CashGeniusSavingsReport_${period}.csv`);
  };

  // Import Handler (Parses pasted CSV and sends to Server-Backend)
  const handleImportCsv = () => {
    setImportStatus(null);
    if (!csvText.trim()) return;

    startTransition(async () => {
      try {
        const lines = csvText.split("\n");
        const itemsToImport: any[] = [];
        
        // Skip header line
        for (let i = 1; i < lines.length; i++) {
          const line = lines[i].trim();
          if (!line) continue;
          
          // Match standard comma separation while accounting for potential quotes
          const cols = line.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/);
          if (cols.length >= 3) {
            const amount = Number(cols[0].trim().replace(/"/g, ''));
            const category = cols[1].trim().replace(/"/g, '');
            const date = cols[2].trim().replace(/"/g, '');
            const description = cols[3] ? cols[3].trim().replace(/"/g, '') : "Imported row";

            if (!isNaN(amount) && category && date) {
              itemsToImport.push({ amount, category, date, description });
            }
          }
        }

        if (itemsToImport.length === 0) {
          setImportStatus("ERROR: No valid template formats detected. Make sure header matches!");
          return;
        }

        const res = await fetch("/api/v1/import", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ type: importType, items: itemsToImport })
        });

        if (res.ok) {
          const result = await res.json();
          setImportStatus(`SUCCESS: Successfully synchronized ${result.count} data nodes.`);
          setCsvText("");
          fetchData();
        } else {
          setImportStatus("ERROR: API endpoint failed to digest imports.");
        }
      } catch (err) {
        console.error(err);
        setImportStatus("CRITICAL: Failed to parse import stream.");
      }
    });
  };

  // FILTERED ANALYTICS AND METRIC CALCULATION
  const analyticsData = useMemo(() => {
    const now = new Date();
    
    // Period date limits
    let startDateLimit = new Date();
    let isHistoricalLastYear = false;
    
    if (period === "3months") {
      startDateLimit.setMonth(now.getMonth() - 2);
      startDateLimit.setDate(1);
    } else if (period === "6months") {
      startDateLimit.setMonth(now.getMonth() - 5);
      startDateLimit.setDate(1);
    } else if (period === "1year") {
      startDateLimit.setFullYear(now.getFullYear() - 1);
    } else if (period === "lastyear") {
      isHistoricalLastYear = true;
    }

    // Filter datasets based on selection
    const filterFn = (item: any) => {
      const itemDate = new Date(item.date);
      if (isNaN(itemDate.getTime())) return false;
      
      if (isHistoricalLastYear) {
        const lastYear = now.getFullYear() - 1;
        return itemDate.getFullYear() === lastYear;
      }
      return itemDate >= startDateLimit && itemDate <= now;
    };

    const filteredExpenses = expenses.filter(filterFn);
    const filteredSavings = savings.filter(filterFn);

    // Compute month groupings for charts
    const monthlyGroups: { [key: string]: { label: string; expenses: number; savings: number } } = {};

    filteredExpenses.forEach((e) => {
      const monthStr = e.date.substring(0, 7); // e.g. "2026-06"
      if (!monthlyGroups[monthStr]) {
        monthlyGroups[monthStr] = { label: monthStr, expenses: 0, savings: 0 };
      }
      monthlyGroups[monthStr].expenses += e.amount;
    });

    filteredSavings.forEach((s) => {
      const monthStr = s.date.substring(0, 7);
      if (!monthlyGroups[monthStr]) {
        monthlyGroups[monthStr] = { label: monthStr, expenses: 0, savings: 0 };
      }
      monthlyGroups[monthStr].savings += s.amount;
    });

    // Sort months chronologically
    const sortedTimeline = Object.values(monthlyGroups).sort((a, b) => a.label.localeCompare(b.label));

    // Overall Totals
    const totalExp = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
    const totalSav = filteredSavings.reduce((sum, s) => sum + s.amount, 0);
    const surplus = totalSav - totalExp;
    const savingsRatio = totalSav + totalExp > 0 ? Math.round((totalSav / (totalSav + totalExp)) * 100) : 0;

    return {
      timeline: sortedTimeline,
      totalExpenses: totalExp,
      totalSavings: totalSav,
      surplus,
      savingsRatio,
      filteredExpenses,
      filteredSavings
    };
  }, [expenses, savings, period]);

  // CSV Template helper
  const csvTemplate = `Amount,Category,Date,Description
250,Utilities,2026-06-15,Water electricity bill
1200,Rent,2026-06-01,Monthly rent payout
85,Food,2026-06-18,Weekly groceries`;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Welcome Title & Rate limiter details */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 neo-border bg-neo-yellow neo-shadow rounded-none">
        <div>
          <h1 className="text-3xl font-black text-black leading-tight tracking-tight uppercase">
            Console Terminal
          </h1>
          <p className="text-xs font-mono text-black font-semibold uppercase mt-1">
            Logged in: <span className="underline">{email}</span>
          </p>
        </div>

        {rateLimit && (
          <div className="bg-white px-4 py-2 neo-border-thin font-mono text-[10px] space-y-1 self-start md:self-auto leading-none text-black">
            <p className="font-bold uppercase tracking-wider text-neo-pink">SYSTEM RATE STATUS:</p>
            <p>• CAP REMAINING: {rateLimit.remaining} / {rateLimit.limit}</p>
            <p>• WINDOW RESET: {rateLimit.reset}s</p>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-6">
          <SkeletonLoader type="chart" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <SkeletonLoader type="list" />
            <SkeletonLoader type="list" />
          </div>
        </div>
      ) : (
        <>
          {/* COMPARISON RANGE CONTROLLER */}
          <div className="neo-border bg-white p-6 neo-shadow rounded-none">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold font-sans text-black tracking-tight uppercase flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-neo-pink" />
                  Detailed Comparatives & Trends
                </h2>
                <p className="text-xs font-mono text-gray-500 uppercase mt-0.5">
                  Analyze dynamic margins across custom-ranged metrics
                </p>
              </div>

              {/* Ranged Filters */}
              <div className="flex flex-wrap gap-2 border-2 border-black p-1 self-start rounded-none">
                {[
                  { id: "3months", label: "LAST 3 MONTHS" },
                  { id: "6months", label: "LAST 6 MONTHS" },
                  { id: "1year", label: "LAST 1 YEAR" },
                  { id: "lastyear", label: "LAST CALENDAR YEAR" }
                ].map((b) => (
                  <button
                    key={b.id}
                    onClick={() => setPeriod(b.id as PeriodType)}
                    className={`px-3 py-1.5 font-mono text-xs font-bold transition-all cursor-pointer ${
                      period === b.id ? "bg-neo-pink text-white neo-shadow-sm" : "bg-white text-black hover:bg-gray-100"
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
            </div>

            {/* QUICK KPIS CARDS */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              <div className="neo-border p-4 bg-white neo-shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono font-bold text-gray-500 uppercase">Total Period Savings</p>
                  <p className="text-2xl font-black text-black mt-1">${analyticsData.totalSavings.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 neo-border-thin bg-neo-green flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-black" />
                </div>
              </div>

              <div className="neo-border p-4 bg-white neo-shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono font-bold text-gray-500 uppercase">Total Ranged Expenses</p>
                  <p className="text-2xl font-black text-neo-pink mt-1">${analyticsData.totalExpenses.toLocaleString()}</p>
                </div>
                <div className="w-10 h-10 neo-border-thin bg-neo-pink/20 flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-black" />
                </div>
              </div>

              <div className="neo-border p-4 bg-white neo-shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono font-bold text-gray-500 uppercase">Net Financial Surplus</p>
                  <p className={`text-2xl font-black mt-1 ${analyticsData.surplus >= 0 ? "text-neo-green" : "text-neo-pink"}`}>
                    ${analyticsData.surplus.toLocaleString()}
                  </p>
                </div>
                <div className="w-10 h-10 neo-border-thin bg-neo-cyan/20 flex items-center justify-center">
                  <Calculator className="w-5 h-5 text-black" />
                </div>
              </div>

              <div className="neo-border p-4 bg-white neo-shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs font-mono font-bold text-gray-500 uppercase">Target Savings Ratio</p>
                  <p className="text-2xl font-black text-black mt-1">{analyticsData.savingsRatio}%</p>
                </div>
                <div className="w-10 h-10 neo-border-thin bg-neo-yellow flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-black" />
                </div>
              </div>
            </div>

            {/* CHART VIEWPORTS */}
            <div className="mt-8">
              <CustomChart 
                data={analyticsData.timeline} 
                title={`Historical Margin Stream Comparison (${period.toUpperCase()})`} 
              />
            </div>

            {/* EXPORTS PANELS */}
            <div className="mt-6 p-4 neo-border bg-neo-bg flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <p className="font-extrabold text-sm text-black uppercase">Compile Dynamic Spreadsheets</p>
                <p className="text-xs text-gray-700 font-mono">EXPORT CURRENT RANGE CRITERIA NODE LOGS NATIVELY</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={exportSavings}
                  className="neo-border bg-neo-green text-black px-4 py-2 text-xs font-bold font-mono tracking-wider neo-clickable flex items-center gap-2 cursor-pointer uppercase"
                >
                  <Download className="w-4 h-4" />
                  Excel Savings
                </button>
                <button
                  onClick={exportExpenses}
                  className="neo-border bg-neo-pink text-white px-4 py-2 text-xs font-bold font-mono tracking-wider neo-clickable flex items-center gap-2 cursor-pointer uppercase"
                >
                  <Download className="w-4 h-4" />
                  Excel Expenses
                </button>
              </div>
            </div>
          </div>

          {/* DUAL WORKSPACE TABS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* MANUAL ENTRY WORKSPACE */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Add Expense Form */}
              <div className="neo-border bg-white p-6 neo-shadow rounded-none">
                <h3 className="text-lg font-black text-black uppercase tracking-tight mb-4 border-b-2 border-black pb-2">
                  ✍️ Add Expense Record
                </h3>
                
                <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Amount (USD)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 150"
                      value={expAmount}
                      onChange={(e) => setExpAmount(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Category Pivot</label>
                    <select
                      value={expCategory}
                      onChange={(e) => setExpCategory(e.target.value)}
                      className="w-full neo-input"
                    >
                      {EXPENSE_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Date Node</label>
                    <input
                      type="date"
                      required
                      value={expDate}
                      onChange={(e) => setExpDate(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Description</label>
                    <input
                      type="text"
                      placeholder="Groceries, gas, etc."
                      value={expDesc}
                      onChange={(e) => setExpDesc(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full neo-border bg-neo-pink text-white p-3 font-extrabold uppercase text-xs tracking-wider neo-clickable flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Register Expense Node
                    </button>
                  </div>
                </form>
              </div>

              {/* Add Savings Form */}
              <div className="neo-border bg-white p-6 neo-shadow rounded-none">
                <h3 className="text-lg font-black text-black uppercase tracking-tight mb-4 border-b-2 border-black pb-2">
                  ✍️ Add Savings Record
                </h3>

                <form onSubmit={handleAddSavings} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Amount (USD)</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 500"
                      value={savAmount}
                      onChange={(e) => setSavAmount(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Category Pivot</label>
                    <select
                      value={savCategory}
                      onChange={(e) => setSavCategory(e.target.value)}
                      className="w-full neo-input"
                    >
                      {SAVINGS_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>{cat.toUpperCase()}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Date Node</label>
                    <input
                      type="date"
                      required
                      value={savDate}
                      onChange={(e) => setSavDate(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-mono font-bold uppercase mb-1">Description</label>
                    <input
                      type="text"
                      placeholder="Salary deposit, stock dividend"
                      value={savDesc}
                      onChange={(e) => setSavDesc(e.target.value)}
                      className="w-full neo-input"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      className="w-full neo-border bg-neo-green text-black p-3 font-extrabold uppercase text-xs tracking-wider neo-clickable flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" /> Register Savings Node
                    </button>
                  </div>
                </form>
              </div>

            </div>

            {/* TAB VIEWPORTS: SAVED DATA LOGS vs CSV WORKSPACE */}
            <div className="lg:col-span-1 space-y-6">
              
              <div className="neo-border bg-white p-6 neo-shadow rounded-none">
                <div className="flex border-2 border-black rounded-none mb-4 overflow-hidden">
                  <button
                    onClick={() => setActiveTab("logs")}
                    className={`flex-1 px-3 py-2 font-mono text-xs font-bold uppercase transition-all ${
                      activeTab === "logs" ? "bg-neo-yellow text-black" : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    Quick Log Summary
                  </button>
                  <button
                    onClick={() => setActiveTab("import")}
                    className={`flex-1 px-3 py-2 font-mono text-xs font-bold uppercase border-l-2 border-black transition-all ${
                      activeTab === "import" ? "bg-neo-pink text-white" : "bg-white hover:bg-gray-100"
                    }`}
                  >
                    Bulk Import csv
                  </button>
                </div>

                {activeTab === "logs" ? (
                  <div className="space-y-4">
                    <h3 className="font-bold text-sm tracking-tight text-gray-800 uppercase">
                      Recent Activity Nodes
                    </h3>

                    {expenses.length === 0 && savings.length === 0 ? (
                      <p className="font-mono text-xs text-gray-500 text-center py-6 border-2 border-dashed border-black">
                        NO ACTIVE FILE NODES REGISTERED
                      </p>
                    ) : (
                      <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                        {/* Merge and sort the logs */}
                        {[
                          ...expenses.map((e) => ({ ...e, type: "expense" as const })),
                          ...savings.map((s) => ({ ...s, type: "savings" as const }))
                        ]
                          .sort((a, b) => b.date.localeCompare(a.date))
                          .slice(0, 10)
                          .map((item) => (
                            <div 
                              key={item.id} 
                              className={`neo-border-thin p-3 bg-white hover:scale-[1.01] transition-transform ${
                                item.type === "expense" ? "hover:border-neo-pink" : "hover:border-neo-green"
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className={`px-2 py-0.5 font-mono text-[8px] font-extrabold text-black uppercase neo-border-thin mr-2 ${
                                    item.type === "expense" ? "bg-neo-pink/30" : "bg-neo-green/30"
                                  }`}>
                                    {item.category.toUpperCase()}
                                  </span>
                                  <span className="font-mono text-[10px] text-gray-500">{item.date}</span>
                                  <p className="text-xs font-bold text-black mt-1 uppercase tracking-tight">{item.description || "N/A"}</p>
                                </div>
                                
                                <div className="text-right flex flex-col items-end gap-1">
                                  <span className={`text-sm font-black ${
                                    item.type === "expense" ? "text-neo-pink" : "text-neo-green"
                                  }`}>
                                    {item.type === "expense" ? "-" : "+"}${item.amount}
                                  </span>
                                  <button
                                    onClick={() => item.type === "expense" ? handleDeleteExpense(item.id) : handleDeleteSavings(item.id)}
                                    className="p-1 text-gray-400 hover:text-black border border-transparent hover:border-black hover:bg-gray-100 transition-all rounded-none"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="w-5 h-5 text-neo-pink" />
                      <h4 className="font-bold text-sm text-black uppercase">Csv Migration Tool</h4>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-xs font-mono font-bold uppercase">Import Target Type</label>
                      <div className="flex border-2 border-black rounded-none overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setImportType("expenses")}
                          className={`flex-1 py-1 font-mono text-[10px] font-bold ${
                            importType === "expenses" ? "bg-neo-pink text-white" : "bg-white hover:bg-gray-100"
                          }`}
                        >
                          EXPENSES DATA
                        </button>
                        <button
                          type="button"
                          onClick={() => setImportType("savings")}
                          className={`flex-1 py-1 font-mono text-[10px] font-bold border-l-2 border-black ${
                            importType === "savings" ? "bg-neo-green text-black" : "bg-white hover:bg-gray-100"
                          }`}
                        >
                          SAVINGS DATA
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="block text-xs font-mono font-bold uppercase">Paste CSV Text</label>
                        <button
                          type="button"
                          onClick={() => setCsvText(csvTemplate)}
                          className="text-[9px] font-mono font-bold text-neo-pink underline uppercase hover:text-black"
                        >
                          Insert Template Code
                        </button>
                      </div>
                      <textarea
                        required
                        rows={6}
                        placeholder="Paste CSV contents with header here..."
                        value={csvText}
                        onChange={(e) => setCsvText(e.target.value)}
                        className="w-full neo-input font-mono text-xs leading-relaxed"
                      />
                    </div>

                    <button
                      onClick={handleImportCsv}
                      disabled={isPending || !csvText}
                      className="w-full neo-border bg-neo-pink text-white p-2 text-xs font-extrabold uppercase tracking-wider neo-clickable flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                      <Upload className="w-4 h-4" />
                      {isPending ? "INGESTING..." : "COMMIT CSV SOURCE"}
                    </button>

                    {importStatus && (
                      <div className={`p-3 neo-border-thin font-mono text-[10px] uppercase ${
                        importStatus.includes("SUCCESS") ? "bg-neo-green/20 text-black border-neo-green" : "bg-neo-pink/20 text-neo-pink border-neo-pink"
                      }`}>
                        {importStatus}
                      </div>
                    )}

                    <div className="bg-gray-100 p-3 neo-border-thin text-[10px] font-mono text-gray-700 leading-normal">
                      <p className="font-bold border-b border-gray-300 pb-1 mb-1 text-black">CSV EXCEL FORMAT TEMPLATE:</p>
                      <pre className="text-[9px] select-all overflow-x-auto bg-white p-1.5 border border-gray-300">
                        {csvTemplate}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        </>
      )}
    </div>
  );
}
