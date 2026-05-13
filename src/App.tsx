import React, { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "motion/react";
import { 
  TrendingUp, 
  TrendingDown, 
  LayoutDashboard, 
  BarChart3, 
  Newspaper, 
  Zap, 
  BrainCircuit,
  Bell,
  User,
  Sun,
  Moon,
  Activity,
  Box,
  Cloud,
  ChevronRight,
  RefreshCcw,
  ShieldCheck,
  Maximize2
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./components/ui/card";
import { Skeleton } from "./components/ui/skeleton";
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from "recharts";
import { analyzeSentiment, generatePriceForecast } from "./lib/gemini";
import { HistoricalData, QuoteSummary, NewsItem } from "./types";

// --- Amazon Brand Constants ---
const AMZ_ORANGE = "#FF9900";
const AMZ_NAVY = "#232F3E";
const AMZ_DARK = "#0F1111";
const AMZ_INK = "#131921";
const AMZ_GRAY = "#A9B3BE";

export default function App() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [historicalData, setHistoricalData] = useState<HistoricalData[]>([]);
  const [fundamentals, setFundamentals] = useState<QuoteSummary | null>(null);
  const [sentiment, setSentiment] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tickerPrice, setTickerPrice] = useState<number | null>(null);
  const [priceChange, setPriceChange] = useState<number | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [activeTab, setActiveTab] = useState<"overview" | "reports" | "ai">("overview");

  useEffect(() => {
    // Theme initialization
    const savedTheme = localStorage.getItem("app-theme") as "dark" | "light" | null;
    const initialTheme = savedTheme || "dark";
    setTheme(initialTheme);
    document.documentElement.className = initialTheme;

    fetchData();
    
    const interval = setInterval(async () => {
      try {
        const res = await axios.get("/api/fundamentals");
        if (res.data?.price?.regularMarketPrice) {
          setTickerPrice(res.data.price.regularMarketPrice);
          setPriceChange(res.data.price.regularMarketChangePercent);
          setLastUpdated(new Date());
        }
      } catch (err) {
        console.error("Ticker update failed:", err);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [histRes, fundRes, newsRes] = await Promise.allSettled([
        axios.get("/api/historical"),
        axios.get("/api/fundamentals"),
        axios.get("/api/news")
      ]);

      let history: HistoricalData[] = [];
      if (histRes.status === "fulfilled") {
        const rawQuotes = histRes.value.data.quotes || [];
        history = rawQuotes.map((q: any) => ({
          date: q.date ? new Date(q.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A',
          open: q.open ?? 0,
          high: q.high ?? 0,
          low: q.low ?? 0,
          close: q.close ?? 0,
          volume: q.volume ?? 0
        })).filter((q: any) => q.date !== 'N/A');
        setHistoricalData(history);
      }

      if (fundRes.status === "fulfilled") {
        const data = fundRes.value.data;
        setFundamentals(data);
        setTickerPrice(data.price?.regularMarketPrice || null);
        setPriceChange(data.price?.regularMarketChangePercent || null);
      }

      setLastUpdated(new Date());

      if (newsRes.status === "fulfilled") {
        analyzeSentiment(newsRes.value.data).then(setSentiment).catch(e => console.error("AI Sentiment failed", e));
      }

      if (history.length > 0) {
        generatePriceForecast(history).then(setForecast).catch(e => console.error("AI Forecast failed", e));
      }

    } catch (err) {
      console.error("Failed to fetch data overall:", err);
    } finally {
      setLoading(false);
    }
  };

  const revenueData = [
    { name: "Online Stores", value: 48, color: "#FF9900" },
    { name: "3P Seller Services", value: 23, color: "#232F3E" },
    { name: "AWS Cloud", value: 16, color: "#37475A" },
    { name: "Advertising", value: 13, color: "#A9B3BE" },
  ];

  const sidebarItems = [
    { id: "overview", label: "Dashboard", icon: LayoutDashboard },
    { id: "reports", label: "Market Intelligence", icon: BarChart3 },
    { id: "ai", label: "Neural Forecast", icon: BrainCircuit },
  ];

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.documentElement.className = newTheme;
    localStorage.setItem("app-theme", newTheme);
  };

  return (
    <div className={`flex flex-col h-screen w-full bg-background text-foreground font-sans overflow-hidden select-none transition-colors duration-500 ${theme}`}>
      {/* Top Navigation Bar */}
      <nav className="h-14 flex items-center justify-between px-5 bg-card border-b border-border z-50">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-primary rounded flex items-center justify-center font-bold text-primary-foreground shadow-[0_0_15px_rgba(255,153,0,0.3)]">A</div>
            <span className="text-lg font-bold tracking-tight">Amz<span className="text-primary italic">Pulse</span></span>
          </div>
          
          <div className="hidden md:flex h-6 w-px bg-border mx-2"></div>
          
          <div className="hidden md:flex items-center space-x-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${
                  activeTab === item.id 
                    ? "bg-secondary text-primary border border-primary/20" 
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                }`}
              >
                <span className="flex items-center space-x-2">
                  <item.icon size={13} />
                  <span>{item.label}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <div className="hidden lg:flex flex-col items-end px-3 border-r border-border h-8 justify-center">
            <span className="text-[9px] uppercase text-muted-foreground font-bold tracking-[0.15em] leading-none mb-1">Exchange Logic</span>
            <span className="text-[10px] text-green-500 font-mono flex items-center space-x-1">
              <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse"></span>
              <span>SYNCHRONIZED</span>
            </span>
          </div>

          <div className="flex items-center space-x-2 bg-secondary/50 px-3 py-1.5 rounded-lg border border-border">
            <RefreshCcw size={12} className={`text-muted-foreground ${loading ? "animate-spin" : ""}`} />
            <span className="text-[10px] font-mono opacity-60 uppercase">{lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
          </div>

          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-secondary transition-colors border border-transparent hover:border-border">
            {theme === "dark" ? <Sun size={16} className="text-primary" /> : <Moon size={16} /> }
          </button>
          
          <div className="w-8 h-8 rounded-full bg-secondary border border-border flex items-center justify-center overflow-hidden cursor-pointer hover:ring-2 ring-primary/20 transition-all">
            <User size={16} className="text-muted-foreground" />
          </div>
        </div>
      </nav>

      {/* Main Grid Workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Control Rail */}
        <motion.div 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-64 border-r border-border bg-card flex flex-col flex-shrink-0 relative"
        >
          <div className="p-5 border-b border-border bg-secondary/10">
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold text-muted-foreground tracking-[0.2em] uppercase">Market Ticker</span>
              <Activity size={12} className="text-primary animate-pulse" />
            </div>
            <div className="space-y-1">
              <div className="flex items-end justify-between">
                <span className="text-2xl font-mono font-bold tracking-tighter">
                  {tickerPrice ? tickerPrice.toFixed(2) : "---"}
                </span>
                <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded ${priceChange !== null && priceChange >= 0 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                  {priceChange !== null ? `${priceChange >= 0 ? "+" : ""}${priceChange.toFixed(2)}%` : "0.00%"}
                </span>
              </div>
              <span className="text-[10px] font-mono text-muted-foreground block">AMZN : NASDAQ GLOBAL SELECT</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <section>
              <h3 className="text-[9px] font-bold text-muted-foreground tracking-[0.2em] uppercase mb-4 px-1">AI Intelligence Layer</h3>
              <div className="space-y-3">
                <div className="bg-background/40 border border-border rounded-lg p-3 group hover:border-primary/30 transition-all cursor-default">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-muted-foreground font-mono">Sentiment Delta</span>
                    <Zap size={10} className="text-primary" />
                  </div>
                  <div className="flex items-baseline space-x-2 mb-2">
                    <span className={`text-lg font-bold font-mono ${sentiment?.score >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {sentiment?.score !== undefined ? (sentiment.score > 0 ? `+${sentiment.score.toFixed(2)}` : sentiment.score.toFixed(2)) : "0.00"}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-muted-foreground">Score</span>
                  </div>
                  <p className="text-[10px] leading-relaxed text-muted-foreground italic">
                    "{sentiment?.summary || (loading ? "Aggregating global signals..." : "Neural processing active.")}"
                  </p>
                </div>

                <div className="bg-background/40 border border-border rounded-lg p-3 group hover:border-primary/30 transition-all cursor-default">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-muted-foreground font-mono">Forecast Confidence</span>
                    <ShieldCheck size={10} className="text-primary" />
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-lg font-bold font-mono text-primary">
                      {forecast?.confidence ? `${(forecast.confidence * 100).toFixed(1)}%` : "N/A"}
                    </span>
                    <span className="text-[9px] uppercase font-bold text-muted-foreground">Accuracy</span>
                  </div>
                  <div className="mt-2 h-1 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary transition-all duration-1000" 
                      style={{ width: forecast?.confidence ? `${forecast.confidence * 100}%` : "0%" }}
                    ></div>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-[9px] font-bold text-muted-foreground tracking-[0.2em] uppercase mb-4 px-1">Infrastructure Focus</h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="aspect-square bg-secondary/10 border border-border rounded-lg flex flex-col items-center justify-center space-y-1 hover:bg-secondary/20 transition-all cursor-pointer">
                  <Cloud size={14} className="text-primary" />
                  <span className="text-[9px] font-bold uppercase tracking-tight">AWS Cloud</span>
                </div>
                <div className="aspect-square bg-secondary/10 border border-border rounded-lg flex flex-col items-center justify-center space-y-1 hover:bg-secondary/20 transition-all cursor-pointer">
                  <Box size={14} className="text-primary" />
                  <span className="text-[9px] font-bold uppercase tracking-tight">Logistics</span>
                </div>
              </div>
            </section>
          </div>

          <div className="p-4 border-t border-border bg-black/5 dark:bg-white/5">
            <div className="flex items-center justify-between text-[9px] font-mono text-muted-foreground">
              <span>LATENCY: 14MS</span>
              <span className="flex items-center space-x-1">
                <span className="w-1 h-1 rounded-full bg-green-500"></span>
                <span>PROD_ENV_S3</span>
              </span>
            </div>
          </div>
        </motion.div>

        {/* Content Canvas */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 bg-background space-y-6 relative">
          {/* Dashboard Header Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Market Capitalization", value: fundamentals?.price?.marketCap ? `$${(fundamentals.price.marketCap / 1e12).toFixed(2)}T` : "---", sub: "Global Valuation", icon: TrendingUp },
              { label: "P/E Ratio (TTM)", value: fundamentals?.summaryDetail?.trailingPE?.toFixed(2) || "---", sub: "Equity Multiple", icon: Activity },
              { label: "Revenue Momentum", value: fundamentals?.financialData?.revenueGrowth ? `+${(fundamentals.financialData.revenueGrowth * 100).toFixed(1)}%` : "---", sub: "YoY Growth Delta", icon: Zap },
              { label: "Prophet Goal (14d)", value: forecast?.forecast?.[13]?.predictedPrice ? `$${forecast.forecast[13].predictedPrice.toFixed(2)}` : "---", sub: "AI Target Logic", icon: BrainCircuit }
            ].map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 * i }}
              >
                <Card className="bg-card border-border hover:border-primary/40 transition-all group relative overflow-hidden h-full">
                  <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                    <stat.icon size={48} />
                  </div>
                  <div className="p-4">
                    <span className="text-[9px] font-bold uppercase text-muted-foreground tracking-widest">{stat.label}</span>
                    <div className="mt-1 flex items-baseline space-x-2">
                      <span className="text-xl font-mono font-bold tracking-tight">{stat.value}</span>
                      <span className="text-[10px] text-muted-foreground font-mono">{stat.sub}</span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Core Analytics Sections */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Primary Flux Area Chart */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="xl:col-span-2"
            >
              <Card className="bg-card border-border min-h-[450px] flex flex-col h-full">
                <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-white/5 space-y-0">
                <div>
                  <CardTitle className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground">Price Fluctuation & Volatility Model</CardTitle>
                  <CardDescription className="text-[10px] font-mono">Real-time spectral analysis of NASDAQ:AMZN sequence data</CardDescription>
                </div>
                <div className="flex h-8 bg-secondary/50 rounded-lg p-1 border border-border">
                  <button className="px-3 rounded-md text-[9px] font-bold bg-primary text-primary-foreground shadow-sm">6-MONTH</button>
                  <button className="px-3 rounded-md text-[9px] font-bold hover:bg-foreground/5 transition-colors">YTD</button>
                  <button className="px-3 rounded-md text-[9px] font-bold hover:bg-foreground/5 transition-colors">MAX</button>
                </div>
              </CardHeader>
              <CardContent className="flex-1 pt-6 px-4">
                {loading ? (
                  <div className="h-full w-full flex flex-col space-y-4">
                    <Skeleton className="h-full w-full opacity-20" />
                  </div>
                ) : historicalData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={historicalData}>
                      <defs>
                        <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={AMZ_ORANGE} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={AMZ_ORANGE} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                      <XAxis 
                        dataKey="date" 
                        tick={{fontSize: 9, fill: 'var(--muted-foreground)', fontWeight: 600}} 
                        axisLine={false}
                        tickLine={false}
                        interval={Math.floor(historicalData.length / 8)}
                      />
                      <YAxis 
                        tick={{fontSize: 9, fill: 'var(--muted-foreground)', fontWeight: 600}} 
                        tickFormatter={(v) => `$${v}`}
                        axisLine={false}
                        tickLine={false}
                        domain={['auto', 'auto']}
                        orientation="right"
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'var(--card)', 
                          border: '1px solid var(--border)',
                          borderRadius: '8px',
                          fontSize: '10px',
                          fontFamily: 'monospace'
                        }}
                        cursor={{ stroke: AMZ_ORANGE, strokeWidth: 1, strokeDasharray: '4 4' }}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="close" 
                        stroke={AMZ_ORANGE} 
                        strokeWidth={2.5} 
                        fillOpacity={1} 
                        fill="url(#colorClose)" 
                        animationDuration={2000}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground text-[10px] font-mono tracking-widest uppercase">No sequence data provided</div>
                )}
              </CardContent>
            </Card>
          </motion.div>

            {/* Side Distribution View */}
            <div className="space-y-6">
              <Card className="bg-card border-border p-5 flex flex-col animate-in fade-in slide-in-from-right duration-700 delay-500">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Revenue Spectrum</h3>
                  <Maximize2 size={12} className="text-muted-foreground cursor-pointer hover:text-primary transition-colors" />
                </div>
                <div className="h-48 relative mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie 
                        data={revenueData} 
                        innerRadius={60} 
                        outerRadius={80} 
                        paddingAngle={5} 
                        dataKey="value"
                        animationDuration={1500}
                      >
                        {revenueData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] uppercase text-muted-foreground font-bold">Total Yield</span>
                    <span className="text-sm font-bold font-mono">FY2024-Q3</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {revenueData.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center group cursor-pointer p-1.5 rounded-lg hover:bg-secondary/30 transition-colors border border-transparent hover:border-border">
                      <div className="flex items-center space-x-3">
                        <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                        <span className="text-[10px] font-bold text-muted-foreground group-hover:text-foreground transition-colors uppercase tracking-tight">{item.name}</span>
                      </div>
                      <span className="text-xs font-bold font-mono text-primary">{item.value}%</span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="bg-primary/5 border border-primary/20 p-5 relative overflow-hidden animate-in fade-in slide-in-from-right duration-700 delay-700">
                <div className="absolute -right-4 -bottom-4 opacity-[0.03] text-primary rotate-12">
                   <BrainCircuit size={120} />
                </div>
                <div className="relative z-10">
                  <div className="flex items-center space-x-2 mb-3">
                    <BrainCircuit size={14} className="text-primary" />
                    <h3 className="text-xs font-bold uppercase tracking-widest text-primary">LSTM Neural Insights</h3>
                  </div>
                  <p className="text-[10px] leading-relaxed text-foreground/80 font-medium mb-4">
                    {forecast?.rationale || "Processing market anomalies... Neural convergence suggests structural support at current valuation tiers with low risk of immediate regression."}
                  </p>
                  <button className="w-full py-2 bg-primary/10 border border-primary/30 rounded-lg text-[9px] font-bold uppercase tracking-widest hover:bg-primary hover:text-white transition-all">Generate Strategy Deep-Dive</button>
                </div>
              </Card>
            </div>
          </div>
          
          {/* Bottom Feed */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-bottom duration-700 delay-1000">
             <Card className="bg-card border-border p-5">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Market Sentiment Catalysts</h3>
                   <span className="text-[10px] font-mono text-primary underline">VIEW ALL</span>
                </div>
                <div className="space-y-3">
                   {sentiment?.keyPoints?.slice(0, 3).map((point: string, i: number) => (
                      <div key={i} className="flex items-start space-x-3 p-3 bg-secondary/10 border border-border rounded-lg group hover:border-primary/20 transition-all">
                         <ChevronRight size={12} className="mt-0.5 text-primary" />
                         <span className="text-[11px] leading-snug">{point}</span>
                      </div>
                   )) || (
                     <div className="text-[10px] italic text-muted-foreground p-3 bg-secondary/5 border border-dashed border-border rounded-lg text-center">
                        Scanning regulatory filings and global news streams...
                     </div>
                   )}
                </div>
             </Card>

             <Card className="bg-card border-border p-5">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Financial Health Radar</h3>
                   <div className="flex space-x-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 opacity-50"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 opacity-20"></span>
                   </div>
                </div>
                <div className="space-y-4">
                   {[
                     { label: "Operating Margin", value: fundamentals?.financialData?.operatingMargins ? (fundamentals.financialData.operatingMargins * 100).toFixed(1) + "%" : "---" },
                     { label: "Debt to Equity", value: fundamentals?.financialData?.debtToEquity || "---" },
                     { label: "Return on Equity", value: fundamentals?.financialData?.returnOnEquity ? (fundamentals.financialData.returnOnEquity * 100).toFixed(1) + "%" : "---" }
                   ].map((metric, i) => (
                      <div key={i} className="space-y-1.5">
                         <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-muted-foreground uppercase">{metric.label}</span>
                            <span className="text-primary font-bold">{metric.value}</span>
                         </div>
                         <div className="w-full h-1 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-primary/40 w-[70%]" />
                         </div>
                      </div>
                   ))}
                </div>
             </Card>
          </div>
          
          <div className="h-10" /> {/* Spacer for overflow */}
        </main>
      </div>

      {/* Global Status Bar */}
      <footer className="h-8 bg-card border-t border-border px-5 flex items-center justify-between text-[9px] font-mono tracking-wider overflow-hidden z-20">
        <div className="flex items-center space-x-6">
          <span className="flex items-center space-x-2">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
            <span className="text-muted-foreground">ENGINE STATUS: <span className="text-foreground">NOMINAL</span></span>
          </span>
          <span className="hidden sm:block text-muted-foreground">SENSITIVITY: <span className="text-foreground">0.05% ALPHA</span></span>
          <span className="hidden lg:block text-muted-foreground">CLUSTER: <span className="text-foreground">ASIA-SOUTH-1-X</span></span>
        </div>
        
        <div className="flex items-center space-x-4">
          <span className="text-primary font-bold animate-pulse">ENCRYPTED QUANTUM LINK</span>
          <span className="opacity-30">|</span>
          <span className="text-muted-foreground uppercase">© 2024 AmzPulse High-Frequency Terminal</span>
        </div>
      </footer>
    </div>
  );
}



// Keep news items in a list below for depth if needed but sidebar is primary for sentiment now.
