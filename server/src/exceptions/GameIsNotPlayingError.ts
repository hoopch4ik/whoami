import { InternalServerErrorException } from "@nestjs/common";


export class GameIsNotPlayingError extends InternalServerErrorException {
    public constructor() {
        super("Игра ещё не началась!");
    }
}