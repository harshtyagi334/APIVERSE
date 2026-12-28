import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import type { API } from "@/types";
import Editor from "@monaco-editor/react";

export type SampleCheck = {
  checkedAt: string;
  browserRequest: "allowed" | "blocked";
  status?: number;
};

export function TryItModal({ api, isOpen, onClose, onCheck }: {
  api: API | null; isOpen: boolean; onClose: () => void; onCheck?: (check: SampleCheck) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ status: number; statusText: string; body: string; elapsed: number; headers: Array<[string, string]> } | null>(null);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  if (!api) return null;
  const url = api.baseUrl + (api.endpoints[0]?.path || "");

  async function send() {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true); setError(""); setResult(null);
    const start = performance.now();
    try {
      const response = await fetch(url, { signal: controller.signal });
      const text = await response.text();
      let body = text;
      try { body = JSON.stringify(JSON.parse(text), null, 2); } catch { /* Preserve text responses. */ }
      const status = response.status;
      setResult({ status, statusText: response.statusText, body, elapsed: Math.round(performance.now() - start), headers: Array.from(response.headers.entries()).sort(([a], [b]) => a.localeCompare(b)) });
      onCheck?.({ checkedAt: new Date().toISOString(), browserRequest: "allowed", status });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Request failed";
      if (!controller.signal.aborted) {
        setError(message);
        onCheck?.({ checkedAt: new Date().toISOString(), browserRequest: "blocked" });
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent showCloseButton={false} className="sm:max-w-3xl max-h-[85vh] overflow-y-auto grid-cols-[minmax(0,1fr)]">
        <div className="flex items-center justify-between gap-4">
          <DialogHeader><DialogTitle>{api.name} live sample</DialogTitle></DialogHeader>
          <Button variant="outline" className="shrink-0" onClick={onClose}>Close</Button>
        </div>
        <p className="text-xs font-mono break-all">{api.endpoints[0]?.method || "GET"} {url}</p>
        <p className="text-xs text-muted-foreground">{api.description}</p>
        <Button onClick={send} disabled={loading}>{loading ? "Sending…" : "Send live request"}</Button>
        {error && <p role="alert" className="text-sm text-red-500">No response was exposed to this browser. The endpoint may be unavailable or its CORS policy may block browser access. {error}</p>}
        {result && <div className="space-y-3">
          <p role="status" className="text-sm">{result.status} {result.statusText} · {result.elapsed} ms · browser request reached the server</p>
          <div className="h-72 rounded-xl overflow-hidden border border-border bg-[#1e1e1e]">
            <Editor height="100%" defaultLanguage="json" theme="vs-dark" value={result.body} options={{ readOnly: true, minimap: { enabled: false }, fontSize: 13, wordWrap: "on" }}/>
          </div>
          <details className="rounded-xl border border-border p-3">
            <summary className="cursor-pointer text-sm font-semibold">Response headers ({result.headers.length} exposed to this browser)</summary>
            <pre className="max-h-48 overflow-auto pt-3 text-xs">{result.headers.map(([key, value]) => key + ": " + value).join("\n") || "The browser exposed no response headers."}</pre>
          </details>
        </div>}
      </DialogContent>
    </Dialog>
  );
}
