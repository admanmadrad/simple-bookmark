import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';

export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { error: 'Email and password are required' },
                { status: 400 }
            );
        }

        const client = await clientPromise;
        const db = client.db('bookmarks');
        const users = db.collection('users');

        const user = await users.findOne({ email });

        if (user) {
            // Login: Check password (plain text for prototype as requested)
            if (user.password === password) {
                // Return a simple session object (in a real app, use JWT or Session)
                // For this prototype, we'll just return success and handle state on client
                return NextResponse.json({ success: true, user: { email: user.email, _id: user._id } });
            } else {
                return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
            }
        } else {
            // Auto-signup for prototype
            const newUser = {
                email,
                password, // Storing plain text as requested for prototype
                createdAt: new Date(),
            };
            const result = await users.insertOne(newUser);
            return NextResponse.json({ success: true, user: { email, _id: result.insertedId } });
        }
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
