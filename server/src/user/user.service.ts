import { Injectable } from '@nestjs/common';
import { IUser, IUserInput } from 'src/interfaces/base.interface';

@Injectable()
export class UserService {
    private readonly clients: Record<string, IUser> = {};
    private readonly socketClients: Map<string, string> = new Map();
    
    public constructor() {}


    public setSocketUser(userId:string, socketId:string) {
        this.socketClients.set(userId, socketId);
    }

    public deleteSocketUser(userId:string) {
        this.socketClients.delete(userId);
    }

    public getSocketUser(userId:string) {
        return this.socketClients.get(userId);
    }

    public all() {
        return Object.values(this.clients);
    }

    public saveUser(data:IUserInput) {
        const id = this.generateId();
        return this.clients[id] = {
            id,
            ...data
        };
    }

    public deleteUser(id:string) {
        delete this.clients[id];
    }

    public isExist(id:string) {
        return !!this.clients[id];
    }

    public getUser(id:string): IUser|null {
        return this.clients[id] || null;
    }

    private generateId() {
        return crypto.randomUUID();
    }
}
