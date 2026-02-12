import { InternalServerErrorException } from "@nestjs/common";


export class RoomCountPlayersError extends InternalServerErrorException {
    public constructor() {
        super("Слишком мало игроков для начала игры!");
    }
}