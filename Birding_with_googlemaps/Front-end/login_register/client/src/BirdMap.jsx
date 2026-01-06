import React, { useEffect, useState } from 'react';
import axios from 'axios';

const BirdMap = () => {
  const [birds, setBirds] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:3004/api/birds')
      .then(response => {
        setBirds(response.data);
      })
      .catch(error => {
        console.error('Error fetching bird data:', error);
      });
  }, []);

  useEffect(() => {
    const map = new google.maps.Map(document.getElementById("map"), {
      zoom: 12,
      center: { lat: 52.6369, lng: -1.1398 }, 
    });

    birds.forEach(bird => {
      if (bird && bird.bird && bird.location) {
        const marker = new google.maps.Marker({
          position: bird.location.coordinates,
          map: map,
          title: bird.bird.name,
        });

        const infowindow = new google.maps.InfoWindow({
          content: `
            <div style="
              display: flex;
              border: 1px solid #fff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            ">
              <div style="
                background-color: #f57c00;
                color: white;
                padding: 10px;
                display: flex;
                flex-direction: column;
                justify-content: center;
              ">
                <h3 style="margin: 0; font-size: 1.5em; font-weight: bold;">${bird.bird.name}</h3>
                <p style="margin: 0;">${bird.bird.description}</p>
                <p style="margin: 0; font-weight: bold;">Species: ${bird.bird.species}</p>
                <p style="margin: 0; font-weight: bold;">Scientific Name: ${bird.bird.scientificName}</p>
                <p style="margin: 0; font-weight: bold;">Rarity: ${bird.bird.rarity}</p>
                <p style="margin: 0; font-weight: bold;">Location: ${bird.location.city}, ${bird.location.postcode}</p>
              </div>
            </div>
          `,
        });

        marker.addListener('click', () => {
          infowindow.open(map, marker);
        });
      }
    });
  }, [birds]);

  return <div id="map" style={{ height: '100vh', width: '100%' }}></div>;
};

export default BirdMap;
