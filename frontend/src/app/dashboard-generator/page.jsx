
"use client";

import { useState, useRef } from "react";
import {
  LayoutDashboard,
  Upload,
  FileSpreadsheet,
  Sparkles,
  Download,
  TrendingUp,
  TrendingDown,
  Users,
  DollarSign,
  ShoppingCart,
  BarChart3,
  PieChart as PieIcon,
  Activity,
  RefreshCw,
  CheckCircle2,
  X,
  ArrowUpRight,
  BrainCircuit,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";

const salesData = [
  { month: "Jan", sales: 12000, profit: 7000 },
  { month: "Feb", sales: 19000, profit: 11000 },
  { month: "Mar", sales: 15000, profit: 9000 },
  { month: "Apr", sales: 24000, profit: 14000 },
  { month: "May", sales: 21000, profit: 12000 },
  { month: "Jun", sales: 30000, profit: 18000 },
];

const categoryData = [
  { name: "Electronics", value: 40 },
  { name: "Clothing", value: 30 },
  { name: "Furniture", value: 20 },
  { name: "Others", value: 10 },
];

const COLORS = ["#22c55e", "#16a34a", "#4ade80", "#14532d"];

export default function DashboardGenerator() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);
  const [dragging, setDragging] = useState(false);

  const fileRef = useRef(null);

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    const valid = /\.(xlsx|xls|csv)$/i.test(selectedFile.name);

    if (!valid) {
      alert("Please upload an Excel or CSV file.");
      return;
    }

    setFile(selectedFile);
    setGenerated(false);
  };

  const generateDashboard = () => {
    if (!file) return;

    setLoading(true);

    // Simulated AI generation for frontend demonstration
    setTimeout(() => {
      setLoading(false);
      setGenerated(true);
    }, 3000);
  };

  const resetDashboard = () => {
    setFile(null);
    setGenerated(false);
    setLoading(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const stats = [
    {
      title: "Total Revenue",
      value: "$124,500",
      change: "+12.5%",
      icon: DollarSign,
      positive: true,
    },
    {
      title: "Total Orders",
      value: "2,450",
      change: "+8.2%",
      icon: ShoppingCart,
      positive: true,
    },
    {
      title: "Total Customers",
      value: "1,840",
      change: "+5.4%",
      icon: Users,
      positive: true,
    },
    {
      title: "Total Profit",
      value: "$48,200",
      change: "-2.1%",
      icon: TrendingUp,
      positive: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[#090d0b] text-white flex">

      {/* Sidebar */}

      <aside className="hidden md:flex w-64 border-r border-white/10 bg-[#0c120f] p-6 flex-col">

        <div className="flex items-center gap-3 mb-12">
          <div className="bg-green-500 p-2 rounded-xl">
            <BrainCircuit size={25} className="text-black" />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Moxcel<span className="text-green-400">AI</span>
            </h1>
            <p className="text-xs text-gray-500">Smart Workspace</p>
          </div>
        </div>

        <p className="text-xs text-gray-500 uppercase mb-4">
          Workspace
        </p>

        <nav className="space-y-2">

          <a href="/" className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5">
            <LayoutDashboard size={19} />
            Home
          </a>

          <a href="/chatbot" className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5">
            <BrainCircuit size={19} />
            AI Assistant
          </a>

          <a href="/manipulation" className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5">
            <FileSpreadsheet size={19} />
            Data Manipulation
          </a>

          <a href="/dashboard-generator" className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20">
            <BarChart3 size={19} />
            Dashboard Generator
          </a>

        </nav>

        <div className="mt-auto border border-green-500/20 bg-green-500/5 rounded-2xl p-4">
          <Sparkles className="text-green-400 mb-3" size={22} />
          <h3 className="font-semibold text-sm">AI Powered Analytics</h3>
          <p className="text-xs text-gray-500 mt-2">
            Turn your spreadsheet into meaningful insights.
          </p>
        </div>

      </aside>

      {/* Main Content */}

      <main className="flex-1 min-w-0 p-5 md:p-10">

        {/* Header */}

        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">

          <div>
            <p className="text-green-400 text-sm mb-2">
              AI POWERED ANALYTICS
            </p>

            <h1 className="text-2xl md:text-3xl font-bold">
              Dashboard Generator
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              Transform your spreadsheet into an interactive dashboard.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#111a14] border border-white/10 rounded-xl px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-sm text-gray-300">
              AI Engine Ready
            </span>
          </div>

        </header>

        {/* Upload Section */}

        {!generated && (

          <section className="max-w-4xl mx-auto">

            <div className="text-center mb-8">
              <div className="inline-flex p-4 rounded-2xl bg-green-500/10 border border-green-500/20 mb-5">
                <BarChart3 size={35} className="text-green-400" />
              </div>

              <h2 className="text-2xl font-bold mb-3">
                Generate Your Dashboard
              </h2>

              <p className="text-gray-400 text-sm">
                Upload your spreadsheet and let AI do the analysis.
              </p>
            </div>

            {/* Upload Box */}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                handleFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileRef.current?.click()}
              className={`cursor-pointer border-2 border-dashed rounded-3xl p-10 md:p-16 text-center transition-all ${
                dragging
                  ? "border-green-400 bg-green-500/10"
                  : "border-white/15 bg-[#101712] hover:border-green-500/50"
              }`}
            >

              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleFile(e.target.files[0])}
              />

              <div className="mx-auto w-16 h-16 flex items-center justify-center rounded-2xl bg-green-500/10 mb-5">
                <Upload size={30} className="text-green-400" />
              </div>

              <h3 className="text-lg font-semibold mb-2">
                Drag & Drop your file here
              </h3>

              <p className="text-gray-500 text-sm mb-5">
                or click to browse your computer
              </p>

              <span className="text-xs text-gray-500">
                Supported formats: XLSX, XLS, CSV
              </span>

            </div>

            {/* Selected File */}

            {file && (

              <div className="mt-5 bg-[#111a14] border border-green-500/30 rounded-2xl p-4 flex items-center justify-between gap-3">

                <div className="flex items-center gap-3 min-w-0">
                  <FileSpreadsheet className="text-green-400 shrink-0" size={28} />

                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    resetDashboard();
                  }}
                  className="text-gray-400 hover:text-red-400"
                >
                  <X size={20} />
                </button>

              </div>
            )}

            {/* Generate Button */}

            <button
              onClick={generateDashboard}
              disabled={!file || loading}
              className="w-full mt-6 py-4 rounded-xl bg-green-500 hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold flex items-center justify-center gap-3 transition"
            >

              {loading ? (
                <>
                  <RefreshCw className="animate-spin" size={20} />
                  Analysing Your Data...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Generate AI Dashboard
                </>
              )}

            </button>

            {/* Loading Animation */}

            {loading && (

              <div className="mt-8 bg-[#111a14] border border-white/10 rounded-2xl p-6">

                <div className="flex justify-between text-sm mb-4">
                  <span className="text-green-400">
                    AI is analysing your spreadsheet
                  </span>
                  <span className="text-gray-500">
                    Processing...
                  </span>
                </div>

                <div className="h-2 rounded-full bg-gray-800 overflow-hidden">
                  <div className="h-full bg-green-400 rounded-full animate-pulse w-3/4" />
                </div>

                <div className="space-y-3 mt-5 text-sm text-gray-400">
                  <p><CheckCircle2 size={16} className="inline text-green-400 mr-2" /> Reading spreadsheet structure</p>
                  <p><CheckCircle2 size={16} className="inline text-green-400 mr-2" /> Identifying data columns</p>
                  <p><Activity size={16} className="inline text-green-400 mr-2" /> Preparing visualisations</p>
                </div>

              </div>

            )}

          </section>
        )}

        {/* Generated Dashboard */}

        {generated && (

          <section className="space-y-8">

            <div className="flex flex-wrap justify-between items-center gap-4">

              <div>
                <div className="flex items-center gap-2 text-green-400 text-sm mb-2">
                  <CheckCircle2 size={17} />
                  Dashboard Generated
                </div>

                <h2 className="text-2xl font-bold">
                  Analytics Overview
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Preview generated for: {file?.name}
                </p>
              </div>

              <button
                onClick={resetDashboard}
                className="flex items-center gap-2 border border-white/10 hover:border-green-500/40 rounded-xl px-4 py-3 text-sm"
              >
                <RefreshCw size={16} />
                Upload New File
              </button>

            </div>

            {/* Statistics Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">

              {stats.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className="bg-[#111a14] border border-white/10 rounded-2xl p-5 hover:border-green-500/30 transition"
                  >

                    <div className="flex justify-between items-center">
                      <p className="text-gray-400 text-sm">
                        {item.title}
                      </p>

                      <div className="p-2 rounded-xl bg-green-500/10">
                        <Icon size={19} className="text-green-400" />
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold mt-5">
                      {item.value}
                    </h3>

                    <p className={`text-xs mt-2 ${item.positive ? "text-green-400" : "text-red-400"}`}>
                      {item.positive ? <TrendingUp size={13} className="inline mr-1" /> : <TrendingDown size={13} className="inline mr-1" />}
                      {item.change} from last month
                    </p>

                  </div>
                );
              })}

            </div>

            {/* Charts */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

              {/* Bar Chart */}

              <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">

                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="text-green-400" size={20} />
                  <h3 className="font-semibold">Revenue & Profit</h3>
                </div>

                <div className="h-72">

                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesData}>
                      <CartesianGrid stroke="#26332a" strokeDasharray="3 3" />
                      <XAxis dataKey="month" stroke="#888" />
                      <YAxis stroke="#888" />
                      <Tooltip
                        contentStyle={{
                          background: "#101712",
                          border: "1px solid #26332a",
                          borderRadius: "10px",
                        }}
                      />
                      <Bar dataKey="sales" fill="#22c55e" radius={[5, 5, 0, 0]} />
                      <Bar dataKey="profit" fill="#14532d" radius={[5, 5, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>

                </div>

              </div>

              {/* Pie Chart */}

              <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">

                <div className="flex items-center gap-2 mb-6">
                  <PieIcon className="text-green-400" size={20} />
                  <h3 className="font-semibold">Category Distribution</h3>
                </div>

                <div className="h-72">

                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={65}
                        outerRadius={100}
                        paddingAngle={4}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index]}
                          />
                        ))}
                      </Pie>

                      <Tooltip
                        contentStyle={{
                          background: "#101712",
                          border: "1px solid #26332a",
                          borderRadius: "10px",
                        }}
                      />

                    </PieChart>
                  </ResponsiveContainer>

                </div>

                <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-400">
                  {categoryData.map((item, index) => (
                    <span key={item.name} className="flex items-center gap-2">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ background: COLORS[index] }}
                      />
                      {item.name}
                    </span>
                  ))}
                </div>

              </div>

            </div>

            {/* Line Chart */}

            <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">

              <div className="flex items-center gap-2 mb-6">
                <Activity className="text-green-400" size={20} />
                <h3 className="font-semibold">Sales Performance</h3>
              </div>

              <div className="h-72">

                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesData}>
                    <CartesianGrid stroke="#26332a" strokeDasharray="3 3" />
                    <XAxis dataKey="month" stroke="#888" />
                    <YAxis stroke="#888" />

                    <Tooltip
                      contentStyle={{
                        background: "#101712",
                        border: "1px solid #26332a",
                        borderRadius: "10px",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="sales"
                      stroke="#22c55e"
                      strokeWidth={3}
                      dot={{ fill: "#22c55e", r: 4 }}
                    />

                  </LineChart>
                </ResponsiveContainer>

              </div>

            </div>

            {/* AI Insights */}

            <div className="bg-gradient-to-br from-green-500/10 to-[#111a14] border border-green-500/20 rounded-2xl p-6">

              <div className="flex items-center gap-3 mb-5">
                <div className="bg-green-500/15 p-2 rounded-xl">
                  <Sparkles className="text-green-400" size={22} />
                </div>

                <h3 className="font-semibold text-lg">
                  AI Generated Insights
                </h3>
              </div>

              <div className="space-y-4 text-sm text-gray-300">

                <p>
                  <span className="text-green-400 font-semibold">Revenue:</span>
                  {" "}Revenue shows an overall increasing trend.
                </p>

                <p>
                  <span className="text-green-400 font-semibold">Performance:</span>
                  {" "}June has the highest sales in the displayed period.
                </p>

                <p>
                  <span className="text-green-400 font-semibold">Recommendation:</span>
                  {" "}Review category-wise performance to identify further growth opportunities.
                </p>

              </div>

            </div>

            {/* Export */}

            <div className="flex justify-end">
              <button
                onClick={() => alert("Export functionality will be connected in the next stage.")}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-semibold rounded-xl px-6 py-3"
              >
                <Download size={18} />
                Export Dashboard
                <ArrowUpRight size={16} />
              </button>
            </div>

          </section>
        )}

      </main>

    </div>
  );
}
