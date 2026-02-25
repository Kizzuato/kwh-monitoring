
const developers = [
    { id: 1, name: 'Dzakiyya P. A.', role: 'Project Manager & IoT Developer' },
    { id: 2, name: 'Cepin M.', role: 'Backend Developer' },
    { id: 3, name: 'Yuddha W. P.', role: 'Backend Developer' },
    { id: 4, name: 'Alfarabi P. B.', role: 'UI/UX Designer' },
    { id: 5, name: 'Bunga Nesha', role: 'Frontend Developer' },
    { id: 6, name: 'Zahratu T. S.', role: 'Frontend Developer' },
];

const Developers = () => {
    return (
        <div className="max-w-6xl mx-auto space-y-6 pb-12">
            <div className="flex items-center justify-between mt-2 mb-8">
                <h2 className="text-xl font-medium text-gray-200">Tentang Sistem Monitoring</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {developers.map(dev => (
                    <div key={dev.id} className="bg-[#1c1c1c] rounded-xl overflow-hidden border border-[#2a2b2d] p-6 hover:border-[#1e6129] transition-colors">
                        <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 rounded-full bg-[#1e6129]/30 flex items-center justify-center text-green-500 font-bold text-xl border border-[#1e6129]">
                                {dev.name.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-lg font-medium text-white">{dev.name}</h3>
                                <p className="text-gray-400 text-sm">{dev.role}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-12 bg-[#1c1c1c] rounded-xl border border-[#2a2b2d] p-8">
                <h3 className="text-xl font-medium text-white mb-4">Deskripsi Sistem</h3>
                <p className="text-gray-400 leading-relaxed text-justify mb-4">
                    Sistem Monitoring Energi Terpadu ini dirancang untuk memantau konsumsi serta performa kelistrikan secara realtime. 
                    Dilengkapi dengan teknologi pembacaan data arus, tegangan, daya, dan kalkulasi energi menggunakan MQTT, platform analisis ini 
                    memudahkan pengelola dalam menganalisis profil pemakaian, efisiensi, serta prediksi biaya listrik berdasarkan data historis yang terkumpul.
                </p>
                <p className="text-gray-400 leading-relaxed text-justify">
                    Aplikasi ini merupakan hasil karya dan kontribusi bersama dari tim kelompok 3 praktikum pemrograman dasar untuk mengoptimalkan manajemen daya secara interaktif dan modern.
                </p>
                
                <div className="mt-8 border-t border-[#3a3b3d] pt-6">
                    <h4 className="text-lg font-medium text-white mb-4">Rumus Kalkulasi Sistem</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-[#121212] p-4 rounded-lg border border-[#303036]">
                            <h5 className="text-green-500 font-medium mb-2">Daya Aktif (Power)</h5>
                            <code className="text-gray-300 font-mono text-sm tracking-widest bg-black/50 px-3 py-1.5 rounded block mb-2">P = V × I</code>
                            <p className="text-gray-500 text-xs text-justify">
                                Dimana <strong>P</strong> adalah Daya (Watt), <strong>V</strong> adalah Tegangan (Volt), dan <strong>I</strong> adalah Arus (Ampere). Ini adalah rumus dasar untuk menghitung daya listrik pada saat waktu nyata (real-time).
                            </p>
                        </div>
                        <div className="bg-[#121212] p-4 rounded-lg border border-[#303036]">
                            <h5 className="text-green-500 font-medium mb-2">Prediksi Biaya (Cost)</h5>
                            <code className="text-gray-300 font-mono text-sm tracking-widest bg-black/50 px-3 py-1.5 rounded block mb-2">Biaya = E_total × Tarif</code>
                            <p className="text-gray-500 text-xs text-justify">
                                Dimana <strong>Biaya</strong> dalam nilai Rupiah, <strong>E_total</strong> adalah Akumulasi Energi Listrik (KWh), dan <strong>Tarif</strong> ditetapkan sebesar Rp 1.444,70 / KWh (TDS/Standar Golongan).
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Developers;
