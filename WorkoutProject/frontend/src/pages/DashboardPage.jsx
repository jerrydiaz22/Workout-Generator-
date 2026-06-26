import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNavigate } from 'react-router-dom';
import { api } from '../api.js';
import ExerciseCard from '../components/ExerciseCard.jsx';

const BODY_PART_ICONS = {
  chest: '🫁', back: '🔙', shoulders: '🏋️', biceps: '💪', triceps: '💪',
  legs: '🦵', glutes: '🍑', core: '⚡', forearms: '🤜', calves: '🦵',
};

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [bodyParts, setBodyParts] = useState([]);
  const [selectedPart, setSelectedPart] = useState('');
  const [goal, setGoal] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [view, setView] = useState('generate'); // 'generate' | 'history'
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    api.getBodyParts().then(setBodyParts).catch(console.error);
  }, []);

  const handleGenerate = async () => {
    if (!selectedPart || !goal) {
      setError('Please select a body part and goal.');
      return;
    }
    setError('');
    setLoading(true);
    setResult(null);
    try {
      const data = await api.generateWorkout(selectedPart, goal);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadHistory = async () => {
    setHistoryLoading(true);
    try {
      const data = await api.getHistory();
      setHistory(data);
    } catch (err) {
      console.error(err);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleViewChange = (v) => {
    setView(v);
    if (v === 'history') loadHistory();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={styles.page}>
      {/* Top nav */}
      <nav style={styles.nav}>
        <div style={styles.navLogo}>
          <span style={styles.logoIcon}>⚒</span>
          <span style={styles.logoText}>RepForge</span>
        </div>
        <div style={styles.navRight}>
          <span style={styles.emailBadge}>{user?.email}</span>
          <button style={styles.logoutBtn} onClick={handleLogout}>Sign Out</button>
        </div>
      </nav>

      <main style={styles.main}>
        {/* Tab bar */}
        <div style={styles.tabs}>
          <button
            style={{ ...styles.tab, ...(view === 'generate' ? styles.tabActive : {}) }}
            onClick={() => handleViewChange('generate')}
          >
            Generate
          </button>
          <button
            style={{ ...styles.tab, ...(view === 'history' ? styles.tabActive : {}) }}
            onClick={() => handleViewChange('history')}
          >
            History
          </button>
        </div>

        {/* Generate view */}
        {view === 'generate' && (
          <div style={styles.generateSection}>
            {/* Body part selector */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Select Muscle Group</h2>
              <div style={styles.grid}>
                {bodyParts.map((part) => (
                  <button
                    key={part.value}
                    style={{
                      ...styles.partBtn,
                      ...(selectedPart === part.value ? styles.partBtnActive : {}),
                    }}
                    onClick={() => setSelectedPart(part.value)}
                  >
                    <span style={styles.partIcon}>{BODY_PART_ICONS[part.value] || '💪'}</span>
                    <span style={styles.partLabel}>{part.label}</span>
                  </button>
                ))}
              </div>
            </section>

            {/* Goal selector */}
            <section style={styles.section}>
              <h2 style={styles.sectionTitle}>Training Goal</h2>
              <div style={styles.goalRow}>
                <button
                  style={{ ...styles.goalBtn, ...(goal === 'strength' ? styles.goalBtnActive : {}) }}
                  onClick={() => setGoal('strength')}
                >
                  <span style={styles.goalTitle}>Strength</span>
                  <span style={styles.goalSub}>3–5 reps · 5 sets · heavy load</span>
                </button>
                <button
                  style={{ ...styles.goalBtn, ...(goal === 'hypertrophy' ? styles.goalBtnActive : {}) }}
                  onClick={() => setGoal('hypertrophy')}
                >
                  <span style={styles.goalTitle}>Hypertrophy</span>
                  <span style={styles.goalSub}>8–12 reps · 4 sets · moderate load</span>
                </button>
              </div>
            </section>

            {error && <div style={styles.errorBox}>{error}</div>}

            <button
              style={{
                ...styles.generateBtn,
                ...(loading || !selectedPart || !goal ? styles.generateBtnDisabled : {}),
              }}
              onClick={handleGenerate}
              disabled={loading || !selectedPart || !goal}
            >
              {loading ? (
                <><span style={styles.spinner} /> Building your workout…</>
              ) : 'Generate Workout'}
            </button>

            {/* Results */}
            {result && (
              <div style={styles.resultsSection}>
                <div style={styles.resultsHeader}>
                  <div>
                    <h2 style={styles.resultsTitle}>
                      {result.prescription.bodyPart} · {result.prescription.goal}
                    </h2>
                    <p style={styles.resultsSubtitle}>
                      {result.prescription.sets} sets × {result.prescription.repsLow}–{result.prescription.repsHigh} reps · Rest {result.prescription.rest}
                    </p>
                  </div>
                  <div style={styles.goalBadge}>{result.prescription.goal}</div>
                </div>

                <div style={styles.exerciseList}>
                  {result.exercises.map((ex, i) => (
                    <ExerciseCard
                      key={ex.id || i}
                      exercise={ex}
                      index={i}
                      prescription={result.prescription}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* History view */}
        {view === 'history' && (
          <div style={styles.historySection}>
            <h2 style={styles.sectionTitle}>Workout History</h2>
            {historyLoading && <div style={styles.loading}>Loading…</div>}
            {!historyLoading && history.length === 0 && (
              <div style={styles.empty}>
                No workouts yet. Generate your first one!
              </div>
            )}
            <div style={styles.historyList}>
              {history.map((entry) => (
                <div key={entry.id} style={styles.historyCard}>
                  <div style={styles.historyTop}>
                    <span style={styles.historyPart}>
                      {BODY_PART_ICONS[entry.body_part] || '💪'} {entry.body_part}
                    </span>
                    <span style={styles.historyGoalBadge}>{entry.goal}</span>
                  </div>
                  <div style={styles.historyMeta}>
                    <span>{entry.sets} sets × {entry.reps_low}–{entry.reps_high} reps</span>
                    <span style={styles.historyDate}>
                      {new Date(entry.created_at).toLocaleDateString('en-US', {
                        month: 'short', day: 'numeric', year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div style={styles.historyExercises}>
                    {entry.exercises.slice(0, 5).map((ex, i) => (
                      <span key={i} style={styles.historyExName}>{ex.name}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', background: 'var(--black)' },
  nav: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: '1px solid var(--border)',
    position: 'sticky',
    top: 0,
    background: 'rgba(10,10,10,0.9)',
    backdropFilter: 'blur(12px)',
    zIndex: 10,
  },
  navLogo: { display: 'flex', alignItems: 'center', gap: '8px' },
  logoIcon: { fontSize: '20px' },
  logoText: { fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '18px', color: 'var(--forge)', letterSpacing: '-0.03em' },
  navRight: { display: 'flex', alignItems: 'center', gap: '12px' },
  emailBadge: { fontSize: '13px', color: 'var(--text-muted)' },
  logoutBtn: { background: 'none', color: 'var(--text-dim)', fontSize: '13px', padding: '6px 10px', border: '1px solid var(--border)', borderRadius: '6px' },
  main: { maxWidth: '720px', margin: '0 auto', padding: '24px 20px 60px' },
  tabs: { display: 'flex', gap: '4px', marginBottom: '28px', background: 'var(--surface)', borderRadius: 'var(--radius)', padding: '4px' },
  tab: { flex: 1, padding: '10px', background: 'none', color: 'var(--text-muted)', fontSize: '14px', fontWeight: 500, borderRadius: '8px', transition: 'all var(--transition)' },
  tabActive: { background: 'var(--surface-2)', color: 'var(--text)', fontWeight: 600 },
  generateSection: { display: 'flex', flexDirection: 'column', gap: '28px' },
  section: {},
  sectionTitle: { fontSize: '13px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '12px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '8px' },
  partBtn: {
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
    padding: '14px 8px', background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius)', color: 'var(--text-muted)', transition: 'all var(--transition)',
  },
  partBtnActive: { borderColor: 'var(--forge)', color: 'var(--text)', background: 'var(--forge-glow)' },
  partIcon: { fontSize: '22px' },
  partLabel: { fontSize: '12px', fontWeight: 500 },
  goalRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  goalBtn: {
    display: 'flex', flexDirection: 'column', gap: '4px', padding: '16px',
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', textAlign: 'left', transition: 'all var(--transition)',
  },
  goalBtnActive: { borderColor: 'var(--forge)', background: 'var(--forge-glow)' },
  goalTitle: { fontFamily: 'var(--font-display)', fontSize: '16px', fontWeight: 700, color: 'var(--text)' },
  goalSub: { fontSize: '12px', color: 'var(--text-muted)' },
  errorBox: {
    background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.25)',
    borderRadius: 'var(--radius)', padding: '12px 14px', fontSize: '14px', color: '#ff6b6b',
  },
  generateBtn: {
    width: '100%', padding: '16px', background: 'var(--forge)',
    color: '#fff', fontSize: '15px', fontWeight: 700, borderRadius: 'var(--radius-lg)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
    fontFamily: 'var(--font-display)', letterSpacing: '-0.01em',
    transition: 'opacity var(--transition)',
  },
  generateBtnDisabled: { opacity: 0.5, cursor: 'not-allowed' },
  spinner: {
    width: '18px', height: '18px',
    border: '2px solid rgba(255,255,255,0.3)',
    borderTopColor: '#fff', borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', display: 'inline-block',
  },
  resultsSection: { display: 'flex', flexDirection: 'column', gap: '16px' },
  resultsHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '18px', background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
  },
  resultsTitle: { fontSize: '20px', fontWeight: 700, marginBottom: '4px' },
  resultsSubtitle: { fontSize: '13px', color: 'var(--text-muted)' },
  goalBadge: {
    background: 'var(--forge)', color: '#fff', fontSize: '11px', fontWeight: 700,
    padding: '4px 10px', borderRadius: '20px', textTransform: 'uppercase', letterSpacing: '0.05em',
    flexShrink: 0,
  },
  exerciseList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  historySection: {},
  loading: { color: 'var(--text-muted)', fontSize: '14px', padding: '20px 0' },
  empty: {
    color: 'var(--text-muted)', fontSize: '14px', textAlign: 'center',
    padding: '40px 20px', border: '1px dashed var(--border)', borderRadius: 'var(--radius-lg)',
  },
  historyList: { display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' },
  historyCard: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)', padding: '16px 18px',
    display: 'flex', flexDirection: 'column', gap: '8px',
  },
  historyTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  historyPart: { fontWeight: 600, fontSize: '15px', textTransform: 'capitalize' },
  historyGoalBadge: {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '20px', padding: '2px 10px', fontSize: '11px',
    color: 'var(--forge)', fontWeight: 600, textTransform: 'capitalize',
  },
  historyMeta: { display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--text-muted)' },
  historyDate: {},
  historyExercises: { display: 'flex', flexWrap: 'wrap', gap: '4px' },
  historyExName: {
    background: 'var(--surface-2)', border: '1px solid var(--border)',
    borderRadius: '4px', padding: '2px 8px', fontSize: '12px', color: 'var(--text-muted)',
  },
};
