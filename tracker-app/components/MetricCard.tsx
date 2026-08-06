import { JSX } from "preact";

export interface MetricCardProps {
  title: string;
  value: string | JSX.Element;
  valueClass?: string;
  tooltip?: string;
}

export function MetricCard(
  { title, value, valueClass = "", tooltip }: MetricCardProps,
) {
  return (
    <div class="hero-metric">
      <h3>
        {tooltip
          ? (
            <span class="tooltip-container">
              {title} <span class="text-secondary text-sm">ⓘ</span>
              <span class="tooltip-text">{tooltip}</span>
            </span>
          )
          : title}
      </h3>
      <p class={valueClass}>{value}</p>
    </div>
  );
}
