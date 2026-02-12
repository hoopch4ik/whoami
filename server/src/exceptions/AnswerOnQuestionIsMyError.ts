import { InternalServerErrorException } from "@nestjs/common";


export class AnswerOnQuestionIsMyError extends InternalServerErrorException {
    public constructor() {
        super("Нельзя ответить на свой вопрос!");
    }
}