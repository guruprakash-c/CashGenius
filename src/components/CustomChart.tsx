import React, { useState, useMemo } from "react";

interface DataPoint {
  label: string; // e.g. "Food" or "2026-05"
  expenses: number;
  savings: number;
}

interface CustomChartProps {
  data: DataPoint[];
  title: string;
}

export default function CustomChart({ data, title }: CustomChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [chartType, setChartType] = useState<"bar" | "line">("bar");

  // Calculate scaling bounds safely
  const maxVal = useMemo(() => {
    let max = 100;
    data.forEach((d) => {
      if (d.expenses > max) max = d.expenses;
      if (d.savings > max) max = d.savings;
    });
    return Math.ceil((max * 1.1) / 100) * 100; // 10% padding, rounded up
  }, [data]);

  const width = 600;
  const height = 280;
  const paddingLeft = 60;
  const paddingRight = 20;
  const paddingTop = 30;
  const paddingBottom = 40;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Compute SVG Coordinates
  const computedPoints = useMemo(() => {
    if (data.length === 0) return [];
    return data.map((d, index) => {
      const x = paddingLeft + (index / Math.max(1, data.length - 1)) * chartWidth;
      const expY = paddingTop + chartHeight - (d.expenses / maxVal) * chartHeight;
      const savY = paddingTop + chartHeight - (d.savings / maxVal) * chartHeight;
      return { x, expY, savY, data: d, index };
    });
  }, [data, maxVal, chartWidth, chartHeight]);

  // Construct SVG paths for line charts
  const linePaths = useMemo(() => {
    if (computedPoints.length < 2) return { expPath: "", savPath: "" };
    let expPath = `M ${computedPoints[0].x} ${computedPoints[0].expY}`;
    let savPath = `M ${computedPoints[0].x} ${computedPoints[0].savY}`;

    for (let i = 1; i < computedPoints.length; i++) {
      expPath += ` L ${computedPoints[i].x} ${computedPoints[i].expY}`;
      savPath += ` L ${computedPoints[i].x} ${computedPoints[i].savY}`;
    }
    return { expPath, savPath };
  }, [computedPoints]);

  return (
    <div className="neo-border bg-white p-6 neo-shadow rounded-none relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 pb-2 border-b-2 border-black gap-2">
        <div>
          <h3 className="font-extrabold text-lg text-black uppercase tracking-tight">
            {title}
          </h3>
          <p className="text-xs font-mono text-gray-500">
            MAX COMPILATION TARGET: ${maxVal}
          </p>
        </div>
        
        {/* Chart type controls styled to neo-brutalist theme */}
        <div className="flex border-2 border-black rounded-none overflow-hidden self-start">
          <button
            onClick={() => setChartType("bar")}
            className={`px-3 py-1 font-mono text-xs font-bold transition-all ${
              chartType === "bar" ? "bg-neo-yellow text-black" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            BAR GRAPH
          </button>
          <button
            onClick={() => setChartType("line")}
            className={`px-3 py-1 font-mono text-xs font-bold border-l-2 border-black transition-all ${
              chartType === "line" ? "bg-neo-pink text-white" : "bg-white text-black hover:bg-gray-100"
            }`}
          >
            LINE CHART
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="h-[280px] flex items-center justify-center border-2 border-dashed border-black bg-gray-50">
          <p className="font-mono text-sm text-gray-500">NO SECURE RECORDS TO COMPILE STATS</p>
        </div>
      ) : (
        <div className="relative overflow-x-auto">
          {/* Main SVG Graphic Canvas */}
          <div className="min-w-[600px] w-full">
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
              {/* Y Axis Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => {
                const y = paddingTop + chartHeight - ratio * chartHeight;
                const value = Math.round(ratio * maxVal);
                return (
                  <g key={index}>
                    <line
                      x1={paddingLeft}
                      y1={y}
                      x2={width - paddingRight}
                      y2={y}
                      stroke="#e5e7eb"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={paddingLeft - 8}
                      y={y + 4}
                      textAnchor="end"
                      className="font-mono text-[10px] font-bold fill-black"
                    >
                      ${value}
                    </text>
                  </g>
                );
              })}

              {/* X Axis line */}
              <line
                x1={paddingLeft}
                y1={paddingTop + chartHeight}
                x2={width - paddingRight}
                y2={paddingTop + chartHeight}
                stroke="#000000"
                strokeWidth="3"
              />

              {/* BAR GRAPH RENDERING */}
              {chartType === "bar" && (
                <g>
                  {data.map((d, index) => {
                    const count = data.length;
                    const spacing = chartWidth / count;
                    const barGroupWidth = spacing * 0.7;
                    const singleBarWidth = barGroupWidth / 2 - 2;
                    const xPivot = paddingLeft + index * spacing + spacing / 2;

                    const listXExp = xPivot - barGroupWidth / 2;
                    const listXSav = listXExp + singleBarWidth + 4;

                    const heightExp = (d.expenses / maxVal) * chartHeight;
                    const heightSav = (d.savings / maxVal) * chartHeight;

                    const yExp = paddingTop + chartHeight - heightExp;
                    const ySav = paddingTop + chartHeight - heightSav;

                    const isHovered = hoveredIndex === index;

                    return (
                      <g
                        key={index}
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className="cursor-pointer"
                      >
                        {/* Shadow blocks for Expenses */}
                        {heightExp > 0 && (
                          <rect
                            x={listXExp + 2}
                            y={yExp + 2}
                            width={singleBarWidth}
                            height={heightExp}
                            fill="#000000"
                          />
                        )}
                        {/* Expenses Bar */}
                        <rect
                          x={listXExp}
                          y={yExp}
                          width={singleBarWidth}
                          height={heightExp}
                          fill={isHovered ? "#ff6bb3" : "#f83da5"}
                          stroke="#000000"
                          strokeWidth="2"
                        />

                        {/* Shadow blocks for Savings */}
                        {heightSav > 0 && (
                          <rect
                            x={listXSav + 2}
                            y={ySav + 2}
                            width={singleBarWidth}
                            height={heightSav}
                            fill="#000000"
                          />
                        )}
                        {/* Savings Bar */}
                        <rect
                          x={listXSav}
                          y={ySav}
                          width={singleBarWidth}
                          height={heightSav}
                          fill={isHovered ? "#fbf072" : "#f8e53d"}
                          stroke="#000000"
                          strokeWidth="2"
                        />

                        {/* Horizontal Date Label */}
                        <text
                          x={xPivot}
                          y={paddingTop + chartHeight + 20}
                          textAnchor="middle"
                          className="font-mono text-[9px] font-bold fill-black"
                        >
                          {d.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}

              {/* LINE CHART RENDERING */}
              {chartType === "line" && computedPoints.length > 0 && (
                <g>
                  {/* Expense Line and shadow */}
                  <path
                    d={linePaths.expPath}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d={linePaths.expPath}
                    fill="none"
                    stroke="#f83da5"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Savings Line and shadow */}
                  <path
                    d={linePaths.savPath}
                    fill="none"
                    stroke="#000000"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                  <path
                    d={linePaths.savPath}
                    fill="none"
                    stroke="#00e676"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />

                  {/* Draw circular nodes */}
                  {computedPoints.map((pt, index) => {
                    const isHovered = hoveredIndex === index;
                    return (
                      <g
                        key={index}
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                        className="cursor-pointer"
                      >
                        {/* Expense Dot */}
                        <circle cx={pt.x} cy={pt.expY} r="7" fill="#000" />
                        <circle
                          cx={pt.x}
                          cy={pt.expY}
                          r="5"
                          fill={isHovered ? "#ff6bb3" : "#f83da5"}
                          stroke="#000000"
                          strokeWidth="1.5"
                        />

                        {/* Savings Dot */}
                        <circle cx={pt.x} cy={pt.savY} r="7" fill="#000" />
                        <circle
                          cx={pt.x}
                          cy={pt.savY}
                          r="5"
                          fill={isHovered ? "#9effc1" : "#00e676"}
                          stroke="#000000"
                          strokeWidth="1.5"
                        />

                        {/* X Date Label */}
                        <text
                          x={pt.x}
                          y={paddingTop + chartHeight + 20}
                          textAnchor="middle"
                          className="font-mono text-[9px] font-bold fill-black"
                        >
                          {pt.data.label}
                        </text>
                      </g>
                    );
                  })}
                </g>
              )}
            </svg>
          </div>

          {/* Dynamic popover tracking values on hover */}
          {hoveredIndex !== null && data[hoveredIndex] && (
            <div className="absolute top-[80px] right-6 p-3 bg-black text-white neo-border font-mono text-[11px] z-10 select-none animate-bounce">
              <p className="font-extrabold text-[#f8e53d] border-b border-gray-600 pb-1 mb-1">
                {data[hoveredIndex].label} SUMMARY
              </p>
              <p>📉 EXPENSES: <span className="text-[#f83da5] font-extrabold">${data[hoveredIndex].expenses.toLocaleString()}</span></p>
              <p>📈 SAVINGS: <span className="text-[#3df877] font-extrabold">${data[hoveredIndex].savings.toLocaleString()}</span></p>
              <p className="mt-1 text-[9px] text-gray-400">DIFF: ${(data[hoveredIndex].savings - data[hoveredIndex].expenses).toLocaleString()}</p>
            </div>
          )}
        </div>
      )}

      {/* Under Legend bar */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-4 justify-center">
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 neo-border-thin bg-neo-pink inline-block"></span>
          <span className="font-mono text-xs font-bold text-black">EXPENSES</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-4 neo-border-thin bg-neo-yellow inline-block"></span>
          <span className="font-mono text-xs font-bold text-black">SAVINGS</span>
        </div>
      </div>
    </div>
  );
}
