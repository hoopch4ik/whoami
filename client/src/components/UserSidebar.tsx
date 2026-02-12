import type { IInitialState } from "@interfaces/store.interface"
import { DragService } from "@services/DragService";
import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";


export const UserSidebar = () => {
    const {participants} = useSelector((state:IInitialState) => state.temp.room);
    const {currentLeadingId, usersWhoami} = useSelector((state:IInitialState) => state.temp.game);
    const {user} = useSelector((state:IInitialState) => state.constant.auth);
    const players = Object.values(participants);
    const dragRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        if (dragRef.current) {
            const dragService = new DragService(dragRef.current);
            dragService.initial();
        }
    }, []);

    return (
        <div className="sidebarGame">
            <h2 className="sidebarTitle">Игроков: {players.length}</h2>
            <div className="sidebarContent">
                <div className="sidebarList">
                    {players.map(player => {

                        return <div key={player.id} className={`playerItem ${currentLeadingId === player.id && "leader"}`}>
                            <span className="playerName">{player.nice_name} {player.id == user?.id && " | (Вы)"}</span>
                            {currentLeadingId === player.id && <span className="playerRole">(Ведущий)</span>}
                            {usersWhoami[player.id] && <span className="playerGuessPerson">{usersWhoami[player.id]}</span>}
                        </div>
                    })}
                </div>
            </div>
        </div>
    );
}