import { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import Chart from "chart.js/auto";

export interface AssetDevelopmentChartProps {
  series: {
    month: string;
    invested_capital: number;
    cumulative_dividends: number;
  }[];
  isBond?: boolean;
}

export default function AssetDevelopmentChart(
  { series, isBond }: AssetDevelopmentChartProps,
) {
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
      const dataCapital = series.map((s) => s.invested_capital);
      const dataDividends = series.map((s) => s.cumulative_dividends);

      chartInstance.current = new Chart(chartRef.current, {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Invested Capital (€)",
              data: dataCapital,
              borderColor: "#3B82F6",
              backgroundColor: "rgba(59, 130, 246, 0.2)",
              borderWidth: 2,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              pointHitRadius: 10,
              yAxisID: "y",
            },
            {
              label: isBond ? "Cumulative Interest (€)" : "Cumulative Dividends (€)",
              data: dataDividends,
              borderColor: "#10B981",
              backgroundColor: "rgba(16, 185, 129, 0.2)",
              borderWidth: 2,
              fill: true,
              tension: 0.4,
              pointRadius: 0,
              pointHitRadius: 10,
              yAxisID: "y",
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            title: {
              display: true,
              text: "Asset Development",
              color: "#F9FAFB",
            },
            legend: {
              display: true,
              position: "top",
            },
            tooltip: {
              mode: "index",
              intersect: false,
            },
          },
          scales: {
            y: {
              grid: { color: "rgba(255,255,255,0.05)" },
              beginAtZero: true,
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
