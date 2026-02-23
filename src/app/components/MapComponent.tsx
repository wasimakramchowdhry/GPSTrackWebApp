import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Polyline,
  Circle,
  useMap,
  ZoomControl,
  Popup,
  MapContainerProps,
} from "react-leaflet";
import { Map as LeafletMap } from "leaflet";
import L from "leaflet";
import {
  LocationRecord,
  MapViewType,
  VehicleType,
} from "../../types";
import { getVehicleIcon } from "../../utils/vehicles";
import { motion } from "motion/react";
import {
  Crosshair,
  Plus,
  Minus,
  Navigation2,
  Layers,
} from "lucide-react";

interface MapComponentProps {
  currentLocation: LocationRecord | null;
  route: LocationRecord[];
  vehicleType: VehicleType;
  mapView: MapViewType;
  autoCenter: boolean;
  className?: string;
}

// Component to handle smooth auto-centering and zoom
function MapController({
  location,
  autoCenter,
}: {
  location: LocationRecord | null;
  autoCenter: boolean;
}) {
  const map = useMap();
  const prevLocationRef = useRef<LocationRecord | null>(null);

  useEffect(() => {
    if (autoCenter && location) {
      const prevLocation = prevLocationRef.current;

      // Smooth pan to new location
      if (prevLocation) {
        // Calculate if significant movement occurred
        const distance = Math.sqrt(
          Math.pow(location.lat - prevLocation.lat, 2) +
            Math.pow(location.lng - prevLocation.lng, 2),
        );

        // Only pan if moved more than ~10 meters (0.0001 degrees)
        if (distance > 0.0001) {
          map.panTo([location.lat, location.lng], {
            animate: true,
            duration: 0.5,
            easeLinearity: 0.25,
          });
        }
      } else {
        // First location - jump to position with good zoom
        map.setView([location.lat, location.lng], 18, {
          animate: true,
        });
      }

      prevLocationRef.current = location;
    }
  }, [location, autoCenter, map]);

  return null;
}

// Custom Map Controls
function CustomControls({
  onRecenter,
  onZoomIn,
  onZoomOut,
  hasLocation,
}: {
  onRecenter: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  hasLocation: boolean;
}) {
  return (
    <div className="absolute right-4 top-4 z-[1000] flex flex-col gap-2">
      {/* Zoom In */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onZoomIn}
        className="bg-white/90 backdrop-blur-md p-3 rounded-lg shadow-lg hover:bg-white transition-all border border-gray-200"
        title="Zoom In"
      >
        <Plus className="w-5 h-5 text-gray-700" />
      </motion.button>

      {/* Zoom Out */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={onZoomOut}
        className="bg-white/90 backdrop-blur-md p-3 rounded-lg shadow-lg hover:bg-white transition-all border border-gray-200"
        title="Zoom Out"
      >
        <Minus className="w-5 h-5 text-gray-700" />
      </motion.button>

      {/* Recenter */}
      {hasLocation && (
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={onRecenter}
          className="bg-blue-500 backdrop-blur-md p-3 rounded-lg shadow-lg hover:bg-blue-600 transition-all mt-2"
          title="Center on Location"
        >
          <Crosshair className="w-5 h-5 text-white" />
        </motion.button>
      )}
    </div>
  );
}

export function MapComponent({
  currentLocation,
  route,
  vehicleType,
  mapView,
  autoCenter,
  className = "",
}: MapComponentProps) {
  const mapRef = useRef<LeafletMap | null>(null);
  const defaultCenter: [number, number] = [28.6139, 77.209]; // Default: Delhi, India
  const defaultZoom = 13;

  const center: [number, number] = currentLocation
    ? [currentLocation.lat, currentLocation.lng]
    : defaultCenter;

  // Create custom vehicle icon with better styling
  const createVehicleIcon = () => {
    const icon = getVehicleIcon(vehicleType);
    const html = `
      <div style="
        position: relative;
        width: 48px;
        height: 48px;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: radial-gradient(circle, rgba(59, 130, 246, 0.3) 0%, transparent 70%);
          border-radius: 50%;
          animation: pulse 2s ease-in-out infinite;
        "></div>
        <div style="
          font-size: 36px;
          line-height: 1;
          text-align: center;
          filter: drop-shadow(0px 4px 8px rgba(0,0,0,0.4));
          transform: translateY(-4px);
          z-index: 10;
        ">
          ${icon}
        </div>
        <style>
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 0.3; }
            50% { transform: scale(1.2); opacity: 0.6; }
          }
        </style>
      </div>
    `;

    return L.divIcon({
      html,
      className: "custom-vehicle-marker",
      iconSize: [48, 48],
      iconAnchor: [24, 24],
    });
  };

  // High-quality tile layers
  const getTileLayer = () => {
    if (mapView === "satellite") {
      return {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        attribution:
          "&copy; Esri, Maxar, Earthstar Geographics",
        maxZoom: 19,
      };
    }

    // Use CartoDB Positron for clean, Google Maps-like roads
    return {
      url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 20,
      subdomains: ["a", "b", "c", "d"],
    };
  };

  const tileLayer = getTileLayer();

  // Create path from route with smooth interpolation
  const path: [number, number][] = route.map((r) => [
    r.lat,
    r.lng,
  ]);

  // Handle map controls
  const handleRecenter = () => {
    if (mapRef.current && currentLocation) {
      mapRef.current.setView(
        [currentLocation.lat, currentLocation.lng],
        18,
        {
          animate: true,
          duration: 0.5,
        },
      );
    }
  };

  const handleZoomIn = () => {
    if (mapRef.current) {
      mapRef.current.zoomIn();
    }
  };

  const handleZoomOut = () => {
    if (mapRef.current) {
      mapRef.current.zoomOut();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <MapContainer
        center={center}
        zoom={defaultZoom}
        // className="w-full h-full rounded-xl overflow-hidden"
        zoomControl={false}
        ref={mapRef}
        maxZoom={20}
        minZoom={3}
        attributionControl={true}
        style={{
          background: "#e5e7eb",
          height: "500px",
          width: "100%",
        }}
      >
        {/* High-quality tile layer */}
        <TileLayer
          url={tileLayer.url}
          attribution={tileLayer.attribution}
          maxZoom={tileLayer.maxZoom}
          //subdomains={tileLayer.subdomains}
        />

        {/* Accuracy circle - shows GPS precision */}
        {currentLocation && currentLocation.accuracy && (
          <Circle
            center={[currentLocation.lat, currentLocation.lng]}
            radius={currentLocation.accuracy}
            pathOptions={{
              color: "#3b82f6",
              fillColor: "#3b82f6",
              fillOpacity: 0.1,
              weight: 2,
              opacity: 0.4,
            }}
          />
        )}

        {/* Route polyline with gradient effect */}
        {path.length > 1 && (
          <>
            {/* Shadow/glow effect */}
            <Polyline
              positions={path}
              pathOptions={{
                color: "#1e40af",
                weight: 8,
                opacity: 0.2,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
            {/* Main route line */}
            <Polyline
              positions={path}
              pathOptions={{
                color: "#3b82f6",
                weight: 5,
                opacity: 0.9,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </>
        )}

        {/* Start point marker */}
        {path.length > 0 && (
          <Circle
            center={path[0]}
            radius={3}
            pathOptions={{
              color: "#10b981",
              fillColor: "#10b981",
              fillOpacity: 1,
              weight: 3,
            }}
          >
            <Popup>
              <div className="text-sm font-medium">
                Start Point
              </div>
            </Popup>
          </Circle>
        )}

        {/* Current location marker with popup */}
        {currentLocation && (
          <Marker
            position={[
              currentLocation.lat,
              currentLocation.lng,
            ]}
            icon={createVehicleIcon()}
          >
            <Popup>
              <div className="text-sm space-y-1 min-w-[200px]">
                <div className="font-bold text-blue-600 mb-2">
                  Current Location
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Latitude:
                  </span>
                  <span className="font-mono">
                    {currentLocation.lat.toFixed(6)}°
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Longitude:
                  </span>
                  <span className="font-mono">
                    {currentLocation.lng.toFixed(6)}°
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    Accuracy:
                  </span>
                  <span className="font-mono">
                    ±{currentLocation.accuracy.toFixed(1)}m
                  </span>
                </div>
                {currentLocation.speed !== null &&
                  currentLocation.speed > 0 && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        Speed:
                      </span>
                      <span className="font-mono">
                        {(currentLocation.speed * 3.6).toFixed(
                          1,
                        )}{" "}
                        km/h
                      </span>
                    </div>
                  )}
              </div>
            </Popup>
          </Marker>
        )}

        {/* Smooth auto-center controller */}
        <MapController
          location={currentLocation}
          autoCenter={autoCenter}
        />
      </MapContainer>

      {/* Custom controls overlay */}
      <CustomControls
        onRecenter={handleRecenter}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        hasLocation={currentLocation !== null}
      />

      {/* GPS accuracy indicator */}
      {currentLocation && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white/90 backdrop-blur-md px-4 py-2 rounded-lg shadow-lg border border-gray-200">
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                currentLocation.accuracy < 10
                  ? "bg-green-500"
                  : currentLocation.accuracy < 30
                    ? "bg-yellow-500"
                    : "bg-red-500"
              } animate-pulse`}
            />
            <span className="text-sm font-medium text-gray-700">
              Accuracy: ±{currentLocation.accuracy.toFixed(1)}m
            </span>
          </div>
        </div>
      )}
    </div>
  );
}