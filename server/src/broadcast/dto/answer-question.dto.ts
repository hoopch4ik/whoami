import { IsNotEmpty, IsString, Matches } from "class-validator";

export class AnswerQuestionDto {

    @IsNotEmpty()
    @IsString()
    roomId:string;

    @IsNotEmpty()
    @IsString()
    questionId:string;

    @Matches(/^(yes|middle|no)$/)
    text:string;

}