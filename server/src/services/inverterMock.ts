import type { IncomingMessage } from 'http';
import type { Server } from 'http';
import { WebSocket, WebSocketServer } from 'ws';
import { getStore } from './dataStore';

const connections = new Map<string, Set<WebSocket>>();

function currentGenerationKW(systemKW: number): number {
  const now = new Date();
  const hour = now.getHours() + now.getMinutes() / 60;

  // No generation outside daylight hours
  if (hour < 6 || hour >= 19) return 0;

  // Sine-curve: peaks at noon (hour=12)
  const normalised = (hour - 6) / 13; // 0 at 6am, 1 at 7pm
  const sinVal = Math.sin(normalised * Math.PI); // 0→1→0
  const base = systemKW * 0.85 * sinVal;

  // ±15% noise
  const noise = 1 + (Math.random() * 0.3 - 0.15);
  return Math.max(0, parseFloat((base * noise).toFixed(2)));
}

export function attachInverterWebSocket(httpServer: Server): void {
  const wss = new WebSocketServer({ noServer: true });

  httpServer.on('upgrade', (request: IncomingMessage, socket, head) => {
    const url = request.url ?? '';
    const match = url.match(/^\/ws\/inverter\/([^/?]+)/);
    if (!match) {
      socket.destroy();
      return;
    }
    const applicationId = decodeURIComponent(match[1]);

    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request, applicationId);
    });
  });

  wss.on('connection', async (ws: WebSocket, _req: IncomingMessage, applicationId: string) => {
    const store = getStore();
    const app = await store.getApplication(applicationId).catch(() => null);
    const systemKW = app?.systemKW ?? 3;

    if (!connections.has(applicationId)) {
      connections.set(applicationId, new Set());
    }
    connections.get(applicationId)!.add(ws);

    const send = () => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({
          applicationId,
          kw: currentGenerationKW(systemKW),
          at: new Date().toISOString(),
        }));
      }
    };

    send();
    const interval = setInterval(send, 5000);

    ws.on('close', () => {
      clearInterval(interval);
      connections.get(applicationId)?.delete(ws);
      if (connections.get(applicationId)?.size === 0) {
        connections.delete(applicationId);
      }
    });
  });
}
