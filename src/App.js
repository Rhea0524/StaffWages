import React, { useState } from 'react';
import './App.css';

function App() {
  // Initial staff data with their hourly rates
  const [staff] = useState([
    { id: 1, name: 'Isaac', hourlyRate: 34 },
    { id: 2, name: 'Zandile', hourlyRate: 32 },
    { id: 3, name: 'Wyson', hourlyRate: 38 }
  ]);

  // State to track hours worked for each staff member
  const [hoursWorked, setHoursWorked] = useState({
    1: 0,
    2: 0,
    3: 0
  });

  // Function to handle hours input change
  const handleHoursChange = (staffId, hours) => {
    setHoursWorked(prev => ({
      ...prev,
      [staffId]: parseFloat(hours) || 0
    }));
  };

  // Function to calculate weekly wage
  const calculateWeeklyWage = (hourlyRate, hours) => {
    return (hourlyRate * hours).toFixed(2);
  };

  // Function to calculate total wages for all staff
  const calculateTotalWages = () => {
    return staff.reduce((total, member) => {
      const wage = parseFloat(calculateWeeklyWage(member.hourlyRate, hoursWorked[member.id]));
      return total + wage;
    }, 0).toFixed(2);
  };

  // Function to reset all hours
  const resetHours = () => {
    const resetState = {};
    staff.forEach(member => {
      resetState[member.id] = 0;
    });
    setHoursWorked(resetState);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '32px 16px' }}>
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', padding: '24px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '32px', textAlign: 'center' }}>
            Staff Wages Calculator
          </h1>

          {/* Staff Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
            {staff.map(member => (
              <div key={member.id} style={{ backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '8px', padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h2 style={{ fontSize: '24px', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                    {member.name}
                  </h2>
                  <span style={{ backgroundColor: '#dbeafe', color: '#1e40af', padding: '4px 12px', borderRadius: '20px', fontSize: '14px', fontWeight: '500' }}>
                    R{member.hourlyRate}/hour
                  </span>
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                    Hours Worked This Week:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="168"
                    step="0.5"
                    value={hoursWorked[member.id]}
                    onChange={(e) => handleHoursChange(member.id, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                    onBlur={(e) => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div style={{ padding: '16px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '500', color: '#065f46' }}>Weekly Wage:</span>
                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#065f46' }}>
                      R{calculateWeeklyWage(member.hourlyRate, hoursWorked[member.id])}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Section */}
          <div style={{ backgroundColor: '#1f2937', color: 'white', padding: '24px', borderRadius: '8px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', margin: '0 0 16px 0' }}>
              Weekly Summary
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0' }}>Total Hours</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                  {Object.values(hoursWorked).reduce((total, hours) => total + hours, 0)} hours
                </p>
              </div>
              <div>
                <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0' }}>Total Wages</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                  R{calculateTotalWages()}
                </p>
              </div>
            </div>
          </div>

          {/* Reset Button */}
          <div style={{ textAlign: 'center' }}>
            <button
              onClick={resetHours}
              style={{
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#dc2626'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#ef4444'}
            >
              Reset All Hours
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;