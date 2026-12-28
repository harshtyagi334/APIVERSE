import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAPI } from "@/hooks/useAPI";
import { TryItModal, type SampleCheck } from "@/components/marketplace/TryItModal";

export default function APIDetails() {
  const { id } = useParams();
  const { api } = useAPI(id);
  const [open, setOpen] = useState(false);
  const [check, setCheck] = useState<SampleCheck | null>(null);
  if (!api) return <div className="pt-32 min-h-screen text-center"><h1 className="text-3xl font-bold">API listing not found</h1><Link className="text-indigo-500 underline" to="/marketplace">Return to Marketplace</Link></div>;
  const endpoint = api.endpoints[0];
  const verified = check
    ? check.browserRequest === "blocked"
      ? "Browser request blocked · checked " + new Date(check.checkedAt).toLocaleString()
      : "HTTP " + check.status + " · browser request reached server · checked " + new Date(check.checkedAt).toLocaleString()
    : "Not checked in this session";
  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="container mx-auto px-6 max-w-5xl">
        <Link to="/marketplace" className="inline-flex items-center gap-2 mb-10 text-muted-foreground hover:text-foreground"><ArrowLeft className="w-4 h-4"/> Marketplace</Link>
        <div className="flex flex-wrap items-center gap-3 mb-5"><Badge>{api.category}</Badge><Badge variant="outline">Free access · provider terms apply</Badge></div>
        <h1 className="text-5xl md:text-7xl font-black tracking-tighter mb-6">{api.name}</h1>
        <p className="text-lg text-muted-foreground mb-8">{api.description}</p>
        <section className="rounded-3xl border border-border bg-foreground/5 p-6 md:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">Sample endpoint</h2>
            <p className="text-xs text-muted-foreground" role="status">{verified}</p>
          </div>
          {endpoint ? <div className="rounded-xl bg-background p-4 overflow-x-auto"><code className="font-mono text-sm"><span className="font-bold text-indigo-500">{endpoint.method}</span> {api.baseUrl}{endpoint.path}</code></div> : <p className="text-sm text-muted-foreground">No sample endpoint is listed.</p>}
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => setOpen(true)} disabled={!endpoint}><Play className="w-4 h-4 mr-2"/>Try live sample</Button>
            <Link to={"/playground?apiId=" + encodeURIComponent(api.id)}><Button variant="outline">Open in Playground</Button></Link>
            <a href={api.docsUrl} target="_blank" rel="noopener noreferrer"><Button variant="outline">Provider docs <ExternalLink className="w-4 h-4 ml-2"/></Button></a>
          </div>
          <div className="border-t border-border pt-5">
            <h3 className="font-semibold mb-2">Access and terms</h3>
            <p className="text-sm text-muted-foreground">{api.description}</p>
            <p className="text-xs text-muted-foreground mt-3">This listing summarizes public access. Check the provider's official documentation for current rate limits, attribution, and commercial-use rules.</p>
          </div>
        </section>
        {open && <TryItModal api={api} isOpen={open} onClose={() => setOpen(false)} onCheck={setCheck}/>}
      </div>
    </div>
  );
}
