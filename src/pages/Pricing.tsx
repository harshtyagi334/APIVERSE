import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Pricing() {
  return (
    <div className="pt-32 pb-24 min-h-screen bg-grid">
      <div className="container mx-auto px-4 max-w-4xl">
        <h1 className="text-4xl md:text-7xl font-black tracking-tighter mb-6">Pricing &amp; Plans</h1>
        <Card className="glass border-border rounded-3xl">
          <CardHeader><CardTitle>Plan availability</CardTitle></CardHeader>
          <CardContent className="space-y-5">
            <p className="text-muted-foreground">Paid plans and checkout are currently unavailable.</p>
            <Link className="inline-block rounded-xl bg-indigo-600 px-6 py-3 text-white" to="/playground">Go to Playground</Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
