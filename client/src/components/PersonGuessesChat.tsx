import type { IInitialState } from "@interfaces/store.interface";
import { useSelector } from "react-redux";
import { type SubmitEvent } from "react";
import { socketService } from "@services/SocketService";


interface IFormCollection {
    whoami:HTMLInputElement;
}

export const PersonGuessesChat = () => {
    const {messages} = useSelector((state:IInitialState) => state.temp.game);
    const {room} = useSelector((state:IInitialState) => state.temp.room);
    const whoamiGuessList = Object.values(messages).filter(mess => mess.type == 'whoami');

    function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
            e.preventDefault();
    
            const elements = (e.target.elements as HTMLFormControlsCollection & IFormCollection);
            const {whoami} = elements;
    
            socketService.sendMessage('whoamiGuess', {roomId:room?.id, text:whoami.value});
            whoami.value = "";
        }

    return (
        <div className="sidebarGame chat whoami guess-column">
            <h2 className="sidebarTitle">Кто я?</h2>
            <div className="sidebarContent">
                <div className="sidebarList">
                    {!whoamiGuessList.length ?
                    <p className="messageSystem">Пусто</p> :
                    whoamiGuessList.map(mess =>
                    <div key={mess.id} className="message whoami">
                        <p className="message-text">{mess.text}</p>
                    </div>)}
                </div>

                <form onSubmit={handleSubmit} className="sidebarOtherContent">
                    <input type="text" name="whoami" className="messageInput" placeholder="Ваш ответ..."/>
                    <button className="btn send-btn">Отправить</button>
                </form>
            </div>
        </div>
    );
}