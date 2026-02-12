import { IsNotEmpty, IsString } from "class-validator";
import { DefaultMessageDto } from "./default-message.dto";


export class WhoisGuessDto extends DefaultMessageDto {

    @IsNotEmpty()
    @IsString()
    roomId:string;

}