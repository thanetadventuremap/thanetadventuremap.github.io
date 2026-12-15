/* Basemap switcher for the Thanet Adventure Map: Terrain (OpenTopoMap) and Aerial (Esri). Neither needs an API key.
   Used by index.html and admin.html. Call addBasemaps(map, options). */
(function () {
  'use strict';
  var KEY = 'thanetMapBasemap';
  var DEFS = {
    terrain: {
      label: 'Terrain',
      layers: function () {
        return [L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
          maxZoom: 19, maxNativeZoom: 17,
          attribution: 'Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Style &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)'
        })];
      }
    },
    aerial: {
      label: 'Aerial',
      layers: function () {
        return [
          L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19,
            attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics and the GIS User Community'
          }),
          L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
            maxZoom: 19, attribution: 'Labels &copy; Esri'
          })
        ];
      }
    }
  };

  window.addBasemaps = function (map, opts) {
    opts = opts || {};
    var current = null, active = [];
    var saved = null;
    try { saved = localStorage.getItem(KEY); } catch (e) {}
    var start = DEFS[opts.start] ? opts.start : (DEFS[saved] ? saved : 'terrain');

    function use(key) {
      if (!DEFS[key] || key === current) return;
      active.forEach(function (l) { map.removeLayer(l); });
      active = DEFS[key].layers();
      active.forEach(function (l) { l.addTo(map); l.bringToBack && l.bringToBack(); });
      // keep the labels layer above the imagery
      if (active.length > 1) active[active.length - 1].bringToFront();
      current = key;
      if (opts.remember !== false) { try { localStorage.setItem(KEY, key); } catch (e) {} }
      if (btns) Object.keys(btns).forEach(function (k) { btns[k].setAttribute('aria-pressed', String(k === key)); });
    }

    var btns = null;
    var Ctl = L.Control.extend({
      options: { position: opts.position || 'topright' },
      onAdd: function () {
        var box = L.DomUtil.create('div', 'basemap-switch');
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Map style');
        btns = {};
        Object.keys(DEFS).forEach(function (k) {
          var b = L.DomUtil.create('button', '', box);
          b.type = 'button';
          b.textContent = DEFS[k].label;
          b.setAttribute('aria-pressed', 'false');
          L.DomEvent.on(b, 'click', function (e) { L.DomEvent.stop(e); use(k); });
          btns[k] = b;
        });
        L.DomEvent.disableClickPropagation(box);
        return box;
      }
    });
    new Ctl().addTo(map);

    // styles injected once
    if (!document.getElementById('basemap-switch-css')) {
      var st = document.createElement('style');
      st.id = 'basemap-switch-css';
      st.textContent =
        '.basemap-switch{display:flex;background:#fff;border:2px solid #13213B;border-radius:10px;overflow:hidden;box-shadow:0 2px 8px rgba(19,33,59,.25)}' +
        '.basemap-switch button{border:0;background:#fff;color:#13213B;font:800 13px/1 "Bricolage Grotesque",system-ui,sans-serif;padding:9px 11px;min-height:36px;cursor:pointer}' +
        '.basemap-switch button+button{border-left:1px solid #E3DCCD}' +
        '.basemap-switch button[aria-pressed="true"]{background:#13213B;color:#FBF4E4}';
      document.head.appendChild(st);
    }
    use(start);
    return { use: use, current: function () { return current; } };
  };
})();
