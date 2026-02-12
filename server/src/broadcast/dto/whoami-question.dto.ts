import { IsNotEmpty, IsString } from "class-validator";
import { DefaultMessageDto } from "./default-message.dto";


export class WhoamiQuestionDto extends DefaultMessageDto {

    @IsNotEmpty()
    @IsString()
    roomId:string;

}