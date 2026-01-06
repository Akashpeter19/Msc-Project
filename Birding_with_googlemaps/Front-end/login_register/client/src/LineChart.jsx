import React, { useRef, useEffect } from 'react';
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Title, Tooltip, Legend } from 'chart.js';


Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Title, Tooltip, Legend);

const LineChart = ({ data }) => {
  const chartRef = useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      chartRef.current.destroy();  
    }

    const context = chartRef.current.getContext('2d');
    chartRef.current = new Chart(context, {
      type: 'line',
      data: data,
      options: {
        responsive: true,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Your Chart Title' }
        }
      }
    });

    return () => {
      chartRef.current.destroy();
    };
  }, [data]); 

  return <canvas ref={chartRef}></canvas>;
};

export default LineChart;
