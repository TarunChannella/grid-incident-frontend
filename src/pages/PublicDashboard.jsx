import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, AlertTriangle, CheckCircle, Loader, Upload, X, Zap, AlertCircle, ArrowLeft, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';

const PublicDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        incidentType: 'Power Outage',
        description: '',
        region: 'North District',
        voltageLevel: 'Low Voltage',
        location: { lat: 0, lng: 0 },
        image: null,
        imageFile: null
    });

    const [otherIncidentType, setOtherIncidentType] = useState('');

    const incidentTypes = ['Power Outage', 'Equipment Failure', 'Line Fault', 'Fire/Hazard', 'Vandalism', 'Other'];
    const regions = ['North District', 'South District', 'East District', 'West District', 'Central District', 'Suburbs'];

    const handleLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setFormData({
                        ...formData,
                        location: {
                            lat: position.coords.latitude,
                            lng: position.coords.longitude
                        }
                    });
                },
                (error) => {
                    console.error("Location error:", error);
                    setError("Failed to get location. Please allow location access.");
                }
            );
        } else {
            setError("Geolocation is not supported by your browser.");
        }
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, image: reader.result, imageFile: file });
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            let uploadedImageURL = null;

            // 1. Upload to Cloudinary if image exists
            if (formData.imageFile) {
                const uploadData = new FormData();
                uploadData.append('image', formData.imageFile);

                const uploadRes = await api.post('/upload', uploadData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                uploadedImageURL = uploadRes.data.imageUrl;
            }

            // 2. Submit Incident Data
            await api.post('/incidents', {
                ...formData,
                incidentType: formData.incidentType === 'Other' && otherIncidentType ? otherIncidentType : formData.incidentType,
                imageURL: uploadedImageURL,
                reportedBy: 'Public User',
                role: 'Public',
                severity: 'Pending Triage', // Public reports are initially pending triage
                status: 'Pending'
            });

            setSuccess(true);
            setOtherIncidentType('');
            setFormData({
                incidentType: 'Power Outage',
                description: '',
                region: 'North District',
                voltageLevel: 'Low Voltage',
                location: { lat: 0, lng: 0 },
                image: null,
                imageFile: null
            });
            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            console.error('Report failed:', err);
            setError(err.response?.data?.message || 'Failed to submit incident report. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Minimal Public Header */}
            <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm sticky top-0 z-50">
                <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                        <Activity className="text-primary font-bold" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold tracking-tight text-gray-800 leading-none">Grid<span className="text-primary">Guard</span></h1>
                        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Public Portal</span>
                    </div>
                </div>
                <button
                    onClick={() => navigate('/login')}
                    className="text-sm font-semibold text-gray-500 hover:text-primary transition-colors flex items-center gap-1"
                >
                    <ArrowLeft size={16} /> Employee Login
                </button>
            </header>

            <main className="flex-1 p-6 md:p-12 flex flex-col items-center">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-3xl"
                >
                    <div className="text-center mb-10">
                        <h2 className="text-3xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">Report a Grid Issue</h2>
                        <p className="text-lg text-gray-500 max-w-xl mx-auto">
                            Help us keep the grid safe and reliable. Submit details about power outages, downed lines, or damaged equipment.
                        </p>
                    </div>

                    <div className="bg-white rounded-3xl shadow-soft border border-gray-100 overflow-hidden">
                        <div className="p-8">
                            <AnimatePresence>
                                {success && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6 flex items-center gap-3 overflow-hidden"
                                    >
                                        <CheckCircle size={20} className="shrink-0" />
                                        <span className="font-semibold">Thank you! Your report has been submitted to the grid administrators.</span>
                                    </motion.div>
                                )}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-center gap-3 overflow-hidden"
                                    >
                                        <AlertCircle size={20} className="shrink-0" />
                                        <span className="font-semibold">{error}</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <form onSubmit={handleSubmit} className="space-y-8">
                                {/* Section: Location Selection */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b pb-2">1. Where is the issue?</h3>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Select Region</label>
                                            <select
                                                required
                                                value={formData.region}
                                                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all appearance-none cursor-pointer"
                                            >
                                                <option value="" disabled>Choose a region...</option>
                                                {regions.map(r => <option key={r} value={r}>{r}</option>)}
                                            </select>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Precise Location (Optional)</label>
                                            <button
                                                type="button"
                                                onClick={handleLocation}
                                                className={`w-full p-3.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition-all ${formData.location.lat !== 0
                                                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                                                    : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                                    }`}
                                            >
                                                <MapPin size={18} />
                                                {formData.location.lat !== 0 ? 'Location Sent to Admin' : 'Share GPS Coordinates'}
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Section: Issue Details */}
                                <div className="space-y-4 pt-4">
                                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b pb-2">2. What happened?</h3>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Incident Type</label>
                                        <select
                                            value={formData.incidentType}
                                            onChange={(e) => setFormData({ ...formData, incidentType: e.target.value })}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all appearance-none cursor-pointer"
                                        >
                                            {incidentTypes.map(t => <option key={t} value={t}>{t}</option>)}
                                        </select>
                                        {formData.incidentType === 'Other' && (
                                            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-3">
                                                <input
                                                    type="text"
                                                    required
                                                    value={otherIncidentType}
                                                    onChange={(e) => setOtherIncidentType(e.target.value)}
                                                    placeholder="Please specify incident type..."
                                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                                                />
                                            </motion.div>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Description</label>
                                        <textarea
                                            required
                                            rows={4}
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all resize-none"
                                            placeholder="Provide any details that might help the response team..."
                                        />
                                    </div>
                                </div>

                                {/* Section: Visual Evidence */}
                                <div className="space-y-4 pt-4">
                                    <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider border-b pb-2">3. Add a Photo</h3>
                                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Upload Image (Required for assessment)</label>

                                    <div className="border-2 border-dashed border-gray-300 rounded-2xl p-10 text-center hover:border-primary transition-colors relative bg-gray-50 group">
                                        <input
                                            type="file"
                                            required
                                            accept="image/*"
                                            onChange={handleLocation} /* Try to get location on generic click too, if it hasn't been set yet - nah, better not map this to upload directly, only capture image */
                                            onInput={handleImageUpload}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        />
                                        {formData.image ? (
                                            <div className="relative inline-block z-20">
                                                <img src={formData.image} alt="Preview" className="max-h-60 rounded-xl shadow-md object-contain" />
                                                <button
                                                    type="button"
                                                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setFormData({ ...formData, image: null, imageFile: null }) }}
                                                    className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg hover:bg-red-600 transition-colors z-30"
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col items-center gap-4 text-gray-500">
                                                <div className="p-5 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform">
                                                    <Camera size={32} className="text-primary" />
                                                </div>
                                                <div>
                                                    <span className="text-primary font-bold">Tap to take a picture</span> or select file
                                                </div>
                                                <p className="text-sm">Clear photos help us respond faster.</p>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Submit Action */}
                                <div className="pt-6">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full py-5 bg-gradient-to-r from-primary to-secondary text-white text-xl font-bold rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/40 transform hover:-translate-y-1 transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:hover:translate-y-0 disabled:hover:shadow-primary/20"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader className="animate-spin" size={24} />
                                                Submitting to GridGuard...
                                            </>
                                        ) : (
                                            <>
                                                Send Report
                                                <AlertTriangle size={24} />
                                            </>
                                        )}
                                    </button>
                                    <p className="text-center text-xs text-gray-400 mt-4 flex items-center justify-center gap-1">
                                        <AlertCircle size={12} /> Emergency? Call 911 immediately. This portal is for grid infrastructure reporting.
                                    </p>
                                </div>
                            </form>
                        </div>
                    </div>
                </motion.div>
            </main>
        </div>
    );
};

export default PublicDashboard;
