import React, { useState } from 'react';

function App() {
  // Initial staff data with their hourly rates
  const [staff] = useState([
    { id: 1, name: 'Isaac', hourlyRate: 34 },
    { id: 2, name: 'Zandile', hourlyRate: 32 },
    { id: 3, name: 'Wyson', hourlyRate: 38 }
  ]);

  // State to track current week's hours
  const [hoursWorked, setHoursWorked] = useState({
    1: 0,
    2: 0,
    3: 0
  });

  // State to track deductions for lateness
  const [deductions, setDeductions] = useState({
    1: 0,
    2: 0,
    3: 0
  });

  // State to track saved weekly records - using in-memory storage
  const [weeklyRecords, setWeeklyRecords] = useState([]);

  // State for selected week dates
  const [weekStart, setWeekStart] = useState('');
  const [weekEnd, setWeekEnd] = useState('');

  // State to track if we're editing an existing week
  const [editingWeek, setEditingWeek] = useState(null);

  // Get current date for default week
  const getCurrentWeekDates = () => {
    const today = new Date();
    const monday = new Date(today);
    const sunday = new Date(today);
    
    // Get Monday of current week
    const day = today.getDay();
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    monday.setDate(diff);
    
    // Get Sunday of current week
    sunday.setDate(monday.getDate() + 6);
    
    return {
      start: monday.toISOString().split('T')[0],
      end: sunday.toISOString().split('T')[0]
    };
  };

  // Set default week dates on first load
  React.useEffect(() => {
    if (!weekStart && !weekEnd) {
      const dates = getCurrentWeekDates();
      setWeekStart(dates.start);
      setWeekEnd(dates.end);
    }
  }, [weekStart, weekEnd]);

  // Function to handle hours input change
  const handleHoursChange = (staffId, hours) => {
    setHoursWorked(prev => ({
      ...prev,
      [staffId]: parseFloat(hours) || 0
    }));
  };

  // Function to handle deductions input change
  const handleDeductionsChange = (staffId, deductionAmount) => {
    setDeductions(prev => ({
      ...prev,
      [staffId]: parseFloat(deductionAmount) || 0
    }));
  };

  // Function to calculate weekly wage (before deductions)
  const calculateWeeklyWage = (hourlyRate, hours) => {
    return (hourlyRate * hours).toFixed(2);
  };

  // Function to calculate final wage after deductions
  const calculateFinalWage = (hourlyRate, hours, deductionAmount) => {
    const grossWage = hourlyRate * hours;
    const finalWage = Math.max(0, grossWage - deductionAmount); // Ensure wage doesn't go negative
    return finalWage.toFixed(2);
  };

  // Function to calculate total wages for current week
  const calculateTotalWages = () => {
    return staff.reduce((total, member) => {
      const finalWage = parseFloat(calculateFinalWage(member.hourlyRate, hoursWorked[member.id], deductions[member.id]));
      return total + finalWage;
    }, 0).toFixed(2);
  };

  // Function to calculate total deductions
  const calculateTotalDeductions = () => {
    return Object.values(deductions).reduce((total, deduction) => total + deduction, 0).toFixed(2);
  };

  // Function to save current week's data
  const saveWeeklyData = () => {
    if (!weekStart || !weekEnd) {
      alert('Please select week start and end dates');
      return;
    }

    const weekData = {
      weekStart,
      weekEnd,
      staffData: staff.map(member => ({
        ...member,
        hoursWorked: hoursWorked[member.id],
        deductions: deductions[member.id],
        grossWage: calculateWeeklyWage(member.hourlyRate, hoursWorked[member.id]),
        finalWage: calculateFinalWage(member.hourlyRate, hoursWorked[member.id], deductions[member.id])
      })),
      totalHours: Object.values(hoursWorked).reduce((total, hours) => total + hours, 0),
      totalDeductions: calculateTotalDeductions(),
      totalWages: calculateTotalWages(),
      savedDate: new Date().toLocaleDateString()
    };

    if (editingWeek) {
      // Update existing week
      setWeeklyRecords(prev => prev.map(record => 
        record.weekStart === editingWeek.weekStart && record.weekEnd === editingWeek.weekEnd 
          ? weekData 
          : record
      ));
      setEditingWeek(null);
      alert('Week data updated successfully!');
    } else {
      // Check if this week already exists
      const existingWeek = weeklyRecords.find(record => 
        record.weekStart === weekStart && record.weekEnd === weekEnd
      );

      if (existingWeek) {
        if (window.confirm('A record for this week already exists. Do you want to update it?')) {
          setWeeklyRecords(prev => prev.map(record => 
            record.weekStart === weekStart && record.weekEnd === weekEnd 
              ? weekData 
              : record
          ));
          alert('Week data updated successfully!');
        }
      } else {
        // Add new week
        setWeeklyRecords(prev => [...prev, weekData]);
        alert('Week data saved successfully!');
      }
    }
  };

  // Function to reset current week's hours
  const resetCurrentWeek = () => {
    const resetState = {};
    const resetDeductions = {};
    staff.forEach(member => {
      resetState[member.id] = 0;
      resetDeductions[member.id] = 0;
    });
    setHoursWorked(resetState);
    setDeductions(resetDeductions);
    setEditingWeek(null);
  };

  // Function to start a new week
  const startNewWeek = () => {
    resetCurrentWeek();
    const dates = getCurrentWeekDates();
    setWeekStart(dates.start);
    setWeekEnd(dates.end);
    setEditingWeek(null);
  };

  // Function to delete a saved week
  const deleteWeekRecord = (recordToDelete) => {
    if (window.confirm('Are you sure you want to delete this week\'s record?')) {
      setWeeklyRecords(prev => prev.filter(record => 
        !(record.weekStart === recordToDelete.weekStart && record.weekEnd === recordToDelete.weekEnd)
      ));
    }
  };

  // Function to load a saved week for editing
  const loadWeekForEditing = (record) => {
    setWeekStart(record.weekStart);
    setWeekEnd(record.weekEnd);
    
    const loadedHours = {};
    const loadedDeductions = {};
    record.staffData.forEach(member => {
      loadedHours[member.id] = member.hoursWorked;
      loadedDeductions[member.id] = member.deductions || 0;
    });
    setHoursWorked(loadedHours);
    setDeductions(loadedDeductions);
    setEditingWeek(record);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', padding: '32px 16px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', padding: '24px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', color: '#1f2937', marginBottom: '32px', textAlign: 'center' }}>
            Weekly Staff Wages Tracker
          </h1>

          {/* Week Selection */}
          <div style={{ backgroundColor: '#f8fafc', padding: '20px', borderRadius: '8px', marginBottom: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', margin: '0 0 16px 0' }}>
              {editingWeek ? 'Editing Week' : 'Current Week'}
            </h3>
            {editingWeek && (
              <div style={{ backgroundColor: '#fef3c7', padding: '12px', borderRadius: '4px', marginBottom: '16px', fontSize: '14px', color: '#92400e' }}>
                📝 You are editing an existing week. Click "Save Week Data" to update it, or "New Week" to cancel editing.
              </div>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', alignItems: 'end' }}>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Week Start (Monday):
                </label>
                <input
                  type="date"
                  value={weekStart}
                  onChange={(e) => setWeekStart(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                  Week End (Sunday):
                </label>
                <input
                  type="date"
                  value={weekEnd}
                  onChange={(e) => setWeekEnd(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    fontSize: '14px'
                  }}
                />
              </div>
              <div>
                <button
                  onClick={startNewWeek}
                  style={{
                    backgroundColor: '#10b981',
                    color: 'white',
                    padding: '10px 16px',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '14px',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                >
                  {editingWeek ? 'Cancel Edit' : 'New Week'}
                </button>
              </div>
            </div>
          </div>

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
                  />
                </div>

                <div style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#374151', marginBottom: '8px' }}>
                    Deductions (Lateness/Other):
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={deductions[member.id]}
                    onChange={(e) => handleDeductionsChange(member.id, e.target.value)}
                    placeholder="Enter deduction amount in Rand"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      fontSize: '16px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ padding: '16px', backgroundColor: '#f8fafc', border: '1px solid #d1d5db', borderRadius: '4px', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '500', color: '#374151', fontSize: '14px' }}>Gross Wage:</span>
                    <span style={{ fontSize: '16px', fontWeight: '600', color: '#374151' }}>
                      R{calculateWeeklyWage(member.hourlyRate, hoursWorked[member.id])}
                    </span>
                  </div>
                  {deductions[member.id] > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontWeight: '500', color: '#dc2626', fontSize: '14px' }}>Deductions:</span>
                      <span style={{ fontSize: '16px', fontWeight: '600', color: '#dc2626' }}>
                        -R{deductions[member.id].toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                <div style={{ padding: '16px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', borderRadius: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: '500', color: '#065f46' }}>Final Wage:</span>
                    <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#065f46' }}>
                      R{calculateFinalWage(member.hourlyRate, hoursWorked[member.id], deductions[member.id])}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Section */}
          <div style={{ backgroundColor: '#1f2937', color: 'white', padding: '24px', borderRadius: '8px', marginBottom: '24px' }}>
            <h3 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '16px', margin: '0 0 16px 0' }}>
              Week of {weekStart} to {weekEnd}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
              <div>
                <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0' }}>Total Hours</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                  {Object.values(hoursWorked).reduce((total, hours) => total + hours, 0)} hours
                </p>
              </div>
              <div>
                <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0' }}>Total Deductions</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#fca5a5', margin: 0 }}>
                  R{calculateTotalDeductions()}
                </p>
              </div>
              <div>
                <p style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '4px', margin: '0 0 4px 0' }}>Final Total Wages</p>
                <p style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>
                  R{calculateTotalWages()}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
            <button
              onClick={saveWeeklyData}
              style={{
                backgroundColor: editingWeek ? '#f59e0b' : '#3b82f6',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              {editingWeek ? 'Update Week Data' : 'Save Week Data'}
            </button>
            <button
              onClick={resetCurrentWeek}
              style={{
                backgroundColor: '#ef4444',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Reset Hours
            </button>
            <button
              onClick={() => {
                if (window.confirm('This will delete ALL saved weekly records. Are you sure?')) {
                  setWeeklyRecords([]);
                  alert('All records cleared!');
                }
              }}
              style={{
                backgroundColor: '#6b7280',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '6px',
                fontSize: '16px',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              Clear All History
            </button>
          </div>

          {/* Saved Records */}
          {weeklyRecords.length > 0 && (
            <div style={{ backgroundColor: '#f8fafc', padding: '24px', borderRadius: '8px' }}>
              <h3 style={{ fontSize: '24px', fontWeight: '600', marginBottom: '20px', margin: '0 0 20px 0' }}>
                Saved Weekly Records ({weeklyRecords.length} weeks)
              </h3>
              
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#e5e7eb' }}>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Week</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Isaac</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Zandile</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Wyson</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Total Hours</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Deductions</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Total Wages</th>
                      <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid #d1d5db' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyRecords
                      .sort((a, b) => new Date(b.weekStart) - new Date(a.weekStart)) // Sort by most recent first
                      .map((record, displayIndex) => (
                      <tr key={`${record.weekStart}-${record.weekEnd}`} style={{ 
                        backgroundColor: displayIndex % 2 === 0 ? 'white' : '#f9fafb',
                        border: editingWeek && editingWeek.weekStart === record.weekStart && editingWeek.weekEnd === record.weekEnd ? '2px solid #f59e0b' : 'none'
                      }}>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                          <div style={{ fontSize: '12px', fontWeight: '500' }}>
                            {new Date(record.weekStart).toLocaleDateString()} - {new Date(record.weekEnd).toLocaleDateString()}
                          </div>
                          <div style={{ fontSize: '10px', color: '#6b7280' }}>
                            Saved: {record.savedDate}
                          </div>
                        </td>
                        {record.staffData.map(member => (
                          <td key={member.id} style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                            <div style={{ fontSize: '12px' }}>
                              <div>{member.hoursWorked}h</div>
                              {member.deductions > 0 && (
                                <div style={{ color: '#dc2626', fontSize: '10px' }}>-R{member.deductions.toFixed(2)}</div>
                              )}
                              <div style={{ fontWeight: 'bold', color: '#065f46' }}>
                                R{member.finalWage || member.weeklyWage}
                              </div>
                            </div>
                          </td>
                        ))}
                        <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '500' }}>
                          {record.totalHours}h
                        </td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: '500', color: '#dc2626' }}>
                          R{record.totalDeductions || '0.00'}
                        </td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb', fontWeight: 'bold', color: '#065f46' }}>
                          R{record.totalWages}
                        </td>
                        <td style={{ padding: '12px', borderBottom: '1px solid #e5e7eb' }}>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              onClick={() => loadWeekForEditing(record)}
                              style={{
                                backgroundColor: '#f59e0b',
                                color: 'white',
                                padding: '4px 8px',
                                border: 'none',
                                borderRadius: '3px',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteWeekRecord(record)}
                              style={{
                                backgroundColor: '#ef4444',
                                color: 'white',
                                padding: '4px 8px',
                                border: 'none',
                                borderRadius: '3px',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;