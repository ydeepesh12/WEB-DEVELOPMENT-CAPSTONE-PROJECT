export default function StarRating({ rating = 0, onChange }) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
      {stars.map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!onChange}
            onClick={() => onChange && onChange(star)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: onChange ? 'pointer' : 'default',
              fontSize: onChange ? '1.35rem' : '1rem',
              color: filled ? '#f59e0b' : '#cbd5e1',
              lineHeight: 1,
            }}
            aria-label={`${star} star`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
