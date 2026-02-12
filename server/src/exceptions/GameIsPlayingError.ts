import { InternalServerErrorException } from "@nestjs/common";


export class GameIsPlayingError extends InternalServerErrorException {
    public constructor() {
        super("Игра уже идёт!");
    }
}