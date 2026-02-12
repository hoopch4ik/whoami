import { useSelector } from "react-redux"
import { ModalWindow } from "./ModalWindow"
import { AnswerQuestionForm } from "@forms/AnswerQuestionForm"
import { PersonGuessForm } from "@forms/PersonGuessForm"
import type { IInitialState } from "@interfaces/store.interface"
import { socketService } from "@services/SocketService"


export const RoomPanel = () => {
    const {room} = useSelector((state:IInitialState) => state.temp.room);
    const {game, writtenWhois} = useSelector((state: IInitialState) => state.temp.game);
    const {user} = useSelector((state: IInitialState) => state.constant.auth);

    function handleStart() {
        socketService.sendMessage('startGame', {roomId:room?.id});
    }

    return (
        <div className="info-panel">
            <p className="info-text">Вы: 
                <strong> {user?.nice_name}</strong>
            </p>
            {writtenWhois && <p className="info-text">Ваше загаданное слово: 
                <strong> {writtenWhois}</strong>
                </p>}
            {
                game ?
                <p className="info-text">Текущий ID игры: 
                    <strong> {game.id}</strong>
                </p> :
                room?.hostId == user?.id && <button onClick={handleStart} className="btn success">Начать игру</button>
            }

            <ModalWindow isShowModal={!writtenWhois} showOpenModal={{text:"Загадать"}} useTrigger="whoisGuess" defaultShow={!writtenWhois} element={<PersonGuessForm />} />
            <ModalWindow useTrigger="answerQuestion" defaultShow={false} element={<AnswerQuestionForm />} />
        </div>
    );
}