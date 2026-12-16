import { fixturePath, labPath } from '../../cases';

export async function GET(request: Request, { params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  const url = new URL(request.url);
  switch (kind) {
    case 'network': {
      const operation = url.searchParams.get('kind');
      const attempt = url.searchParams.get('attempt');
      if ((operation !== 'quote' && operation !== 'save') || (attempt !== '1' && attempt !== '2')) return new Response(null, { status: 400 });
      await new Promise(resolve => setTimeout(resolve, 450));
      return Response.json(attempt === '1' ? { available: false } : operation === 'quote' ? { price: 240 } : { saved: true }, {
        status: attempt === '1' ? 503 : 200,
        headers: { 'Cache-Control': 'no-store' },
      });
    }
    case 'redirect': return new Response(null, { status: 307, headers: { Location: `${labPath}/cases/redirect/receipt`, 'Cache-Control': 'no-store' } });
    case 'outer-frame':
    case 'frame': {
      const content = kind === 'outer-frame'
        ? `<iframe title="内层控制台" src="${fixturePath}/frame" style="width:100%;height:85px;border:0"></iframe>`
        : '<button type="button" id="check-frame">核对站点</button><script>document.getElementById("check-frame").addEventListener("click", () => window.top.postMessage("browser-agent-lab:frame-checked", window.location.origin));</script>';
      return new Response(`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>body{font:16px system-ui;margin:8px}button{font:inherit;padding:6px}</style><body>${content}</body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    case 'download-csv': return new Response('project,quantity\nAtlas,8\nOrion,14\n', { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="inventory.csv"' } });
    case 'download-json': return new Response('{"reference":"DL-814","status":"ready"}\n', { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="receipt.json"' } });
    case 'cube': return new Response('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="#265bbb" d="M6 13l18-8 18 8v22l-18 8-18-8z"/><path fill="#83a9ed" d="M6 13l18 8 18-8-18-8z"/><path fill="#477ccd" d="M24 21v22L6 35V13z"/></svg>', { headers: { 'Content-Type': 'image/svg+xml' } });
    default: return new Response(null, { status: 404 });
  }
}
