import React, { useRef, useEffect } from 'react';
import { VideoPost } from '../../types';

interface MapViewProps {
  videos: VideoPost[];
  onPreviewVideos: (videos: VideoPost[]) => void;
}

declare global {
  interface Window {
    L: any;
  }
}

const getClockEmoji = (timestamp: number) => {
  const date = new Date(timestamp);
  let h = date.getHours() % 12;
  if (h === 0) h = 12;
  const m = date.getMinutes();
  const isHalf = m >= 30;

  const clocks: Record<string, string> = {
    '1': '🕐', '1.5': '🕜',
    '2': '🕑', '2.5': '🕝',
    '3': '🕒', '3.5': '🕞',
    '4': '🕓', '4.5': '🕟',
    '5': '🕔', '5.5': '🕠',
    '6': '🕕', '6.5': '🕡',
    '7': '🕖', '7.5': '🕢',
    '8': '🕗', '8.5': '🕣',
    '9': '🕘', '9.5': '🕤',
    '10': '🕙', '10.5': '🕥',
    '11': '🕚', '11.5': '🕦',
    '12': '🕛', '12.5': '🕧'
  };

  const key = isHalf ? `${h}.5` : `${h}`;
  return clocks[key] || '🕒';
};

const MapView: React.FC<MapViewProps> = ({ videos, onPreviewVideos }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerClusterGroupRef = useRef<any>(null);

  // Initialize Map
  useEffect(() => {
    if (mapContainerRef.current && !mapInstanceRef.current && window.L) {
      // 1. Create Map
      const map = window.L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false
      }).setView([37.7749, -122.4194], 13); // Default SF

      // 2. Add Dark Tile Layer
      window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '© OpenStreetMap contributors © CARTO',
        subdomains: 'abcd',
        maxZoom: 20
      }).addTo(map);

      // 3. Init MarkerClusterGroup
      // Note: We rely on the CSS imported in index.html for .marker-cluster classes
      const clusterGroup = window.L.markerClusterGroup({
         showCoverageOnHover: false,
         zoomToBoundsOnClick: true,
         spiderfyOnMaxZoom: true,
         removeOutsideVisibleBounds: true,
         animate: true
      });
      
      map.addLayer(clusterGroup);
      markerClusterGroupRef.current = clusterGroup;
      mapInstanceRef.current = map;

      // 4. Locate User
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
          const { latitude, longitude } = position.coords;
          map.setView([latitude, longitude], 13);
          
          const userIcon = window.L.divIcon({
            className: 'custom-user-marker',
            html: '<div class="user-marker-dot"></div>',
            iconSize: [16, 16],
            iconAnchor: [8, 8]
          });

          window.L.marker([latitude, longitude], { icon: userIcon, zIndexOffset: 1000 }).addTo(map);
        });
      }
    }
    
    return () => {
       if (mapInstanceRef.current) {
         mapInstanceRef.current.remove();
         mapInstanceRef.current = null;
       }
    };
  }, []);

  // Update Markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markerClusterGroupRef.current || !window.L) return;

    const clusterGroup = markerClusterGroupRef.current;
    clusterGroup.clearLayers();

    videos.forEach(video => {
      if (!video.coordinates) return;

      const clockEmoji = getClockEmoji(video.timestamp);

      // Create Pulse Icon with Clock
      const pulseIcon = window.L.divIcon({
        className: 'custom-pulse-marker',
        html: `
          <div class="relative w-full h-full flex flex-col items-center justify-center overflow-visible">
            <div class="absolute -top-6 text-xl drop-shadow-md z-20">${clockEmoji}</div>
            <div class="pulse-marker">
                <div class="pulse-ring"></div>
                <div class="pulse-dot"></div>
            </div>
          </div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
      });

      const marker = window.L.marker([video.coordinates.lat, video.coordinates.lng], {
        icon: pulseIcon
      });

      // Handle Click: Open Preview
      marker.on('click', () => {
          onPreviewVideos([video]);
      });

      clusterGroup.addLayer(marker);
    });

  }, [videos, onPreviewVideos]);

  const handleZoom = (delta: number) => {
      if (mapInstanceRef.current) {
          mapInstanceRef.current.setZoom(mapInstanceRef.current.getZoom() + delta);
      }
  };

  return (
    <div className="h-screen w-full relative bg-gray-900">
      <div ref={mapContainerRef} className="w-full h-full z-0" />
      
      {/* UI Overlay */}
      <div className="absolute top-0 left-0 w-full p-4 pt-16 bg-gradient-to-b from-black/80 to-transparent pointer-events-none z-10">
         <h1 className="text-xl font-bold text-white drop-shadow-md">Live Map</h1>
         <p className="text-xs text-gray-400 drop-shadow-md">Tap clusters to explore events</p>
      </div>

       {/* Zoom Controls */}
       <div className="absolute bottom-28 right-4 flex flex-col space-y-2 pointer-events-auto z-10">
          <button 
            onClick={() => handleZoom(1)}
            className="w-10 h-10 bg-gray-800/90 backdrop-blur text-white rounded-full flex items-center justify-center active:bg-gray-700 shadow-lg border border-gray-700"
          >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
          <button 
             onClick={() => handleZoom(-1)}
             className="w-10 h-10 bg-gray-800/90 backdrop-blur text-white rounded-full flex items-center justify-center active:bg-gray-700 shadow-lg border border-gray-700"
          >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          </button>
      </div>
    </div>
  );
};

export default MapView;