import React, { useEffect, useState } from 'react';
import { getJessicaData } from './services/api';
import BloodPressureChart from './components/BloodPressureChart.jsx';
import PatientInfo from './components/PatientInfo';
import logo from './logo/TestLogo.svg';
import pic from './logo/senior.png';
import { Settings, Home, Users, CalendarDays, MessageSquare, CreditCard} from 'lucide-react';

function App() {
  const [patient, setPatient] = useState(null);

  useEffect(() => {
    getJessicaData().then(data => setPatient(data));
  }, []);

  if (!patient) return <div className="p-10 text-center font-bold">Loading Patient Data...</div>;

  
  const latestDiagnosis = patient.diagnosis_history[0];

  return (
    <div className="bg-[#F6F7F8] min-h-screen pb-8">
      {/* NAVIGATION BAR */}
      <nav className="bg-white rounded-full mx-4 my-4 p-3 px-8 flex justify-between items-center shadow-sm">
        <img src={logo} alt="application logo" className="h-8" />
        
<div className="hidden lg:flex gap-4">
  {[
    { name: 'Overview', icon: <Home size={18} /> },
    { name: 'Patients', icon: <Users size={18} /> },
    { name: 'Schedule', icon: <CalendarDays size={18} /> },
    { name: 'Message', icon: <MessageSquare size={18} /> },
    { name: 'Transactions', icon: <CreditCard size={18} /> }
  ].map((item) => (
    <a 
      key={item.name} 
      href="#" 
      className={`flex items-center gap-2 text-sm font-bold transition-all duration-200 px-4 py-2 rounded-full 
        ${item.name === 'Patients' ? 'bg-[#01F0D0] text-[#07263E]' : 'text-[#07263E] hover:bg-gray-100'}`}
    >
      {item.icon}
      <span>{item.name}</span> 
    </a>
  ))}
</div>
        <div className="flex items-center gap-3 border-l pl-6 border-gray-200">
          <img src={pic} alt="Headshot of Dr. Jose Simmons, general practitioner" className="w-10 h-10 rounded-full" />
          <div className="text-xs">
            <p className="font-bold text-[#07263E]">Dr. Jose Simmons</p>
            <p className="text-gray-500">General Practitioner</p>
          </div>
          <span className="ml-2 text-gray-400 cursor-pointer">{<Settings/>}</span>
        </div>
      </nav>

      <div className="px-4 flex gap-6">
        
        <aside className="w-1/4 bg-white rounded-2xl p-4 shadow-sm h-[calc(100vh-120px)] overflow-y-auto">
          <h2 className="text-xl font-black text-[#07263E] mb-6">Patients</h2>
          <div className="flex items-center gap-3 p-3 bg-[#D8FCF7] rounded-lg cursor-pointer">
            <img src={patient.profile_picture} alt="Profile picture of Jessica Taylor, 28-year-old female patient" className="w-12 h-12 rounded-full" />
            <div className="flex-1">
              <p className="font-bold text-sm text-[#07263E]">{patient.name}</p>
              <p className="text-xs text-gray-500">{patient.gender}, {patient.age}</p>
            </div>
            <span className="text-gray-400">•••</span>
          </div>
          
          <div className="mt-4 space-y-4 opacity-60">
             <div className="flex items-center gap-3 p-3">
               <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
               <div className="text-sm font-bold">Emilia Clark</div>
             </div>
          </div>
        </aside>

        
        <main className="flex-1 flex flex-col gap-6">
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-2xl font-black text-[#07263E] mb-6">Diagnosis History</h2>
            
            
            <div className="flex gap-8 bg-[#F4F0FA] rounded-xl p-4 mb-6">
              <div className="flex-1 h-[250px]">
                <BloodPressureChart data={patient.diagnosis_history} />
              </div>
              
              <div className="w-1/3 flex flex-col gap-4">
                <div className="border-b border-gray-300 pb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full bg-[#E66FD2]"></div>
                    <span className="text-sm font-bold text-[#07263E]">Systolic</span>
                  </div>
                  <p className="text-2xl font-bold text-[#07263E]">{latestDiagnosis.blood_pressure.systolic.value}</p>
                  <p className="text-xs text-[#07263E] flex items-center gap-1">
                    ▲ {latestDiagnosis.blood_pressure.systolic.levels}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-3 h-3 rounded-full bg-[#8C6FE6]"></div>
                    <span className="text-sm font-bold text-[#07263E]">Diastolic</span>
                  </div>
                  <p className="text-2xl font-bold text-[#07263E]">{latestDiagnosis.blood_pressure.diastolic.value}</p>
                  <p className="text-xs text-[#07263E] flex items-center gap-1">
                    ▼ {latestDiagnosis.blood_pressure.diastolic.levels}
                  </p>
                </div>
              </div>
            </div>
            
            
            <div className="grid grid-cols-3 gap-4">
              <VitalCard title="Respiratory Rate" value={latestDiagnosis.respiratory_rate.value} unit="bpm" color="bg-[#E0F3FA]" status={latestDiagnosis.respiratory_rate.levels} />
              <VitalCard title="Temperature" value={latestDiagnosis.temperature.value} unit="°F" color="bg-[#FFE0E0]" status={latestDiagnosis.temperature.levels} />
              <VitalCard title="Heart Rate" value={latestDiagnosis.heart_rate.value} unit="bpm" color="bg-[#FFE0F1]" status={latestDiagnosis.heart_rate.levels} />
            </div>
          </section>

          
          <section className="bg-white rounded-2xl p-6 shadow-sm">
            <h2 className="text-2xl font-black text-[#07263E] mb-6">Diagnostic List</h2>
            <div className="max-h-[250px] overflow-y-auto">
              <table className="w-full text-left">
                <thead className="sticky top-0 bg-[#F6F7F8] z-10">
                  <tr className="text-sm font-bold text-[#07263E]">
                    <th className="p-4 rounded-l-full">Problem/Diagnosis</th>
                    <th className="p-4">Description</th>
                    <th className="p-4 rounded-r-full">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {patient.diagnostic_list.map((item, index) => (
                    <tr key={index} className="border-b border-[#F6F7F8] last:border-0 hover:bg-gray-50">
                      <td className="p-4 text-sm text-[#07263E]">{item.name}</td>
                      <td className="p-4 text-sm text-[#07263E]">{item.description}</td>
                      <td className="p-4 text-sm text-[#07263E]">{item.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>

        
        <aside className="w-1/4 flex flex-col gap-6">
          <PatientInfo patient={patient} />
          <div className="bg-white rounded-2xl p-6 shadow-sm overflow-hidden">
            <h2 className="text-2xl font-black text-[#07263E] mb-4">Lab Results</h2>
            <ul className="space-y-2 max-h-[200px] overflow-y-auto pr-2">
              {patient.lab_results.map((lab, i) => (
                <li key={i} className="flex justify-between items-center text-sm p-3 hover:bg-[#F6F7F8] rounded-lg group cursor-pointer">
                  <span className="text-[#07263E]">{lab}</span>
                  <button className="opacity-70 group-hover:opacity-100 transition-opacity text-xl">⬇</button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}

const VitalCard = ({ title, value, unit, color, status }) => (
  <div className={`${color} p-4 rounded-xl shadow-sm`}>
    <p className="text-sm font-bold text-[#07263E]">{title}</p>
    <p className="text-3xl font-black text-[#07263E] mt-2">{value} <span className="text-sm font-normal">{unit}</span></p>
    <p className="text-sm mt-4 text-[#07263E]">{status}</p>
  </div>
);

export default App;