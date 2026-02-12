import { InternalServerErrorException } from "@nestjs/common";


export class GameIsFinishedError extends InternalServerErrorException {
    public constructor() {
        super("Игра уже закончилась!");
    }
}