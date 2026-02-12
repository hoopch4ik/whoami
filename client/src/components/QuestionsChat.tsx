import type { IInitialState } from "@interfaces/store.interface"
import { useSelector } from "react-redux";
import { type SubmitEvent } from "react";
import { socketService } from "@services/SocketService";

interface IFormCollection {
    question:HTMLInputElement;
}

export const QuestionsChat = () => {
    const {messages} = useSelector((state:IInitialState) => state.temp.game);
    const {room} = useSelector((state:IInitialState) => state.temp.room);
    const questions = Object.values(messages).filter(mess => mess.type == 'question');


    function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const elements = (e.target.elements as HTMLFormControlsCollection & IFormCollection);
        const {question} = elements;

        socketService.sendMessage('whoamiQuestion', {roomId:room?.id, text:question.value});
        question.value = "";
    }

    return (
        <div className="sidebarGame">
            <h2 className="sidebarTitle">Вопросы</h2>
            <div className="sidebarContent">
                <div className="sidebarList">
                    {!questions.length ?
                    <p className="messageSystem">Пусто</p> :
                    questions.map(mess => {
                        const answers = Object.values(mess.answered);
                        
                        const positiveAnswerCount = answers.filter(a => a == "yes").length;
                        const neutralAnswerCount = answers.filter(a => a == "middle").length;
                        const negativeAnswerCount = answers.filter(a => a == "no").length;

                        return <div key={mess.id} className="message question">
                            <p className="messageText">{mess.text}</p>
                            <p className="answerQuestion">
                                <span> {positiveAnswerCount} </span>
                                <span> {neutralAnswerCount} </span>
                                <span> {negativeAnswerCount} </span>
                            </p>
                        </div>
                    })}
                </div>

                <form className="sidebarOtherContent" onSubmit={handleSubmit}>
                    <input type="text" name="question" className="messageInput" placeholder="Вопрос..."/>
                    <button className="btn send-btn">Отправить</button>
                </form>
            </div>
        </div>
    );
}