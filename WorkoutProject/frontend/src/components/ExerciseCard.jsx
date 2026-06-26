import { useState } from 'react';

export default function ExerciseCard({ exercise, index, prescription }) {
  const [expanded, setExpanded] = useState(false);

  const muscles = [
    ...(exercise.muscles || []),
    ...(exercise.muscles_secondary || []),
  ].filter(Boolean).slice(0, 3);

  return (
    <div style={{ ...styles.card, animationDelay: `${index * 80}ms` }} className="fade-up">
      <div style={styles.header} onClick={() => setExpanded(!expanded)}>
        <div style={styles.meta}>
          <span style={styles.number}>0{index + 1}</span>
          <div>
            <h3 style={styles.name}>{exercise.name}</h3>
            <div style={styles.tags}>
              {muscles.map((m, i) => (
                <span key={i} style={styles.tag}>
                  {typeof m === 'object' ? m.name || m : m}
                </span>
              ))}
              {exercise.difficulty && (
                <span style={{ ...styles.tag, ...styles.diffTag }}>
                  {exercise.difficulty}
                </span>
              )}
            </div>
          </div>
        </div>
        <div style={styles.prescription}>
          <div style={styles.prescLine}>
            <span style={styles.prescNum}>{prescription.sets}</span>
            <span style={styles.prescLabel}>sets</span>
          </div>
          <div style={styles.prescDivider} />
          <div style={styles.prescLine}>
            <span style={styles.prescNum}>{prescription.repsLow}–{prescription.repsHigh}</span>
            <span style={styles.prescLabel}>reps</span>
          </div>
          <button style={styles.chevron} aria-label="toggle details">
            {expanded ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {expanded && (
        <div style={styles.details} className="fade-up">
          {exercise.videoUrl && (
            <video
              src={exercise.videoUrl}
              autoPlay
              loop
              muted
              playsInline
              style={styles.video}
            />
          )}
          {!exercise.videoUrl && exercise.imageUrl && (
            <img src={exercise.imageUrl} alt={exercise.name} style={styles.image} />
          )}
          {exercise.description && (
            <p style={styles.description}
              dangerouslySetInnerHTML={{ __html: exercise.description }}
            />
          )}
          <div style={styles.restRow}>
            <span style={styles.restLabel}>Rest between sets:</span>
            <span style={styles.restVal}>{prescription.rest}</span>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'var(--surface)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    transition: 'border-color var(--transition)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '18px 20px',
    cursor: 'pointer',
    gap: '12px',
  },
  meta: { display: 'flex', alignItems: 'flex-start', gap: '14px', flex: 1, minWidth: 0 },
  number: {
    fontFamily: 'var(--font-display)',
    fontSize: '28px',
    fontWeight: 700,
    color: 'var(--forge)',
    lineHeight: 1,
    flexShrink: 0,
    minWidth: '36px',
  },
  name: { fontSize: '15px', fontWeight: 600, marginBottom: '6px', lineHeight: 1.3 },
  tags: { display: 'flex', flexWrap: 'wrap', gap: '4px' },
  tag: {
    background: 'var(--surface-2)',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    padding: '2px 8px',
    fontSize: '11px',
    color: 'var(--text-muted)',
    textTransform: 'capitalize',
  },
  diffTag: { color: 'var(--forge)', borderColor: 'var(--forge-dim)' },
  prescription: { display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 },
  prescLine: { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  prescNum: { fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700 },
  prescLabel: { fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' },
  prescDivider: { width: '1px', height: '28px', background: 'var(--border)' },
  chevron: { background: 'none', color: 'var(--text-dim)', fontSize: '11px', padding: '4px' },
  details: {
    borderTop: '1px solid var(--border)',
    padding: '16px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  video: {
    width: '100%',
    maxHeight: '200px',
    objectFit: 'cover',
    borderRadius: 'var(--radius)',
    background: '#000',
  },
  image: {
    width: '100%',
    maxHeight: '200px',
    objectFit: 'cover',
    borderRadius: 'var(--radius)',
  },
  description: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    lineHeight: 1.6,
  },
  restRow: { display: 'flex', gap: '8px', alignItems: 'center' },
  restLabel: { fontSize: '12px', color: 'var(--text-dim)' },
  restVal: { fontSize: '12px', color: 'var(--forge)', fontWeight: 600 },
};
