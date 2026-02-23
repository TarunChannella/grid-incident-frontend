import React, { useEffect, useState } from 'react';
import api from '../services/api';
import MapComponent from '../components/MapComponent';
import { ShieldAlert, Activity, CheckCircle, Clock, RefreshCw, Zap, TrendingUp, Filter, X, Megaphone, Image as ImageIcon, Send } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase';

const Dashboard = () => {
    const [incidents, setIncidents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedIncident, setSelectedIncident] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [updateStatus, setUpdateStatus] = useState('');
    const [updateAssignee, setUpdateAssignee] = useState('');
    const [engineers, setEngineers] = useState([]);

    // Broadcast State
    const [broadcastTitle, setBroadcastTitle] = useState('');
    const [broadcastMessage, setBroadcastMessage] = useState('');
    const [broadcastFile, setBroadcastFile] = useState(null);
    const [broadcasting, setBroadcasting] = useState(false);

    useEffect(() => {
        fetchIncidents();
        fetchEngineers();
    }, []);

    const fetchEngineers = async () => {
        try {
            const res = await api.get('/users/engineers');
            setEngineers(res.data);
        } catch (err) {
            console.error('Failed to fetch engineers:', err);
        }
    };

    const fetchIncidents = async () => {
        setLoading(true);
        try {
            const res = await api.get('/incidents');
            setIncidents(res.data);
        } catch (err) {
            console.error('Failed to fetch incidents:', err);
        } finally {
            setLoading(false);
        }
    };

    const openModal = (incident) => {
        setSelectedIncident(incident);
        setUpdateStatus(incident.status);
        setUpdateAssignee(incident.assignedTo || '');
        setIsModalOpen(true);
    };

    const handleUpdate = async () => {
        try {
            const res = await api.put(`/incidents/${selectedIncident.incidentId}`, {
                status: updateStatus,
                assignedTo: updateAssignee
            });
            setIncidents(incidents.map(inc => inc.incidentId === selectedIncident.incidentId ? res.data : inc));
            setIsModalOpen(false);
        } catch (err) {
            console.error('Failed to update incident:', err);
        }
    };

    const handleDelete = async () => {
        try {
            await api.delete(`/incidents/${selectedIncident.incidentId}`);
            setIncidents(incidents.filter(inc => inc.incidentId !== selectedIncident.incidentId));
            setIsModalOpen(false);
        } catch (err) {
            console.error('Failed to delete incident:', err);
        }
    };

    const handleResetData = async () => {
        const confirmed = window.confirm("You lost all the information till now. Are you sure you want to reset all data?");
        if (confirmed) {
            try {
                await api.delete('/incidents');
                alert("All information has been cleaned and removed. Starting from first.");
                fetchIncidents();
            } catch (err) {
                console.error("Failed to reset data:", err);
                alert("Failed to reset data.");
            }
        }
    };

    const handleBroadcastSubmit = async (e) => {
        e.preventDefault();
        if (!broadcastTitle || !broadcastMessage) return;

        setBroadcasting(true);
        try {
            let mediaUrl = null;

            if (broadcastFile) {
                const formData = new FormData();
                formData.append('image', broadcastFile);
                const uploadRes = await api.post('/upload', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                mediaUrl = uploadRes.data.imageUrl;
            }

            await api.post('/announcements', {
                title: broadcastTitle,
                message: broadcastMessage,
                authorName: auth.currentUser?.displayName || 'Admin',
                mediaUrl
            });

            alert('Broadcast sent successfully to all workers!');
            setBroadcastTitle('');
            setBroadcastMessage('');
            setBroadcastFile(null);
        } catch (err) {
            console.error('Failed to send broadcast:', err);
            alert('Failed to send broadcast. Please try again.');
        } finally {
            setBroadcasting(false);
        }
    };

    const getStats = () => {
        const total = incidents.length;
        const critical = incidents.filter(i => i.severity === 'Critical').length;
        const resolved = incidents.filter(i => i.status === 'Resolved').length;
        const pending = incidents.filter(i => i.status === 'Pending').length;
        return { total, critical, resolved, pending };
    };

    const getChartData = () => {
        const regionCounts = {};
        incidents.forEach(inc => {
            if (!regionCounts[inc.region]) regionCounts[inc.region] = { name: inc.region, incidents: 0, critical: 0 };
            regionCounts[inc.region].incidents += 1;
            if (inc.severity === 'Critical') regionCounts[inc.region].critical += 1;
        });
        const regionData = Object.values(regionCounts);

        const trendCounts = {};
        incidents.forEach(inc => {
            const date = new Date(inc.createdAt);
            const hour = date.getHours();
            const timeLabel = `${hour}:00`;
            if (!trendCounts[timeLabel]) trendCounts[timeLabel] = { time: timeLabel, incidents: 0 };
            trendCounts[timeLabel].incidents += 1;
        });
        const trendData = Object.values(trendCounts).sort((a, b) => parseInt(a.time) - parseInt(b.time));
        return { regionData, trendData };
    };

    const stats = getStats();
    const { regionData, trendData } = getChartData();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 18) return 'Good Afternoon';
        return 'Good Evening';
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.05 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-10"
        >
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-start md:justify-between items-start md:items-end gap-6">
                <div className="w-full">
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight mb-2">
                        {getGreeting()}, {auth.currentUser?.displayName || 'Admin'}
                    </h2>
                    <p className="text-gray-500 font-medium flex flex-wrap items-center gap-2">
                        System Status:
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${loading ? 'bg-accent-yellow/20 text-accent-yellow' : 'bg-secondary/20 text-secondary'}`}>
                            <span className={`w-2 h-2 rounded-full ${loading ? 'bg-accent-yellow' : 'bg-secondary'}`}></span>
                            {loading ? 'SYNCING' : 'OPTIMAL'}
                        </span>
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full md:w-auto">
                    <button
                        onClick={handleResetData}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-red-50 border border-red-200 rounded-xl text-red-600 font-semibold hover:border-red-400 hover:bg-red-100 transition-all shadow-sm w-full sm:w-auto"
                    >
                        <ShieldAlert size={18} />
                        Reset Data
                    </button>
                    <button
                        onClick={fetchIncidents}
                        className="flex items-center justify-center gap-2 px-5 py-3 bg-white border border-gray-200 rounded-xl text-gray-600 font-semibold hover:border-primary hover:text-primary transition-all shadow-sm w-full sm:w-auto"
                    >
                        <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                        Refresh Data
                    </button>
                </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {[
                    { label: 'Total Incidents', value: stats.total, icon: Activity, color: 'text-primary', bg: 'bg-primary/10' },
                    { label: 'Critical Alerts', value: stats.critical, icon: ShieldAlert, color: 'text-primary', bg: 'bg-primary/10' },
                    { label: 'Pending Review', value: stats.pending, icon: Clock, color: 'text-accent-yellow', bg: 'bg-accent-yellow/10' },
                    { label: 'Resolved Issues', value: stats.resolved, icon: CheckCircle, color: 'text-secondary', bg: 'bg-secondary/10' },
                ].map((stat, index) => (
                    <motion.div
                        key={index}
                        variants={itemVariants}
                        className="glass-card p-6 flex flex-col justify-between h-[160px] relative overflow-hidden group border-l-4 border-l-transparent hover:border-l-primary transition-all"
                    >
                        <div className={`absolute -right-6 -top-6 p-8 rounded-full ${stat.bg} opacity-50 group-hover:scale-150 transition-transform duration-500`} />

                        <div className="flex justify-between items-start z-10">
                            <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                                <stat.icon size={24} />
                            </div>
                        </div>

                        <div className="z-10 mt-4">
                            <h3 className="text-4xl font-bold text-gray-800">{stat.value}</h3>
                            <p className="text-gray-400 font-medium text-sm mt-1">{stat.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Main Content Split */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">

                {/* Left Col: Charts & Map */}
                <div className="xl:col-span-2 space-y-8">
                    {/* Map Card */}
                    <motion.div variants={itemVariants} className="glass-card h-[300px] md:h-[400px] overflow-hidden relative flex flex-col p-1">
                        <div className="absolute top-4 left-4 z-[400] bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl shadow-sm border border-gray-100">
                            <h3 className="text-sm font-bold text-gray-700">Live Grid Map</h3>
                        </div>
                        <div className="flex-1 w-full bg-gray-50 relative">
                            <MapComponent incidents={incidents.filter(i => i.status !== 'Resolved')} />
                        </div>
                    </motion.div>

                    {/* Charts Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <motion.div variants={itemVariants} className="glass-card p-6 h-[320px] flex flex-col">
                            <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-primary rounded-full"></span>
                                Regional Data
                            </h3>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={regionData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                        <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} dy={10} fontSize={12} />
                                        <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} fontSize={12} />
                                        <Tooltip
                                            cursor={{ fill: '#f3f4f6' }}
                                            contentStyle={{ backgroundColor: '#fff', borderColor: '#e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        />
                                        <Bar dataKey="incidents" fill="#FF6B6B" radius={[6, 6, 6, 6]} barSize={32} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>

                        <motion.div variants={itemVariants} className="glass-card p-6 h-[320px] flex flex-col">
                            <h3 className="font-bold text-gray-700 mb-6 flex items-center gap-2">
                                <span className="w-1.5 h-6 bg-secondary rounded-full"></span>
                                Incident Trends
                            </h3>
                            <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={trendData}>
                                        <defs>
                                            <linearGradient id="colorIncidents" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#4ECDC4" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#4ECDC4" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                                        <XAxis dataKey="time" stroke="#9ca3af" axisLine={false} tickLine={false} dy={10} fontSize={12} />
                                        <YAxis stroke="#9ca3af" axisLine={false} tickLine={false} fontSize={12} />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#fff', borderColor: '#e5e7eb', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        />
                                        <Area type="monotone" dataKey="incidents" stroke="#4ECDC4" strokeWidth={3} fillOpacity={1} fill="url(#colorIncidents)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Right Col: Feed */}
                <motion.div variants={itemVariants} className="glass-card p-0 flex flex-col h-[600px] md:h-[750px]">
                    <div className="p-6 border-b border-gray-100 bg-gray-50/50 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800">Activity Feed</h3>
                        <button className="p-2 hover:bg-white rounded-lg transition-colors text-gray-400 hover:text-primary">
                            <Filter size={16} />
                        </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
                        {incidents.filter(incident => incident.status !== 'Resolved').map((incident, idx) => (
                            <div
                                key={incident._id || idx}
                                onClick={() => openModal(incident)}
                                className="group p-4 rounded-2xl bg-white border border-gray-100 hover:border-primary/30 hover:shadow-md transition-all cursor-pointer relative overflow-hidden"
                            >
                                <div className={`absolute left-0 top-0 bottom-0 w-1 ${incident.severity === 'Critical' ? 'bg-primary' :
                                    incident.severity === 'High' ? 'bg-accent-yellow' : 'bg-secondary'
                                    }`} />

                                <div className="flex justify-between items-start mb-2 pl-2">
                                    <h4 className="font-bold text-gray-700 text-sm group-hover:text-primary transition-colors">{incident.incidentType}</h4>
                                    <span className="text-[10px] font-medium text-gray-400">{new Date(incident.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                                <div className="flex items-center gap-2 pl-2">
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${incident.severity === 'Critical' ? 'bg-primary/10 text-primary' :
                                        incident.severity === 'High' ? 'bg-accent-yellow/20 text-accent-dark' :
                                            'bg-secondary/10 text-secondary'
                                        }`}>
                                        {incident.severity}
                                    </span>
                                    <span className="text-xs text-gray-500">• {incident.region}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Broadcast Feature */}
                    <div className="p-5 border-t border-gray-100 bg-white rounded-b-3xl">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                                <Megaphone size={18} />
                            </div>
                            <h3 className="font-bold text-gray-800 text-sm">Broadcast Message</h3>
                        </div>
                        <form onSubmit={handleBroadcastSubmit} className="space-y-3">
                            <input
                                type="text"
                                placeholder="Announcement Title..."
                                required
                                value={broadcastTitle}
                                onChange={(e) => setBroadcastTitle(e.target.value)}
                                className="w-full px-4 py-2 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:border-purple-300 transition-all font-medium"
                            />
                            <textarea
                                placeholder="Write message to all workers..."
                                required
                                value={broadcastMessage}
                                onChange={(e) => setBroadcastMessage(e.target.value)}
                                rows="3"
                                className="w-full px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm outline-none focus:border-purple-300 transition-all resize-none custom-scrollbar"
                            />
                            <div className="flex items-center gap-2">
                                <label className="flex-1 px-4 py-3 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-500 cursor-pointer hover:bg-gray-100 transition-colors flex items-center justify-center gap-2 font-medium overflow-hidden whitespace-nowrap text-ellipsis">
                                    <ImageIcon size={16} />
                                    {broadcastFile ? broadcastFile.name : 'Attach Image'}
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setBroadcastFile(e.target.files[0])}
                                        className="hidden"
                                    />
                                </label>
                                <button
                                    type="submit"
                                    disabled={broadcasting}
                                    className="px-6 py-3 bg-purple-600 text-white font-bold rounded-xl shadow-md hover:bg-purple-700 transition-colors flex items-center gap-2 disabled:bg-purple-400"
                                >
                                    {broadcasting ? 'Sending...' : <><Send size={16} /> Send</>}
                                </button>
                            </div>
                        </form>
                    </div>
                </motion.div>

            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && selectedIncident && (
                    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-xl font-bold text-gray-800">Incident Details: {selectedIncident.incidentId}</h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto custom-scrollbar space-y-6">
                                {selectedIncident.imageURL && (
                                    <img src={selectedIncident.imageURL} alt="Incident" className="w-full max-h-48 md:max-h-64 object-cover rounded-2xl shadow-sm" />
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase">Type</p>
                                        <p className="font-semibold text-gray-800">{selectedIncident.incidentType}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase">Region</p>
                                        <p className="font-semibold text-gray-800">{selectedIncident.region}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase">Reported By</p>
                                        <p className="font-semibold text-gray-800">{selectedIncident.reportedBy}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-400 uppercase">Severity</p>
                                        <span className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide ${selectedIncident.severity === 'Critical' ? 'bg-primary/10 text-primary' : selectedIncident.severity === 'High' ? 'bg-accent-yellow/20 text-accent-dark' : 'bg-secondary/10 text-secondary'}`}>
                                            {selectedIncident.severity}
                                        </span>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-bold text-gray-400 uppercase mb-1">Description</p>
                                    <p className="text-gray-700 bg-gray-50 p-4 rounded-xl text-sm">{selectedIncident.description}</p>
                                </div>

                                <div className="border-t border-gray-100 pt-6 space-y-4">
                                    <h4 className="font-bold text-gray-800">Admin Actions</h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Assign To Worker</label>
                                            <select
                                                value={updateAssignee}
                                                onChange={(e) => setUpdateAssignee(e.target.value)}
                                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary"
                                            >
                                                <option value="">Unassigned</option>
                                                {engineers.map(eng => (
                                                    <option key={eng.uid} value={eng.uid}>
                                                        {eng.name} ({eng.specialty || 'General'})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase">Update Status</label>
                                            <select
                                                value={updateStatus}
                                                onChange={(e) => setUpdateStatus(e.target.value)}
                                                className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm outline-none focus:border-primary"
                                            >
                                                <option value="Pending">Pending</option>
                                                <option value="In Progress">In Progress</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-4">
                                        <button
                                            onClick={handleUpdate}
                                            className="flex-1 py-3 mt-2 bg-primary text-white font-bold rounded-xl shadow-md hover:bg-primary-hover transition-colors"
                                        >
                                            Save Changes
                                        </button>
                                        <button
                                            onClick={handleDelete}
                                            className="flex-1 py-3 mt-2 px-6 bg-red-50 text-red-600 font-bold rounded-xl shadow-sm border border-red-100 hover:bg-red-100 transition-colors"
                                        >
                                            Delete Incident
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default Dashboard;
