import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const guides = [
  { title: 'HTTP methods', text: 'GET retrieves a resource. POST submits data for processing. PUT replaces a resource, PATCH applies partial changes, and DELETE removes a resource. The server determines which methods it supports.' },
  { title: 'Reading JSON', text: 'JSON represents data using objects, arrays, strings, numbers, booleans and null. Objects contain named properties. Arrays preserve the order of their items.' },
  { title: 'HTTP status codes', text: 'Status codes describe the outcome of a request. 2xx indicates success, 3xx indicates redirection, 4xx indicates a client error and 5xx indicates a server error.' },
  { title: 'Pagination', text: 'An API may return a large collection in pages. Follow the API documentation for its page number, offset or cursor parameters and check for a next-page indicator.' }
];

export default function LearningHub() {
  const [query, setQuery] = useState('');
  const filtered = guides.filter(g => (g.title + ' ' + g.text).toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-10">
        <h1 className="text-5xl md:text-8xl font-black tracking-tighter mb-8">Learning Center</h1>
        <Input aria-label="Search resources" placeholder="Search resources..." value={query} onChange={e => setQuery(e.target.value)} className="max-w-lg mb-10" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map(guide => (
            <Card key={guide.title} className="glass border-border rounded-3xl">
              <CardHeader><CardTitle>{guide.title}</CardTitle></CardHeader>
              <CardContent className="text-muted-foreground">{guide.text}</CardContent>
            </Card>
          ))}
        </div>
        {filtered.length === 0 && <p role="status">No resources match your search.</p>}
        <Link className="inline-block mt-10 text-indigo-500 hover:underline" to="/playground">Go to Playground</Link>
      </div>
    </div>
  );
}
