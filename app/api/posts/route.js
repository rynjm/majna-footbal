import { NextResponse } from 'next/server';
import { getPosts, savePost } from '@/lib/db';
// Use native crypto


export async function GET() {
    const posts = await getPosts();

    // Sort by date/time (soonest first)
    const sortedPosts = posts.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateA - dateB;
    });

    // Filter out past matches? Maybe keep them for history, but UI can decide.
    // Requirement: "Display posts sorted by: Soonest upcoming match first"
    // Let's filter out matches older than yesterday to keep it clean, or just return all.
    // The user didn't explicitly say "delete past matches", just "sorted by soonest".

    return NextResponse.json(sortedPosts);
}

export async function POST(request) {
    try {
        const body = await request.json();
        const { title, date, time, description } = body;

        // Validation
        if (!date || !time) {
            return NextResponse.json({ error: 'Date and time are required' }, { status: 400 });
        }

        const matchDateTime = new Date(`${date}T${time}`);
        if (isNaN(matchDateTime.getTime())) {
            return NextResponse.json({ error: 'Invalid date or time' }, { status: 400 });
        }

        if (matchDateTime < new Date()) {
            return NextResponse.json({ error: 'Cannot create a match in the past' }, { status: 400 });
        }

        const newPost = {
            id: crypto.randomUUID(),
            title: title || 'Casual Match', // Default title
            date,
            time,
            description: description || '',
            location: 'Majna Thoum', // Fixed
            votes: 0,
            createdAt: new Date().toISOString()
        };

        await savePost(newPost);

        return NextResponse.json(newPost);
    } catch (error) {
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
