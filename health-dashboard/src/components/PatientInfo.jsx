import React from 'react';
import {
  Calendar,
  Venus,
  Phone,
  Shield,
  Mars,
  ClipboardList,
  Settings
} from 'lucide-react';
// SVG icons from the XD file or Lucide-React
const InfoRow = ({ icon, label, value }) => (
  <div className="flex items-center gap-4 mb-6">
    <div className="w-10 h-10 bg-[#F6F7F8] rounded-full flex items-center justify-center">
      <span className="text-lg">{icon}</span>
    </div>
    <div>
      <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">{label}</p>
      <p className="text-sm font-bold text-[#07263E]">{value}</p>
    </div>
  </div>
);

const PatientInfo = ({ patient }) => {
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm">
      {/* Profile Header */}
      <div className="flex flex-col items-center text-center mb-8">
        <img
          src={patient.profile_picture}
          alt={patient.name}
          className="w-48 h-48 rounded-full mb-4 object-cover"
        />
        <h2 className="text-2xl font-black text-[#07263E]">{patient.name}</h2>
      </div>

      {/* Details List */}
      <div className="mt-4">
        <InfoRow
          icon= {<Calendar size={20} />}
          label="Date of Birth"
          value={patient.date_of_birth}
        />
        <InfoRow
          icon={patient.gender === 'Female' ? <Venus size={20} /> : <Mars size={20} />}
          label="Gender"
          value={patient.gender}
        />
        <InfoRow
          icon= {<Phone size={20} />}
          label="Contact Info"
          value={patient.phone_number}
        />
        <InfoRow
          icon= {< Shield size={20} />}
          label="Emergency Contact"
          value={patient.emergency_contact}
        />
        <InfoRow
          icon=  {<ClipboardList size={20}/>}
          label="Insurance Provider"
          value={patient.insurance_type}
        />
      </div>

      {/* Show All Button */}
      <button className="w-full mt-4 bg-[#01F0D0] hover:bg-[#01d8bc] text-[#07263E] font-bold py-3 px-6 rounded-full transition-colors">
        Show All Information
      </button>
    </div>
  );
};

export default PatientInfo;