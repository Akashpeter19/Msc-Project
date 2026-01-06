import React, { useEffect, useState, useContext } from 'react';
import { Pie, Line, Bar } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, BarElement } from 'chart.js';
import { AuthContext } from './AuthContext';


ChartJS.register(ArcElement, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, BarElement);

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3004/api/birds?username=${user.username}`)
      .then(response => response.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching data:', error);
        setError('Failed to fetch data');
        setLoading(false);
      });
  }, [user.username]); 

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;
  if (!Array.isArray(data) || data.length === 0) return <p>No data available</p>;

 
  const userData = data.filter(item => item.username === user.username);
  const otherData = data.filter(item => item.username !== user.username);


  const rarityCountsUser = {
    rare: userData.filter(d => d.bird.rarity === 'rare').length,
    common: userData.filter(d => d.bird.rarity === 'common').length,
  };

  const rarityCountsOthers = {
    rare: otherData.filter(d => d.bird.rarity === 'rare').length,
    common: otherData.filter(d => d.bird.rarity === 'common').length,
  };

  const pieData = {
    labels: ['User Rare', 'User Common', 'Others Rare', 'Others Common'],
    datasets: [{
      data: [rarityCountsUser.rare, rarityCountsUser.common, rarityCountsOthers.rare, rarityCountsOthers.common],
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
    }]
  };

 
  const lineData = {
    labels: ['1-5', '6-10', '11-15', '16-20', '21-25', '26-31'],
    datasets: [{
      label: 'Sightings by Date Range',
      data: Array(6).fill(0),
      borderColor: '#4BC0C0',
      fill: false,
    }]
  };

  userData.forEach(item => {
    const date = new Date(item.timestamp);
    const day = date.getDate();
    const dateIndex = Math.ceil(day / 5) - 1;
    lineData.datasets[0].data[dateIndex]++;
  });


  const cityCounts = {};
  userData.forEach(item => {
    cityCounts[item.location.city] = (cityCounts[item.location.city] || 0) + 1;
  });

  const barData = {
    labels: Object.keys(cityCounts),
    datasets: [{
      label: 'Sightings by City',
      data: Object.values(cityCounts),
      backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'],
    }]
  };

  return (
    <div className="dashboard container mt-4">
      <h2 className="text-center mb-4">Birdwatching Dashboard</h2>
      <div className="row mb-5">
        <div className="col-12 mb-4">
          <h3>User vs Others - Rarity</h3>
          <div style={{ width: '100%', height: '500px' }}>
            <Pie data={pieData} />
          </div>
        </div>
        <div className="col-12 mb-4">
          <h3>Sightings Trend Over Time</h3>
          <div style={{ width: '100%', height: '500px' }}>
            <Line data={lineData} options={{ scales: { y: { ticks: { callback: (value) => value + 1 } } } }} />
          </div>
        </div>
        <div className="col-12 mb-4">
          <h3>Sightings by City</h3>
          <div style={{ width: '100%', height: '500px' }}>
            <Bar data={barData} options={{ scales: { y: { ticks: { callback: (value) => value + 1 } } } }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
