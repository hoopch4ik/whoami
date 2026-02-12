import { useEffect, type PropsWithChildren } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface IProps extends PropsWithChildren {
    requireds?:boolean[];
    text?:string;
}

export const Loader = (props:IProps) => {
    const {
        requireds,
        text,
        children
    } = props;
    const cbTimers:NodeJS.Timeout[] = [];
    const navigate = useNavigate();
    const isShow = !!requireds?.every(bool => bool);

    useEffect(() => {
        if (!isShow) {
            cbTimers.push(
                // через 10 сек. перенаправить на главную
                setTimeout(() => {
                    navigate('/');
                }, 10000),
                // через 5 секунд предупредить, что время ожидания превышено
                setTimeout(() => {
                    toast.info('Превышено время ожидания, через 5 сек. перенеправитесь на главную страницу')
                }, 5000)
            );
        }

        return () => {
            cbTimers.forEach(timer => clearTimeout(timer));
        }
    }, [isShow]);

    if (!isShow) {
        return <p>{text || "Загрузка..."}</p>;
    }
    cbTimers.forEach(timer => clearTimeout(timer));

    return children;
}