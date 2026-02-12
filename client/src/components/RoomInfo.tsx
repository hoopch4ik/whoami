import type { IInitialState } from "@interfaces/store.interface";
import { gameActions } from "@store/slices/gameSlice";
import { roomActions } from "@store/slices/roomSlice";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export const RoomInfo = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const {room} = useSelector((state:IInitialState) => state.temp.room);

    // выход из комнаты
    function handleLogOut() {
        dispatch(roomActions.resetRoom());
        dispatch(gameActions.resetGame());
        navigate('/');
    }

    // Коировать id комнаты
    async function copyRoomId() {
        try {
        if (room) {
            // Современный Clipboard API
            await navigator.clipboard.writeText(room.id);
            toast.success('ID скопировался!');
        }
        } catch (err) {
            toast.error('Ошибка');
        }
    }

    return (
        <header>
            <button className="btn copy-btn" onClick={copyRoomId}>Скопировать ID комнаты</button>
            <button className="btn exit-btn" onClick={handleLogOut}>Выйти из комнаты</button>
        </header>
    )
}