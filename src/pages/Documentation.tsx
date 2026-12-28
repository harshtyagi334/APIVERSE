import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ExternalLink, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FREE_APIS } from "@/lib/free-apis";

export default function Documentation() {
  const { apiId } = useParams();
  const api = FREE_APIS.find(item => item.id === apiId);
  if (!api) return <main className="min-h-screen pt-32 container mx-auto px-4"><h1 className="text-3xl font-bold">API entry not found</h1><Link className="mt-6 inline-flex rounded-xl bg-foreground text-background px-5 py-3 font-semibold" to="/marketplace">Browse APIs</Link></main>;
  return <main className="min-h-screen pt-28 pb-20 container mx-auto px-4 max-w-5xl">
    <Link className="inline-flex items-center rounded-xl px-4 py-2 hover:bg-foreground/5" to="/marketplace"><ArrowLeft className="w-4 h-4 mr-2"/>API directory</Link>
    <section className="mt-8 rounded-3xl border border-border bg-card/40 p-8 md:p-12">
      <p className="text-sm uppercase tracking-widest text-indigo-500">{api.category} · {api.pricing} access</p>
      <h1 className="mt-3 text-4xl font-black">{api.name}</h1>
      <p className="mt-4 text-lg text-muted-foreground">{api.description}</p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border p-5"><h2 className="font-bold">Provider endpoint</h2><code className="mt-3 block break-all text-sm">{api.baseUrl}</code><p className="mt-3 text-sm text-muted-foreground">This request goes directly from your browser to the provider. Authentication, usage limits, and browser CORS support are controlled by the provider.</p></div>
        <div className="rounded-2xl border border-border p-5"><h2 className="font-bold">Provider documentation</h2><p className="mt-3 text-sm text-muted-foreground">Use the provider’s documentation for current parameters, authentication requirements, and terms of use.</p><a className="mt-4 inline-flex items-center gap-2 text-indigo-500 hover:underline" href={api.docsUrl} target="_blank" rel="noreferrer">Open official docs <ExternalLink className="w-4 h-4"/></a></div>
      </div>
      <h2 className="mt-10 text-xl font-bold">Available sample endpoints</h2>
      {api.endpoints.length ? <div className="mt-4 space-y-3">{api.endpoints.map(endpoint => <div key={endpoint.id} className="rounded-2xl border border-border p-4"><div className="flex flex-wrap items-center gap-3"><span className="rounded bg-foreground/10 px-2 py-1 font-mono text-xs font-bold">{endpoint.method}</span><code className="break-all">{endpoint.path}</code></div><p className="mt-2 text-sm text-muted-foreground">{endpoint.description}</p></div>)}</div> : <p className="mt-3 text-muted-foreground">No sample endpoint is listed for this provider yet. Use its official docs to choose a URL.</p>}
      <Link className="mt-8 inline-flex items-center rounded-xl bg-foreground text-background px-5 py-3 font-semibold" to={`/playground?apiId=${encodeURIComponent(api.id)}`}><Terminal className="w-4 h-4 mr-2"/>Open in playground</Link>
    </section>
  </main>;
}