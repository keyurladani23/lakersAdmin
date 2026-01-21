import { useState, useEffect, useCallback } from 'react';
import { Marker, GoogleMap, useJsApiLoader } from '@react-google-maps/api';

const apiKey = '';
const containerStyle = {
  width: '100%',
  height: '300px',
};

interface GoogleMapDataProps {
  onLocationChange: (location: { lat: number; lng: number; address: string }) => void;
}

const GoogleMapData = ({ onLocationChange }: GoogleMapDataProps) => {
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: apiKey,
  });

  const geocodeLatLng = useCallback((latitude: number, longitude: number) => {
    onLocationChange({ lat: latitude, lng: longitude, address: '' });
    // const latlng = `${latitude},${longitude}`;
    // fetch(`https://maps.googleapis.com/maps/api/geocode/json?latlng=${latlng}&key=${apiKey}`)
    //   .then((response) => response.json())
    //   .then((result) => {
    //     if (result?.results?.length) {
    //       const fetchedAddress = result.results[0].formatted_address;
    //       onLocationChange({ lat: latitude, lng: longitude, address: fetchedAddress });
    //     } else {
    //       console.error('No address found');
    //     }
    //   })
    //   .catch((error) => console.error('Geocode error:', error));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((position: GeolocationPosition) => {
      const { latitude } = position.coords;
      const { longitude } = position.coords;
      setLat(latitude);
      setLng(longitude);
      geocodeLatLng(latitude, longitude);
    });
  }, [geocodeLatLng]);

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const clickedLat = e.latLng.lat();
      const clickedLng = e.latLng.lng();
      setLat(clickedLat);
      setLng(clickedLng);
      geocodeLatLng(clickedLat, clickedLng);
    }
  };

  if (!isLoaded) return <div>Loading Map...</div>;
  if (lat === null || lng === null) return <div>Getting Location...</div>;

  const center = { lat, lng };

  return (
    <div>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={center}
        zoom={15}
        onClick={handleMapClick}
      >
        <Marker position={center} />
      </GoogleMap>
    </div>
  );
};
export default GoogleMapData;
