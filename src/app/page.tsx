'use client';

import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import BookmarkCard from '@/components/BookmarkCard';
import BookmarkForm from '@/components/BookmarkForm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export default function Home() {
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<any>(null);

  const fetchBookmarks = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedTag) params.append('tag', selectedTag);

      const res = await fetch(`/api/bookmarks?${params.toString()}`);
      const data = await res.json();
      setBookmarks(data);
    } catch (error) {
      console.error('Failed to fetch bookmarks', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookmarks();
  }, [search, selectedTag]);

  const handleCreate = async (data: any) => {
    const res = await fetch('/api/bookmarks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      fetchBookmarks();
    }
  };

  const handleUpdate = async (data: any) => {
    if (!editingBookmark) return;
    const res = await fetch(`/api/bookmarks/${editingBookmark._id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (res.ok) {
      fetchBookmarks();
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/bookmarks/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setBookmarks((prev) => prev.filter((b) => b._id !== id));
    }
  };

  const openCreateModal = () => {
    setEditingBookmark(null);
    setIsFormOpen(true);
  };

  const openEditModal = (bookmark: any) => {
    setEditingBookmark(bookmark);
    setIsFormOpen(true);
  };

  // Extract all unique tags for filter chips
  const allTags = Array.from(new Set(bookmarks.flatMap((b) => b.tags || [])));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="flex flex-col md:flex-row gap-4 mb-8 justify-between items-start md:items-center">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search bookmarks..."
              className="pl-8"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={openCreateModal}>
            <Plus className="mr-2 h-4 w-4" /> Add Bookmark
          </Button>
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            <Badge
              variant={selectedTag === null ? 'default' : 'outline'}
              className="cursor-pointer"
              onClick={() => setSelectedTag(null)}
            >
              All
            </Badge>
            {allTags.map((tag) => (
              <Badge
                key={tag}
                variant={selectedTag === tag ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setSelectedTag(tag === selectedTag ? null : tag)}
              >
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : bookmarks.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            No bookmarks found. Add one to get started!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {bookmarks.map((bookmark) => (
              <BookmarkCard
                key={bookmark._id}
                bookmark={bookmark}
                onEdit={openEditModal}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        <BookmarkForm
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          initialData={editingBookmark}
          onSubmit={editingBookmark ? handleUpdate : handleCreate}
        />
      </main>
    </div>
  );
}
