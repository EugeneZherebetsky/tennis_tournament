import VenueMap from '../../venue-map.js';

export async function onRequestGet({ request }) {
  const value = new URL(request.url).searchParams.get('url');
  let short = VenueMap.shortLink(VenueMap.parse(value));
  if (!short) return Response.json({ error: 'invalid_map_link' }, { status: 400 });
  try {
    for (let hop = 0; hop < 2 && short; hop++) {
      const response = await fetch(short, { redirect: 'manual', signal: AbortSignal.timeout(4000) });
      const location = response.headers.get('Location');
      await response.body?.cancel();
      if (response.status < 300 || response.status >= 400 || !location) break;
      const next = VenueMap.parse(new URL(location, short).href);
      const query = VenueMap.mapQuery(next);
      if (VenueMap.embed(query)) {
        return Response.json({ query }, { headers: { 'Cache-Control': 'public, max-age=3600' } });
      }
      short = VenueMap.shortLink(next);
    }
  } catch {
    // The Maps link still works as a link if Google cannot supply a preview.
  }
  return Response.json({ error: 'map_preview_unavailable' }, { status: 404 });
}
