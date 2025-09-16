import React, { useState, useEffect } from 'react';
import './App.css'; // You'll need to create this CSS file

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

  // Animation state
  const [isLoaded, setIsLoaded] = useState(false);
  const [animatingCards, setAnimatingCards] = useState(new Set());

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
  useEffect(() => {
    if (!weekStart && !weekEnd) {
      const dates = getCurrentWeekDates();
      setWeekStart(dates.start);
      setWeekEnd(dates.end);
    }
    // Trigger entrance animation
    setTimeout(() => setIsLoaded(true), 100);
  }, [weekStart, weekEnd]);

  // Function to trigger card animation
  const triggerCardAnimation = (staffId) => {
    setAnimatingCards(prev => new Set([...prev, staffId]));
    setTimeout(() => {
      setAnimatingCards(prev => {
        const newSet = new Set(prev);
        newSet.delete(staffId);
        return newSet;
      });
    }, 600);
  };

  // Function to handle hours input change
  const handleHoursChange = (staffId, hours) => {
    setHoursWorked(prev => ({
      ...prev,
      [staffId]: parseFloat(hours) || 0
    }));
    triggerCardAnimation(staffId);
  };

  // Function to handle deductions input change
  const handleDeductionsChange = (staffId, deductionAmount) => {
    setDeductions(prev => ({
      ...prev,
      [staffId]: parseFloat(deductionAmount) || 0
    }));
    triggerCardAnimation(staffId);
  };

  // Function to calculate weekly wage (before deductions)
  const calculateWeeklyWage = (hourlyRate, hours) => {
    return (hourlyRate * hours).toFixed(2);
  };

  // Function to calculate final wage after deductions
  const calculateFinalWage = (hourlyRate, hours, deductionAmount) => {
    const grossWage = hourlyRate * hours;
    const finalWage = Math.max(0, grossWage - deductionAmount);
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
      setWeeklyRecords(prev => prev.map(record => 
        record.weekStart === editingWeek.weekStart && record.weekEnd === editingWeek.weekEnd 
          ? weekData 
          : record
      ));
      setEditingWeek(null);
      alert('Week data updated successfully!');
    } else {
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
    <div className="app-container">
      <div className="app-wrapper">
        <div className={`main-card ${isLoaded ? 'fade-in-up' : ''}`}>
          
          {/* Header */}
          <div className="header">
            <h1 className="main-title">
              💰 Weekly Staff Wages Tracker
            </h1>
            <p className="header-subtitle">
              Manage and track your team's wages with style
            </p>
          </div>

          {/* Week Selection */}
          <div className={`week-selection ${isLoaded ? 'slide-in-right' : ''}`}>
            <h3 className="section-title">
              📅 {editingWeek ? 'Editing Week' : 'Current Week'}
            </h3>
            {editingWeek && (
              <div className="editing-notice">
                ✏️ You are editing an existing week. Click "Update Week Data" to save changes, or "Cancel Edit" to exit.
              </div>
            )}
            <div className="week-inputs">
              <div className="input-group">
                <label className="input-label">
                  Week Start (Monday):
                </label>
                <input
                  type="date"
                  value={weekStart}
                  onChange={(e) => setWeekStart(e.target.value)}
                  className="date-input"
                />
              </div>
              <div className="input-group">
                <label className="input-label">
                  Week End (Sunday):
                </label>
                <input
                  type="date"
                  value={weekEnd}
                  onChange={(e) => setWeekEnd(e.target.value)}
                  className="date-input"
                />
              </div>
              <div className="input-group">
                <button
                  onClick={startNewWeek}
                  className="new-week-btn"
                >
                  {editingWeek ? '❌ Cancel Edit' : '🆕 New Week'}
                </button>
              </div>
            </div>
          </div>

          {/* Staff Cards */}
          <div className="staff-grid">
            {staff.map((member, index) => (
              <div 
                key={member.id} 
                className={`staff-card ${isLoaded ? 'fade-in-up' : ''} ${animatingCards.has(member.id) ? 'pulse-animation' : ''}`}
                style={{ animationDelay: `${0.3 + index * 0.1}s` }}
              >
                <div className="staff-header">
                  <h2 className="staff-name">
                    👤 {member.name}
                  </h2>
                  <span className="hourly-rate">
                    R{member.hourlyRate}/hour
                  </span>
                </div>

                <div className="input-group">
                  <label className="input-label">
                    ⏰ Hours Worked This Week:
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="168"
                    step="0.5"
                    value={hoursWorked[member.id]}
                    onChange={(e) => handleHoursChange(member.id, e.target.value)}
                    className="hours-input"
                  />
                </div>

                <div className="input-group">
                  <label className="input-label">
                    💸 Deductions (Lateness/Other):
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={deductions[member.id]}
                    onChange={(e) => handleDeductionsChange(member.id, e.target.value)}
                    placeholder="Enter deduction amount in Rand"
                    className="deduction-input"
                  />
                </div>

                <div className="wage-breakdown">
                  <div className="wage-item">
                    <span className="wage-label">💰 Gross Wage:</span>
                    <span className="wage-amount">
                      R{calculateWeeklyWage(member.hourlyRate, hoursWorked[member.id])}
                    </span>
                  </div>
                  {deductions[member.id] > 0 && (
                    <div className="wage-item deduction-item">
                      <span className="wage-label">➖ Deductions:</span>
                      <span className="wage-amount deduction-amount">
                        -R{deductions[member.id].toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="final-wage">
                  <div className="final-wage-content">
                    <span className="final-wage-label">✨ Final Wage:</span>
                    <span className="final-wage-amount">
                      R{calculateFinalWage(member.hourlyRate, hoursWorked[member.id], deductions[member.id])}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary Section */}
          <div className={`summary-section ${isLoaded ? 'slide-in-right' : ''}`}>
            <h3 className="summary-title">
              📊 Week of {weekStart} to {weekEnd}
            </h3>
            <div className="summary-grid">
              <div className="summary-card">
                <p className="summary-label">⏱️ Total Hours</p>
                <p className="summary-value">
                  {Object.values(hoursWorked).reduce((total, hours) => total + hours, 0)} hours
                </p>
              </div>
              <div className="summary-card">
                <p className="summary-label">💸 Total Deductions</p>
                <p className="summary-value deduction-value">
                  R{calculateTotalDeductions()}
                </p>
              </div>
              <div className="summary-card total-wages-card">
                <p className="summary-label">💎 Final Total Wages</p>
                <p className="summary-value total-wages-value">
                  R{calculateTotalWages()}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="action-buttons">
            <button
              onClick={saveWeeklyData}
              className={`action-btn save-btn ${editingWeek ? 'update-btn' : ''}`}
            >
              {editingWeek ? '📝 Update Week Data' : '💾 Save Week Data'}
            </button>
            <button
              onClick={resetCurrentWeek}
              className="action-btn reset-btn"
            >
              🔄 Reset Hours
            </button>
            <button
              onClick={() => {
                if (window.confirm('This will delete ALL saved weekly records. Are you sure?')) {
                  setWeeklyRecords([]);
                  alert('All records cleared!');
                }
              }}
              className="action-btn clear-btn"
            >
              🗑️ Clear All History
            </button>
          </div>

          {/* Saved Records */}
          {weeklyRecords.length > 0 && (
            <div className={`records-section ${isLoaded ? 'fade-in-up' : ''}`}>
              <h3 className="records-title">
                📈 Saved Weekly Records ({weeklyRecords.length} weeks)
              </h3>
              
              <div className="table-container">
                <table className="records-table">
                  <thead>
                    <tr className="table-header">
                      <th>📅 Week</th>
                      <th>👤 Isaac</th>
                      <th>👤 Zandile</th>
                      <th>👤 Wyson</th>
                      <th>⏱️ Total Hours</th>
                      <th>💸 Deductions</th>
                      <th>💰 Total Wages</th>
                      <th>⚡ Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {weeklyRecords
                      .sort((a, b) => new Date(b.weekStart) - new Date(a.weekStart))
                      .map((record, displayIndex) => (
                      <tr 
                        key={`${record.weekStart}-${record.weekEnd}`} 
                        className={`table-row ${displayIndex % 2 === 0 ? 'even-row' : 'odd-row'} ${
                          editingWeek && editingWeek.weekStart === record.weekStart && editingWeek.weekEnd === record.weekEnd ? 'editing-row' : ''
                        }`}
                      >
                        <td className="week-cell">
                          <div className="week-dates">
                            {new Date(record.weekStart).toLocaleDateString()} - {new Date(record.weekEnd).toLocaleDateString()}
                          </div>
                          <div className="saved-date">
                            💾 Saved: {record.savedDate}
                          </div>
                        </td>
                        {record.staffData.map(member => (
                          <td key={member.id} className="staff-data-cell">
                            <div className="staff-hours">
                              ⏰ {member.hoursWorked}h
                            </div>
                            {member.deductions > 0 && (
                              <div className="staff-deductions">
                                💸 -R{member.deductions.toFixed(2)}
                              </div>
                            )}
                            <div className="staff-wage">
                              R{member.finalWage || member.weeklyWage}
                            </div>
                          </td>
                        ))}
                        <td className="total-hours-cell">
                          ⏱️ {record.totalHours}h
                        </td>
                        <td className="total-deductions-cell">
                          💸 R{record.totalDeductions || '0.00'}
                        </td>
                        <td className="total-wages-cell">
                          <div className="total-wages-display">
                            R{record.totalWages}
                          </div>
                        </td>
                        <td className="actions-cell">
                          <div className="action-buttons-small">
                            <button
                              onClick={() => loadWeekForEditing(record)}
                              className="edit-btn-small"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => deleteWeekRecord(record)}
                              className="delete-btn-small"
                            >
                              🗑️ Delete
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