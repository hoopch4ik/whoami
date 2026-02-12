import type { MouseEvent } from "react";

interface IProps {
    onClick?:(e:MouseEvent<HTMLButtonElement>) => void;
}

export const SendDefault = (props:IProps) => {
    const {
        onClick
    } = props;

    return (
        <button className="btn success" onClick={onClick}>
            Отправить
        </button>
    )
}