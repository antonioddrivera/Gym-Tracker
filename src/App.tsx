import { useEffect, useState } from 'react'
import type { AppView, Workout, Set, Exercise } from './types'
import { getAllWorkouts } from './db/queries'
import { saveActiveSession, loadActiveSession, clearActiveSession } from './utils'
import { getCurrentUser, logout, setUnauthorizedHandler, type User } from './api'
import { findLocalData, importLocalData, markLocalDataHandled } from './db/localImport'
import Login from './pages/Login'
import ConfirmModal from './components/ConfirmModal'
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
  // restore an in-progress workout if the browser reloaded the page (e.g. phone was locked)
  const [savedSession] = useState(loadActiveSession)
  const [currentView, setCurrentView] = useState<AppView>(savedSession?.currentView ?? 'home')
  const [activeWorkout, setActiveWorkout] = useState<Workout | null>(savedSession?.activeWorkout ?? null)
  const [pendingSets, setPendingSets] = useState<Set[]>(savedSession?.pendingSets ?? [])
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(savedSession?.activeExercise ?? null)
  const [workoutStartTime, setWorkoutStartTime] = useState<number | null>(savedSession?.workoutStartTime ?? null)
  const [workouts, setWorkouts] = useState<Workout[]>([])
  const [selectedWorkoutId, setSelectedWorkoutId] = useState<number | null>(null)

  // undefined = still checking the session, null = logged out
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [localDataSummary, setLocalDataSummary] = useState<string | null>(null)
  const [importMessage, setImportMessage] = useState<string | null>(null)

  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null))
    getCurrentUser().then(setUser).catch(() => setUser(null))
  }, [])

  useEffect(() => {
    if (!user) return
    getAllWorkouts().then(setWorkouts).catch(err => console.error('Failed to load workouts', err))
    // offer to move data this device stored before the server existed
    findLocalData().then(setLocalDataSummary)
  }, [user])

  const handleImport = async () => {
    setLocalDataSummary(null)
    try {
      const counts = await importLocalData()
      setImportMessage(`Imported ${counts.workouts} workouts, ${counts.sets} sets and ${counts.bodyMetrics} weigh-ins.`)
      getAllWorkouts().then(setWorkouts)
    } catch (err) {
      setImportMessage(`Import failed: ${err instanceof Error ? err.message : 'unknown error'}. It will be offered again next time.`)
    }
  }

  const handleSkipImport = () => {
    markLocalDataHandled()
    setLocalDataSummary(null)
  }

  const handleLogout = async () => {
    await logout().catch(() => {})
    setWorkouts([])
    setUser(null)
  }

  // keep the in-progress workout saved so it survives reloads
  useEffect(() => {
    if (activeWorkout) {
      saveActiveSession({ currentView, activeWorkout, pendingSets, activeExercise, workoutStartTime })
    } else {
      clearActiveSession()
    }
  }, [currentView, activeWorkout, pendingSets, activeExercise, workoutStartTime])

  // the rest timer counts from the most recently logged set still in the workout, so deleting an
  // accidental set puts it back to the set before
  const loggedTimes = pendingSets.map(s => s.loggedAt).filter((t): t is number => t !== undefined)
  const restStartTime = loggedTimes.length > 0 ? Math.max(...loggedTimes) : null

  const handleStartWorkout = (workout: Workout) => {
    setActiveWorkout(workout)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(Date.now())
    setCurrentView('current-workout')
  }

  // nothing is saved on the server until the workout is finished, so cancelling only clears it here
  const handleCancelWorkout = () => {
    setActiveWorkout(null)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(null)
    setCurrentView('home')
  }

  // remove a set and renumber the rest of that exercise's sets
  const handleDeleteSet = (deleted: Set) => {
    setPendingSets(prev => {
      let setNumber = 0
      return prev
        .filter(s => s.id !== deleted.id)
        .map(s => s.exerciseId === deleted.exerciseId ? { ...s, setNumber: ++setNumber } : s)
    })
  }

  // temporary ids until the workout is saved; the server assigns the real ones
  const handleAddSet = (set: Omit<Set, 'id' | 'workoutId'>) => {
    const now = Date.now()
    setPendingSets(prev => [...prev, { ...set, id: now, workoutId: activeWorkout?.id ?? now, loggedAt: now }])
  }

  const handleDeleteExercise = (exerciseId: number) => {
    setPendingSets(prev => prev.filter(s => s.exerciseId !== exerciseId))
  }

  const handleFinishWorkout = (savedWorkout: Workout) => {
    setWorkouts(prev => [savedWorkout, ...prev])
    setActiveWorkout(null)
    setPendingSets([])
    setActiveExercise(null)
    setWorkoutStartTime(null)
    setCurrentView('home')
  }

  if (user === undefined) return null

  if (user === null) return <Login onLoggedIn={setUser} />

  return (
    <div>
      {localDataSummary && (
        <ConfirmModal
          message={`This device has data saved from before you had an account: ${localDataSummary}. Import it into ${user.username}'s account?`}
          confirmLabel="Import"
          cancelLabel="Don't import"
          onConfirm={handleImport}
          onCancel={handleSkipImport}
          destructive={false}
        />
      )}
      {importMessage && (
        <ConfirmModal
          message={importMessage}
          confirmLabel="OK"
          onConfirm={() => setImportMessage(null)}
          destructive={false}
        />
      )}
      {currentView === 'home' && (
        <HomeScreen
          onNavigate={setCurrentView}
          onStartWorkout={handleStartWorkout}
          username={user.username}
          onLogout={handleLogout}
          workouts={workouts}
        />
      )}
      {currentView === 'current-workout' && (
        <CurrentWorkout
          onNavigate={setCurrentView}
          workout={activeWorkout}
          pendingSets={pendingSets}
          workoutStartTime={workoutStartTime}
          restStartTime={restStartTime}
          onCancelWorkout={handleCancelWorkout}
          onOpenExercise={(exercise) => {
            setActiveExercise(exercise)
            setCurrentView('active-set')
          }}
          onDeleteExercise={handleDeleteExercise}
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
          workout={activeWorkout}
          pendingSets={pendingSets}
          restStartTime={restStartTime}
          onAddSet={handleAddSet}
          onUpdateSet={(updatedSet) => {
            setPendingSets(prev =>
              prev.map(s => s.id === updatedSet.id ? updatedSet : s)
            )
          }}
          onDeleteSet={handleDeleteSet}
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
        // opened from the home menu, or from the workout screen mid-workout
        <Settings onClose={() => setCurrentView(activeWorkout ? 'current-workout' : 'home')} />
      )}
    </div>
  )
}