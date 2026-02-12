import type { IInitialState } from "@interfaces/store.interface";
import { socketService } from "@services/SocketService";
import { authActions } from "@store/slices/authSlice";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";



export const Menu = () => {
    const roomIdRef = useRef<HTMLInputElement>(null);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const {room} = useSelector((state:IInitialState) => state.temp.room);

    useEffect(() => {
        if (room) {
            navigate(`/room/${room.id}`);
        }
    }, [room]);

    function handleCreateRoom() {
        socketService.sendMessage('createRoom', null);
    }

    function handleJoinRoom() {
        if (roomIdRef.current) {
            socketService.sendMessage('joinRoom', {roomId:roomIdRef.current.value.trim()});
        }
    }

    function handleLogOut() {
        dispatch(authActions.resetAuth());
        socketService.disconnect();
    }

    return (
        <div id="menu">
            <div className="">
                <button className="btn info" onClick={handleCreateRoom}>Создать комнату</button>
                <div>
                    <input ref={roomIdRef} type="text" name="" id="" />
                    <button className="btn info" onClick={handleJoinRoom}>Войти в комнату</button>
                </div>

                <button className="btn danger" onClick={handleLogOut}>Выйти</button>
            </div>
        </div>
    )
}