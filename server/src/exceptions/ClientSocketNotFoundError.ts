import { NotFoundException } from "@nestjs/common";


export class ClientSocketNotFoundError extends NotFoundException {
    public constructor() {
        super("Клиент не найден!");
    }
}