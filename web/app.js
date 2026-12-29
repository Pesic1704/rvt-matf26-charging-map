// The page doesn't know where the API is: it comes from the address, ?api=http://...
const API_URL = new URLSearchParams(location.search).get("api");
const SERBIA_CENTER = [44.0165, 21.0059];

const status = document.querySelector("#status");

// The map of Serbia, with OpenStreetMap tiles. The markers go into one group, so they are easy to clear.
const map = L.map("map").setView(SERBIA_CENTER, 7);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);
const markers = L.layerGroup().addTo(map);

const popupFor = (c) => {
  const box = document.createElement("div");
  const verified = c.isRecentlyVerified == null ? null : c.isRecentlyVerified ? "da" : "ne";
  const rows = [
    ["Naziv", c.title], ["Adresa", c.addressLine1], ["Grad", c.townRaw || c.town],
    ["Poštanski broj", c.postcode], ["Broj priključaka", c.numberOfPoints],
    ["Verifikovan", verified], ["ID", c.chargerId],
  ];
  for (const [label, value] of rows) {
    const line = document.createElement("div");
    line.textContent = `${label}: ${value ?? "N/A"}`;
    box.append(line);
  }
  return box;
};

const colorFor = (c) =>
  c.isRecentlyVerified == null ? "gray" : c.isRecentlyVerified ? "green" : "orange";

const legend = L.control({ position: "bottomright" });
legend.onAdd = () => {
  const box = L.DomUtil.create("div");
  box.style.cssText = "background:white;color:black;padding:8px;border-radius:4px";
  box.innerHTML = [["green", "Verifikovan"], ["orange", "Nije verifikovan"], ["gray", "Nepoznato"]]
    .map(([color, text]) => `<div><span style="color:${color}">●</span> ${text}</div>`)
    .join("");
  return box;
};
legend.addTo(map);

const showChargers = (data) => {
  markers.clearLayers();
  for (const c of data.chargers) {
      L.circleMarker([c.latitude, c.longitude], { radius: 8, color: colorFor(c), fillOpacity: 0.8 })
      .bindPopup(popupFor(c)).addTo(markers);
  }
  if (data.count > 0) {
    map.fitBounds(data.chargers.map((c) => [c.latitude, c.longitude]), { maxZoom: 14 });
  }
  status.textContent = `Prikazano ${data.count} punjača`;
};

const loadChargers = async (town) => {
  const response = await fetch(`${API_URL}/chargers?town=${encodeURIComponent(town)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  showChargers(await response.json());
};
document.querySelector("#search").addEventListener("submit", (event) => {
  event.preventDefault();
  loadChargers(document.querySelector("#town").value).catch((error) => {
    status.textContent = `Greška: ${error.message}. Detalji su u konzoli browsera.`;
  });
});

if (!API_URL) {
  status.textContent = "Dodaj ?api=<URL iz npm run url> na kraj adrese stranice.";
}

document.querySelector("#all").addEventListener("click", () => {
  loadChargers("").catch((e) => (status.textContent = `Greška: ${e.message}`));
});