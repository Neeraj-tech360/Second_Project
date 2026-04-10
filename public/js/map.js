// Ensure listing and coordinates exist
if (listing && listing.geometry && listing.geometry.coordinates) {
    const coordinates = listing.geometry.coordinates; // GeoJSON is [lng, lat]
    const latLng = [coordinates[1], coordinates[0]];  // Leaflet uses [lat, lng]

    const map = L.map('map').setView(latLng, 12);

    // OpenStreetMap tiles (Free, no token required)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    // Custom Pink Marker to match Airbnb style
    const customIcon = new L.Icon({
      iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
      shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowSize: [41, 41]
    });

    L.marker(latLng, { icon: customIcon }).addTo(map)
        .bindPopup(`<b>${listing.title}</b><br>Exact location provided after booking.`)
        .openPopup();
} else {
    // Fallback if no coordinates exist
    document.getElementById('map').innerHTML = "<p class='text-center mt-5 text-secondary'>Map unavailable for this location.</p>";
}
