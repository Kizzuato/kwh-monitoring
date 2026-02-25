import React, { useState, useEffect } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from 'recharts';

interface PowerChartProps {
    currentPower: number;
}

const PowerChart: React.FC<PowerChartProps> = ({ currentPower }) => {
    const [data, setData] = useState<{ time: string; power: number }[]>([]);

    useEffect(() => {
        if (!currentPower) return; // Ignore missing or 0 power values if needed

        setData(prev => {
            const now = new Date();
            const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
            const newPoint = { time: timeStr, power: currentPower };

            // Optional: avoid duplicate time entries if they happen in the same second
            if (prev.length > 0 && prev[prev.length - 1].time === timeStr) {
                const copy = [...prev];
                copy[copy.length - 1] = newPoint;
                return copy;
            }

            // Keep only the last 60 data points (rolling window)
            const nextData = [...prev, newPoint];
            if (nextData.length > 60) {
                return nextData.slice(nextData.length - 60);
            }
            return nextData;
        });
    }, [currentPower]);

    return (
        <div className="bg-[#1c1c1c] p-6 rounded-lg relative h-[450px]">
            {/* Chart Custom Legend as seen in screenshot */}
            <div className="absolute top-6 right-8 z-10 flex items-center gap-2">
                <span className="w-8 h-1 bg-[#22c55e] border border-[#22c55e]"></span>
                <span className="text-gray-400 text-sm">Power (W)</span>
            </div>

            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 40, right: 20, left: 0, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                    <XAxis
                        dataKey="time"
                        stroke="#555"
                        tick={{ fill: '#777', fontSize: 10 }}
                        tickMargin={10}
                        angle={-45}
                        textAnchor="end"
                        axisLine={false}
                        tickLine={false}
                    />
                    <YAxis
                        domain={[0, 500]} // Increased domain as power from card might be higher
                        stroke="#555"
                        tick={{ fill: '#777', fontSize: 10 }}
                        tickMargin={10}
                        axisLine={false}
                        tickLine={false}
                        tickCount={7}
                    />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#333' }}
                        itemStyle={{ color: '#22c55e' }}
                        formatter={(value: number | undefined) => [`${value ? value.toFixed(2) : 0}`, 'Power (W)']}
                    />
                    <Line
                        type="monotone"
                        dataKey="power"
                        stroke="#22c55e"
                        strokeWidth={2}
                        dot={false}
                        isAnimationActive={false}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default PowerChart;
