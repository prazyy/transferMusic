"use client"

interface ProgressBarProps {
  current: number
  total: number
  label?: string
  className?: string
}

export default function ProgressBar({ current, total, label, className = "" }: ProgressBarProps) {
  const percentage = total > 0 ? Math.round((current / total) * 100) : 0

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <div className="flex justify-between text-sm text-gray-400 mb-2">
          <span>{label}</span>
          <span>{current}/{total} ({percentage}%)</span>
        </div>
      )}
      <div className="w-full bg-gray-800 rounded-full h-2">
        <div 
          className="bg-green-500 h-2 rounded-full transition-all duration-300 ease-out"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}
