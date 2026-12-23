// status-page: the public door of the status boards, a Cloudflare Worker released beside the web client.
//
// The page itself is static Worker assets (cmqt's web bundle), served by Cloudflare without invoking this script. Only the
// root path runs the script first (assets config `run_worker_first = ["/"]`), because the board's live data uses the SAME
// origin: `wss://<board name>`. A WebSocket upgrade is passed through to the MQTT broker at env.RELAY_MQTT (a backend
// target only, never shown); Cloudflare then carries the socket without running this script any further. So a visit costs
// two requests (the page and its socket), plus one per reconnect; nothing is polled through here.
export default {
  async fetch(request, env) {
    if ((request.headers.get("Upgrade") || "").toLowerCase() === "websocket") {
      return fetch(new Request(env.RELAY_MQTT, request));
    }
    return env.ASSETS.fetch(request);
  },
};
