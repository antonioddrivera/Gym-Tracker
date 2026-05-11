import { useEffect, useState } from 'react'
import type { AppView, Workout, Set, Exercise } from './types'
import { seedIfEmpty , getAllWorkouts} from './db/queries'
import { db } from './db/index'
import HomeScreen from './pages/HomeScreen'
import CurrentWorkout from './pages/CurrentWorkout'
import ExercisePicker from './pages/ExercisePicker'
import ActiveSet from './pages/ActiveSet'
import WorkoutRecap from './pages/WorkoutRecap'
import History from './pages/History'
import WorkoutSummary from './pages/WorkoutSummary'
import Profile from './pages/Profile'
import WeightCheckin from './pages/WeightCheckin'
import BodyMetricsPage from './pages/BodyMetricsPage'
import Settings from './pages/Settings'

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home')
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(null)
  const [pendingSets, setPendingSets] = useState<Set[]>([])
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null)
  const [workoutStartTime, setWorkoutStartTime] = useState<number | null>(null)
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(null)

  useEffect(() => {
    seedIfEmpty()
    getAllWorkouts().then(setWorkouts)
  }, [])

  const handleStartWorkout = (workout: Workout) => {
    setActiveWorkout(workout)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(Date.now())
    setCurrentView('current-workout')
  }

  const handleCancelWorkout = async () => {
    if (activeWorkout?.id) {
      await db.workouts.delete(activeWorkout.id)
    }
    setActiveWorkout(null)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(null)
    setCurrentView('home')
  }

  const handleFinishWorkout = (savedWorkout: Workout) => {
    setWorkouts(prev => [savedWorkout, ...prev])
    setActiveWorkout(null)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(null)
    setCurrentView('home')
  }

  return (
    <div>
      {currentView === 'home' && (
        <HomeScreen
          onNavigate={setCurrentView}
          onStartWorkout={handleStartWorkout}
        />
      )}
      {currentView === 'current-workout' && (
        <CurrentWorkout
          onNavigate={setCurrentView}
          workout={activeWorkout}
          pendingSets={pendingSets}
          workoutStartTime={workoutStartTime}
          onCancelWorkout={handleCancelWorkout}
        />
      )}
      {currentView === 'exercise-picker' && (
        <ExercisePicker
          onNavigate={setCurrentView}
          workout={activeWorkout}
          onSelectExercise={(exercise) => {
            setActiveExercise(exercise)
            setCurrentView('active-set')
          }}
        />
      )}
      {currentView === 'active-set' && (
        <ActiveSet
          onNavigate={setCurrentView}
          exercise={activeExercise}
          workoutId={activeWorkout?.id ?? null}
          workout={activeWorkout}
          pendingSets={pendingSets}
          onAddSet={(set) => setPendingSets(prev => [...prev, set])}
          onUpdateSet={(updatedSet) => {
            setPendingSets(prev =>
              prev.map(s => s.id === updatedSet.id ? updatedSet : s)
            )
          }}
        />
      )}
      {currentView === 'workout-recap' && (
        <WorkoutRecap
          onNavigate={setCurrentView}
          workout={activeWorkout}
          pendingSets={pendingSets}
          workoutStartTime={workoutStartTime}
          onFinish={handleFinishWorkout}
        />
      )}

      {currentView === 'history' && (
        <History
          onNavigate={setCurrentView}
          workouts={workouts}
          onSelectWorkout={setSelectedWorkoutId}
        />
      )}

      {currentView === 'workout-summary' && (
        <WorkoutSummary
          onNavigate={(view) => {
            // refresh workouts when coming back from summary
            getAllWorkouts().then(setWorkouts)
            setCurrentView(view)
          }}
          workoutId={selectedWorkoutId}
        />
      )}
      {currentView === 'profile' && (
        <Profile onNavigate={setCurrentView} />
      )}
      {currentView === 'weight-checkin' && (
        <WeightCheckin onNavigate={setCurrentView} />
      )}
      {currentView === 'body-metrics' && (
        <BodyMetricsPage onNavigate={setCurrentView} />
      )}
      {currentView === 'settings' && (
        <Settings onNavigate={setCurrentView} />
      )}
    </div>
  )
}