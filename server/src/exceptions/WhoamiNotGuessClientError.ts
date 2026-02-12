import { InternalServerErrorException } from "@nestjs/common";


export class WhoamiNotGuessClientError extends InternalServerErrorException {
    public constructor() {
        super("У вас нет загаданного персонажа!");
    }
}