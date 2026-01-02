'use client';

import { useState, useEffect } from 'react';
import CreateMatchForm from '@/components/CreateMatchForm';
import MatchCard from '@/components/MatchCard';
import { Trophy } from 'lucide-react';

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    try {
      const res = await fetch('/api/posts');
      if (res.ok) {
        const data = await res.json();
        setPosts(data);
      }
    } catch (error) {
      console.error("Failed to fetch posts", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
    // Optional: Auto refresh every 30s
    const interval = setInterval(fetchPosts, 30000);
    return () => clearInterval(interval);
  }, []);

  const handlePostCreated = (newPost) => {
    // Optimistic add or full refetch
    // Sort logic is on backend, so better to refetch or manually insert at right spot.
    // Let's refetch to be safe with sorting.
    fetchPosts();
  };

  return (
    <main className="app-container">
      <header>
        <h1>
          <Trophy size={28} style={{ display: 'inline', marginRight: 8, color: '#fbbf24' }} />
          Majna <span>Football</span>
        </h1>
        <p style={{ color: '#047857', fontSize: '0.9rem', fontWeight: 500 }}>
          Community Match Organizer
        </p>
      </header>

      <section>
        <CreateMatchForm onPostCreated={handlePostCreated} />
      </section>

      <section className="feed">
        <h2 style={{ fontSize: '1.25rem', color: '#064e3b', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          Upcoming Matches
        </h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#059669' }}>
            Loading matches...
          </div>
        ) : posts.length === 0 ? (
          <div className="empty-state">
            <p>No upcoming matches scheduled.</p>
            <p style={{ fontSize: '0.9rem' }}>Be the first to create one!</p>
          </div>
        ) : (
          posts.map(post => (
            <MatchCard key={post.id} post={post} />
          ))
        )}
      </section>
    </main>
  );
}
