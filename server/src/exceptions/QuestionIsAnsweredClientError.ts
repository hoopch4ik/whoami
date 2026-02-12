import { InternalServerErrorException } from "@nestjs/common";


export class QuestionIsAnsweredClientError extends InternalServerErrorException {
    public constructor() {
        super("Вы уже ответили на вопрос!");
    }
}