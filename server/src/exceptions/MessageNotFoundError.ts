import { NotFoundException } from "@nestjs/common";


export class MessageNotFoundError extends NotFoundException {
    public constructor() {
        super("Сообщения не существует!");
    }
}