import React, { useEffect, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet-draw";
import { Search, MapPin, Layers, Map as MapIcon, Loader2, Info, Maximize2, Minimize2 } from "lucide-react";
import { calculateSphericalArea } from "../lib/polygonUtils";
import { useLanguage } from "../context/LanguageContext";

interface SolarMapProps {
  onPolygonDrawn: (
    areaSqFt: number,
    lat: number,
    lon: number,
    coordinates: { lat: number; lng: number }[] | null,
    method?: "traced" | "manual"
  ) => void;
  onPolygonCleared: () => void;
  initialLat?: number;
  initialLon?: number;
  isExpanded: boolean;
  setIsExpanded: (expanded: boolean) => void;
}

export default function SolarMap({
  onPolygonDrawn,
  onPolygonCleared,
  initialLat = 19.0760, // Mumbai default
  initialLon = 72.8777,
  isExpanded,
  setIsExpanded
}: SolarMapProps) {
  const { t } = useLanguage();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const drawnItemsRef = useRef<L.FeatureGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const drawControlRef = useRef<any>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  
  // Map settings
  const [mapType, setMapType] = useState<"satellite" | "streets">("satellite");
  const [hasDrawn, setHasDrawn] = useState(false);
  const [computedArea, setComputedArea] = useState<number | null>(null);

  // New States for manual mode, zoom level, and map center tracking
  const [activeTab, setActiveTab] = useState<"traced" | "manual">("traced");
  const [manualArea, setManualArea] = useState("");
  const [areaUnit, setAreaUnit] = useState<"sqft" | "sqm">("sqft");
  const [currentZoom, setCurrentZoom] = useState(18);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: initialLat,
    lng: initialLon
  });

  // Tile layer URLs
  const satelliteUrl = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
  const satelliteAttr = "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics";
  
  const streetsUrl = "https://{s}.tile.openstreetmap.org/{z}/{y}/{x}.png";
  const streetsAttr = "&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors";

  // Handle marker icons bundle breakage in leaflet
  useEffect(() => {
    if (typeof window !== "undefined" && L) {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    }
  }, []);

  // Invalidate map size when the map is expanded/collapsed
  useEffect(() => {
    if (mapRef.current) {
      const timer = setTimeout(() => {
        mapRef.current?.invalidateSize();
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [isExpanded]);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create Leaflet Map centered on default location
    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLon],
      zoom: 18,
      maxZoom: 22,
      zoomControl: false
    });
    mapRef.current = map;

    // Add Base Tile Layer
    const tileLayer = L.tileLayer(mapType === "satellite" ? satelliteUrl : streetsUrl, {
      attribution: mapType === "satellite" ? satelliteAttr : streetsAttr,
      maxZoom: 22,
      maxNativeZoom: mapType === "satellite" ? 17 : 19
    }).addTo(map);
    tileLayerRef.current = tileLayer;

    // Track zoom and center coordinates
    setCurrentZoom(map.getZoom());
    const initialCenter = map.getCenter();
    setMapCenter({ lat: initialCenter.lat, lng: initialCenter.lng });

    map.on("zoomend", () => {
      setCurrentZoom(map.getZoom());
    });

    map.on("moveend", () => {
      const c = map.getCenter();
      setMapCenter({ lat: c.lat, lng: c.lng });
    });

    // FeatureGroup to store editable shapes
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
    drawnItemsRef.current = drawnItems;

    // Setup Leaflet Draw control
    const DrawControl = (L.Control as any).Draw;
    const drawControl = new DrawControl({
      position: "topleft",
      edit: {
        featureGroup: drawnItems,
        remove: true
      },
      draw: {
        polygon: {
          allowIntersection: false,
          showArea: true,
          metric: true,
          shapeOptions: {
            color: "#408a71",      // Soft sage primary green
            fillColor: "#285a48",  // Subtle forest green
            fillOpacity: 0.35,
            weight: 3
          }
        },
        polyline: false,
        circle: false,
        rectangle: false,
        marker: false,
        circlemarker: false
      }
    });
    map.addControl(drawControl);
    drawControlRef.current = drawControl;

    // Listener for polygon creation
    const DrawEvent = (L as any).Draw.Event;
    map.on(DrawEvent.CREATED, (event: any) => {
      const layer = event.layer;
      drawnItems.clearLayers();
      drawnItems.addLayer(layer);
      
      const latlngsRaw = layer.getLatLngs();
      const latlngs = Array.isArray(latlngsRaw[0]) ? latlngsRaw[0] : latlngsRaw;
      
      // Compute Area
      const areaM2 = calculateSphericalArea(latlngs);
      const areaSqFt = areaM2 * 10.7639;

      // Find centroid
      let sumLat = 0;
      let sumLng = 0;
      latlngs.forEach((pt: any) => {
        sumLat += pt.lat;
        sumLng += pt.lng;
      });
      const centroidLat = sumLat / latlngs.length;
      const centroidLng = sumLng / latlngs.length;

      setHasDrawn(true);
      setComputedArea(areaSqFt);
      onPolygonDrawn(areaSqFt, centroidLat, centroidLng, latlngs);
    });

    // Listener for edits
    map.on(DrawEvent.EDITED, (event: any) => {
      const layers = event.layers;
      layers.eachLayer((layer: any) => {
        const latlngsRaw = layer.getLatLngs();
        const latlngs = Array.isArray(latlngsRaw[0]) ? latlngsRaw[0] : latlngsRaw;
        
        const areaM2 = calculateSphericalArea(latlngs);
        const areaSqFt = areaM2 * 10.7639;

        let sumLat = 0;
        let sumLng = 0;
        latlngs.forEach((pt: any) => {
          sumLat += pt.lat;
          sumLng += pt.lng;
        });
        const centroidLat = sumLat / latlngs.length;
        const centroidLng = sumLng / latlngs.length;

        setComputedArea(areaSqFt);
        onPolygonDrawn(areaSqFt, centroidLat, centroidLng, latlngs);
      });
    });

    // Listener for deletions
    map.on(DrawEvent.DELETED, () => {
      setHasDrawn(false);
      setComputedArea(null);
      onPolygonCleared();
    });

    setTimeout(() => {
      map.invalidateSize();
    }, 400);

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Synchronize Leaflet Draw Control visibility based on active input tab
  useEffect(() => {
    if (!mapRef.current || !drawControlRef.current) return;
    if (activeTab === "manual") {
      try {
        mapRef.current.removeControl(drawControlRef.current);
      } catch (e) {}
    } else {
      try {
        mapRef.current.removeControl(drawControlRef.current);
      } catch (e) {}
      try {
        mapRef.current.addControl(drawControlRef.current);
      } catch (e) {}
    }
  }, [activeTab]);

  const handleTabChange = (tab: "traced" | "manual") => {
    onPolygonCleared();
    setActiveTab(tab);
    
    if (drawnItemsRef.current) {
      drawnItemsRef.current.clearLayers();
    }
    setHasDrawn(false);
    setComputedArea(null);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(manualArea);
    if (isNaN(parsed) || parsed <= 0) return;

    let areaSqFt = parsed;
    if (areaUnit === "sqm") {
      areaSqFt = parsed * 10.7639;
    }

    setHasDrawn(true);
    setComputedArea(areaSqFt);
    onPolygonDrawn(areaSqFt, mapCenter.lat, mapCenter.lng, null, "manual");
  };

  // Handle Map Type change
  const toggleMapType = () => {
    const nextType = mapType === "satellite" ? "streets" : "satellite";
    setMapType(nextType);
    
    if (tileLayerRef.current && mapRef.current) {
      mapRef.current.removeLayer(tileLayerRef.current);
      
      const newLayer = L.tileLayer(nextType === "satellite" ? satelliteUrl : streetsUrl, {
        attribution: nextType === "satellite" ? satelliteAttr : streetsAttr,
        maxZoom: 22,
        maxNativeZoom: nextType === "satellite" ? 17 : 19
      }).addTo(mapRef.current);
      
      tileLayerRef.current = newLayer;
    }
  };

  // Perform geocoding search with Nominatim OSM
  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchError(null);
    setSuggestions([]);

    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=in&format=json&limit=5&addressdetails=1`,
        {
          headers: {
            "Accept-Language": "en"
          }
        }
      );

      if (!response.ok) {
        throw new Error("Geocoding service error");
      }

      const results = await response.json();
      if (results && results.length > 0) {
        setSuggestions(results);
      } else {
        setSearchError(t("no_results_found"));
      }
    } catch (err) {
      console.error("Geocoding error:", err);
      setSearchError(t("search_failed"));
    } finally {
      setIsSearching(false);
    }
  };

  // Centering map when suggestion clicked
  const selectSuggestion = (item: any) => {
    const lat = parseFloat(item.lat);
    const lon = parseFloat(item.lon);
    
    setMapCenter({ lat, lng: lon });
    setSearchQuery(item.display_name);
    setSuggestions([]);

    if (mapRef.current) {
      mapRef.current.flyTo([lat, lon], 19, {
        duration: 1.5
      });

      if (drawnItemsRef.current) {
        drawnItemsRef.current.clearLayers();
      }
      setHasDrawn(false);
      setComputedArea(null);
      onPolygonCleared();

      const tempMarker = L.marker([lat, lon], {
        title: "Selected Location"
      })
      .addTo(mapRef.current)
      .bindPopup(`<div class="font-sans text-xs text-emerald-200"><b>${t("target_site_selected")}</b><br>${item.display_name.substring(0, 45)}...</div>`)
      .openPopup();

      setTimeout(() => {
        if (mapRef.current && tempMarker) {
          mapRef.current.removeLayer(tempMarker);
        }
      }, 7000);
    }
  };

  return (
    <div 
      id="solar_map_container" 
      className={`${
        isExpanded 
          ? "fixed inset-0 z-[2000] w-screen h-screen bg-[#091413] flex flex-col shadow-2xl" 
          : "flex flex-col h-full bg-[#091413] border border-emerald-600 rounded-2xl overflow-hidden shadow-sm relative animate-fade-in"
      }`}
    >
      
      {/* Header Bar of the Map Card */}
      <div id="map_card_title_bar" className="bg-[#091413] text-emerald-200 px-5 py-3.5 flex items-center justify-between border-b border-emerald-600 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-6 w-6 rounded bg-emerald-900/50 flex items-center justify-center">
            <MapIcon className="h-3.5 w-3.5 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xs sm:text-sm text-emerald-200 tracking-tight leading-none">
              {isExpanded ? t("map_fullscreen_title") : t("map_title")}
            </h3>
          </div>
        </div>
        
        <button
          id="map_expand_toggle_btn_header"
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-all cursor-pointer border border-emerald-600 bg-emerald-900 hover:bg-emerald-800 text-emerald-250"
        >
          {isExpanded ? (
            <>
              <span>{t("collapse_map")}</span>
              <Minimize2 className="h-3.5 w-3.5 text-emerald-400" />
            </>
          ) : (
            <>
              <span>{t("expand_map")}</span>
              <Maximize2 className="h-3.5 w-3.5 text-emerald-400" />
            </>
          )}
        </button>
      </div>

      {/* Input Method Toggle Tabs */}
      <div id="map_input_method_tabs" className="bg-emerald-950/45 border-b border-emerald-600/50 px-5 py-2.5 flex items-center justify-between shrink-0">
        <div className="flex gap-1.5 bg-emerald-950 p-1 rounded-xl">
          <button
            id="tab_trace_on_map"
            type="button"
            onClick={() => handleTabChange("traced")}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer font-display ${
              activeTab === "traced"
                ? "bg-emerald-650 text-emerald-200 shadow-sm"
                : "text-emerald-350 hover:text-emerald-200 hover:bg-emerald-900/40"
            }`}
          >
            🛰️ {t("tab_trace")}
          </button>
          <button
            id="tab_enter_manually"
            type="button"
            onClick={() => handleTabChange("manual")}
            className={`px-4 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer font-display ${
              activeTab === "manual"
                ? "bg-emerald-650 text-emerald-200 shadow-sm"
                : "text-emerald-350 hover:text-emerald-200 hover:bg-emerald-900/40"
            }`}
          >
            📐 {t("tab_manual")}
          </button>
        </div>

        {mapType === "satellite" && currentZoom > 17 && (
          <div className="hidden sm:flex items-center gap-1.5 text-[9px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-600/50 px-2.5 py-1 rounded-lg font-mono">
            <Info className="h-3 w-3 text-emerald-400" />
            <span>{t("upscaled_zoom")}</span>
          </div>
        )}
      </div>

      {/* Map Interactive Body */}
      <div className="flex flex-col flex-grow relative bg-[#091413]">
        
        {/* Absolute Header Overlay Search Bar */}
        <div id="map_search_header" className="absolute top-4 left-4 right-4 z-[1000] flex flex-col gap-1 pointer-events-auto">
          <form onSubmit={handleSearch} className="flex shadow-md rounded-xl overflow-hidden border border-emerald-600">
            <div className="relative flex-grow bg-emerald-900">
              <input
                id="map_address_input"
                type="text"
                className="w-full pl-11 pr-4 py-3 bg-emerald-900 text-emerald-100 font-sans text-sm focus:outline-none placeholder-emerald-400/40"
                placeholder={t("search_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-4 top-3.5 h-4 w-4 text-emerald-400/60" />
            </div>
            <button
              id="map_search_button"
              type="submit"
              disabled={isSearching}
              className="px-6 bg-emerald-400 hover:bg-emerald-350 active:bg-emerald-500 text-[#091413] font-display font-bold text-sm flex items-center gap-2 transition-colors disabled:opacity-75 cursor-pointer"
            >
              {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : t("find_roof")}
            </button>
          </form>

          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && (
            <div id="search_suggestions_dropdown" className="bg-[#091413] border border-emerald-600 rounded-xl shadow-xl max-h-60 overflow-y-auto pointer-events-auto mt-1 animate-fade-in">
              {suggestions.map((item, idx) => (
                <button
                  id={`suggestion_item_${idx}`}
                  key={idx}
                  type="button"
                  onClick={() => selectSuggestion(item)}
                  className="w-full text-left px-4 py-3 hover:bg-emerald-950/40 border-b border-emerald-600/50 last:border-0 flex gap-2 items-start transition-colors"
                >
                  <MapPin className="h-4 w-4 text-emerald-400 mt-1 shrink-0" />
                  <span className="font-sans text-xs text-emerald-200 leading-tight line-clamp-2">
                    {item.display_name}
                  </span>
                </button>
              ))}
            </div>
          )}

          {searchError && (
            <div id="search_error_badge" className="bg-amber-950/50 text-amber-300 text-xs px-4 py-2 border border-amber-900/30 rounded-xl flex items-center gap-2 mt-1 shadow-md">
              <Info className="h-4 w-4 shrink-0" />
              <span>{searchError}</span>
            </div>
          )}
        </div>

        {/* Manual Roof Area Form Overlay */}
        {activeTab === "manual" && (
          <div id="manual_area_form_overlay" className="absolute top-[84px] left-4 z-[1000] bg-emerald-800/95 backdrop-blur-sm border border-emerald-600 p-4.5 rounded-2xl shadow-xl w-[290px] sm:w-[330px] pointer-events-auto">
            <h4 className="font-display font-bold text-white uppercase tracking-wider mb-2.5">
              📐 {t("manual_area_heading")}
            </h4>
            
            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div>
                <label className="block text-[9px] font-bold text-emerald-350/70 uppercase mb-1 font-display">
                  {t("usable_area_label")}
                </label>
                <div className="flex rounded-xl overflow-hidden border border-emerald-600 bg-emerald-950">
                  <input
                    id="manual_area_input_field"
                    type="number"
                    min="1"
                    max="1000000"
                    step="any"
                    required
                    placeholder={areaUnit === "sqft" ? "e.g., 500" : "e.g., 46"}
                    value={manualArea}
                    onChange={(e) => setManualArea(e.target.value)}
                    className="w-full px-3 py-2 bg-emerald-950 text-emerald-100 font-mono text-sm focus:outline-none"
                  />
                  <button
                    id="manual_area_unit_toggle"
                    type="button"
                    onClick={() => {
                      const prevUnit = areaUnit;
                      const nextUnit = prevUnit === "sqft" ? "sqm" : "sqft";
                      setAreaUnit(nextUnit);
                      const val = parseFloat(manualArea);
                      if (!isNaN(val) && val > 0) {
                        if (nextUnit === "sqft") {
                          setManualArea(Math.round(val * 10.7639).toString());
                        } else {
                          setManualArea(Math.round(val / 10.7639).toString());
                        }
                      }
                    }}
                    className="px-3 bg-emerald-950/65 hover:bg-emerald-900/65 text-emerald-300 border-l border-emerald-600 select-none cursor-pointer transition-colors shrink-0 font-mono text-xs font-bold"
                  >
                    {areaUnit === "sqft" ? t("unit_sqft") : t("unit_sqm")}
                  </button>
                </div>
              </div>

              <button
                id="manual_area_submit_btn"
                type="submit"
                className="w-full py-2.5 px-4 bg-emerald-450 hover:bg-emerald-350 text-[#091413] font-display font-bold text-xs rounded-xl transition-all hover:scale-[1.01] active:scale-95 cursor-pointer"
              >
                {t("set_usable_area")}
              </button>
            </form>

            <p className="font-sans text-[10px] text-emerald-300/60 leading-normal mt-3">
              💡 {t("manual_tip")}
            </p>
          </div>
        )}

        {/* Main Map Container Canvas */}
        <div 
          id="leaflet_map_canvas" 
          ref={mapContainerRef} 
          className="w-full flex-grow relative" 
          style={{ minHeight: "440px" }}
        />
      </div>

    </div>
  );
}
