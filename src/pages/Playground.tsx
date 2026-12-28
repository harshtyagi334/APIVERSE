import { useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useSearchParams } from "react-router-dom";
import { Send, Plus, X, Code, Clock, Save, Copy, Trash2, FolderOpen, FileJson, Shield, Download, Upload, Star } from "lucide-react";
import Editor from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { FREE_APIS } from "@/lib/free-apis";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Row = { key: string; value: string; enabled: boolean };
type SavedRequest = { id: string; name: string; folder: string; favorite: boolean; method: Method; url: string; headers: Row[]; params: Row[]; body: string };
type Result = { status: number; statusText: string; headers: Array<[string, string]>; body: string; duration: number };
type OpenApiOperation = { method: Method; path: string; summary: string; baseUrl: string };

const STORAGE_KEY = "apiverse-local-request-collection-v1";
const SENSITIVE_HEADERS = /^(authorization|proxy-authorization|cookie|set-cookie|x-api-key|api-key|token)$/i;
const SENSITIVE_QUERY = /^(key|api_key|apikey|access_token|token|secret|client_secret)$/i;

function loadSaved(): SavedRequest[] {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(value) ? value.map((item: Partial<SavedRequest>) => ({ ...item, folder: item.folder || "My Requests", favorite: Boolean(item.favorite), params: Array.isArray(item.params) ? item.params : [], headers: Array.isArray(item.headers) ? item.headers : [] })) as SavedRequest[] : [];
  } catch { return []; }
}

function sanitizedUrl(input: string) {
  try {
    const parsed = new URL(input);
    for (const key of Array.from(parsed.searchParams.keys())) if (SENSITIVE_QUERY.test(key)) parsed.searchParams.delete(key);
    return parsed.toString();
  } catch { return input; }
}

function parseSpec(spec: unknown): { title: string; operations: OpenApiOperation[] } {
  if (!spec || typeof spec !== "object") throw new Error("The file is not an OpenAPI JSON document.");
  const doc = spec as { openapi?: string; swagger?: string; info?: { title?: string }; servers?: Array<{ url?: string }>; host?: string; basePath?: string; schemes?: string[]; paths?: Record<string, Record<string, unknown>> };
  if (!doc.openapi && !doc.swagger) throw new Error("The document must declare an OpenAPI or Swagger version.");
  if (!doc.paths || typeof doc.paths !== "object") throw new Error("The document has no paths.");
  let baseUrl = doc.servers?.[0]?.url || (doc.host ? (doc.schemes?.[0] || "https") + "://" + doc.host + (doc.basePath || "") : "");
  const operations: OpenApiOperation[] = [];
  for (const [path, pathItem] of Object.entries(doc.paths)) {
    for (const method of ["get", "post", "put", "patch", "delete"] as const) {
      const operation = pathItem?.[method];
      if (operation && typeof operation === "object") {
        const summary = (operation as { summary?: string; operationId?: string }).summary || (operation as { operationId?: string }).operationId || path;
        operations.push({ method: method.toUpperCase() as Method, path, summary, baseUrl });
      }
    }
  }
  if (!operations.length) throw new Error("No GET, POST, PUT, PATCH, or DELETE operations were found.");
  return { title: doc.info?.title || "Imported API", operations };
}

const initialSamples = [
  { name: "Exchange rates", method: "GET" as Method, url: "https://open.er-api.com/v6/latest/USD" },
  { name: "GitHub repository", method: "GET" as Method, url: "https://api.github.com/repos/microsoft/TypeScript" },
  { name: "Weather forecast", method: "GET" as Method, url: "https://api.open-meteo.com/v1/forecast?latitude=52.52&longitude=13.41&current=temperature_2m" },
];

export default function Playground() {
  const [searchParams] = useSearchParams();
  const [method, setMethod] = useState<Method>("GET");
  const [url, setUrl] = useState("https://open.er-api.com/v6/latest/USD");
  const [headers, setHeaders] = useState<Row[]>([{ key: "Accept", value: "application/json", enabled: true }]);
  const [params, setParams] = useState<Row[]>([]);
  const [body, setBody] = useState("{}");
  const [bearerToken, setBearerToken] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [networkError, setNetworkError] = useState("");
  const [saved, setSaved] = useState<SavedRequest[]>(loadSaved);
  const [saveName, setSaveName] = useState("");
  const [saveFolder, setSaveFolder] = useState("My Requests");
  const [specUrl, setSpecUrl] = useState("");
  const [specOperations, setSpecOperations] = useState<OpenApiOperation[]>([]);
  const [specTitle, setSpecTitle] = useState("");
  const [selectedOperation, setSelectedOperation] = useState(0);

  const hasBody = method === "POST" || method === "PUT" || method === "PATCH";

  const requestUrl = useMemo(() => {
    try {
      const parsed = new URL(url);
      for (const row of params) if (row.enabled && row.key.trim()) parsed.searchParams.set(row.key.trim(), row.value);
      return parsed.toString();
    } catch { return url; }
  }, [url, params]);

  function updateRows(setter: Dispatch<SetStateAction<Row[]>>, rows: Row[], index: number, patch: Partial<Row>) {
    setter(rows.map((row, i) => i === index ? { ...row, ...patch } : row));
  }

  async function sendRequest() {
    let parsed: URL;
    try { parsed = new URL(requestUrl); } catch { setNetworkError("Enter a valid absolute URL beginning with http:// or https://."); setResult(null); return; }
    if (!["http:", "https:"].includes(parsed.protocol)) { setNetworkError("Only HTTP and HTTPS URLs are supported."); return; }
    const requestHeaders: Record<string, string> = {};
    try {
      for (const row of headers) if (row.enabled && row.key.trim()) requestHeaders[row.key.trim()] = row.value;
      if (bearerToken.trim()) requestHeaders.Authorization = "Bearer " + bearerToken.trim();
      if (hasBody && !Object.keys(requestHeaders).some(key => key.toLowerCase() === "content-type")) requestHeaders["Content-Type"] = "application/json";
      if (hasBody && body.trim()) JSON.parse(body);
    } catch (error) {
      setNetworkError(error instanceof Error ? "Request setup error: " + error.message : "Check your request body.");
      setResult(null); return;
    }
    setLoading(true); setNetworkError(""); setResult(null);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    const start = performance.now();
    try {
      const response = await fetch(parsed.toString(), {
        method,
        headers: requestHeaders,
        body: hasBody && body.trim() ? body : undefined,
        signal: controller.signal,
      });
      const raw = await response.text();
      let formatted = raw;
      try { formatted = JSON.stringify(JSON.parse(raw), null, 2); } catch { /* Keep non-JSON response text as returned. */ }
      const responseHeaders = Array.from(response.headers.entries()).sort(([a], [b]) => a.localeCompare(b));
      setResult({ status: response.status, statusText: response.statusText, headers: responseHeaders, body: formatted, duration: Math.round(performance.now() - start) });
      if (response.ok) toast.success("Server returned " + response.status);
      else toast.error("Server returned HTTP " + response.status);
    } catch (error) {
      const message = error instanceof Error && error.name === "AbortError"
        ? "Request timed out after 30 seconds."
        : error instanceof Error ? error.message : "Network request failed.";
      setNetworkError(message + " Browser CORS policy or the API's network settings may block this request.");
    } finally {
      window.clearTimeout(timeout);
      setLoading(false);
    }
  }

  function persistSaved(next: SavedRequest[]) {
    setSaved(next);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch { toast.error("Could not save this request in browser storage."); }
  }

  function saveRequest() {
    const name = saveName.trim();
    if (!name) { toast.error("Give this request a name first."); return; }
    const safeHeaders = headers.filter(row => !SENSITIVE_HEADERS.test(row.key.trim()));
    const cleanedUrl = sanitizedUrl(url);
    const safeParams = params.filter(row => !SENSITIVE_QUERY.test(row.key.trim()));
    const omitted = safeHeaders.length !== headers.length || safeParams.length !== params.length || Boolean(bearerToken) || cleanedUrl !== url;
    const item: SavedRequest = { id: crypto.randomUUID(), name, folder: saveFolder.trim() || "My Requests", favorite: false, method, url: cleanedUrl, headers: safeHeaders, params: safeParams, body };
    persistSaved([item, ...saved]);
    setSaveName("");
    toast.success(omitted ? "Saved locally. Authentication values and sensitive URL parameters were omitted." : "Request saved locally.");
  }

  function loadRequest(item: SavedRequest) {
    setMethod(item.method); setUrl(item.url); setHeaders(item.headers); setParams(item.params); setBody(item.body);
    setBearerToken(""); setResult(null); setNetworkError("");
  }

  async function copyCurl() {
    const lines = ["curl --request " + method, "--url '" + requestUrl.replace(/'/g, "'\\''") + "'"];
    for (const row of headers) if (row.enabled && row.key.trim() && !SENSITIVE_HEADERS.test(row.key.trim())) {
      lines.push("--header '" + row.key.trim().replace(/'/g, "'\\''") + ": " + row.value.replace(/'/g, "'\\''") + "'");
    }
    if (bearerToken) lines.push("--header 'Authorization: Bearer YOUR_TOKEN'");
    if (hasBody && body.trim()) lines.push("--data '" + body.replace(/'/g, "'\\''") + "'");
    try { await navigator.clipboard.writeText(lines.join(" \\\n  ")); toast.success("cURL copied. Authentication is represented by a placeholder."); }
    catch { toast.error("Clipboard access is unavailable."); }
  }

  async function importSpecText(text: string) {
    try {
      const parsed = parseSpec(JSON.parse(text));
      setSpecTitle(parsed.title); setSpecOperations(parsed.operations); setSelectedOperation(0);
      toast.success("Imported " + parsed.operations.length + " endpoints from " + parsed.title + ".");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not read this OpenAPI JSON document.");
    }
  }

  async function fetchSpec() {
    try {
      const response = await fetch(specUrl);
      if (!response.ok) throw new Error("Spec server returned HTTP " + response.status + ".");
      await importSpecText(await response.text());
    } catch (error) {
      toast.error((error instanceof Error ? error.message : "Could not fetch OpenAPI URL.") + " The spec host must allow browser CORS requests.");
    }
  }

  function loadOperation(operation: OpenApiOperation) {
    const target = operation.baseUrl ? operation.baseUrl.replace(/\/$/, "") + operation.path : operation.path;
    setMethod(operation.method); setUrl(target); setParams([]); setBody("{}"); setResult(null);
    toast.success("Loaded " + operation.method + " " + operation.path);
  }

  useEffect(() => {
    const id = searchParams.get("apiId");
    if (!id) return;
    const api = FREE_APIS.find(item => item.id === id);
    const endpoint = api?.endpoints[0];
    if (api && endpoint) {
      setMethod(endpoint.method);
      setUrl(api.baseUrl + endpoint.path);
      setParams([]);
      setBody("{}");
    }
  }, [searchParams]);

  return (
    <div className="pt-24 min-h-screen bg-background text-foreground flex flex-col">
      <div className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-20 z-40 p-4">
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <h1 className="text-xl sm:text-2xl font-bold">API <span className="text-indigo-500 uppercase tracking-widest text-base sm:text-lg font-black ml-1">Playground</span></h1>
            <Badge variant="outline">Direct browser requests</Badge>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 p-1 glass rounded-2xl sm:rounded-full border-border">
            <select value={method} onChange={event => setMethod(event.target.value as Method)} aria-label="HTTP method" className="bg-muted rounded-xl sm:rounded-l-full px-5 py-3 font-black uppercase tracking-widest text-xs border-none outline-none">
              {(["GET", "POST", "PUT", "PATCH", "DELETE"] as Method[]).map(value => <option key={value}>{value}</option>)}
            </select>
            <Input value={url} onChange={event => setUrl(event.target.value)} aria-label="Request URL" placeholder="https://api.example.com/resource" className="flex-grow rounded-xl sm:rounded-none border-none bg-background/50 sm:bg-transparent h-12 text-sm font-mono"/>
            <Button onClick={sendRequest} disabled={loading} className="rounded-xl sm:rounded-full px-8 bg-indigo-500 gap-2 h-12"><Send className="w-4 h-4"/>{loading ? "Sending..." : "Send request"}</Button>
          </div>
          <div className="flex flex-wrap gap-2 mt-3">
            {initialSamples.map(sample => <Button key={sample.name} variant="outline" size="sm" onClick={() => { setMethod(sample.method); setUrl(sample.url); setParams([]); setBody("{}"); setResult(null); }} className="rounded-full">{sample.name}</Button>)}
            <Button variant="outline" size="sm" onClick={copyCurl} className="rounded-full"><Copy className="w-3 h-3 mr-1"/>Copy cURL</Button>
          </div>
        </div>
      </div>
      <div className="flex-grow container mx-auto px-4 max-w-7xl py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-5">
          <Tabs defaultValue="headers">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="headers">Headers</TabsTrigger><TabsTrigger value="params">Params</TabsTrigger><TabsTrigger value="body">Body</TabsTrigger><TabsTrigger value="auth">Auth</TabsTrigger><TabsTrigger value="spec">OpenAPI</TabsTrigger>
            </TabsList>
            <TabsContent value="headers" className="p-4 rounded-2xl border border-border">
              <div className="space-y-2">{headers.map((row, index) => <div key={index} className="grid grid-cols-[auto_1fr_1.3fr_auto] gap-2 items-center">
                <input type="checkbox" checked={row.enabled} aria-label={"Enable header " + (index + 1)} onChange={event => updateRows(setHeaders, headers, index, { enabled: event.target.checked })}/>
                <Input value={row.key} placeholder="Header name" onChange={event => updateRows(setHeaders, headers, index, { key: event.target.value })}/>
                <Input value={row.value} placeholder="Header value" onChange={event => updateRows(setHeaders, headers, index, { value: event.target.value })}/>
                <Button size="icon" variant="ghost" aria-label="Remove header" onClick={() => setHeaders(headers.filter((_, i) => i !== index))}><X className="w-4 h-4"/></Button>
              </div>)}</div>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setHeaders([...headers, { key: "", value: "", enabled: true }])}><Plus className="w-4 h-4 mr-1"/>Add header</Button>
            </TabsContent>
            <TabsContent value="params" className="p-4 rounded-2xl border border-border">
              <div className="space-y-2">{params.map((row, index) => <div key={index} className="grid grid-cols-[auto_1fr_1.3fr_auto] gap-2 items-center">
                <input type="checkbox" checked={row.enabled} aria-label={"Enable parameter " + (index + 1)} onChange={event => updateRows(setParams, params, index, { enabled: event.target.checked })}/>
                <Input value={row.key} placeholder="Parameter name" onChange={event => updateRows(setParams, params, index, { key: event.target.value })}/>
                <Input value={row.value} placeholder="Parameter value" onChange={event => updateRows(setParams, params, index, { value: event.target.value })}/>
                <Button size="icon" variant="ghost" aria-label="Remove parameter" onClick={() => setParams(params.filter((_, i) => i !== index))}><X className="w-4 h-4"/></Button>
              </div>)}</div>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setParams([...params, { key: "", value: "", enabled: true }])}><Plus className="w-4 h-4 mr-1"/>Add parameter</Button>
            </TabsContent>
            <TabsContent value="body" className="p-4 rounded-2xl border border-border">
              <p className="text-xs text-muted-foreground mb-2">{hasBody ? "JSON body for POST, PUT, or PATCH." : "Select POST, PUT, or PATCH to send a JSON body."}</p>
              <div className={"h-64 rounded-xl overflow-hidden border border-border " + (!hasBody ? "opacity-50" : "")}>
                <Editor height="100%" defaultLanguage="json" theme="vs-dark" value={body} onChange={value => setBody(value || "")} options={{ minimap: { enabled: false }, fontSize: 13, readOnly: !hasBody }}/>
              </div>
            </TabsContent>
            <TabsContent value="auth" className="p-4 rounded-2xl border border-border space-y-3">
              <label className="text-sm font-semibold" htmlFor="bearer-token">Bearer token</label>
              <Input id="bearer-token" type="password" autoComplete="off" value={bearerToken} onChange={event => setBearerToken(event.target.value)} placeholder="Token is held in memory and never saved with requests"/>
              <p className="text-xs text-muted-foreground">The token stays in this page's memory and is sent directly to the URL you entered. Browser CORS rules still apply.</p>
              <Button variant="outline" size="sm" onClick={() => setBearerToken("")}>Clear token</Button>
            </TabsContent>
            <TabsContent value="spec" className="p-4 rounded-2xl border border-border space-y-3">
              <p className="text-sm font-semibold">Import an OpenAPI or Swagger JSON document</p>
              <div className="flex gap-2"><Input value={specUrl} onChange={event => setSpecUrl(event.target.value)} placeholder="https://example.com/openapi.json"/><Button onClick={fetchSpec} disabled={!specUrl.trim()}>Fetch</Button></div>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer"><Upload className="w-4 h-4"/>Import local JSON file<input className="hidden" type="file" accept=".json,application/json" onChange={event => { const file = event.target.files?.[0]; if (file) void file.text().then(importSpecText); }}/></label>
              {specTitle && <div className="space-y-2"><p className="text-sm font-bold">{specTitle} · {specOperations.length} operations</p><ScrollArea className="max-h-64"><div className="space-y-1">{specOperations.map((operation, index) => <button key={index} onClick={() => { setSelectedOperation(index); loadOperation(operation); }} className={"w-full text-left p-2 rounded-lg text-xs font-mono " + (selectedOperation === index ? "bg-indigo-500/15" : "hover:bg-foreground/5")}><span className="font-bold mr-2">{operation.method}</span>{operation.path}<span className="block text-muted-foreground font-sans">{operation.summary}</span></button>)}</div></ScrollArea></div>}
              <p className="text-xs text-muted-foreground">Fetching a remote spec follows normal browser CORS restrictions. Imported URLs and tokens are never sent to an APIVerse proxy.</p>
            </TabsContent>
          </Tabs>
          <div className="p-4 rounded-2xl border border-border space-y-3">
            <div className="flex items-center gap-2 font-semibold"><FolderOpen className="w-4 h-4"/>Saved locally in this browser</div>
            <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><Input value={saveName} onChange={event => setSaveName(event.target.value)} placeholder="Request name"/><Input value={saveFolder} onChange={event => setSaveFolder(event.target.value)} placeholder="Folder"/><Button onClick={saveRequest}><Save className="w-4 h-4 mr-1"/>Save</Button></div>
            <p className="text-xs text-muted-foreground">Auth headers and common secret query parameters are omitted from saved requests. Collections stay on this device. Request body is saved as entered; remove secrets before saving.</p>
            {saved.length > 0 ? <div className="space-y-2">{[...saved].sort((a, b) => Number(b.favorite) - Number(a.favorite)).map(item => <div key={item.id} className="flex items-center justify-between gap-2 rounded-xl bg-foreground/5 p-2"><button className="min-w-0 text-left" onClick={() => loadRequest(item)}><span className="block truncate text-sm font-semibold">{item.name}</span><span className="block text-xs text-muted-foreground">{item.folder} · {item.method} {item.url}</span></button><Button size="icon" variant="ghost" aria-label={item.favorite ? "Unfavorite " + item.name : "Favorite " + item.name} onClick={() => persistSaved(saved.map(savedItem => savedItem.id === item.id ? { ...savedItem, favorite: !savedItem.favorite } : savedItem))}><Star className={"w-4 h-4 " + (item.favorite ? "fill-amber-400 text-amber-400" : "")}/></Button><Button size="icon" variant="ghost" aria-label={"Delete " + item.name} onClick={() => persistSaved(saved.filter(savedItem => savedItem.id !== item.id))}><Trash2 className="w-4 h-4"/></Button></div>)}</div> : <p className="text-xs text-muted-foreground">No saved requests yet.</p>}
          </div>
        </div>
        <section className="min-h-[28rem] rounded-3xl border border-border bg-card/30 overflow-hidden">
          <div className="p-4 flex flex-wrap items-center justify-between gap-3 border-b border-border">
            <h2 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Server response</h2>
            {result && <div className="flex items-center gap-3"><span className="flex items-center gap-1 text-xs"><Clock className="w-3 h-3 text-indigo-400"/>{result.duration} ms</span><Badge variant={result.status < 400 ? "default" : "destructive"}>{result.status} {result.statusText}</Badge></div>}
          </div>
          {loading ? <div className="h-72 flex items-center justify-center text-indigo-400">Sending request…</div>
            : networkError ? <div className="m-5 rounded-xl border border-red-500/30 bg-red-500/5 p-4 text-sm text-red-400" role="alert">{networkError}</div>
            : result ? <Tabs defaultValue="body" className="p-3"><TabsList><TabsTrigger value="body">Body</TabsTrigger><TabsTrigger value="response-headers">Response headers ({result.headers.length})</TabsTrigger></TabsList><TabsContent value="body"><div className="h-[28rem] rounded-xl overflow-hidden bg-[#1e1e1e]"><Editor height="100%" defaultLanguage="json" theme="vs-dark" value={result.body} options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13, wordWrap: "on" }}/></div></TabsContent><TabsContent value="response-headers"><pre className="max-h-[28rem] overflow-auto rounded-xl bg-foreground/5 p-4 text-xs">{result.headers.map(([key, value]) => key + ": " + value).join("\n") || "No response headers were exposed by the browser."}</pre></TabsContent></Tabs>
            : <div className="min-h-[28rem] flex flex-col items-center justify-center text-center p-10 text-muted-foreground"><FileJson className="w-12 h-12 mb-4 opacity-40"/><h3 className="font-bold">Ready to send</h3><p className="max-w-sm text-sm mt-2">Responses appear here only after a real server request. Some APIs do not allow browser access.</p></div>}
        </section>
      </div>
    </div>
  );
}
