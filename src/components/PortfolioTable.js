import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const PortfolioDashboard = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [groupedSectors, setGroupedSectors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const [summary, setSummary] = useState({
    totalInvestment: 0,
    totalPresentValue: 0,
    totalGainLoss: 0,
    totalGainLossPercent: "0.00",
  });

  const [selectedStock, setSelectedStock] = useState("All");

  const COLORS = [
    "#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884D8",
    "#82CA9D", "#FFC658", "#FF6B9D", "#C23373", "#2E86AB",
  ];

  const baseLiveData = {
    HDFCBANK: { cmp: 1700.15, pe: 18.69, eps: 91.02 },
    BAJFINANCE: { cmp: 8419.6, pe: 32.63, eps: 257.8 },
    "532174": { cmp: 1215.5, pe: 17.68, eps: 68.72 },
    AFFLE: { cmp: 1459.6, pe: 55.53, eps: 26.11 },
    LTIM: { cmp: 4793.8, pe: 34.69, eps: 145.92 },
    "542651": { cmp: 1293.1, pe: 46.57, eps: 27.77 },
    DMART: { cmp: 3451.1, pe: 82.63, eps: 41.75 },
    "532540": { cmp: 961.1, pe: 26.56, eps: 134.77 },
    "500331": { cmp: 2730, pe: 71.13, eps: 38.36 },
    "500400": { cmp: 351, pe: 29.36, eps: 11.94 },
    ASTRAL: { cmp: 1317.6, pe: 67.13, eps: 19.59 },
    "542652": { cmp: 5000, pe: 40.91, eps: 121.97 },
  };
  
  const simulateLiveCMP = (ticker) => {
    const base = baseLiveData[ticker];
    if (!base) return { cmp: 0, pe: "-", eps: "-" };

    const newCmp = base.cmp * (1 + (Math.random() - 0.5) * 0.02);

    return {
      cmp: Number(newCmp.toFixed(2)),
      pe: base.pe,
      eps: base.eps,
    };
  };

  const loadData = async () => {
    try {
      const rawPortfolioData = [
        { "Unnamed: 1": "HDFC Bank", "Unnamed: 2": 1490, "Unnamed: 3": 50, "Unnamed: 6": "HDFCBANK", sector: "Financial Sector" },
        { "Unnamed: 1": "Bajaj Finance", "Unnamed: 2": 6466, "Unnamed: 3": 15, "Unnamed: 6": "BAJFINANCE", sector: "Financial Sector" },
        { "Unnamed: 1": "ICICI Bank", "Unnamed: 2": 780, "Unnamed: 3": 84, "Unnamed: 6": "532174", sector: "Financial Sector" },

        { "Unnamed: 1": "Affle India", "Unnamed: 2": 1151, "Unnamed: 3": 50, "Unnamed: 6": "AFFLE", sector: "Tech Sector" },
        { "Unnamed: 1": "LTI Mindtree", "Unnamed: 2": 4775, "Unnamed: 3": 16, "Unnamed: 6": "LTIM", sector: "Tech Sector" },
        { "Unnamed: 1": "KPIT Tech", "Unnamed: 2": 672, "Unnamed: 3": 61, "Unnamed: 6": "542651", sector: "Tech Sector" },

        { "Unnamed: 1": "Dmart", "Unnamed: 2": 3777, "Unnamed: 3": 27, "Unnamed: 6": "DMART", sector: "Consumer" },
        { "Unnamed: 1": "Tata Consumer", "Unnamed: 2": 845, "Unnamed: 3": 90, "Unnamed: 6": "532540", sector: "Consumer" },
        { "Unnamed: 1": "Pidilite", "Unnamed: 2": 2376, "Unnamed: 3": 36, "Unnamed: 6": "500331", sector: "Consumer" },

        { "Unnamed: 1": "Tata Power", "Unnamed: 2": 224, "Unnamed: 3": 225, "Unnamed: 6": "500400", sector: "Power" },

        { "Unnamed: 1": "Astral", "Unnamed: 2": 1517, "Unnamed: 3": 56, "Unnamed: 6": "ASTRAL", sector: "Pipe Sector" },
        { "Unnamed: 1": "Polycab", "Unnamed: 2": 2818, "Unnamed: 3": 28, "Unnamed: 6": "542652", sector: "Pipe Sector" },
      ];

      const portfolioData = rawPortfolioData.map(item => ({
        particulars: item["Unnamed: 1"],
        purchasePrice: item["Unnamed: 2"],
        qty: item["Unnamed: 3"],
        ticker: item["Unnamed: 6"],
        sector: item.sector
      }));

      const updated = portfolioData.map(item => {
        const live = simulateLiveCMP(item.ticker);

        const investment = item.purchasePrice * item.qty;
        const presentValue = live.cmp * item.qty;
        const gainLoss = presentValue - investment;

        return {
          ...item,
          cmp: live.cmp,
          pe: live.pe,
          eps: live.eps,
          investment,
          presentValue,
          gainLoss,
          gainLossPercent: ((gainLoss / investment) * 100).toFixed(2),
        };
      });

      const totalInvestment = updated.reduce((a, b) => a + b.investment, 0);

      updated.forEach((it) => {
        it.portfolioPercent = ((it.investment / totalInvestment) * 100).toFixed(2);
      });

      const totalPV = updated.reduce((a, b) => a + b.presentValue, 0);
      const totalGL = totalPV - totalInvestment;

      setSummary({
        totalInvestment,
        totalPresentValue: totalPV,
        totalGainLoss: totalGL,
        totalGainLossPercent: ((totalGL / totalInvestment) * 100).toFixed(2),
      });

      const sectorMap = {};
      updated.forEach((it) => {
        if (!sectorMap[it.sector]) {
          sectorMap[it.sector] = { sector: it.sector, items: [] };
        }
        sectorMap[it.sector].items.push(it);
      });

      setPortfolio(updated);
      setGroupedSectors(Object.values(sectorMap));
      setLastUpdated(new Date());
      setLoading(false);

    } catch (error) {
      console.error("Error loading data:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => loadData(), 15000);
    return () => clearInterval(interval);
  }, []);

  const filteredSectors = groupedSectors.map((sector) => ({
    ...sector,
    items: selectedStock === "All"
      ? sector.items
      : sector.items.filter((s) => s.particulars === selectedStock),
  }));

  const currency = (num) => (num ? "₹" + Number(num).toLocaleString() : "-");

  if (loading) {
    return <div className="p-6 text-center text-2xl">Loading portfolio data...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        <h1 className="text-4xl font-bold mb-3">Portfolio Dashboard</h1>
         <div className="grid grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Portfolio Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={portfolio.map(p => ({
                    name: p.particulars,
                    value: parseFloat(p.portfolioPercent),
                  }))}
                  cx="50%" cy="50%"
                  dataKey="value"
                  outerRadius={80}
                >
                  {portfolio.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]}/>
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Gain/Loss by Stock</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={portfolio}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="particulars" hide />
                <YAxis/>
                <Tooltip formatter={(v)=>currency(v)} />
                <Bar dataKey="gainLoss">
                  {portfolio.map((p, i)=>(
                    <Cell key={i} fill={p.gainLoss>=0 ? "#10B981" : "#EF4444"}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
           
           <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Investment vs PV</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={portfolio}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="particulars" hide />
                <YAxis/>
                <Tooltip />
                <Area type="monotone" dataKey="investment" stroke="#8884d8" fill="#8884d8"/>
                <Area type="monotone" dataKey="presentValue" stroke="#10B981" fill="#10B981"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-md">
            <h3 className="text-sm font-semibold mb-2 text-gray-700">Sector Analysis</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={groupedSectors.map(s=>({
                sector: s.sector,
                gainLoss: s.items.reduce((a,b)=>a+b.gainLoss,0)
              }))}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis dataKey="sector" angle={-45} textAnchor="end" height={60}/>
                <YAxis/>
                <Tooltip formatter={(v)=>currency(v)} />
                <Bar dataKey="gainLoss">
                  {groupedSectors.map((s,i)=>(
                    <Cell key={i} fill={s.items.reduce((a,b)=>a+b.gainLoss,0)>=0 ? "#10B981" : "#EF4444"}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>

        
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex justify-between mb-4">
            <div className="flex gap-6 font-semibold">
              <div>Total Investment: {currency(summary.totalInvestment)}</div>
              <div>Total PV: {currency(summary.totalPresentValue)}</div>
              <div>
                Total Gain/Loss: 
                <span style={{color: summary.totalGainLoss < 0 ? "#EF4444" : "#10B981"}}>
                  {currency(summary.totalGainLoss)}
                </span>
              </div>
              <div>
                Overall Gain/Loss %: 
                <span style={{color: summary.totalGainLoss < 0 ? "#EF4444" : "#10B981"}}>
                  {summary.totalGainLossPercent}%
                </span>
              </div>
            </div>

            <div>
              <label className="font-bold block mb-1">Filter by Stock</label>
              <select 
                value={selectedStock} 
                onChange={(e)=>setSelectedStock(e.target.value)}
                className="border rounded px-2 py-1"
              >
                <option>All</option>
                {portfolio.map(p=>(
                  <option key={p.ticker}>{p.particulars}</option>
                ))}
              </select>

              <div className="text-gray-500 text-sm mt-1">
                Last updated: {lastUpdated?.toLocaleTimeString()}
              </div>
            </div>
          </div>

          
          <div className="overflow-x-auto">
            <table className="w-full text-lg">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left">Stock</th>
                  <th className="px-4 py-2 text-left">Ticker</th>
                  <th className="px-4 py-2 text-right">Qty</th>
                  <th className="px-4 py-2 text-right">Buy Price</th>
                  <th className="px-4 py-2 text-right">CMP</th>
                  <th className="px-4 py-2 text-right">P/E</th>
                  <th className="px-4 py-2 text-right">EPS</th>
                  <th className="px-4 py-2 text-right">Investment</th>
                  <th className="px-4 py-2 text-right">Portfolio %</th>
                  <th className="px-4 py-2 text-right">Present Value</th>
                  <th className="px-4 py-2 text-right">Gain/Loss</th>
                  <th className="px-4 py-2 text-right">Gain/Loss %</th>
                </tr>
              </thead>

              <tbody>
                {filteredSectors.map((sector, sIndex)=>(
                  <React.Fragment key={sIndex}>

                    <tr className="bg-gray-200 font-semibold">
                      <td className="px-4 py-2">{sector.sector}</td>
                      <td colSpan={11} className="px-4 py-2 text-right">
                        Investment: {currency(sector.items.reduce((a,b)=>a+b.investment,0))} |
                        PV: {currency(sector.items.reduce((a,b)=>a+b.presentValue,0))} |
                        Gain/Loss: 
                        <span style={{color: sector.items.reduce((a,b)=>a+b.gainLoss,0)>=0 ? "#10B981" : "#EF4444"}}>
                          {currency(sector.items.reduce((a,b)=>a+b.gainLoss,0))}
                        </span>
                      </td>
                    </tr>

                    {sector.items.map((item, i)=>(
                      <tr key={i} className="border-b">
                        <td className="px-4 py-2">{item.particulars}</td>
                        <td className="px-4 py-2">{item.ticker}</td>
                        <td className="px-4 py-2 text-right">{item.qty}</td>
                        <td className="px-4 py-2 text-right">{item.purchasePrice}</td>
                        <td className="px-4 py-2 text-right text-blue-600 font-bold">{item.cmp}</td>
                        <td className="px-4 py-2 text-right">{item.pe}</td>
                        <td className="px-4 py-2 text-right">{item.eps}</td>
                        <td className="px-4 py-2 text-right">{currency(item.investment)}</td>
                        <td className="px-4 py-2 text-right">{item.portfolioPercent}%</td>
                        <td className="px-4 py-2 text-right">{currency(item.presentValue)}</td>
                        <td className="px-4 py-2 text-right" style={{color: item.gainLoss>=0 ? "#10B981" : "#EF4444"}}>
                          {currency(item.gainLoss)}
                        </td>
                        <td className="px-4 py-2 text-right" style={{color: item.gainLoss>=0 ? "#10B981" : "#EF4444"}}>
                          {item.gainLossPercent}%
                        </td>
                      </tr>
                    ))}

                  </React.Fragment>
                ))}
              </tbody>

            </table>
          </div>

        </div>
      </div>
    </div>
  );
};

export default PortfolioDashboard;
