import { sql } from '@vercel/postgres';
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data.json');

// Helper to check if we are using Postgres
const isPostgres = () => !!process.env.POSTGRES_URL;

export async function getPosts() {
    if (isPostgres()) {
        try {
            const { rows } = await sql`SELECT * FROM posts`;
            return rows.map(post => ({
                id: post.id,
                title: post.title,
                date: post.date,
                time: post.time,
                description: post.description,
                location: post.location,
                votes: post.votes,
                createdAt: post.created_at
            }));
        } catch (error) {
            console.error('Database Error:', error);
            // Return empty if table doesn't exist yet
            return [];
        }
    } else {
        // Fallback: Local File System
        if (!fs.existsSync(DB_PATH)) return [];
        try {
            const data = fs.readFileSync(DB_PATH, 'utf8');
            return JSON.parse(data).posts || [];
        } catch (error) {
            return [];
        }
    }
}

export async function savePost(post) {
    if (isPostgres()) {
        await sql`
            INSERT INTO posts (id, title, date, time, description, location, votes, created_at)
            VALUES (${post.id}, ${post.title}, ${post.date}, ${post.time}, ${post.description}, ${post.location}, ${post.votes}, ${post.createdAt})
        `;
    } else {
        // Fallback: Local File System
        let posts = [];
        if (fs.existsSync(DB_PATH)) {
            try {
                const data = fs.readFileSync(DB_PATH, 'utf8');
                posts = JSON.parse(data).posts || [];
            } catch (e) { }
        }
        posts.push(post);
        fs.writeFileSync(DB_PATH, JSON.stringify({ posts }));
    }
    return post;
}

export async function updatePost(post) {
    if (isPostgres()) {
        await sql`
            UPDATE posts
            SET votes = ${post.votes}
            WHERE id = ${post.id}
        `;
    } else {
        // Fallback: Local File System
        if (!fs.existsSync(DB_PATH)) return null;
        const data = fs.readFileSync(DB_PATH, 'utf8');
        const posts = JSON.parse(data).posts || [];

        const index = posts.findIndex(p => p.id === post.id);
        if (index !== -1) {
            posts[index] = post;
            fs.writeFileSync(DB_PATH, JSON.stringify({ posts }));
            return post;
        }
    }
    return post;
}
