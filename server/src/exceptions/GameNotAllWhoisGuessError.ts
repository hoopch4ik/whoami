import { InternalServerErrorException } from "@nestjs/common";


export class GameNotAllWhoisGuessError extends InternalServerErrorException {
    public constructor() {
        super("Кто ещё не загадал персонажа!");
    }
}