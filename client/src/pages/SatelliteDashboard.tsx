import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Activity, Leaf, Droplets, AlertCircle, TrendingUp, Calendar } from "lucide-react";
import { motion } from "framer-motion";

// Mock satellite data for demonstration
const mockNDVIData = [
  { date: "Jan 1", ndvi: 0.35, health: 45 },
  { date: "Jan 15", ndvi: 0.42, health: 52 },
  { date: "Feb 1", ndvi: 0.48, health: 58 },
  { date: "Feb 15", ndvi: 0.55, health: 65 },
  { date: "Mar 1", ndvi: 0.62, health: 72 },
  { date: "Mar 15", ndvi: 0.68, health: 78 },
  { date: "Apr 1", ndvi: 0.72, health: 82 },
  { date: "Apr 15", ndvi: 0.75, health: 85 },
];

const mockCanopyCoverageData = [
  { month: "Jan", coverage: 25 },
  { month: "Feb", coverage: 32 },
  { month: "Mar", coverage: 45 },
  { month: "Apr", coverage: 58 },
  { month: "May", coverage: 68 },
  { month: "Jun", coverage: 75 },
];

const mockHealthScoreData = [
  { date: "Week 1", score: 45, target: 70 },
  { date: "Week 2", score: 52, target: 70 },
  { date: "Week 3", score: 60, target: 70 },
  { date: "Week 4", score: 68, target: 70 },
  { date: "Week 5", score: 75, target: 70 },
  { date: "Week 6", score: 80, target: 70 },
  { date: "Week 7", score: 82, target: 70 },
  { date: "Week 8", score: 85, target: 70 },
];

const mockStressIndicators = [
  { name: "Healthy", value: 65, color: "#10b981" },
  { name: "Moderate Stress", value: 20, color: "#f59e0b" },
  { name: "High Stress", value: 10, color: "#ef4444" },
  { name: "Unknown", value: 5, color: "#9ca3af" },
];

const mockHealthMetrics = [
  { label: "Vegetation Index (NDVI)", value: 0.75, unit: "", status: "excellent" },
  { label: "Canopy Coverage", value: 75, unit: "%", status: "excellent" },
  { label: "Moisture Level", value: 68, unit: "%", status: "good" },
  { label: "Overall Health Score", value: 85, unit: "/100", status: "excellent" },
  { label: "Cloud Coverage", value: 5, unit: "%", status: "clear" },
  { label: "Vegetation Trend", value: "+12%", unit: "month-over-month", status: "improving" },
];

const mockAlerts = [
  { id: 1, type: "water_stress", severity: "medium", message: "Moderate water stress detected in northeast section", date: "2 hours ago" },
  { id: 2, type: "pest_risk", severity: "low", message: "Low pest activity detected", date: "1 day ago" },
];

const mockRecommendations = [
  "Increase irrigation frequency in northeast section due to detected water stress",
  "Monitor vegetation growth - trending positively at +12% month-over-month",
  "Current canopy coverage at 75% - approaching optimal density",
  "Continue current management practices - health metrics improving consistently",
];

export default function SatelliteDashboard() {
  const [selectedPlot, setSelectedPlot] = useState("plot-1");
  const [dateRange, setDateRange] = useState("3m");

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <motion.div
        className="max-w-7xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-slate-900 flex items-center gap-3">
                <Leaf className="w-10 h-10 text-green-600" />
                Satellite Health Dashboard
              </h1>
              <p className="text-slate-600 mt-2">Real-time vegetation monitoring and health assessment</p>
            </div>
          </div>
        </motion.div>

        {/* Controls */}
        <motion.div variants={itemVariants} className="flex gap-4 mb-6 flex-wrap">
          <select
            value={selectedPlot}
            onChange={(e) => setSelectedPlot(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg bg-white text-slate-900 font-medium"
          >
            <option value="plot-1">Plot 1 - North Field</option>
            <option value="plot-2">Plot 2 - South Field</option>
            <option value="plot-3">Plot 3 - East Sector</option>
          </select>

          <div className="flex gap-2">
            {["1m", "3m", "6m", "1y"].map((range) => (
              <Button
                key={range}
                variant={dateRange === range ? "default" : "outline"}
                onClick={() => setDateRange(range)}
                size="sm"
              >
                {range}
              </Button>
            ))}
          </div>
        </motion.div>

        {/* Key Metrics Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
          {mockHealthMetrics.slice(0, 3).map((metric, idx) => (
            <Card key={idx} className="bg-white border-slate-200 hover:shadow-lg transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-600 font-medium">{metric.label}</p>
                    <p className="text-3xl font-bold text-slate-900 mt-2">
                      {metric.value}{metric.unit}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${
                    metric.status === "excellent" ? "bg-green-100" :
                    metric.status === "good" ? "bg-blue-100" :
                    "bg-yellow-100"
                  }`}>
                    <Activity className={`w-6 h-6 ${
                      metric.status === "excellent" ? "text-green-600" :
                      metric.status === "good" ? "text-blue-600" :
                      "text-yellow-600"
                    }`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Charts Section */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* NDVI Trend Chart */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-600" />
                NDVI Trend (Vegetation Index)
              </CardTitle>
              <CardDescription>Normalized Difference Vegetation Index over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockNDVIData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }}
                    formatter={(value: any) => typeof value === "number" ? value.toFixed(2) : value}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="ndvi"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: "#10b981", r: 5 }}
                    activeDot={{ r: 7 }}
                    name="NDVI"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Health Score Chart */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-blue-600" />
                Overall Health Score
              </CardTitle>
              <CardDescription>Plot health progression vs target</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={mockHealthScoreData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#colorScore)"
                    name="Health Score"
                  />
                  <Line type="monotone" dataKey="target" stroke="#f59e0b" strokeDasharray="5 5" name="Target" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Canopy Coverage & Stress Distribution */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Canopy Coverage */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Leaf className="w-5 h-5 text-green-600" />
                Canopy Coverage Progress
              </CardTitle>
              <CardDescription>Tree canopy expansion over months</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={mockCanopyCoverageData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0" }} />
                  <Bar dataKey="coverage" fill="#10b981" radius={[8, 8, 0, 0]} name="Coverage %" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Stress Distribution */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-orange-600" />
                Vegetation Health Distribution
              </CardTitle>
              <CardDescription>Current plot health status breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={mockStressIndicators}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {mockStressIndicators.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Alerts & Recommendations */}
        <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Active Alerts */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-600" />
                Active Alerts
              </CardTitle>
              <CardDescription>{mockAlerts.length} alerts detected</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === "high"
                      ? "border-red-500 bg-red-50"
                      : alert.severity === "medium"
                      ? "border-yellow-500 bg-yellow-50"
                      : "border-blue-500 bg-blue-50"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{alert.type.replace("_", " ").toUpperCase()}</p>
                      <p className="text-sm text-slate-600 mt-1">{alert.message}</p>
                    </div>
                    <span className="text-xs text-slate-500">{alert.date}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recommendations */}
          <Card className="bg-white border-slate-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-blue-600" />
                Health Recommendations
              </CardTitle>
              <CardDescription>AI-generated management suggestions</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {mockRecommendations.map((rec, idx) => (
                <div key={idx} className="flex gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-green-200 flex items-center justify-center">
                    <span className="text-xs font-bold text-green-700">{idx + 1}</span>
                  </div>
                  <p className="text-sm text-slate-700">{rec}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </div>
  );
}
