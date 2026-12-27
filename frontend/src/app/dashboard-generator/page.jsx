"use client";

import { useState, useRef } from "react";
import * as XLSX from "xlsx";

import {
  LayoutDashboard,
  Upload,
  FileSpreadsheet,
  Sparkles,
  Download,
  Users,
  BarChart3,
  PieChart as PieIcon,
  Activity,
  RefreshCw,
  CheckCircle2,
  X,
  BrainCircuit,
  Database,
  Rows3,
  Hash,
  Filter,
  RotateCcw,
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

const COLORS = [
  "#22c55e",
  "#16a34a",
  "#4ade80",
  "#14532d",
  "#86efac",
  "#15803d",
];

const isNumber = (value) => {
  if (typeof value === "number") return Number.isFinite(value);

  if (typeof value !== "string" || !value.trim()) return false;

  const cleaned = value.replace(/[,$₹€£%\s]/g, "");

  return cleaned !== "" && Number.isFinite(Number(cleaned));
};

const toNumber = (value) => {
  if (typeof value === "number") return value;

  return Number(String(value).replace(/[,$₹€£%\s]/g, ""));
};

const formatNumber = (value) =>
  new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
  }).format(value);

const getColumnType = (rows, column) => {
  const values = rows
    .map((row) => row[column])
    .filter((value) => value !== "" && value !== null && value !== undefined);

  if (!values.length) return "empty";

  const numericCount = values.filter(isNumber).length;

  if (numericCount / values.length >= 0.8) return "number";

  const dateCount = values.filter(
    (value) =>
      value instanceof Date ||
      (typeof value === "string" &&
        /^\d{4}[-/]\d{1,2}[-/]\d{1,2}$/.test(value.trim())),
  ).length;

  if (dateCount / values.length >= 0.8) return "date";

  return "category";
};

const createDashboard = (rows, columns) => {
  const types = {};

  columns.forEach((column) => {
    types[column] = getColumnType(rows, column);
  });

  const numericColumns = columns.filter((column) => types[column] === "number");

  const categoryColumns = columns.filter(
    (column) => types[column] === "category",
  );

  const dateColumns = columns.filter((column) => types[column] === "date");

  // KPI calculations

  const primaryNumeric = numericColumns[0];

  const total = primaryNumeric
    ? rows.reduce(
        (sum, row) =>
          sum +
          (isNumber(row[primaryNumeric]) ? toNumber(row[primaryNumeric]) : 0),
        0,
      )
    : 0;

  const average = primaryNumeric
    ? total /
      Math.max(rows.filter((row) => isNumber(row[primaryNumeric])).length, 1)
    : 0;

  const stats = [
    {
      title: "Total Records",
      value: formatNumber(rows.length),
      icon: Rows3,
      description: "Rows analysed",
    },
    {
      title: "Total Columns",
      value: formatNumber(columns.length),
      icon: Database,
      description: "Data fields found",
    },
    {
      title: "Numeric Columns",
      value: formatNumber(numericColumns.length),
      icon: Hash,
      description: "Numerical fields",
    },
    {
      title: primaryNumeric ? `Total ${primaryNumeric}` : "Average Value",
      value: primaryNumeric ? formatNumber(total) : "N/A",
      icon: BarChart3,
      description: primaryNumeric
        ? `Average: ${formatNumber(average)}`
        : "No numeric column found",
    },
  ];

  // Category distribution

  let pieData = [];

  if (categoryColumns.length) {
    const column = categoryColumns[0];
    const counts = {};

    rows.forEach((row) => {
      const value = String(row[column] || "Unknown");
      counts[value] = (counts[value] || 0) + 1;
    });

    pieData = Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }

  // Bar chart: aggregate numeric values by category

  let barData = [];

  if (primaryNumeric && categoryColumns.length) {
    const category = categoryColumns[0];
    const grouped = {};

    rows.forEach((row) => {
      const name = String(row[category] || "Unknown");

      if (!grouped[name]) {
        grouped[name] = 0;
      }

      if (isNumber(row[primaryNumeric])) {
        grouped[name] += toNumber(row[primaryNumeric]);
      }
    });

    barData = Object.entries(grouped)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 12);
  } else if (primaryNumeric) {
    barData = rows.slice(0, 20).map((row, index) => ({
      name: `Row ${index + 1}`,
      value: isNumber(row[primaryNumeric]) ? toNumber(row[primaryNumeric]) : 0,
    }));
  }

  // Line chart: use date column if available

  let lineData = [];

  if (primaryNumeric && dateColumns.length) {
    const dateColumn = dateColumns[0];

    lineData = rows
      .filter((row) => row[dateColumn] && isNumber(row[primaryNumeric]))
      .map((row) => ({
        name:
          row[dateColumn] instanceof Date
            ? row[dateColumn].toLocaleDateString()
            : String(row[dateColumn]),
        value: toNumber(row[primaryNumeric]),
      }))
      .slice(0, 100);
  } else if (primaryNumeric) {
    lineData = rows.slice(0, 30).map((row, index) => ({
      name: `Row ${index + 1}`,
      value: isNumber(row[primaryNumeric]) ? toNumber(row[primaryNumeric]) : 0,
    }));
  }

  // Automatic data insights

  const insights = [];

  insights.push(
    `Your uploaded file contains ${rows.length} records and ${columns.length} columns.`,
  );

  insights.push(
    `We identified ${numericColumns.length} numerical columns and ${categoryColumns.length} categorical columns.`,
  );

  if (primaryNumeric) {
    insights.push(
      `The total of ${primaryNumeric} is ${formatNumber(total)}, with an average of ${formatNumber(average)}.`,
    );

    const highest = rows.reduce((best, row) => {
      if (!isNumber(row[primaryNumeric])) return best;

      if (
        !best ||
        toNumber(row[primaryNumeric]) > toNumber(best[primaryNumeric])
      ) {
        return row;
      }

      return best;
    }, null);

    if (highest) {
      insights.push(
        `The highest ${primaryNumeric} value is ${formatNumber(toNumber(highest[primaryNumeric]))}.`,
      );
    }
  } else {
    insights.push(
      "No numerical column was detected. Add numerical data to generate quantitative charts.",
    );
  }

  return {
    stats,
    barData,
    pieData,
    lineData,
    insights,
    numericColumns,
    categoryColumns,
    columns,
    rows,
    primaryNumeric,
  };
};

export default function DashboardGenerator() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [slicerColumn, setSlicerColumn] = useState("");
  const [slicerValue, setSlicerValue] = useState("All");

  const fileRef = useRef(null);

  // Apply the selected slicer to the actual uploaded spreadsheet rows.
  const filteredRows = dashboard
    ? dashboard.rows.filter((row) => {
        if (!slicerColumn || slicerValue === "All") return true;
        return String(row[slicerColumn] ?? "").trim() === slicerValue;
      })
    : [];

  // Recalculate every KPI, chart and insight using only the filtered rows.
  const filteredDashboard = dashboard
    ? {
        ...createDashboard(filteredRows, dashboard.columns),
        sheetName: dashboard.sheetName,
      }
    : null;

  const slicerOptions =
    dashboard && slicerColumn
      ? [
          ...new Set(
            dashboard.rows
              .map((row) => String(row[slicerColumn] ?? "").trim())
              .filter(Boolean)
          ),
        ].sort((a, b) => a.localeCompare(b))
      : [];

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;

    if (!/\.(xlsx|xls|csv)$/i.test(selectedFile.name)) {
      setError("Please upload an Excel or CSV file.");
      return;
    }

    setFile(selectedFile);
    setDashboard(null);
    setSlicerColumn("");
    setSlicerValue("All");
    setError("");
  };

  const generateDashboard = async () => {
    if (!file) return;

    setLoading(true);
    setError("");

    try {
      // Read the actual uploaded file

      const buffer = await file.arrayBuffer();

      const workbook = XLSX.read(buffer, {
        type: "array",
        cellDates: true,
      });

      const sheetName = workbook.SheetNames[0];

      if (!sheetName) {
        throw new Error("No worksheet found in this file.");
      }

      const worksheet = workbook.Sheets[sheetName];

      const rawRows = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
        raw: true,
      });

      if (!rawRows.length) {
        throw new Error("Your uploaded spreadsheet is empty.");
      }

      const columns = Object.keys(rawRows[0]);

      if (!columns.length) {
        throw new Error("No column headers found in your file.");
      }

      // Generate dashboard from actual data

      const result = createDashboard(rawRows, columns);

      setDashboard({
        ...result,
        sheetName,
      });
    } catch (err) {
      setError(err.message || "Unable to analyse your spreadsheet.");
    } finally {
      setLoading(false);
    }
  };

  const resetDashboard = () => {
    setFile(null);
    setDashboard(null);
    setSlicerColumn("");
    setSlicerValue("All");
    setError("");

    if (fileRef.current) {
      fileRef.current.value = "";
    }
  };

  const exportCSV = () => {
    if (!dashboard) return;

    const worksheet = XLSX.utils.json_to_sheet(filteredRows);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Filtered Data");

    XLSX.writeFile(workbook, "MoxelAI_Filtered_Dashboard_Data.xlsx");
  };

  return (
    <div className="min-h-screen bg-[#090d0b] text-white flex">
      {/* Sidebar */}

      <aside className="hidden md:flex w-64 shrink-0 border-r border-white/10 bg-[#0c120f] p-6 flex-col">
        <div className="flex items-center gap-3 mb-12">
          <div className="bg-green-500 p-2 rounded-xl">
            <BrainCircuit size={25} className="text-black" />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              Moxel<span className="text-green-400">AI</span>
            </h1>
            <p className="text-xs text-gray-500">Smart Workspace</p>
          </div>
        </div>

        <p className="text-xs text-gray-500 uppercase mb-4">Workspace</p>

        <nav className="space-y-2">
          <a
            href="/"
            className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <LayoutDashboard size={19} /> Home
          </a>

          <a
            href="/chatbot"
            className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <BrainCircuit size={19} /> AI Assistant
          </a>

          <a
            href="/manipulation"
            className="flex items-center gap-3 p-3 rounded-xl text-gray-400 hover:bg-white/5"
          >
            <FileSpreadsheet size={19} /> Data Manipulation
          </a>

          <a
            href="/dashboard-generator"
            className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 text-green-400 border border-green-500/20"
          >
            <BarChart3 size={19} /> Dashboard Generator
          </a>
        </nav>

        <div className="mt-auto border border-green-500/20 bg-green-500/5 rounded-2xl p-4">
          <Sparkles className="text-green-400 mb-3" size={22} />
          <h3 className="font-semibold text-sm">Smart Analytics</h3>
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
            <p className="text-green-400 text-sm mb-2">AI POWERED ANALYTICS</p>

            <h1 className="text-2xl md:text-3xl font-bold">
              Dashboard Generator
            </h1>

            <p className="text-gray-400 text-sm mt-2">
              Transform your spreadsheet into an interactive dashboard.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#111a14] border border-white/10 rounded-xl px-4 py-2">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-sm text-gray-300">Data Engine Ready</span>
          </div>
        </header>

        {/* Upload Screen */}

        {!dashboard && (
          <section className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <div className="inline-flex p-4 rounded-2xl bg-green-500/10 border border-green-500/20 mb-5">
                <BarChart3 size={35} className="text-green-400" />
              </div>

              <h2 className="text-2xl font-bold mb-3">
                Generate Your Dashboard
              </h2>

              <p className="text-gray-400 text-sm">
                Upload your spreadsheet to analyse its actual data.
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
                  <FileSpreadsheet
                    className="text-green-400 shrink-0"
                    size={28}
                  />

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

            {/* Error */}

            {error && (
              <div className="mt-5 bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl text-sm">
                {error}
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
                  Analysing Actual Data...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Generate Dashboard
                </>
              )}
            </button>

            {loading && (
              <div className="mt-6 bg-[#111a14] border border-white/10 rounded-2xl p-6">
                <p className="text-green-400 text-sm mb-4">
                  Processing your spreadsheet...
                </p>

                <div className="h-2 rounded-full bg-gray-800 overflow-hidden">
                  <div className="h-full bg-green-400 rounded-full animate-pulse w-3/4" />
                </div>

                <div className="space-y-3 mt-5 text-sm text-gray-400">
                  <p>
                    <CheckCircle2
                      size={16}
                      className="inline text-green-400 mr-2"
                    />{" "}
                    Reading uploaded file
                  </p>
                  <p>
                    <CheckCircle2
                      size={16}
                      className="inline text-green-400 mr-2"
                    />{" "}
                    Detecting columns and data types
                  </p>
                  <p>
                    <Activity
                      size={16}
                      className="inline text-green-400 mr-2"
                    />{" "}
                    Calculating statistics and charts
                  </p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* Actual Generated Dashboard */}

        {dashboard && (
          <section className="space-y-8">
            {/* Dashboard Heading */}

            <div className="flex flex-wrap justify-between items-center gap-4">
              <div>
                <div className="flex items-center gap-2 text-green-400 text-sm mb-2">
                  <CheckCircle2 size={17} />
                  Dashboard Generated Successfully
                </div>

                <h2 className="text-2xl font-bold">Analytics Overview</h2>

                <p className="text-sm text-gray-500 mt-1">
                  File: {file?.name} | Sheet: {dashboard.sheetName}
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={resetDashboard}
                  className="flex items-center gap-2 border border-white/10 hover:border-green-500/40 rounded-xl px-4 py-3 text-sm"
                >
                  <RefreshCw size={16} />
                  New File
                </button>

                <button
                  onClick={exportCSV}
                  className="flex items-center gap-2 bg-green-500 hover:bg-green-400 text-black font-semibold rounded-xl px-4 py-3 text-sm"
                >
                  <Download size={17} />
                  Export Data
                </button>
              </div>
            </div>

            {/* Interactive Data Slicer */}
            <div className="bg-[#111a14] border border-green-500/20 rounded-2xl p-6">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-green-500/10">
                    <Filter className="text-green-400" size={21} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">Interactive Slicer</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Filter your dashboard using values from your uploaded spreadsheet.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setSlicerColumn("");
                    setSlicerValue("All");
                  }}
                  className="flex items-center gap-2 text-sm text-green-400 hover:text-green-300 transition"
                >
                  <RotateCcw size={15} />
                  Reset Filters
                </button>
              </div>

              {dashboard.categoryColumns.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm text-gray-400 mb-2">
                        Select Category Column
                      </label>
                      <select
                        value={slicerColumn}
                        onChange={(e) => {
                          setSlicerColumn(e.target.value);
                          setSlicerValue("All");
                        }}
                        className="w-full bg-[#090d0b] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-green-500"
                      >
                        <option value="">Select a column</option>
                        {dashboard.categoryColumns.map((column) => (
                          <option key={column} value={column}>
                            {column}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm text-gray-400 mb-2">
                        Filter Values
                      </label>
                      <select
                        value={slicerValue}
                        onChange={(e) => setSlicerValue(e.target.value)}
                        disabled={!slicerColumn}
                        className="w-full bg-[#090d0b] border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-green-500 disabled:opacity-40"
                      >
                        <option value="All">All Values</option>
                        {slicerOptions.map((value) => (
                          <option key={value} value={value}>
                            {value}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap justify-between gap-3 text-xs">
                    <span className="text-gray-400">
                      Showing{" "}
                      <span className="text-green-400 font-semibold">
                        {filteredRows.length}
                      </span>{" "}
                      of {filteredRows.length} of {dashboard.rows.length} records
                    </span>
                    <span className="text-green-400">
                      {!slicerColumn || slicerValue === "All"
                        ? "No active filter"
                        : `${slicerColumn}: ${slicerValue}`}
                    </span>
                  </div>
                </>
              ) : (
                <p className="text-sm text-gray-500">
                  No categorical columns were detected in this spreadsheet, so a slicer cannot be created.
                </p>
              )}
            </div>

            {/* KPI Cards */}

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
              {filteredDashboard.stats.map((item, index) => {
                const Icon = item.icon;

                return (
                  <div
                    key={index}
                    className="bg-[#111a14] border border-white/10 rounded-2xl p-5 hover:border-green-500/30 transition"
                  >
                    <div className="flex justify-between items-center">
                      <p className="text-gray-400 text-sm">{item.title}</p>

                      <div className="p-2 rounded-xl bg-green-500/10">
                        <Icon size={19} className="text-green-400" />
                      </div>
                    </div>

                    <h3 className="text-2xl font-bold mt-5 break-words">
                      {item.value}
                    </h3>

                    <p className="text-xs text-gray-500 mt-2">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Charts */}

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
              {/* Dynamic Bar Chart */}

              <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-6">
                  <BarChart3 className="text-green-400" size={20} />
                  <div>
                    <h3 className="font-semibold">
                      {filteredDashboard.primaryNumeric
                        ? `${filteredDashboard.primaryNumeric} Analysis`
                        : "Numerical Analysis"}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Based on uploaded spreadsheet
                    </p>
                  </div>
                </div>

                {filteredDashboard.barData.length ? (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredDashboard.barData}>
                        <CartesianGrid stroke="#26332a" strokeDasharray="3 3" />
                        <XAxis
                          dataKey="name"
                          stroke="#888"
                          tick={{ fontSize: 11 }}
                        />
                        <YAxis stroke="#888" />
                        <Tooltip
                          contentStyle={{
                            background: "#101712",
                            border: "1px solid #26332a",
                            borderRadius: "10px",
                          }}
                        />
                        <Bar
                          dataKey="value"
                          fill="#22c55e"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm py-20 text-center">
                    No numerical data available for this chart.
                  </p>
                )}
              </div>

              {/* Dynamic Pie Chart */}

              <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">
                <div className="flex items-center gap-2 mb-6">
                  <PieIcon className="text-green-400" size={20} />
                  <div>
                    <h3 className="font-semibold">Category Distribution</h3>
                    <p className="text-xs text-gray-500 mt-1">
                      Based on actual category values
                    </p>
                  </div>
                </div>

                {filteredDashboard.pieData.length ? (
                  <>
                    <div className="h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={filteredDashboard.pieData}
                            dataKey="value"
                            nameKey="name"
                            innerRadius={65}
                            outerRadius={100}
                            paddingAngle={4}
                          >
                            {filteredDashboard.pieData.map((item, index) => (
                              <Cell
                                key={item.name}
                                fill={COLORS[index % COLORS.length]}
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
                      {filteredDashboard.pieData.map((item, index) => (
                        <span
                          key={item.name}
                          className="flex items-center gap-2"
                        >
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{
                              background: COLORS[index % COLORS.length],
                            }}
                          />
                          {item.name}: {item.value}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-gray-500 text-sm py-20 text-center">
                    No categorical data available for this chart.
                  </p>
                )}
              </div>
            </div>

            {/* Dynamic Line Chart */}

            <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-6">
                <Activity className="text-green-400" size={20} />
                <h3 className="font-semibold">Data Performance</h3>
              </div>

              {filteredDashboard.lineData.length ? (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={filteredDashboard.lineData}>
                      <CartesianGrid stroke="#26332a" strokeDasharray="3 3" />
                      <XAxis
                        dataKey="name"
                        stroke="#888"
                        tick={{ fontSize: 11 }}
                      />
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
                        dataKey="value"
                        stroke="#22c55e"
                        strokeWidth={3}
                        dot={{ fill: "#22c55e", r: 3 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="text-gray-500 text-sm py-20 text-center">
                  No numerical data available for this chart.
                </p>
              )}
            </div>

            {/* AI Insights */}

            <div className="bg-gradient-to-br from-green-500/10 to-[#111a14] border border-green-500/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-5">
                <div className="bg-green-500/15 p-2 rounded-xl">
                  <Sparkles className="text-green-400" size={22} />
                </div>

                <div>
                  <h3 className="font-semibold text-lg">Data Insights</h3>
                  <p className="text-xs text-gray-500">
                    Automatically calculated from your file
                  </p>
                </div>
              </div>

              <div className="space-y-4 text-sm text-gray-300">
                {filteredDashboard.insights.map((insight, index) => (
                  <p key={index} className="flex gap-3">
                    <CheckCircle2
                      size={17}
                      className="text-green-400 shrink-0 mt-0.5"
                    />
                    {insight}
                  </p>
                ))}
              </div>
            </div>

            {/* Dataset Preview */}

            <div className="bg-[#111a14] border border-white/10 rounded-2xl p-5">
              <div className="flex justify-between items-center mb-5 gap-3">
                <div>
                  <h3 className="font-semibold text-lg">Dataset Preview</h3>
                  <p className="text-xs text-gray-500 mt-1">
                    First 10 rows of your uploaded spreadsheet
                  </p>
                </div>

                <span className="text-xs text-green-400">
                  {filteredRows.length} of {dashboard.rows.length} records
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      {dashboard.columns.map((column) => (
                        <th key={column} className="p-3 whitespace-nowrap">
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRows.slice(0, 10).map((row, index) => (
                      <tr
                        key={index}
                        className="border-b border-white/5 hover:bg-white/5"
                      >
                        {dashboard.columns.map((column) => (
                          <td
                            key={column}
                            className="p-3 text-gray-300 whitespace-nowrap"
                          >
                            {row[column] instanceof Date
                              ? row[column].toLocaleDateString()
                              : String(row[column] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
