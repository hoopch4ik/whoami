import { type FormEvent } from "react";
import { socketService } from "@services/SocketService";


interface IHTMLCollection {
    nice_name:HTMLInputElement;
}


export const Auth = () => {
    // обработка входа
    function handleSubmit(e:FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const elements = ((e.target as HTMLFormElement).elements as HTMLCollection & IHTMLCollection);
        const {
            nice_name
        } = elements;

        // отправка данных для входа
        socketService.connect({
            nice_name: nice_name.value,
        });
    }


    return (
        <form onSubmit={handleSubmit} id="auth">
            <label htmlFor="nice_name">
                <p className="labelItem">Имя:</p>
                <input id="nice_name" name="nice_name" type="text" />
            </label>

            <button className="btn info">Войти</button>
        </form>
    )
}