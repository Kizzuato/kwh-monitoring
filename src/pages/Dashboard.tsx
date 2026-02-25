import { useState, useEffect } from 'react';
import mqtt from 'mqtt';
import PowerChart from '../components/PowerChart';
import EnergyTable from '../components/EnergyTable';

interface RealtimeData {
    voltage: string;
    current: string;
    power: string;
    energy: string;
}

interface SummaryData {
    totalEnergy: number;
    predictedCost: number;
}

const Dashboard = () => {
    const [realtime, setRealtime] = useState<RealtimeData>({
        voltage: '0',
        current: '0',
        power: '0',
        energy: '0'
    });

    const [summary, setSummary] = useState<SummaryData>({
        totalEnergy: 0,
        predictedCost: 0
    });

    const [connectionStatus, setConnectionStatus] = useState('CONNECTING');

    // Default to current month (e.g., "2026-02")
    const currentMonth = new Date().toISOString().substring(0, 7);
    const [selectedMonth, setSelectedMonth] = useState(currentMonth);

    useEffect(() => {
        // Fetch summary data from DB when selectedMonth changes
        fetch(`http://localhost:8000/api/summary?month=${selectedMonth}`)
            .then(res => res.json())
            .then(data => setSummary(data))
            .catch(err => console.error('Failed to fetch summary:', err));
    }, [selectedMonth]);

    useEffect(() => {
        // Connect MQTT using Mosquitto public broker via WebSocket on port 8080
        const client = mqtt.connect('ws://test.mosquitto.org:8080/mqtt');
        let timeoutId: NodeJS.Timeout;

        const handleOffline = () => {
            setConnectionStatus('OFFLINE');
            setRealtime({ voltage: '0', current: '0', power: '0', energy: '0' });
        };

        const startOfflineTimeout = () => {
            if (timeoutId) clearTimeout(timeoutId);
            timeoutId = setTimeout(handleOffline, 5000);
        };

        client.on('connect', () => {
            setConnectionStatus('WAITING DATA');
            client.subscribe('pemdas/power/realtime', (err) => {
                if (!err) console.log('Subscribed to pemdas/power/realtime');
            });
            startOfflineTimeout();
        });

        client.on('reconnect', () => setConnectionStatus('RECONNECTING'));
        client.on('offline', handleOffline);
        client.on('disconnect', handleOffline);
        client.on('error', handleOffline);

        client.on('message', (topic, message) => {
            if (topic === 'pemdas/power/realtime') {
                try {
                    const payload = JSON.parse(message.toString());
                    setConnectionStatus('ONLINE');
                    setRealtime({
                        voltage: payload.voltage !== undefined ? payload.voltage.toFixed(2) : '0',
                        current: payload.current !== undefined ? payload.current.toFixed(2) : '0',
                        power: payload.power !== undefined ? payload.power.toFixed(2) : '0',
                        energy: payload.energy !== undefined ? payload.energy.toFixed(2) : '0'
                    });

                    startOfflineTimeout();
                } catch (e) {
                    console.error('Failed to parse MQTT message', e);
                }
            }
        });

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            if (client) client.end();
        };
    }, []);

    return (
        <div className="space-y-6 max-w-6xl mx-auto pb-12">
            {/* Header section with Online Badge */}
            <div className="flex items-center justify-between mt-2 mb-2">
                <h2 className="text-xl font-medium text-gray-200">Energy Monitoring</h2>
                <div className={`px-4 py-1 rounded-md text-xs font-bold tracking-wider ${connectionStatus === 'ONLINE' ? 'bg-[#1e6129]/30 border border-[#1e6129] text-green-500' :
                        connectionStatus === 'OFFLINE' ? 'bg-red-900/30 border border-red-800 text-red-500' :
                            'bg-yellow-900/30 border border-yellow-800 text-yellow-500'
                    }`}>
                    {connectionStatus}
                </div>
            </div>

            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Voltage */}
                <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d]">
                    <div className="bg-[#1e6129] px-4 py-2">
                        <h3 className="text-sm font-medium text-white">Voltage</h3>
                    </div>
                    <div className="px-6 py-6 flex justify-center items-center">
                        <span className="text-2xl text-gray-200">{realtime.voltage} V</span>
                    </div>
                </div>
                {/* Current */}
                <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d]">
                    <div className="bg-[#1e6129] px-4 py-2">
                        <h3 className="text-sm font-medium text-white">Current</h3>
                    </div>
                    <div className="px-6 py-6 flex justify-center items-center">
                        <span className="text-2xl text-gray-200">{realtime.current} A</span>
                    </div>
                </div>
                {/* Power */}
                <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d]">
                    <div className="bg-[#1e6129] px-4 py-2">
                        <h3 className="text-sm font-medium text-white">Power</h3>
                    </div>
                    <div className="px-6 py-6 flex justify-center items-center">
                        <span className="text-2xl text-gray-200">{realtime.power} W</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Energy */}
                <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d]">
                    <div className="bg-[#1e6129] px-4 py-2">
                        <h3 className="text-sm font-medium text-white">Energy (Wh)</h3>
                    </div>
                    <div className="px-6 py-6 flex justify-center items-center">
                        <span className="text-2xl text-gray-200">{realtime.energy} Wh</span>
                    </div>
                </div>
                {/* Prediction */}
                <div className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d]">
                    <div className="bg-[#1e6129] px-4 py-2 flex justify-between items-center">
                        <h3 className="text-sm font-medium text-white">Prediksi Biaya</h3>
                        <div className="relative">
                            <select
                                value={selectedMonth}
                                onChange={(e) => setSelectedMonth(e.target.value)}
                                className="bg-[#1c1c1c] text-xs text-white border border-[#404046] rounded px-2 py-1 outline-none focus:border-green-500 cursor-pointer appearance-none pr-6"
                            >
                                <option value="2026-02">Feb 2026</option>
                                <option value="2026-01">Jan 2026</option>
                                <option value="2025-12">Des 2025</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-1 text-gray-400">
                                <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                                    <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                                </svg>
                            </div>
                        </div>
                    </div>
                    <div className="px-6 py-6 flex justify-center items-center">
                        <span className="text-2xl text-gray-200">
                            Rp {summary.predictedCost.toLocaleString('id-ID', { maximumFractionDigits: 0 })}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-8 mb-4">
                <h2 className="text-xl font-medium text-gray-200 mb-4">Power Usage Chart</h2>
                {/* Pass down power as a number */}
                <PowerChart currentPower={parseFloat(realtime.power)} />
            </div>

            <div className="mt-8">
                <EnergyTable />
            </div>
        </div>
    );
};

export default Dashboard;
