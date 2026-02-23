import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Camera, MapPin, AlertTriangle, CheckCircle, Loader, Upload, X, Zap, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase';

const IncidentReport = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [prediction, setPrediction] = useState(null);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        incidentType: 'Power Outage',
        description: '',
        region: '',
        voltageLevel: 'Low Voltage',
        location: { lat: 0, lng: 0 },
        image: null,
        imageFile: null
    });

    const [otherIncidentType, setOtherIncidentType] = useState('');

    const incidentTypes = ['Power Outage', 'Equipment Failure', 'Line Fault', 'Fire/Hazard', 'Vandalism', 'Other'];
    const voltageLevels = ['Low Voltage', 'Medium Voltage', 'High Voltage'];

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
                (error) => console.error("Location error:", error)
            );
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

    const predictSeverity = async () => {
        try {
            const res = await api.post('/predict-severity', {
                incidentType: formData.incidentType,
                description: formData.description,
                region: formData.region
            });
            setPrediction(res.data.severity);
        } catch (err) {
            console.error(err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const reportedBy = auth.currentUser?.displayName || auth.currentUser?.email || 'Unknown User';
        const role = localStorage.getItem('userRole') || 'Engineer';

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
                reportedBy,
                role,
                severity: prediction || 'Medium',
                status: 'Pending'
            });

            setSuccess(true);
            setOtherIncidentType('');
            setFormData({
                incidentType: 'Power Outage',
                description: '',
                region: '',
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
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-3xl mx-auto"
        >
            <div className="bg-white rounded-3xl shadow-soft border border-gray-100 overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-secondary/10 to-primary/10 p-8 border-b border-gray-100">
                    <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                        <AlertTriangle className="text-primary" />
                        New Incident Report
                    </h2>
                    <p className="text-gray-500 mt-2">
                        Submit a new field report. AI will auto-assess severity.
                    </p>
                </div>

                <div className="p-8">
                    <AnimatePresence>
                        {success && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl mb-6 flex items-center gap-3"
                            >
                                <CheckCircle size={20} />
                                <span className="font-semibold">Report submitted successfully! The admin has been notified.</span>
                            </motion.div>
                        )}
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl mb-6 flex items-center gap-3"
                            >
                                <AlertCircle size={20} />
                                <span className="font-semibold">{error}</span>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Section 1: Details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Incident Type</label>
                                <select
                                    value={formData.incidentType}
                                    onChange={(e) => setFormData({ ...formData, incidentType: e.target.value })}
                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all appearance-none"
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
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Region / Zone</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.region}
                                    onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                                    onBlur={predictSeverity} // Trigger AI on blur
                                    className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all"
                                    placeholder="e.g. North Station A4"
                                />
                            </div>
                        </div>

                        {/* Section 2: Description & AI */}
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex justify-between">
                                <span>Description</span>
                                {prediction && (
                                    <span className="text-primary normal-case flex items-center gap-1">
                                        <Zap size={12} /> AI Severity: {prediction}
                                    </span>
                                )}
                            </label>
                            <textarea
                                required
                                rows={4}
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                onBlur={predictSeverity}
                                className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl text-gray-800 outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/20 transition-all resize-none"
                                placeholder="Describe the incident, equipment status, and potential hazards..."
                            />
                        </div>

                        {/* Section 3: Location & Voltage */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Voltage Level</label>
                                <div className="flex flex-col sm:flex-row gap-2">
                                    {voltageLevels.map(v => (
                                        <button
                                            key={v}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, voltageLevel: v })}
                                            className={`flex-1 py-3 px-2 rounded-xl text-xs font-bold border transition-all ${formData.voltageLevel === v
                                                ? 'bg-accent-yellow text-accent-dark border-accent-yellow'
                                                : 'bg-white border-gray-200 text-gray-500 hover:border-accent-yellow/50'
                                                }`}
                                        >
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">Geolocation</label>
                                <button
                                    type="button"
                                    onClick={handleLocation}
                                    className={`w-full p-3.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition-all ${formData.location.lat !== 0
                                        ? 'bg-green-50 border-green-200 text-green-700'
                                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                                        }`}
                                >
                                    <MapPin size={18} />
                                    {formData.location.lat !== 0 ? 'Location Captured' : 'Capture GPS Coords'}
                                </button>
                            </div>
                        </div>

                        {/* Section 4: Image */}
                        <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-secondary/50 transition-colors relative bg-gray-50/30">
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            {formData.image ? (
                                <div className="relative inline-block">
                                    <img src={formData.image} alt="Preview" className="h-40 rounded-lg shadow-sm" />
                                    <button
                                        type="button"
                                        onClick={(e) => { e.preventDefault(); setFormData({ ...formData, image: null }) }}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md hover:bg-red-600 transition-colors"
                                    >
                                        <X size={14} />
                                    </button>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center gap-3 text-gray-400">
                                    <div className="p-4 bg-white rounded-full shadow-sm">
                                        <Camera size={24} className="text-secondary" />
                                    </div>
                                    <div className="text-sm">
                                        <span className="text-secondary font-bold">Click to upload</span> or drag and drop
                                    </div>
                                    <p className="text-xs">SVG, PNG, JPG or GIF</p>
                                </div>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 bg-primary text-white text-lg font-bold rounded-xl shadow-lg shadow-primary/30 hover:bg-primary-hover hover:scale-[1.01] transition-all flex items-center justify-center gap-2"
                        >
                            {loading && <Loader className="animate-spin" size={20} />}
                            {loading ? 'Analyzing & Submitting...' : 'Submit Incident Report'}
                        </button>
                    </form>
                </div>
            </div>
        </motion.div>
    );
};

export default IncidentReport;
