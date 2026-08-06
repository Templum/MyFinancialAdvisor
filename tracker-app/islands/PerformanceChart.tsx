import { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import Chart from "chart.js/auto";

export interface PerformanceChartProps {
  series: { month: string; invested_capital: number }[];
}

export default function PerformanceChart({ series }: PerformanceChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    Chart.defaults.color = "#D1D5DB";
    Chart.defaults.font.family = "'Inter', 'Outfit', sans-serif";

    if (chartRef.current) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const labels = series.map((s) => s.month);
      const data = series.map((s) => s.invested_capital);

      chartInstance.current = new Chart(chartRef.current, {
        type: "line",
        data: {
          labels,
          datasets: [{
            label: "Cumulative Invested Capital (€)",
            data,
            borderColor: "#3B82F6",
            backgroundColor: "rgba(59, 130, 246, 0.2)",
            borderWidth: 2,
            fill: true,
            tension: 0.4,
            pointRadius: 0,
            pointHitRadius: 10,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: "Investment Growth",
              color: "#F9FAFB",
            },
            legend: { display: false },
          },
          scales: {
            y: {
              grid: { color: "rgba(255,255,255,0.05)" },
            },
            x: {
              grid: { display: false },
            },
          },
        },
      });
    }

    return () => {
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [series]);

  return (
    <div style="position: relative; width: 100%; height: 300px;">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}
