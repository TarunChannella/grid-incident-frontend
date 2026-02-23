import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { auth } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Calendar, MapPin, Zap, CheckCircle, Clock, X } from 'lucide-react';
import AnnouncementsBanner from '../components/AnnouncementsBanner';

const MyTasks = () => {
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedTask, setSelectedTask] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        const fetchTasks = async () => {
            if (!auth.currentUser) return;
            try {
                const uid = auth.currentUser.uid;
                const res = await api.get(`/incidents/assigned/${uid}`);
                setTasks(res.data);
            } catch (err) {
                console.error('Error fetching tasks:', err);
            } finally {
                setLoading(false);
            }
        };

        // Wait a tick for auth state to be ready if arriving fresh
        const timeout = setTimeout(fetchTasks, 500);
        return () => clearTimeout(timeout);
    }, []);

    const handleStatusUpdate = async (newStatus) => {
        if (!selectedTask) return;
        try {
            const res = await api.put(`/incidents/${selectedTask.incidentId}`, {
                status: newStatus
            });
            setTasks(tasks.map(t => t.incidentId === selectedTask.incidentId ? res.data : t));
            setSelectedTask(res.data);
        } catch (err) {
            console.error('Failed to update status:', err);
        }
    };

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    if (loading) {
        return (
            <div className="flex h-[60vh] items-center justify-center">
                <div className="animate-spin text-primary">
                    <Zap size={40} />
                </div>
            </div>
        );
    }

    return (
        <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="max-w-5xl mx-auto space-y-8"
        >
            <AnnouncementsBanner />

            <div className="flex flex-col sm:flex-row justify-start sm:justify-between items-start sm:items-end gap-4">
                <div>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-800 tracking-tight">My Assigned Tasks</h2>
                    <p className="text-gray-500 font-medium mt-2">Manage and update your field assignments.</p>
                </div>
                <div className="text-left sm:text-right w-full sm:w-auto p-4 sm:p-0 bg-white sm:bg-transparent rounded-xl sm:rounded-none shadow-sm sm:shadow-none border border-gray-100 sm:border-transparent">
                    <p className="text-xs sm:text-sm font-bold text-gray-400 uppercase tracking-wider">Total Active</p>
                    <p className="text-2xl sm:text-3xl font-bold text-primary">{tasks.filter(t => t.status !== 'Resolved').length}</p>
                </div>
            </div>

            {tasks.filter(t => t.status !== 'Resolved').length === 0 ? (
                <div className="glass-card p-12 text-center flex flex-col items-center justify-center">
                    <ShieldCheck size={60} className="text-green-400 mb-4" />
                    <h3 className="text-2xl font-bold text-gray-700">All caught up!</h3>
                    <p className="text-gray-500 mt-2">You currently have no Active task assignments. Great job!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tasks.filter(t => t.status !== 'Resolved').map(task => (
                        <motion.div
                            variants={itemVariants}
                            key={task.incidentId}
                            onClick={() => { setSelectedTask(task); setIsModalOpen(true); }}
                            className="glass-card p-6 border-l-4 hover:shadow-lg transition-all cursor-pointer flex flex-col justify-between h-full"
                            style={{ borderLeftColor: task.status === 'Resolved' ? '#10B981' : task.status === 'In Progress' ? '#F59E0B' : '#EF4444' }}
                        >
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold tracking-wider uppercase ${task.status === 'Resolved' ? 'bg-green-100 text-green-700' :
                                        task.status === 'In Progress' ? 'bg-yellow-100 text-yellow-700' :
                                            'bg-red-100 text-red-700'
                                        }`}>
                                        {task.status}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${task.severity === 'Critical' ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-600'
                                        }`}>
                                        {task.severity}
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">{task.incidentType}</h3>
                                <p className="text-gray-500 text-sm line-clamp-2 mb-4">{task.description}</p>
                            </div>

                            <div className="space-y-2 mt-4 pt-4 border-t border-gray-100">
                                <div className="flex items-center gap-2 text-sm text-gray-600 font-medium">
                                    <MapPin size={16} className="text-primary" />
                                    {task.region} ({task.voltageLevel})
                                </div>
                                <div className="flex items-center gap-2 text-sm text-gray-400">
                                    <Calendar size={16} />
                                    {new Date(task.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Task Modal */}
            <AnimatePresence>
                {isModalOpen && selectedTask && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white rounded-3xl shadow-xl w-full max-w-xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                    Task Details <span className="text-sm font-medium text-gray-400 ml-2">{selectedTask.incidentId}</span>
                                </h3>
                                <button onClick={() => setIsModalOpen(false)} className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-200 rounded-full transition-colors">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-6">
                                {selectedTask.imageURL && (
                                    <img src={selectedTask.imageURL} alt="Incident" className="w-full h-48 object-cover rounded-2xl" />
                                )}

                                <div>
                                    <h4 className="font-bold text-gray-400 text-xs uppercase mb-2">Description</h4>
                                    <p className="text-gray-700 bg-gray-50 p-4 rounded-xl text-sm">{selectedTask.description}</p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="bg-gray-50 p-4 rounded-xl">
                                        <p className="text-xs font-bold text-gray-400 uppercase">Location</p>
                                        <p className="font-semibold text-gray-800 mt-1">{selectedTask.region}</p>
                                        <p className="text-sm text-gray-500">{selectedTask.voltageLevel}</p>
                                    </div>
                                    <div className="bg-gray-50 p-4 rounded-xl flex flex-col justify-center">
                                        <p className="text-xs font-bold text-gray-400 uppercase">Current Status</p>
                                        <div className="font-bold mt-1 text-gray-800">{selectedTask.status}</div>
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row gap-3">
                                    {selectedTask.status === 'Pending' && (
                                        <button
                                            onClick={() => handleStatusUpdate('In Progress')}
                                            className="flex-1 py-3 bg-accent-yellow text-accent-dark font-bold rounded-xl hover:brightness-95 transition-all flex items-center justify-center gap-2"
                                        >
                                            <Clock size={18} /> Mark In Progress
                                        </button>
                                    )}
                                    {selectedTask.status === 'In Progress' && (
                                        <button
                                            onClick={() => handleStatusUpdate('Resolved')}
                                            className="flex-1 py-3 bg-secondary text-white font-bold rounded-xl hover:brightness-110 transition-all flex items-center justify-center gap-2"
                                        >
                                            <CheckCircle size={18} /> Mark as Resolved
                                        </button>
                                    )}
                                    {selectedTask.status === 'Resolved' && (
                                        <div className="flex-1 py-3 bg-green-50 text-green-700 font-bold rounded-xl flex items-center justify-center gap-2 border border-green-200">
                                            <ShieldCheck size={18} /> Task Completed
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default MyTasks;
