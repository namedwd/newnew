import { motion } from 'framer-motion'
import './ContinueDialog.css'

export default function ContinueDialog({ progress, onContinue, onStartNew }) {
  return (
    <div className="continue-dialog-overlay">
      <motion.div 
        className="continue-dialog"
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
      >
        <div className="continue-dialog-icon">🎨</div>
        <h2>이어서 하시겠어요?</h2>
        <p className="continue-dialog-progress">
          <strong>{progress}%</strong> 완성된 작업이 있어요!
        </p>
        
        <div className="continue-dialog-preview">
          {/* 썸네일 미리보기 (선택사항) */}
          <div className="preview-placeholder">
            저장된 작업 미리보기
          </div>
        </div>
        
        <div className="continue-dialog-buttons">
          <motion.button
            className="btn-continue"
            onClick={onContinue}
            whileTap={{ scale: 0.95 }}
          >
            ✨ 이어서 하기
          </motion.button>
          
          <motion.button
            className="btn-new"
            onClick={onStartNew}
            whileTap={{ scale: 0.95 }}
          >
            🔄 처음부터 다시
          </motion.button>
        </div>
        
        <p className="continue-dialog-note">
          💡 처음부터 다시 하면 이전 작업은 삭제돼요
        </p>
      </motion.div>
    </div>
  )
}
