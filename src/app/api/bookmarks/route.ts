import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');
        const tag = searchParams.get('tag');

        const client = await clientPromise;
        const db = client.db('bookmarks');

        let query: any = {};

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { tags: { $regex: search, $options: 'i' } },
            ];
        }

        if (tag) {
            query.tags = tag;
        }

        const bookmarks = await db
            .collection('bookmarks')
            .find(query)
            .sort({ createdAt: -1 })
            .toArray();

        return NextResponse.json(bookmarks);
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { url, title, description, tags } = body;

        if (!url || !title) {
            return NextResponse.json(
                { error: 'URL and Title are required' },
                { status: 400 }
            );
        }

        const client = await clientPromise;
        const db = client.db('bookmarks');

        const newBookmark = {
            url,
            title,
            description: description || '',
            tags: tags || [],
            createdAt: new Date(),
        };

        const result = await db.collection('bookmarks').insertOne(newBookmark);

        return NextResponse.json({ ...newBookmark, _id: result.insertedId });
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
