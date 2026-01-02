import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data.json');

// Initialize DB if not exists
if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify({ posts: [] }));
}

export function getPosts() {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data).posts;
    } catch (error) {
        return [];
    }
}

export function savePost(post) {
    const posts = getPosts();
    posts.push(post);
    fs.writeFileSync(DB_PATH, JSON.stringify({ posts }));
    return post;
}

export function updatePost(updatedPost) {
    const posts = getPosts();
    const index = posts.findIndex(p => p.id === updatedPost.id);
    if (index !== -1) {
        posts[index] = updatedPost;
        fs.writeFileSync(DB_PATH, JSON.stringify({ posts }));
        return updatedPost;
    }
    return null;
}
