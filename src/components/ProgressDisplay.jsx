import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import { motion } from 'framer-motion'
import './ProgressDisplay.css'

export default function ProgressDisplay({ progress }) {
  return (
    <motion.div 
      className="progress-display"
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 200 }}
    >
      <div className="progress-circle">
        <CircularProgressbar
          value={progress}
          text={`${progress}%`}
          styles={buildStyles({
            pathColor: progress === 100 ? '#22c55e' : '#667eea',
            textColor: '#333',
            trailColor: '#e5e7eb',
            textSize: '24px',
            pathTransitionDuration: 0.5,
          })}
        />
      </div>
      
      {progress === 100 && (
        <motion.div
          className="complete-badge"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
        >
          ✨ 완성! ✨
        </motion.div>
      )}
    </motion.div>
  )
}
