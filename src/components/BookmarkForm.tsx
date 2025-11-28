'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Loader2, Wand2 } from 'lucide-react';

interface BookmarkFormData {
    url: string;
    title: string;
    description: string;
    tags: string;
}

interface BookmarkFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialData?: any;
    onSubmit: (data: any) => Promise<void>;
}

export default function BookmarkForm({ open, onOpenChange, initialData, onSubmit }: BookmarkFormProps) {
    const [formData, setFormData] = useState<BookmarkFormData>({
        url: '',
        title: '',
        description: '',
        tags: '',
    });
    const [loading, setLoading] = useState(false);
    const [fetchingMetadata, setFetchingMetadata] = useState(false);

    useEffect(() => {
        if (open) {
            if (initialData) {
                setFormData({
                    url: initialData.url,
                    title: initialData.title,
                    description: initialData.description || '',
                    tags: initialData.tags ? initialData.tags.join(', ') : '',
                });
            } else {
                setFormData({ url: '', title: '', description: '', tags: '' });
            }
        }
    }, [open, initialData]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const fetchMetadata = async () => {
        if (!formData.url) return;
        setFetchingMetadata(true);
        try {
            const res = await fetch(`/api/metadata?url=${encodeURIComponent(formData.url)}`);
            const data = await res.json();
            if (data.title || data.description) {
                setFormData((prev) => ({
                    ...prev,
                    title: data.title || prev.title,
                    description: data.description || prev.description,
                }));
            }
        } catch (error) {
            console.error('Failed to fetch metadata', error);
        } finally {
            setFetchingMetadata(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const submissionData = {
                ...formData,
                tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
            };
            await onSubmit(submissionData);
            onOpenChange(false);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{initialData ? 'Edit Bookmark' : 'Add New Bookmark'}</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="url">URL</Label>
                        <div className="flex gap-2">
                            <Input
                                id="url"
                                name="url"
                                placeholder="https://example.com"
                                value={formData.url}
                                onChange={handleChange}
                                required
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={fetchMetadata}
                                disabled={fetchingMetadata || !formData.url}
                                title="Auto-fetch title and description"
                            >
                                {fetchingMetadata ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            name="title"
                            placeholder="Bookmark Title"
                            value={formData.title}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Optional description..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tags">Tags (comma separated)</Label>
                        <Input
                            id="tags"
                            name="tags"
                            placeholder="tech, news, reading"
                            value={formData.tags}
                            onChange={handleChange}
                        />
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {initialData ? 'Save Changes' : 'Add Bookmark'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
