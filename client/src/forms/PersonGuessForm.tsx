import type { IInitialState } from "@interfaces/store.interface";
import { socketService } from "@services/SocketService";
import { TriggerService } from "@services/TriggerService";
import { gameActions } from "@store/slices/gameSlice";
import { type SubmitEvent } from "react";
import { useDispatch, useSelector } from "react-redux";

interface IFormCollection {
    whois:HTMLInputElement;
}

export const PersonGuessForm = () => {
    const dispatch = useDispatch();
    const {room} = useSelector((state:IInitialState) => state.temp.room);
    const triggerService = new TriggerService();

    function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
        e.preventDefault();

        const elements = (e.target.elements as HTMLFormControlsCollection & IFormCollection);
        const {whois} = elements;

        const whoisMessage = whois.value.trim();
        socketService.sendMessage('whoisGuess', {roomId:room?.id, text:whoisMessage}, (payload: {
            success:boolean,
            data:{
                whoisGuess:string
            }
        }) => {
            const {
                success,
                data
            } = payload;

            if (success) {
                dispatch(gameActions.setWrittenWhois(data.whoisGuess));
                triggerService.disActive("whoisGuess");
            }
        });
        whois.value = "";
    }

    return (
        <form onSubmit={handleSubmit}>
            <h2>Загадайте персонажа</h2>
            <input type="text" name="whois" placeholder="Ввод..." />
            <button className="btn success">Загадать</button>
        </form>
    )
}