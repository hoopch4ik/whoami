

interface IProps {
    text?:string;
}

export const NotFoundPage = (props:IProps) => {
    const content = props.text || "Страница не найдена";

    return (
        <div className="notFound">
            <strong>{content}</strong>
        </div>
    )
}