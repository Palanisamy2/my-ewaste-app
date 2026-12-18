import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Trophy } from 'lucide-react';
import api from '../api/client';
import '../styles/Rewards.css';

const DEFAULT_BADGES = [
  { id: 1, title: 'Bronze Badge', description: 'Submitted 3+ reports', icon: '🥉', unlocked: false },
  { id: 2, title: 'Silver Saver', description: 'Saved 5+ kg CO₂', icon: '🥈', unlocked: false },
  { id: 3, title: 'Eco Hero', description: '10+ Pickups Completed', icon: '🏆', unlocked: false },
];

const CO2_REFERENCE = [
  { name: 'Washing Machine', co2: '5.0 kg' },
  { name: 'Television', co2: '3.5 kg' },
  { name: 'Microwave', co2: '3.2 kg' },
  { name: 'PCB', co2: '1.5 kg' },
  { name: 'Printer', co2: '1.2 kg' },
  { name: 'Player', co2: '1.0 kg' },
  { name: 'Mobile', co2: '0.5 kg' },
  { name: 'Battery', co2: '0.4 kg' },
  { name: 'Keyboard', co2: '0.3 kg' },
  { name: 'Mouse', co2: '0.2 kg' },
];

const Rewards = () => {
  const [summary, setSummary] = useState({
    total_reports: 0,
    completed_pickups: 0,
    pending_reports: 0,
    total_co2_saved_kg: 0,
    badges: DEFAULT_BADGES,
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return;
    api
      .get('/api/rewards/me')
      .then((res) => setSummary(res.data))
      .catch((err) => console.error('Error fetching rewards:', err));
  }, [token]);

  const badges = summary.badges?.length ? summary.badges : DEFAULT_BADGES;

  return (
    <motion.div
      className="ew-page rewards-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="ew-container rewards-stack">
        <div className="rewards-banner">
          <div>
            <h2>Your Rewards</h2>
            <p>See the milestones you’ve achieved by reporting and reducing e-waste 💚</p>
          </div>
          <div className="rewards-banner-metrics">
            <div className="rewards-metric-pill">
              <strong>{summary.total_reports}</strong>
              <span>Total Reports</span>
            </div>
            <div className="rewards-metric-pill">
              <strong>{summary.completed_pickups}</strong>
              <span>Pickups Done</span>
            </div>
            <div className="rewards-metric-pill">
              <strong>{summary.total_co2_saved_kg.toFixed(2)} kg</strong>
              <span>CO₂ Saved</span>
            </div>
          </div>
        </div>

        <div className="rewards-grid">
          {badges.map((reward, index) => (
            <motion.div
              key={reward.id}
              className={`reward-card ${reward.unlocked ? 'unlocked' : 'locked'}`}
              whileHover={{ y: -4 }}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 * index }}
            >
              <div className="reward-icon">{reward.icon}</div>
              <h3>{reward.title}</h3>
              <p>{reward.description}</p>
              <span
                className={`ew-pill ${reward.unlocked ? 'ew-pill-success' : 'ew-pill-pending'}`}
                style={{ marginTop: '0.35rem' }}
              >
                {reward.unlocked ? (
                  <>
                    <Trophy size={13} /> Unlocked
                  </>
                ) : (
                  <>
                    <Lock size={13} /> Locked
                  </>
                )}
              </span>
            </motion.div>
          ))}
        </div>

        <div className="ew-card">
          <h3 style={{ marginBottom: '0.35rem' }}>CO₂ Savings Per Device</h3>
          <p style={{ margin: '0 0 1rem', color: 'var(--ew-ink-muted)', fontSize: '0.9rem' }}>
            Estimated emissions avoided when each detected device category is recycled.
          </p>
          <div className="co2-guide-grid">
            {CO2_REFERENCE.map((item) => (
              <div key={item.name} className="co2-guide-item">
                <span>{item.name}</span>
                <strong>{item.co2}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Rewards;
