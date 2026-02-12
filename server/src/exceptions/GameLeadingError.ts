import { InternalServerErrorException } from "@nestjs/common";


export class GameLeadingError extends InternalServerErrorException {
    public constructor() {
        super("Ты не ведущий!");
    }
}