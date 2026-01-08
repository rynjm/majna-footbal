import { NextResponse } from 'next/server';
import { getPosts, updatePost } from '@/lib/db';

export async function POST(request) {
    try {
        const body = await request.json();
        const { id, type } = body;

        if (!id || !['up', 'down'].includes(type)) {
            return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
        }

        const posts = await getPosts();
        const post = posts.find(p => p.id === id);

        if (!post) {
            return NextResponse.json({ error: 'Post not found' }, { status: 404 });
        }

        // Simple increment/decrement
        // Note: A real system would track WHO voted to allow changing votes, 
        // but here we just blindly increment/decrement based on client request.
        post.votes = (post.votes || 0) + (type === 'up' ? 1 : -1);

        await updatePost(post);

        return NextResponse.json(post);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
