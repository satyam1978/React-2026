import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const BloodPressureChart = ({ data }) => {
  const lastSixMonths = data.slice(0, 6).reverse();

  const chartData = {
    labels: lastSixMonths.map(d => `${d.month.substring(0, 3)}, ${d.year}`),
    datasets: [
      {
        label: 'Systolic',
        data: lastSixMonths.map(d => d.blood_pressure.systolic.value),
        borderColor: '#C26EB4',
        backgroundColor: '#C26EB4',
        tension: 0.4,
      },
      {
        label: 'Diastolic',
        data: lastSixMonths.map(d => d.blood_pressure.diastolic.value),
        borderColor: '#7E6CAB',
        backgroundColor: '#7E6CAB',
        tension: 0.4,
      }
    ]
  };

  return <Line data={chartData} options={{ responsive: true, plugins: { legend: { position: 'right' } } }} />;
};

export default BloodPressureChart;