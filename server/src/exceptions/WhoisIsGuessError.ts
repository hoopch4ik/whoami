import { InternalServerErrorException } from "@nestjs/common";


export class WhoisIsGuessError extends InternalServerErrorException {
    public constructor() {
        super("Вы уже загадали своего персонажа!");
    }
}