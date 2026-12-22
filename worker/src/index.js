const GARMIN_TOKEN_URL = "https://personal.connectapi.garmin.com/personalapitoken-service/personal-api/personal-api-key/token";
const DASHBOARD_ORIGIN = "https://schouwthomas-ai.github.io";

function json(data, status = 200, origin = null) {
  const headers = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
  if (origin === DASHBOARD_ORIGIN) {
    headers["access-control-allow-origin"] = DASHBOARD_ORIGIN;
    headers["vary"] = "Origin";
  }
  return new Response(JSON.stringify(data), { status, headers });
}

function corsHeaders(origin) {
  const headers = new Headers({
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "authorization, content-type",
    "access-control-max-age": "86400",
    "vary": "Origin"
  });
  if (origin === DASHBOARD_ORIGIN) headers.set("access-control-allow-origin", DASHBOARD_ORIGIN);
  return headers;
}

function isAuthorized(request, env) {
  const expected = env.SCI_ADMIN_TOKEN;
  if (!expected) return false;
  return request.headers.get("authorization") === `Bearer ${expected}`;
}

async function databaseIsReady(db) {
  if (!db) return false;
  try {
    await db.prepare("SELECT 1 AS ok").first();
    return true;
  } catch {
    return false;
  }
}

async function obtainGarminToken(apiKey, fetchImpl = fetch) {
  const response = await fetchImpl(GARMIN_TOKEN_URL, {
    method: "POST",
    headers: { "Authorization": `ApiKey ${apiKey}`, "Accept": "*/*" }
  });
  const body = await response.text();
  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  let token = body.trim();
  try {
    const parsed = JSON.parse(body);
    token = parsed.access_token || parsed.token || "";
  } catch {
    // Garmin's Personal API token endpoint may return the token as plain text.
  }
  return { ok: Boolean(token), status: response.status };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get("origin");
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    if (url.pathname === "/health" && request.method === "GET") {
      const database = await databaseIsReady(env.SCI_DB);
      return json({ service: "SCI Garmin API", status: "ok", database: database ? "connected" : "unavailable" }, database ? 200 : 503, origin);
    }

    if (url.pathname.startsWith("/api/") && !isAuthorized(request, env)) {
      return json({ error: "unauthorized" }, 401, origin);
    }

    if (url.pathname === "/api/garmin/status" && request.method === "GET") {
      const database = await databaseIsReady(env.SCI_DB);
      return json({
        service: "SCI Garmin API",
        apiKeyConfigured: Boolean(env.GARMIN_API_KEY),
        adminTokenConfigured: Boolean(env.SCI_ADMIN_TOKEN),
        database: database ? "connected" : "unavailable"
      }, 200, origin);
    }

    if (url.pathname === "/api/garmin/test" && request.method === "POST") {
      if (!env.GARMIN_API_KEY) return json({ error: "garmin_api_key_not_configured" }, 503, origin);
      const result = await obtainGarminToken(env.GARMIN_API_KEY);
      if (!result.ok) {
        return json({ error: "garmin_authentication_failed", upstreamStatus: result.status }, 502, origin);
      }
      return json({ connected: true, message: "Garmin Personal API key accepted; access token acquired. Token was not returned or stored." }, 200, origin);
    }

    return json({ error: "not_found" }, 404, origin);
  }
};

export { obtainGarminToken, databaseIsReady, isAuthorized };
