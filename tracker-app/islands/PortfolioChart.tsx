import { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import Chart from "chart.js/auto";
import type { CurrentHolding } from "../db/types.ts";

export interface PortfolioChartProps {
  holdings: CurrentHolding[];
  dividends: { month: string; amount: number }[];
}

export default function PortfolioChart(
  { holdings, dividends }: PortfolioChartProps,
) {
  const allocationRef = useRef<HTMLCanvasElement>(null);
  const dividendsRef = useRef<HTMLCanvasElement>(null);
  const allocationChartInstance = useRef<Chart | null>(null);
  const dividendsChartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    Chart.defaults.color = "#D1D5DB"; // var(--text-secondary)
    Chart.defaults.font.family = "'Inter', 'Outfit', sans-serif";

    // 1. Allocation Donut Chart
    if (allocationRef.current) {
      if (allocationChartInstance.current) {
        allocationChartInstance.current.destroy();
      }

      const labels = holdings.map((h) => h.name || h.symbol);
      const data = holdings.map((h) =>
        h.total_shares * (h.market_price || h.avg_buy_in)
      );
      const backgroundColors = [
        "#06B6D4",
        "#8B5CF6",
        "#F97316",
        "#10B981",
        "#6366F1",
        "#EF4444",
      ];

      allocationChartInstance.current = new Chart(allocationRef.current, {
        type: "doughnut",
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor: backgroundColors,
            borderColor: "#0B0E14",
            borderWidth: 2,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: "Portfolio Allocation",
              color: "#F9FAFB",
            },
            legend: { position: "right" },
          },
        },
      });
    }

    // 2. Dividends Bar Chart over time
    if (dividendsRef.current) {
      if (dividendsChartInstance.current) {
        dividendsChartInstance.current.destroy();
      }

      const labels = dividends.map((d) => d.month);
      const data = dividends.map((d) => d.amount);

      dividendsChartInstance.current = new Chart(dividendsRef.current, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Dividends (€)",
            data,
            backgroundColor: "rgba(16, 185, 129, 0.8)", // var(--color-positive)
            borderColor: "#10B981",
            borderWidth: 1,
            borderRadius: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: "Dividends Over Time",
              color: "#F9FAFB",
            },
          },
          scales: {
            y: {
              grid: { color: "rgba(255,255,255,0.1)" },
            },
            x: {
              grid: { display: false },
            },
          },
        },
      });
    }

    return () => {
      if (allocationChartInstance.current) {
        allocationChartInstance.current.destroy();
      }
      if (dividendsChartInstance.current) {
        dividendsChartInstance.current.destroy();
      }
    };
  }, [holdings, dividends]);

  return (
    <div style="display: flex; gap: 2rem; flex-wrap: wrap;">
      <div style="width: 100%; max-width: 400px; height: 300px;">
        <canvas ref={allocationRef}></canvas>
      </div>
      <div style="width: 100%; max-width: 600px; height: 300px; flex: 1;">
        <canvas ref={dividendsRef}></canvas>
      </div>
    </div>
  );
}
