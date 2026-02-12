import type { MouseEvent } from "react";

interface IProps {
    width?:number;
    height?:number;
    onClick?:(e:MouseEvent<HTMLButtonElement>) => void;
}

export const SendIcon = (props:IProps) => {
    const {
        width,
        height,
        onClick
    } = props;
    const defaultWH = 20;

    return (
        <button onClick={onClick}>
            <img height={height || defaultWH} width={width || defaultWH} style={{
                aspectRatio: "1/1",
                objectFit: 'contain',
                objectPosition: 'center'
            }} src="/send.png" />
        </button>
    )
}