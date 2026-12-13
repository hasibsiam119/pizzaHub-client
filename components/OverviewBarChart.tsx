"use client"

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { Card, CardContent } from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

type ChartItem = {
  label: string
  value: number
}

type OverviewBarChartProps = {
  title: string
  data: ChartItem[]
}

const chartConfig = {
  value: {
    label: "Count",
    theme: { light: "#e8452c", dark: "#fb923c" },
  },
} satisfies ChartConfig

export default function OverviewBarChart({
  title,
  data,
}: OverviewBarChartProps) {
  const hasData = data.some((item) => item.value > 0)

  return (
    <Card className="rounded-2xl bg-white py-0 shadow-sm ring-1 ring-black/5 dark:bg-[#211a16] dark:ring-white/10">
      <CardContent className="p-5">
        <h3 className="text-base font-semibold">{title}</h3>

        {hasData ? (
          <ChartContainer
            config={chartConfig}
            className="mt-4 aspect-auto h-64 w-full"
          >
            <BarChart data={data}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={32}
              />
              <ChartTooltip content={<ChartTooltipContent />} />
              <Bar
                dataKey="value"
                fill="var(--color-value)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ChartContainer>
        ) : (
          <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground">
            No data yet
          </div>
        )}
      </CardContent>
    </Card>
  )
}
