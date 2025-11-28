'use client';

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExternalLink, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface Bookmark {
    _id: string;
    url: string;
    title: string;
    description: string;
    tags: string[];
}

interface BookmarkCardProps {
    bookmark: Bookmark;
    onEdit: (bookmark: Bookmark) => void;
    onDelete: (id: string) => void;
}

export default function BookmarkCard({ bookmark, onEdit, onDelete }: BookmarkCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        if (confirm('Are you sure you want to delete this bookmark?')) {
            setIsDeleting(true);
            await onDelete(bookmark._id);
            setIsDeleting(false);
        }
    };

    // Simple favicon using Google's service
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${bookmark.url}&sz=64`;

    return (
        <Card className="flex flex-col h-full hover:shadow-md transition-shadow">
            <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 overflow-hidden">
                        <img src={faviconUrl} alt="Favicon" className="w-6 h-6 rounded-sm flex-shrink-0" />
                        <CardTitle className="text-lg truncate" title={bookmark.title}>
                            <a href={bookmark.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                                {bookmark.title}
                            </a>
                        </CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-grow pb-2">
                <p className="text-sm text-muted-foreground line-clamp-2 mb-3" title={bookmark.description}>
                    {bookmark.description}
                </p>
                <div className="flex flex-wrap gap-1">
                    {bookmark.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                        </Badge>
                    ))}
                </div>
            </CardContent>
            <CardFooter className="pt-2 flex justify-between border-t bg-muted/20">
                <a
                    href={bookmark.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 truncate max-w-[150px]"
                >
                    <ExternalLink className="h-3 w-3" />
                    {new URL(bookmark.url).hostname}
                </a>
                <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => onEdit(bookmark)}>
                        <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive"
                        onClick={handleDelete}
                        disabled={isDeleting}
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
