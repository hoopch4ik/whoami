import { QuestionsChat } from "./QuestionsChat"
import { UserSidebar } from "./UserSidebar"
import { PersonGuessesChat } from "./PersonGuessesChat"


export const RoomContent = () => {

    return (
        <div className="game-container">
            <UserSidebar/>
            <QuestionsChat/>
            <PersonGuessesChat/>
        </div>
    );
}