import { createBrowserRouter, Link, Outlet, RouterProvider, useLocation } from 'react-router'
import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { DemoProvider, useDemo } from './data/demoState'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import GlassButton from './components/GlassButton'
import Home from './pages/Home'
import LiveMatches from './pages/LiveMatches'
import MatchCentre from './pages/MatchCentre'
import Predictions from './pages/Predictions'
import Leaderboard from './pages/Leaderboard'
import FanChat from './pages/FanChat'
import AskAI from './pages/AskAI'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import AdminDashboard from './pages/AdminDashboard'

function Shell() {
  const { pathname } = useLocation()
  const { toast } = useDemo()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return <><a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-4">Skip to content</a><Navbar /><main id="main" className="min-h-[65vh]"><Outlet /></main><Footer /><div role="status" className="fixed right-4 bottom-5 z-50 max-w-[calc(100%-2rem)]">{toast && <div className="rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white shadow-xl">{toast}</div>}</div></>
}

const router = createBrowserRouter([{
  path: '/', element: <MotionConfig reducedMotion="user"><DemoProvider><Shell /></DemoProvider></MotionConfig>,
  children: [
    { index: true, Component: Home },
    ...[['live', LiveMatches], ['match/:id?', MatchCentre], ['predictions', Predictions], ['leaderboard', Leaderboard], ['fan-chat', FanChat], ['ask-ai', AskAI], ['login', Login], ['signup', Signup], ['profile', Profile], ['admin', AdminDashboard]].map(([path, Component]) => ({ path, Component })),
    { path: '*', element: <div className="mx-auto max-w-3xl px-5 py-24"><h1 className="mb-6 text-4xl font-extrabold">That page is out of play.</h1><GlassButton to="/">Back to Home</GlassButton></div> },
  ],
}])

export default function App() { return <RouterProvider router={router} /> }
