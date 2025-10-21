import { motion } from 'framer-motion'
import './RecentColors.css'

export default function RecentColors({ colors, onColorSelect }) {
  if (colors.length === 0) return null

  return (
    <motion.div 
      className="recent-colors"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="recent-colors-label">최근 사용</div>
      <div className="recent-colors-list">
        {colors.map((color, index) => (
          <motion.button
            key={`${color}-${index}`}
            className="recent-color-btn"
            style={{ background: color }}
            onClick={() => onColorSelect(color)}
            whileTap={{ scale: 0.9 }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: index * 0.05 }}
          />
        ))}
      </div>
    </motion.div>
  )
}
