/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';

interface ChartPoint {
  x: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
}

interface StockChartProps {
  symbol: string;
  data: ChartPoint[];
  currentPrice: number;
  isDarkMode: boolean;
}

export const StockChart: React.FC<StockChartProps> = ({
  symbol,
  data,
  currentPrice,
  isDarkMode,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // SVG dimensions
  const width = 500;
  const height = 240;
  const paddingLeft = 40;
  const paddingRight = 50;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Find min and max values for scaling
  const prices = data.flatMap((d) => [d.high, d.low, d.open, d.close]);
  const maxPrice = Math.max(...prices, 5600);
  const minPrice = Math.min(...prices, 4200) - 100;
  const priceRange = maxPrice - minPrice;

  const getX = (index: number) => {
    return paddingLeft + (index / (data.length - 1)) * chartWidth;
  };

  const getY = (price: number) => {
    return paddingTop + chartHeight - ((price - minPrice) / priceRange) * chartHeight;
  };

  // Grid line prices
  const gridPrices = [4200, 4600, 4960, 5200, 5600];

  return (
    <div className={`relative p-4 rounded-xl border ${
      isDarkMode 
        ? 'bg-[#121824] border-slate-800 text-slate-400' 
        : 'bg-white border-slate-200 text-slate-600'
    }`}>
      {/* Chart Header Info */}
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-2">
          <span className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{symbol}</span>
          <span className="text-xs bg-emerald-500/10 text-emerald-500 px-1.5 py-0.5 rounded font-mono">1D</span>
          <span className="text-xs text-slate-500">• IDX</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500">Harga Sekarang:</span>
          <span className="font-mono text-xs font-semibold text-emerald-500">Rp {currentPrice.toLocaleString('id-ID')}</span>
        </div>
      </div>

      {/* SVG Canvas Area */}
      <div className="relative">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible select-none">
          {/* Horizontal Grid lines */}
          {gridPrices.map((price, idx) => {
            const y = getY(price);
            const isTarget = price === 4960;
            return (
              <g key={idx}>
                {/* Dotted lines */}
                <line
                  relative-id="grid-line"
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke={isTarget ? '#10b981' : isDarkMode ? '#1e293b' : '#f1f5f9'}
                  strokeDasharray={isTarget ? '0' : '3 3'}
                  strokeWidth={isTarget ? '1.5' : '1'}
                />
                {/* Price Labels on the right */}
                <text
                  relative-id="grid-label"
                  x={width - paddingRight + 8}
                  y={y + 4}
                  fill={isTarget ? '#10b981' : isDarkMode ? '#64748b' : '#94a3b8'}
                  className="text-[10px] font-mono font-medium"
                >
                  {price.toLocaleString('id-ID')}
                </text>
              </g>
            );
          })}

          {/* X Axis Labels (Dates) */}
          {data.map((point, index) => {
            // Show label only for specific key points to keep look tidy (similar to screenshot)
            const showLabel = ['Feb', 'Mar', 'Apr', 'May'].includes(point.x) || index === 0 || index === data.length - 1;
            if (!showLabel) return null;
            return (
              <text
                key={index}
                x={getX(index)}
                y={height - paddingBottom + 16}
                textAnchor="middle"
                fill={isDarkMode ? '#64748b' : '#94a3b8'}
                className="text-[10px] font-medium"
              >
                {point.x}
              </text>
            );
          })}

          {/* Trend lines mapped from bottom to breakout */}
          {/* Support Line (Green trendline from Feb lows to May breakout retest) */}
          <line
            x1={getX(0)}
            y1={getY(4400)}
            x2={getX(data.length - 1)}
            y2={getY(4800)}
            stroke="#10b981"
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />
          {/* Resistance Line (Red line across peaks Feb-Mar-Apr) */}
          <line
            x1={getX(0)}
            y1={getY(5400)}
            x2={getX(data.length - 1)}
            y2={getY(4960)}
            stroke="#ef4444"
            strokeWidth="1.5"
          />

          {/* Candlesticks & Volumes */}
          {data.map((point, index) => {
            const x = getX(index);
            const yOpen = getY(point.open);
            const yClose = getY(point.close);
            const yHigh = getY(point.high);
            const yLow = getY(point.low);

            const isGreen = point.close >= point.open;
            const bodyColor = isGreen 
              ? '#10b981' // emerald-500
              : '#ef4444'; // red-500

            const rectWidth = 12;
            const rectX = x - rectWidth / 2;
            const rectHeight = Math.max(Math.abs(yClose - yOpen), 1.5);
            const rectY = Math.min(yOpen, yClose);

            return (
              <g
                key={index}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIndex(index)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                {/* Wick shadow line */}
                <line
                  x1={x}
                  y1={yHigh}
                  x2={x}
                  y2={yLow}
                  stroke={bodyColor}
                  strokeWidth="1.5"
                />
                
                {/* Candle body rect */}
                <rect
                  x={rectX}
                  y={rectY}
                  width={rectWidth}
                  height={rectHeight}
                  fill={isGreen ? 'transparent' : bodyColor}
                  stroke={bodyColor}
                  strokeWidth="1.5"
                  rx={1}
                />
                {isGreen && (
                  <rect
                    x={rectX + 1}
                    y={rectY + 1}
                    width={rectWidth - 2}
                    height={rectHeight - 2}
                    fill={bodyColor}
                    rx={0.5}
                  />
                )}

                {/* Invisible hover area for easier touch/mouseover targets */}
                <rect
                  x={x - 15}
                  y={0}
                  width={30}
                  height={height - paddingBottom}
                  fill="transparent"
                />
              </g>
            );
          })}

          {/* Interactive Hover Crosshair */}
          {hoveredIndex !== null && (
            <g pointerEvents="none">
              <line
                x1={getX(hoveredIndex)}
                y1={0}
                x2={getX(hoveredIndex)}
                y2={height - paddingBottom}
                stroke={isDarkMode ? '#334155' : '#cbd5e1'}
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <circle
                cx={getX(hoveredIndex)}
                cy={getY(data[hoveredIndex].close)}
                r="4"
                fill={data[hoveredIndex].close >= data[hoveredIndex].open ? '#10b981' : '#ef4444'}
                stroke="#ffffff"
                strokeWidth="1.5"
              />
            </g>
          )}
        </svg>

        {/* Floating Tooltip inside container */}
        {hoveredIndex !== null && (
          <div
            className={`absolute top-1 z-10 p-2 rounded shadow-lg text-[10px] flex flex-col gap-0.5 border font-mono ${
              isDarkMode 
                ? 'bg-slate-900 border-slate-800 text-slate-300' 
                : 'bg-white border-slate-300 text-slate-700'
            }`}
            style={{
              left: `${Math.min(
                Math.max(10, (hoveredIndex / (data.length - 1)) * 80 + 5),
                70
              )}%`,
            }}
          >
            <span className="font-bold border-b border-slate-700/30 pb-0.5 mb-0.5">
              Sesi: {data[hoveredIndex].x}
            </span>
            <span>O: <b className="font-semibold">Rp {data[hoveredIndex].open.toLocaleString('id-ID')}</b></span>
            <span>H: <b className="font-semibold text-emerald-500">Rp {data[hoveredIndex].high.toLocaleString('id-ID')}</b></span>
            <span>L: <b className="font-semibold text-red-500">Rp {data[hoveredIndex].low.toLocaleString('id-ID')}</b></span>
            <span>C: <b className="font-semibold">Rp {data[hoveredIndex].close.toLocaleString('id-ID')}</b></span>
            <span>Vol: <b className="font-semibold text-blue-400">{(data[hoveredIndex].volume / 1000).toFixed(0)}K</b></span>
          </div>
        )}
      </div>

      {/* Description captions */}
      <div className="flex gap-4 justify-center items-center mt-2 pt-2 border-t border-slate-800/20 text-[10px] text-slate-500">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-0.5 bg-emerald-500 inline-block"></span>
          Breakout Support Line
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-0.5 bg-red-500 inline-block"></span>
          Resistance Line
        </span>
      </div>
    </div>
  );
};
