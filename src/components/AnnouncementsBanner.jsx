import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Megaphone, X } from 'lucide-react';

const AnnouncementsBanner = () => {
    const [announcements, setAnnouncements] = useState([]);
    const [isVisible, setIsVisible] = useState(true);

    useEffect(() => {
        const fetchAnnouncements = async () => {
            try {
                const res = await api.get('/announcements');
                setAnnouncements(res.data);
            } catch (err) {
                console.error('Failed to fetch announcements:', err);
            }
        };
        fetchAnnouncements();

        // Polling every 30 seconds for new messages
        const interval = setInterval(fetchAnnouncements, 30000);
        return () => clearInterval(interval);
    }, []);

    if (!isVisible || announcements.length === 0) return null;

    const latestAnnouncement = announcements[0];

    return (
        <div className="bg-gradient-to-r from-accent-dark to-primary text-white px-6 py-4 rounded-2xl shadow-lg mb-8 relative overflow-hidden group">
            {/* Background design elements */}
            <div className="absolute -left-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-700 pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-black/20 to-transparent pointer-events-none" />

            <div className="relative z-10 flex items-start sm:items-center gap-4">
                <div className="p-3 bg-white/20 backdrop-blur-md rounded-xl shrink-0 animate-pulse-slow">
                    <Megaphone size={24} className="text-white" />
                </div>

                <div className="flex-1 min-w-0 pr-8">
                    <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-[10px] uppercase font-bold tracking-widest bg-white/20 text-white px-2 py-0.5 rounded-full">
                            Admin Broadcast
                        </span>
                        <span className="text-xs text-white/70 font-medium">
                            {new Date(latestAnnouncement.created_at || new Date()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} by {latestAnnouncement.author_name}
                        </span>
                    </div>

                    <h4 className="font-bold text-lg leading-tight mb-1 truncate">
                        {latestAnnouncement.title}
                    </h4>

                    {/* Ticker / Scrolling Text effect for the message */}
                    <p className="text-white/90 text-sm font-medium line-clamp-2 sm:line-clamp-1">
                        {latestAnnouncement.message}
                    </p>

                    {latestAnnouncement.media_url && (
                        <a
                            href={latestAnnouncement.media_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block mt-2 text-xs font-bold text-accent-yellow hover:text-white transition-colors underline underline-offset-2"
                        >
                            View Attached Media
                        </a>
                    )}
                </div>

                <button
                    onClick={() => setIsVisible(false)}
                    className="absolute top-4 right-4 p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
};

export default AnnouncementsBanner;
