import { Outlet } from 'react-router-dom'

export default function App() {
    return (
        <div className="flex flex-col h-full bg-gray-950 text-gray-100 overflow-hidden">
            <Outlet />
        </div>
    )
}
