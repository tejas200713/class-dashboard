import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import * as XLSX from 'xlsx'; 
import studentData from './data.json';
import './App.css';

const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const subjects = useMemo(() => Object.keys(studentData[0]).filter(k => k !== 'id' && k !== 'name'), []);
  const [activeSubject, setActiveSubject] = useState(subjects[0]);

  const downloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(studentData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "StudentResults");
    XLSX.writeFile(workbook, "Academic_Report_2026.xlsx");
  };

  const averageData = useMemo(() => subjects.map(sub => ({
    subject: sub.toUpperCase(),
    average: Math.round(studentData.reduce((acc, curr) => acc + curr[sub], 0) / studentData.length)
  })), [subjects]);

  const distribution = useMemo(() => [
    { name: 'Excellent (>80)', value: studentData.filter(s => s[activeSubject] >= 80).length, color: '#6366f1' },
    { name: 'Average (40-80)', value: studentData.filter(s => s[activeSubject] >= 40 && s[activeSubject] < 80).length, color: '#38bdf8' },
    { name: 'Failed (<40)', value: studentData.filter(s => s[activeSubject] < 40).length, color: '#f43f5e' },
  ], [activeSubject]);

  const filteredStudents = useMemo(() => studentData
    .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => b[activeSubject] - a[activeSubject]), 
  [searchTerm, activeSubject]);

  return (
    <div className="web-app-container">
      <main className="content">
        <header className="top-bar">
          <div className="brand">
            <div className="logo">Result <span>Analysis</span></div>
            <p className="subtitle">Real-time Academic Intelligence</p>
          </div>
          
          <div className="search-box">
            <input 
              type="text" 
              placeholder="Filter by student name..." 
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="action-buttons">
            <button className="download-btn" onClick={downloadExcel}>
              Export to Excel
            </button>
            <select className="subject-picker" value={activeSubject} onChange={(e) => setActiveSubject(e.target.value)}>
              {subjects.map(sub => <option key={sub} value={sub}>{sub.toUpperCase()}</option>)}
            </select>
          </div>
        </header>

        <section className="kpi-grid">
          <div className="kpi-card">
            <label>Avg. Performance</label>
            <div className="val">{averageData.find(s => s.subject.toLowerCase() === activeSubject).average}%</div>
          </div>
          <div className="kpi-card">
            <label>Student Strength</label>
            <div className="val">{studentData.length}</div>
          </div>
          <div className="kpi-card warning">
            <label>Attention Required</label>
            <div className="val">{studentData.filter(s => s[activeSubject] < 40).length}</div>
          </div>
        </section>

        <div className="visual-section">
          <div className="card bar-box">
            <h3>Subject Benchmarks</h3>
            <div className="chart-h">
              <ResponsiveContainer>
                <BarChart data={averageData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                  <XAxis dataKey="subject" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{background: '#1e293b', border: 'none', borderRadius: '8px'}} />
                  <Bar dataKey="average" radius={[4, 4, 0, 0]}>
                    {averageData.map((entry, index) => (
                      <Cell key={index} fill={entry.subject.toLowerCase() === activeSubject ? '#6366f1' : '#334155'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card pie-box">
            <h3>Grade Distribution</h3>
            <div className="chart-h">
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={distribution} innerRadius={60} outerRadius={85} dataKey="value" paddingAngle={5} stroke="none">
                    {distribution.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                  <Legend iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="card table-card">
          <div className="table-header">
            <h3>Full Roster: {activeSubject.toUpperCase()}</h3>
            <span className="count-label">{filteredStudents.length} Students Listed</span>
          </div>
          <div className="table-overflow">
            <table>
              <thead>
                <tr><th>RANK</th><th>NAME</th><th>SCORE</th><th>STATUS</th></tr>
              </thead>
              <tbody>
                {filteredStudents.map((s, i) => (
                  <tr key={s.id}>
                    <td>#{i+1}</td>
                    <td className="bold">{s.name}</td>
                    <td className="score">{s[activeSubject]}</td>
                    <td><span className={`status-pill ${s[activeSubject] >= 80 ? 'top' : s[activeSubject] < 40 ? 'low' : 'mid'}`}>
                      {s[activeSubject] >= 80 ? 'Excellent' : s[activeSubject] < 40 ? 'Failed' : 'Average'}
                    </span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;