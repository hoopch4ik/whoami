import { InternalServerErrorException } from "@nestjs/common";


export class WhoisGuessUniqError extends InternalServerErrorException {
    public constructor() {
        super("Данного персонажа уже загадали!");
    }
}