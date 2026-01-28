import { HashRouter as Router, Routes, Route } from 'react-router'
import MainLayout from './rootlayout'
import MessageView from './pages/message'
import { useSocketListener } from './hooks/useSocket'

function App() {
  useSocketListener()
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<MessageView />} />
          <Route path="/chat/:chatId" element={<div>message</div>} />
        </Route>
      </Routes>
    </Router>
  )
}

export default App
