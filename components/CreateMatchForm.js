'use client';

import { useState } from 'react';
import { Calendar, Clock, MapPin, PlusCircle } from 'lucide-react';

export default function CreateMatchForm({ onPostCreated }) {
    const [formData, setFormData] = useState({
        title: '',
        date: '',
        time: '',
        description: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const getTodayDate = () => {
        return new Date().toISOString().split('T')[0];
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);

        try {
            // Client validation
            if (!formData.date || !formData.time) {
                throw new Error("Date and time are required.");
            }

            const matchDate = new Date(`${formData.date}T${formData.time}`);
            if (matchDate < new Date()) {
                throw new Error("Cannot schedule a match in the past.");
            }

            const res = await fetch('/api/posts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to create match');

            // Success
            setFormData({ title: '', date: '', time: '', description: '' });
            if (onPostCreated) onPostCreated(data);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="create-card">
            <div className="card-title">
                <PlusCircle size={20} className="text-primary" />
                Create New Match
            </div>

            {error && <div className="error-msg">{error}</div>}

            <form onSubmit={handleSubmit}>
                <div className="form-group">
                    <label>Match Title (Optional)</label>
                    <input
                        type="text"
                        name="title"
                        placeholder="e.g. 5v5 Casual Game"
                        value={formData.title}
                        onChange={handleChange}
                        maxLength={50}
                    />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Date</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="date"
                                name="date"
                                required
                                min={getTodayDate()}
                                value={formData.date}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Time</label>
                        <div style={{ position: 'relative' }}>
                            <input
                                type="time"
                                name="time"
                                required
                                value={formData.time}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                <div className="form-group">
                    <label>Location</label>
                    <div style={{
                        padding: '0.875rem',
                        background: '#ecfdf5',
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: '#065f46',
                        fontWeight: '600'
                    }}>
                        <MapPin size={18} />
                        Majna Thoum
                    </div>
                </div>

                <div className="form-group">
                    <label>Description (Optional)</label>
                    <input
                        type="text"
                        name="description"
                        placeholder="Any extra details..."
                        value={formData.description}
                        onChange={handleChange}
                        maxLength={100}
                    />
                </div>

                <button type="submit" className="btn-primary" disabled={loading}>
                    {loading ? 'Creating...' : 'Post Match'}
                </button>
            </form>
        </div>
    );
}
