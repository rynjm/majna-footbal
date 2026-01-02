'use client';

import { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, ThumbsUp, ThumbsDown } from 'lucide-react';
import { format } from 'date-fns';

export default function MatchCard({ post }) {
    const [votes, setVotes] = useState(post.votes);
    const [userVote, setUserVote] = useState(null); // 'up' | 'down' | null

    useEffect(() => {
        // Load vote state from local storage
        const storage = JSON.parse(localStorage.getItem('football_votes') || '{}');
        setUserVote(storage[post.id] || null);
    }, [post.id]);

    const handleVote = async (type) => {
        // Prevent spam: if already voted same type, do nothing (or could toggle off)
        if (userVote === type) return;

        // Determine backend action
        // If we are switching from up to down, we need to effectively -2?
        // The naive backend only supports +1 or -1.
        // To keep it simple and safe with naive backend:
        // Only allow voting if NOT voted yet.
        // If I want to support changing votes, I need to send "cancel" or "switch".
        // For this MVP, let's strictly handle "Unvoted -> Voted".
        // If already voted, show user friendly msg or just block.
        // Requirement: "Prevent vote spam".

        if (userVote) {
            alert("You have already voted on this match!");
            return;
        }

        // Optimistic update
        setVotes(prev => prev + (type === 'up' ? 1 : -1));
        setUserVote(type);

        // Save to local storage
        const storage = JSON.parse(localStorage.getItem('football_votes') || '{}');
        storage[post.id] = type;
        localStorage.setItem('football_votes', JSON.stringify(storage));

        try {
            const res = await fetch('/api/vote', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: post.id, type })
            });

            if (!res.ok) {
                // Revert on error
                setVotes(prev => prev - (type === 'up' ? 1 : -1));
                setUserVote(null);
                // clean storage
                delete storage[post.id];
                localStorage.setItem('football_votes', JSON.stringify(storage));
            }
        } catch (err) {
            console.error(err);
            // Revert
            setVotes(prev => prev - (type === 'up' ? 1 : -1));
            setUserVote(null);
        }
    };

    // Format date nicely
    // Input: date "YYYY-MM-DD", time "HH:mm"
    const dateObj = new Date(`${post.date}T${post.time}`);
    const formattedDate = format(dateObj, 'EEEE, MMM d, yyyy');
    const formattedTime = format(dateObj, 'h:mm a');

    return (
        <div className="match-card">
            <div className="match-info">
                <h3>{post.title}</h3>
                <div className="match-meta">
                    <div><Calendar size={16} /> {formattedDate}</div>
                    <div><Clock size={16} /> {formattedTime}</div>
                    {post.description && <div style={{ marginTop: '0.5rem', fontStyle: 'italic' }}>"{post.description}"</div>}
                </div>
                <div className="location-tag">
                    <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                    {post.location}
                </div>
            </div>

            <div className="vote-controls">
                <button
                    className={`vote-btn up ${userVote === 'up' ? 'active' : ''}`}
                    onClick={() => handleVote('up')}
                    disabled={!!userVote}
                >
                    <ThumbsUp size={20} />
                </button>
                <span className="vote-count">{votes}</span>
                <button
                    className={`vote-btn down ${userVote === 'down' ? 'active' : ''}`}
                    onClick={() => handleVote('down')}
                    disabled={!!userVote}
                >
                    <ThumbsDown size={20} />
                </button>
            </div>
        </div>
    );
}
