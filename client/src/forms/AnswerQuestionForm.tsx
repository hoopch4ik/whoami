import type { IInitialState } from "@interfaces/store.interface";
import { socketService } from "@services/SocketService";
import { TriggerService } from "@services/TriggerService";
import type { SubmitEvent } from "react";
import { useSelector } from "react-redux";



interface IFormCollection {
    answer:HTMLInputElement;
}

export const AnswerQuestionForm = () => {
    const {currentQuestionId} = useSelector((state:IInitialState) => state.temp.game);
    const {messages, usersWhoami} = useSelector((state:IInitialState) => state.temp.game);
    const triggerService = new TriggerService();

    if (!currentQuestionId) return null;
    const question = messages[currentQuestionId];
    if (!question) return null;


    function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const elements = (e.target.elements as HTMLFormControlsCollection & IFormCollection);
        const {
            answer
        } = elements;


        socketService.sendMessage('answerQuestion', {
            roomId:question.roomId,
            questionId:question.id,
            text:answer.value
        });
        answer.value = "";

        triggerService.disActive('answerQuestion');
    }

    console.log(usersWhoami)

    return (
        <form onSubmit={handleSubmit}>
            <fieldset>
                <legend>
                    <span>Вопрос: "{question.text}"</span> <br />
                    <span>Загаданный персонаж: {usersWhoami[question.senderId]}</span>
                </legend>
                
                <div>
                    <input type="radio" id="yes" name="answer" defaultValue="yes" defaultChecked />
                    <label htmlFor="yes">Да</label>
                </div>

                <div>
                    <input type="radio" id="middle" name="answer" defaultValue="middle" defaultChecked />
                    <label htmlFor="middle">Да/Нет</label>
                </div>

                <div>
                    <input type="radio" id="no" name="answer" defaultValue="no" defaultChecked />
                    <label htmlFor="no">Нет</label>
                </div>

            </fieldset>

            <button className="btn success">Ответить</button>
        </form>
    )
}