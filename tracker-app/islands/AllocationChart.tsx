import { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import Chart from "chart.js/auto";
import type { CurrentHolding } from "../db/types.ts";

export interface AllocationChartProps {
  holdings: CurrentHolding[];
}

export default function AllocationChart({ holdings }: AllocationChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    Chart.defaults.color = "#D1D5DB";
    Chart.defaults.font.family = "'Inter', 'Outfit', sans-serif";

    if (chartRef.current) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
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

      chartInstance.current = new Chart(chartRef.current, {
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
            legend: { position: "right", display: false }, // Hidden for cleaner look, hover works
          },
        },
      });
    }

    return () => {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [holdings]);

  return (
    <div style="position: relative; width: 100%; height: 300px;">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}
