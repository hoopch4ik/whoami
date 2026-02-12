import { IsNotEmpty, IsString } from "class-validator";
import { DefaultMessageDto } from "./default-message.dto";


export class WhoamiGuessDto extends DefaultMessageDto {

    @IsNotEmpty()
    @IsString()
    roomId:string;

}