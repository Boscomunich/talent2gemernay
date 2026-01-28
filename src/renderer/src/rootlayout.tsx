import { Outlet } from 'react-router'
import ChatList from './pages/chatlist'
import { ConnectionManager } from './components/connection-manager'

export default function MainLayout() {
  return (
    <div className="flex justify-start ">
      <ConnectionManager />
      <div className="w-sm fixed left-0 top-10 ">
        <ChatList />
      </div>
      <div className="fixed right-0 top-10 w-[calc(100%-384px)] ">
        <Outlet />
      </div>
    </div>
  )
}
