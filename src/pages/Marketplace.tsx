import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Globe, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAPIs } from "@/hooks/useAPIs";
import { FREE_APIS } from "@/lib/free-apis";
import { TryItModal, type SampleCheck } from "@/components/marketplace/TryItModal";
import type { API } from "@/types";

const categories = ["All", ...Array.from(new Set(FREE_APIS.map(api => api.category)))];

function verificationText(check?: SampleCheck) {
  if (!check) return "Sample not checked in this session";
  const time = new Date(check.checkedAt).toLocaleTimeString();
  return check.browserRequest === "blocked"
    ? "Browser request blocked · checked " + time
    : "HTTP " + check.status + " · browser request reached server · checked " + time;
}

export default function Marketplace() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [testApi, setTestApi] = useState<API | null>(null);
  const [checks, setChecks] = useState<Record<string, SampleCheck>>({});
  const { apis } = useAPIs({ category, searchQuery: query });
  return (
    <div className="pt-32 pb-24 min-h-screen">
      <div className="container mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col md:flex-row justify-between gap-8 mb-12">
          <div>
            <h1 className="text-5xl md:text-8xl font-black tracking-tighter uppercase leading-none mb-6">Discover<br/><span className="text-foreground/30">APIs</span></h1>
            <p className="text-muted-foreground max-w-xl">Useful public APIs with free access. Check each provider's usage conditions before integrating.</p>
          </div>
          <div className="relative self-start md:self-end w-full md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
            <Input className="pl-12 h-12 rounded-full" aria-label="Search APIs" placeholder="Search APIs..." value={query} onChange={e => setQuery(e.target.value)}/>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mb-10 border-b border-border pb-6">
          {categories.map(cat => <Button key={cat} variant={category === cat ? "default" : "outline"} onClick={() => setCategory(cat)} className="rounded-full">{cat}</Button>)}
        </div>
        <p className="text-xs text-muted-foreground mb-5" role="status">Showing {apis.length} of {FREE_APIS.length} public APIs{category !== "All" ? " in " + category : ""}.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {apis.map(api => (
            <article key={api.id} className="p-7 bg-foreground/5 border border-border rounded-[2rem] flex flex-col gap-5">
              <div className="flex items-center gap-4">
                <Globe className="w-9 h-9 text-indigo-400"/>
                <div><h2 className="text-xl font-bold">{api.name}</h2><p className="text-xs text-muted-foreground">{api.category} · Free access</p></div>
              </div>
              <p className="text-sm text-muted-foreground flex-grow">{api.description}</p>
              <p className="text-xs text-muted-foreground" aria-live="polite">{verificationText(checks[api.id])}</p>
              <div className="flex flex-wrap gap-3 border-t border-border pt-4">
                <Button onClick={() => setTestApi(api)} className="rounded-full">Try sample</Button>
                <Link className="inline-flex items-center px-3 text-sm hover:underline" to={"/marketplace/" + api.id}>Details</Link>
                <a className="inline-flex items-center gap-1 px-2 text-sm hover:underline" href={api.docsUrl} target="_blank" rel="noopener noreferrer">Docs <ExternalLink className="w-3 h-3"/></a>
              </div>
            </article>
          ))}
        </div>
        {!apis.length && <p role="status" className="text-muted-foreground">No matching APIs. Try another search or category.</p>}
      </div>
      <TryItModal key={testApi?.id || "closed"} api={testApi} isOpen={!!testApi} onClose={() => setTestApi(null)} onCheck={check => { if (testApi) setChecks(previous => ({ ...previous, [testApi.id]: check })); }}/>
    </div>
  );
}
