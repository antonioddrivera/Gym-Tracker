import { useEffect, useState } from 'react'
import type { AppView, Workout } from './types'
import { seedIfEmpty } from './db/seed'
import { getAllWorkouts } from './db/quieries'
import HomeScreen from './pages/HomeScreen'
import CurrentWorkout from './pages/CurrentWorkout'
import CurrentExercise from './pages/CurrentExercise'
import CurrentWorkoutSummary from './pages/CurrentWorkoutSummary'
import CompleteScreen from './pages/CompleteScreen'
import History from './pages/History'
import WorkoutSummary from './pages/WorkoutSummary'
import Settings from './pages/Settings'
import Profile from './pages/Profile'
import WeightCheckin from './pages/WeightCheckin'
import BodyMetricsPage from './pages/BodyMetricsPage'


useEffect(() => {
  seedIfEmpty()
}, [])

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home')
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null)
  const [activeExerciseId, setActiveExerciseId] = useState<number | null>(null)
  const [pendingSets, setPendingSets] = useState<Set[]>([])
  
  
  return (
    <div>
      {currentView === 'home' && (
        <HomeScreen
          onNavigate={setCurrentView}
          onStartWorkout={setActiveWorkout}
        />
      )}
      {currentView === 'current-workout' && (
        <CurrentWorkout
          onNavigate={setCurrentView}
          workout={activeWorkout}
        />
      )}
      {currentView === 'current-exercise' && (
        <CurrentExercise
          onNavigate={setCurrentView}
          onSave={() => {
            // save logic goes here later when you hook up the db
            console.log('exercise saved')
          }}
        />
      )}
      {currentView === 'current-workout-summary' && (
        <CurrentWorkoutSummary
          onNavigate={setCurrentView}
          workout={activeWorkout}
        />
      )}
      {currentView === 'complete-screen' && <CompleteScreen onNavigate={setCurrentView} />}
      {currentView === 'history' && (
        <History 
          onNavigate={setCurrentView} 
          workouts={[]}  
        />
        )}
      {currentView === 'workout-summary' && (
        <WorkoutSummary 
          onNavigate={setCurrentView}
          workout={activeWorkout} 
        />
        )}
      {currentView === 'settings' && <Settings onNavigate={setCurrentView} />}
      {currentView === 'profile' && <Profile onNavigate={setCurrentView} />}
      {currentView === 'weight-checkin' && <WeightCheckin onNavigate={setCurrentView} />}
      {currentView === 'body-metrics' && <BodyMetricsPage onNavigate={setCurrentView} />}
      
    </div>
  )
}