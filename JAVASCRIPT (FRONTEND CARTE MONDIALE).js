// HTML: <div id="map" style="width:100%; height:600px;"></div>

import L from "leaflet";
import 'leaflet-animated-marker';

const map = L.map('map').setView([20, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Drapeaux ou marqueurs
const markers = {};

const ws = new WebSocket("ws://localhost:6789");

ws.onmessage = function(event) {
    const logs = JSON.parse(event.data);
    
    logs.forEach(l => {
        const key = l.user + "_" + l.ip;
        
        if (!markers[key]) {
            const marker = L.circleMarker([getLat(l.city), getLng(l.city)], {
                radius: 8,
                color: 'red'
            }).addTo(map);
            marker.bindPopup(`${l.user} | ${l.ip} | ${l.country} | ${l.action}`);
            markers[key] = marker;
        } else {
            markers[key].setLatLng([getLat(l.city), getLng(l.city)]);
        }
    });
};

// Simuler la conversion ville → latitude/longitude (API GeoIP)
function getLat(city) { return Math.random()*140-70; } // stub
function getLng(city) { return Math.random()*360-180; } // stub

// Animation ligne attaquant → cible
function animateAttack(source, target) {
    const latlngs = [source, target];
    const polyline = L.polyline(latlngs, {color: 'red', weight:2}).addTo(map);
    setTimeout(()=>map.removeLayer(polyline), 5000);
}