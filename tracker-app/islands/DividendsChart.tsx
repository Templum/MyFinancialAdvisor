import { JSX } from "preact";
import { useEffect, useRef } from "preact/hooks";
import Chart from "chart.js/auto";

export interface DividendsChartProps {
  dividends: {
    month: string;
    amount: number;
    contributors?: Record<string, number>;
  }[];
}

export default function DividendsChart({ dividends }: DividendsChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<Chart | null>(null);

  useEffect(() => {
    Chart.defaults.color = "#D1D5DB";
    Chart.defaults.font.family = "'Inter', 'Outfit', sans-serif";

    if (chartRef.current) {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const labels = dividends.map((d) => d.month);
      const data = dividends.map((d) => d.amount);

      chartInstance.current = new Chart(chartRef.current, {
        type: "bar",
        data: {
          labels,
          datasets: [{
            label: "Dividends (€)",
            data,
            backgroundColor: "rgba(16, 185, 129, 0.8)",
            borderColor: "#10B981",
            borderWidth: 1,
            borderRadius: 4,
            maxBarThickness: 40,
            minBarLength: 2,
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
            tooltip: {
              callbacks: {
                afterBody: (context) => {
                  const dataIndex = context[0].dataIndex;
                  const monthData = dividends[dataIndex];
                  if (!monthData.contributors) return "";

                  const lines: string[] = [""];
                  const sortedContributors = Object.entries(
                    monthData.contributors,
                  )
                    .sort((a, b) => b[1] - a[1]);

                  for (const [symbol, amount] of sortedContributors) {
                    lines.push(`${symbol}: €${amount.toFixed(2)}`);
                  }
                  return lines.join("\n");
                },
              },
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
      if (chartInstance.current) chartInstance.current.destroy();
    };
  }, [dividends]);

  return (
    <div style="position: relative; width: 100%; height: 300px;">
      <canvas ref={chartRef}></canvas>
    </div>
  );
}
