import { IsNotEmpty, IsString, Length } from "class-validator";


export class DefaultMessageDto {

    @IsNotEmpty()
    @IsString()
    @Length(2, 50)
    text:string;

}