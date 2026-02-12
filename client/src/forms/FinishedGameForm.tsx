import { gameActions } from "@store/slices/gameSlice";
import { roomActions } from "@store/slices/roomSlice";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom"


export const FinishedGameForm = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    function handleMenu() {
        dispatch(gameActions.resetGame());
        dispatch(roomActions.resetRoom());
        navigate("/");
    }

    return (
        <div className="">
            <h2>Игра закончена</h2>
            <p>
                <strong>Комната больше неактивна</strong>
            </p>
            <button className="btn info" onClick={handleMenu}>
                Меню
            </button>
        </div>
    )
}