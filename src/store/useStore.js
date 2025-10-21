import { create } from 'zustand'
import { persist } from 'zustand/middleware'

/**
 * 전역 상태 관리 (Zustand)
 */
export const useStore = create(
  persist(
    (set) => ({
      // 최근 사용 색상
      recentColors: [],
      addRecentColor: (color) =>
        set((state) => ({
          recentColors: [
            color,
            ...state.recentColors.filter((c) => c !== color),
          ].slice(0, 10), // 최대 10개
        })),

      // 설정
      soundEnabled: true,
      toggleSound: () =>
        set((state) => ({ soundEnabled: !state.soundEnabled })),

      // 통계
      stats: {
        totalCompleted: 0,
        totalTimeSpent: 0,
        favoriteColor: '#FF0000',
      },
      updateStats: (newStats) =>
        set((state) => ({
          stats: { ...state.stats, ...newStats },
        })),
    }),
    {
      name: 'coloring-app-storage',
    }
  )
)
