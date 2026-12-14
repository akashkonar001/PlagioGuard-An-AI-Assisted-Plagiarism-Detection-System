import { useEffect, useState } from 'react'
import './SimilarityGauge.css'

interface SimilarityGaugeProps {
  score: number
}

function getColor(score: number): string {
  if (score <= 15) return '#16a34a'
  if (score <= 35) return '#ca8a04'
  if (score <= 60) return '#dc2626'
  return '#991b1b'
}

export default function SimilarityGauge({ score }: SimilarityGaugeProps) {
  const [current, setCurrent] = useState(0)
  const radius = 50
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (current / 100) * circumference
  const color = getColor(score)

  useEffect(() => {
    let val = 0
    const step = score / 60 // ~60 frames
    const id = setInterval(() => {
      val += step
      if (val >= score) { setCurrent(score); clearInterval(id) }
      else setCurrent(Math.round(val))
    }, 16)
    return () => clearInterval(id)
  }, [score])

  return (
    <div className="gauge">
      <svg viewBox="0 0 120 120" className="gauge-svg">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="var(--clr-border)" strokeWidth="8" />
        <circle
          cx="60" cy="60" r={radius}
          fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 60 60)"
        />
      </svg>
      <div className="gauge-text">
        <span className="gauge-num" style={{ color }}>{current}%</span>
        <span className="gauge-lbl">Similarity</span>
      </div>
    </div>
  )
}
