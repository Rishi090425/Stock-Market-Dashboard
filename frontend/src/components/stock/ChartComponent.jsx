/* ============================================================
   EXPLANATION: ChartComponent.jsx renders the historical price chart.
   
   Uses Recharts library which provides React components for charts.
   
   We use AreaChart (line chart with filled area below):
   - X-axis: dates ("Jan 5", "Jan 6", etc.)
   - Y-axis: closing price in USD
   - Area: shaded region below the line
   - Tooltip: shows price on hover
   
   The 7/30 day toggle is controlled by 'period' state.
   When period changes, useEffect calls the backend again.
   
   Data flow:
   Parent passes symbol → ChartComponent fetches candles from backend
   ============================================================ */

import { useState, useEffect } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../../services/api';

const ChartComponent = ({ symbol }) => {
  const [candles, setCandles] = useState([]);
  const [period, setPeriod] = useState(30); // Default 30 days
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch candle data when symbol or period changes
  useEffect(() => {
    if (!symbol) return;

    const fetchCandles = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await api.get(`/stocks/candles/${symbol}?period=${period}`);
        setCandles(response.data.candles || []);
      } catch (err) {
        setError('Failed to load chart data');
        setCandles([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCandles();
  }, [symbol, period]);

  // Custom tooltip content
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip">
          <p className="tooltip-date">{label}</p>
          <p className="tooltip-price">${payload[0].value?.toFixed(2)}</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="chart-container">
      {/* Period Toggle */}
      <div className="chart-header">
        <h3 className="chart-title">{symbol} — Price History</h3>
        <div className="period-toggle">
          <button
            id="period-7d-btn"
            className={`period-btn ${period === 7 ? 'active' : ''}`}
            onClick={() => setPeriod(7)}
          >
            7D
          </button>
          <button
            id="period-30d-btn"
            className={`period-btn ${period === 30 ? 'active' : ''}`}
            onClick={() => setPeriod(30)}
          >
            30D
          </button>
        </div>
      </div>

      {/* Chart Area */}
      {isLoading && (
        <div className="chart-loading">
          <div className="loading-spinner"></div>
          <p>Loading chart...</p>
        </div>
      )}

      {error && <div className="chart-error">{error}</div>}

      {!isLoading && !error && candles.length > 0 && (
        <ResponsiveContainer width="100%" height={350}>
          <AreaChart data={candles} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            {/* Background grid lines */}
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />

            {/* X-Axis: dates */}
            <XAxis
              dataKey="date"
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: 'var(--border-color)' }}
            />

            {/* Y-Axis: prices */}
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: 'var(--text-secondary)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `$${v.toFixed(0)}`}
            />

            {/* Hover tooltip */}
            <Tooltip content={<CustomTooltip />} />

            {/* The area chart with gradient fill */}
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3} />
                <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area
              type="monotone"
              dataKey="close"
              stroke="var(--accent-blue)"
              strokeWidth={2}
              fill="url(#priceGradient)"
              dot={false}
              activeDot={{ r: 4, fill: 'var(--accent-blue)' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      )}

      {!isLoading && !error && candles.length === 0 && (
        <div className="chart-empty">No chart data available</div>
      )}
    </div>
  );
};

export default ChartComponent;
