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

      const sortedHoldings = [...holdings].sort((a, b) => 
        (b.total_shares * (b.market_price || b.avg_buy_in)) - 
        (a.total_shares * (a.market_price || a.avg_buy_in))
      );

      const top10 = sortedHoldings.slice(0, 10);
      const others = sortedHoldings.slice(10);

      const labels = top10.map((h) => h.name || h.symbol);
      const data = top10.map((h) => h.total_shares * (h.market_price || h.avg_buy_in));

      if (others.length > 0) {
        labels.push("Other");
        const othersTotal = others.reduce((sum, h) => sum + (h.total_shares * (h.market_price || h.avg_buy_in)), 0);
        data.push(othersTotal);
      }

      const backgroundColors = [
        "#06B6D4", // Cyan
        "#8B5CF6", // Purple
        "#F97316", // Orange
        "#3B82F6", // Blue
        "#EAB308", // Yellow
        "#10B981", // Emerald
        "#EF4444", // Red
        "#6366F1", // Indigo
        "#EC4899", // Pink
        "#14B8A6", // Teal
        "rgba(255, 255, 255, 0.1)", // Other (Neutral glass-like)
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
            tooltip: {
              callbacks: {
                afterBody: function(tooltipItems) {
                  const item = tooltipItems[0];
                  if (item.label === "Other" && others.length > 0) {
                    return others.map(h => {
                      const val = h.total_shares * (h.market_price || h.avg_buy_in);
                      return `${h.name || h.symbol}: €${val.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
                    });
                  }
                  return [];
                }
              }
            }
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
