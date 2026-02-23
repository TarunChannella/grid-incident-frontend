import axios from 'axios';

const api = axios.create({
    baseURL: 'https://grid-incident-backend.onrender.com/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add a response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        console.error('API Error:', error.response ? error.response.data : error.message);
        return Promise.reject(error);
    }
);

// Helper to call ML prediction via Node.js proxy
export const predictSeverity = async (description) => {
    try {
        const res = await api.post('/predict-severity', { description });
        return res.data;
    } catch (error) {
        console.error("ML Prediction failed, falling back to local logic", error);
        // Fallback logic
        const desc = description.toLowerCase();
        if (desc.includes('fire') || desc.includes('explosion')) return { severity: 'Critical' };
        if (desc.includes('trip') || desc.includes('outage')) return { severity: 'High' };
        if (desc.includes('spark') || desc.includes('variable')) return { severity: 'Medium' };
        return { severity: 'Low' };
    }
};

export default api;
