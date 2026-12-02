(function () {
  const endpoint = 'https://v5.db.transport.rest';
  async function vehicles(bounds) {
    const params = new URLSearchParams({
      north: bounds._northEast.lat, east: bounds._northEast.lng,
      south: bounds._southWest.lat, west: bounds._southWest.lng
    });
    const response = await fetch(`${endpoint}/radar?${params}`, { signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined });
    if (!response.ok) throw new Error(`Live-Dienst antwortete mit Status ${response.status}`);
    return await response.json();
  }
  async function departures(stationId, duration = 60) {
    const response = await fetch(`${endpoint}/stops/${encodeURIComponent(stationId)}/departures?duration=${duration}&results=12`);
    if (!response.ok) throw new Error(`Abfahrten konnten nicht geladen werden (${response.status})`);
    return await response.json();
  }
  async function locations(query) {
    const response = await fetch(`${endpoint}/locations?query=${encodeURIComponent(query)}&results=8&stops=true&addresses=false`);
    if (!response.ok) throw new Error(`Suche fehlgeschlagen (${response.status})`);
    return await response.json();
  }
  async function journeys(from, to, departure) {
    const params = new URLSearchParams({ from: String(from), to: String(to), results: '6', departure: departure || new Date().toISOString() });
    const response = await fetch(`${endpoint}/journeys?${params}`);
    if (!response.ok) throw new Error(`Verbindungen konnten nicht geladen werden (${response.status})`);
    return await response.json();
  }
  window.TrackAPI = { vehicles, departures, locations, journeys };
})();
