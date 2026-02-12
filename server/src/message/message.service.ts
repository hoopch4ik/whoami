import { Injectable } from '@nestjs/common';
import { MessageNotFoundError } from 'src/exceptions/MessageNotFoundError';
import { TypeAnswer, IMessage, TypeMessage, IClientMessage } from 'src/interfaces/base.interface';


@Injectable()
export class MessageService {
    private readonly messages:Record<string, IMessage> = {};
    private readonly messages_roomId:Record<string, string[]> = {};
    private readonly messages_gameId:Record<string, string[]> = {};

    public save(roomId:string, gameId:string, senderId:string, text:string, type:TypeMessage) {
        const id = this.generateHash();

        const message:IMessage = {
            id,
            type,
            answered: new Map(),
            roomId,
            gameId,
            senderId,
            text,
            createdAt:Date.now()
        };
        this.messages[id] = message;

        if (!this.messages_roomId[roomId]) this.messages_roomId[roomId] = [];
        if (!this.messages_gameId[gameId]) this.messages_gameId[gameId] = [];

        this.messages_roomId[roomId].push(id);
        this.messages_gameId[gameId].push(id);

        return message;
    }

    public saveAnswer(id:string, userId:string, answer:TypeAnswer) {
        const message = this.get(id);
        if (!message) throw new MessageNotFoundError();
        message.answered.set(userId, answer);

        return message;
    }

    public hasAnswer(id:string, userId:string) {
        return !!this.get(id)?.answered.has(userId);
    }

    public getCountAnswered(id:string) {
        return this.get(id)?.answered.size || 0;
    };

    public get(id:string): IMessage|undefined {
        return this.messages[id];
    }

    public getByRoom(id:string) {
        const messageIds = this.messages_roomId[id] || [];

        return messageIds.map(messId => this.get(messId)).filter(mess => !!mess);
    }

    public getByGame(id:string) {
        const messageIds = this.messages_gameId[id] || [];

        return messageIds.map(messId => this.get(messId)).filter(mess => !!mess);
    }

    public getSerialize(id:string): IClientMessage {
        const message = this.get(id);
        if (!message) throw new MessageNotFoundError();

        return {
            ...message,
            answered: Object.fromEntries(message.answered)
        }
    }

    private generateHash() {
        return crypto.randomUUID();
    }

}
