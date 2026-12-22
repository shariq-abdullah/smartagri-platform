import { guidance } from "./guidance";
import type { Crop, Activity } from "./db";

type LocalActivity = Activity & { crop_id: number | null };
type Farm = { crops: Crop[]; activities: LocalActivity[] };
const key = "smartagri-browser-farm-v1";
const response = (data: unknown, status = 200) =>
  Response.json(data, { status });
const nextId = (items: { id: number }[]) =>
  items.reduce((n, x) => Math.max(n, x.id), 0) + 1;

export function readFarm(): Farm {
  const saved = localStorage.getItem(key);
  if (saved === null) return { crops: [], activities: [] };
  const data = JSON.parse(saved);
  if (!Array.isArray(data?.crops) || !Array.isArray(data?.activities))
    throw Error("Invalid records");
  return data;
}

// Only weather and place queries leave the browser. Never forward a local farm write.
export async function browserRequest(
  path: string,
  options: RequestInit = {},
): Promise<Response> {
  try {
    const url = new URL(path, window.location.origin);
    if (url.pathname === "/api/geocode" || url.pathname === "/api/weather") {
      const geo = url.pathname === "/api/geocode";
      const u = new URL(
        geo
          ? "https://geocoding-api.open-meteo.com/v1/search"
          : "https://api.open-meteo.com/v1/forecast",
      );
      u.search = new URLSearchParams(
        geo
          ? {
              name: url.searchParams.get("q") || "",
              count: "5",
              language: "en",
              format: "json",
            }
          : {
              latitude: url.searchParams.get("lat") || "",
              longitude: url.searchParams.get("lon") || "",
              current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
              timezone: "auto",
            },
      ).toString();
      const r = await fetch(u, { signal: AbortSignal.timeout(15000) });
      if (!r.ok)
        return response(
          { error: "Weather service unavailable. Retry shortly." },
          503,
        );
      const data = await r.json();
      return response(geo ? data.results || [] : data);
    }
    const method = options.method || "GET";
    const body = options.body ? JSON.parse(String(options.body)) : {};
    if (path === "/api/assistant")
      return response({
        answer: guidance(body.question),
        mode: "Rule-based guidance",
      });
    const farm = readFarm();
    if (path === "/api/crops" && method === "GET") return response(farm.crops);
    if (path === "/api/activities" && method === "GET")
      return response(farm.activities);
    if (path === "/api/activities" && method === "POST") {
      if (!body.details?.trim() || !body.happened_on || !body.kind)
        return response({ error: "Enter an activity, date and notes." }, 400);
      const crop = farm.crops.find((c) => c.id === Number(body.crop_id));
      if (body.crop_id && !crop)
        return response({ error: "Choose an existing crop." }, 400);
      farm.activities.unshift({
        ...body,
        id: nextId(farm.activities),
        crop_id: crop?.id ?? null,
        crop_name: crop?.name ?? null,
      });
      farm.activities.sort(
        (a, b) => b.happened_on.localeCompare(a.happened_on) || b.id - a.id,
      );
    } else if (/^\/api\/crops(?:\/\d+)?$/.test(path)) {
      const create = path === "/api/crops" && method === "POST";
      const id = create ? nextId(farm.crops) : Number(path.split("/").pop());
      const index = farm.crops.findIndex((c) => c.id === id);
      if (!create && index < 0)
        return response({ error: "Crop missing. Reload this workspace." }, 404);
      if (method === "DELETE") {
        farm.crops.splice(index, 1);
      } else if (create || method === "PUT") {
        if (
          !body.name?.trim() ||
          !body.planted_on ||
          !body.harvest_on ||
          body.harvest_on < body.planted_on
        )
          return response(
            { error: "Check the name, planting and harvest dates." },
            400,
          );
        const crop = { ...body, name: body.name.trim(), id };
        if (create) farm.crops.unshift(crop);
        else farm.crops[index] = crop;
      } else return response({ error: "Unsupported change." }, 400);
      for (const a of farm.activities)
        if (a.crop_id === id) {
          if (method === "DELETE") {
            a.crop_id = null;
            a.crop_name = null;
          } else a.crop_name = body.name.trim();
        }
    } else return response({ error: "Unsupported action." }, 400);
    localStorage.setItem(key, JSON.stringify(farm));
    return response({ ok: true });
  } catch {
    return response(
      {
        error:
          path.startsWith("/api/weather") || path.startsWith("/api/geocode")
            ? "Weather service unavailable. Retry shortly."
            : "Cannot access saved data. Check storage permissions and free space.",
      },
      503,
    );
  }
}
