import { TriggerService } from "@services/TriggerService";
import { useEffect, useState, type ReactNode } from "react"

interface IProps {
    element:ReactNode;
    defaultShow:boolean;
    useTrigger?:string;
    isShowModal?:boolean;
    showOpenModal?: {
        text:string;
    }
    isNotClose?:boolean;
}

export const ModalWindow = (props:IProps) => {
    const {
        element,
        defaultShow,
        useTrigger,
        isShowModal,
        showOpenModal,
        isNotClose
    } = props;
    const [isShow, setIsShow] = useState<boolean>(defaultShow);
    const triggerService = new TriggerService();

    useEffect(() => {
        if (useTrigger) {
            triggerService.subscribe(useTrigger, {
                onActive() {
                    setIsShow(true);
                },
                onDisActive() {
                    setIsShow(false);
                }
            });
        }
    }, []);

    if (!isShow) {
        if (!isShowModal) return null;
        if (showOpenModal) {
            return <button className="btn info" onClick={() => triggerService.active(useTrigger!)}>{showOpenModal.text}</button>
        } else return null;
    };
    return (
        <div className="modal">
            <div className="modalContent">
                <div className="modalHeader">
                    {!isNotClose && <button onClick={() => setIsShow(false)} className="btn warning modalClose">x</button>}
                </div>
                <div className="modalElementContent">
                    {element}
                </div>
                
            </div>
        </div>
    )
}