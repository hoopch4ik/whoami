import { HomePage } from "@pages/HomePage"
import { NotFoundPage } from "@pages/NotFoundPage"
import { RoomPage } from "@pages/RoomPage"
import { Navigate, Route, Routes } from "react-router-dom"



export const CustomRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<HomePage/>} />
            <Route path="/room/:roomId" element={<RoomPage />} />
            <Route path="/404" element={<NotFoundPage />} />

            <Route path="*" element={<Navigate to="/404" />} />
        </Routes>
    )
}