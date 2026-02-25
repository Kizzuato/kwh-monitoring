import React, { useState, useEffect } from 'react';


interface LogEntry {
    id: number;
    timestamp: string;
    voltage: number;
    current: number;
    power: number;
    energy: number;
}

const EnergyTable = () => {
    const [data, setData] = useState<LogEntry[]>([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    // Set default date to today
    const today = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');

    const [year, setYear] = useState(today.getFullYear().toString());
    const [month, setMonth] = useState(pad(today.getMonth() + 1));
    const [day, setDay] = useState(pad(today.getDate()));

    const fetchData = async () => {
        try {
            const queryParams = new URLSearchParams({
                page: page.toString(),
                limit: '10',
            });

            let searchDate = year;
            if (searchDate && month) {
                searchDate += `-${month}`;
                if (day) {
                    searchDate += `-${day}`;
                }
            }
            if (searchDate) queryParams.append('date', searchDate);

            const response = await fetch(`http://localhost:8000/api/logs?${queryParams.toString()}`);

            if (!response.ok) {
                throw new Error('Failed to fetch data');
            }

            const result = await response.json();
            setData(result.data);
            setTotalPages(result.totalPages);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchData();
    }, [page, year, month, day]);

    const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setYear(e.target.value);
        setPage(1);
    };

    const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setMonth(e.target.value);
        if (!e.target.value) setDay(''); // Reset day if month is "All"
        setPage(1);
    };

    const handleDayChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setDay(e.target.value);
        setPage(1);
    };

    return (
        <div className="w-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-12 mb-4 gap-4">
                <h2 className="text-xl font-medium text-white">Energy Log Table</h2>

                <div className="flex items-center space-x-2">
                    {/* Hari */}
                    <select
                        value={day}
                        onChange={handleDayChange}
                        disabled={!month}
                        className="bg-[#1e1e24] text-sm text-gray-300 border border-[#404046] rounded-md px-3 py-1.5 outline-none focus:border-green-500 disabled:opacity-50 appearance-none cursor-pointer"
                    >
                        <option value="">Semua Hari</option>
                        {Array.from({ length: 31 }, (_, i) => pad(i + 1)).map(d => (
                            <option key={d} value={d}>{d}</option>
                        ))}
                    </select>

                    {/* Bulan */}
                    <select
                        value={month}
                        onChange={handleMonthChange}
                        disabled={!year}
                        className="bg-[#1e1e24] text-sm text-gray-300 border border-[#404046] rounded-md px-3 py-1.5 outline-none focus:border-green-500 disabled:opacity-50 appearance-none cursor-pointer"
                    >
                        <option value="">Semua Bulan</option>
                        {[
                            { v: '01', l: 'Januari' }, { v: '02', l: 'Februari' }, { v: '03', l: 'Maret' },
                            { v: '04', l: 'April' }, { v: '05', l: 'Mei' }, { v: '06', l: 'Juni' },
                            { v: '07', l: 'Juli' }, { v: '08', l: 'Agustus' }, { v: '09', l: 'September' },
                            { v: '10', l: 'Oktober' }, { v: '11', l: 'November' }, { v: '12', l: 'Desember' }
                        ].map(m => (
                            <option key={m.v} value={m.v}>{m.l}</option>
                        ))}
                    </select>

                    {/* Tahun */}
                    <select
                        value={year}
                        onChange={handleYearChange}
                        className="bg-[#1e1e24] text-sm text-gray-300 border border-[#404046] rounded-md px-3 py-1.5 outline-none focus:border-green-500 appearance-none cursor-pointer"
                    >
                        <option value="">Semua Tahun</option>
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                    </select>
                </div>
            </div>

            <div className="bg-[#1c1c1c] rounded-xl border border-[#2a2b2d] overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                        <thead>
                            <tr className="border-b border-[#2a2b2d] text-gray-400 text-sm">
                                <th className="font-medium p-4">Time</th>
                                <th className="font-medium p-4">Voltage (V)</th>
                                <th className="font-medium p-4">Current (A)</th>
                                <th className="font-medium p-4">Power (W)</th>
                                <th className="font-medium p-4">Energy (KWh)</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {data.map((row, index) => {
                                const dateObj = new Date(row.timestamp);
                                const readableTime = isNaN(dateObj.valueOf()) ? row.timestamp : new Intl.DateTimeFormat('id-ID', {
                                    day: '2-digit', month: 'short', year: 'numeric',
                                    hour: '2-digit', minute: '2-digit', second: '2-digit'
                                }).format(dateObj);

                                return (
                                    <tr
                                        key={row.id}
                                        className={`border-b border-[#2a2b2d] text-gray-200 transition-colors ${index % 2 === 0 ? 'bg-[#1e6129]/30' : 'hover:bg-[#252525]'}`}
                                    >
                                        <td className="p-4 whitespace-nowrap">{readableTime}</td>
                                        <td className="p-4">{Number(row.voltage).toFixed(2)}</td>
                                        <td className="p-4 shadow-none">{Number(row.current).toFixed(2)}</td>
                                        <td className="p-4">{Number(row.power).toFixed(2)}</td>
                                        <td className="p-4">{Number(row.energy).toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                            {data.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="p-8 text-center text-gray-500">
                                        No logs found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Details aligned with screenshot */}
                <div className="p-4 flex items-center justify-center border-t border-[#2a2b2d] space-x-2 overflow-x-auto">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                        <button
                            key={num}
                            onClick={() => setPage(num)}
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-xs transition-colors ${page === num ? 'bg-[#3b4c6e] text-white border border-[#4c5f87]' : 'bg-transparent text-gray-400 hover:bg-[#2a2b2d] hover:text-white border border-[#2a2b2d]'
                                }`}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default EnergyTable;
