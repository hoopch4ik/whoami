
type TypeTrigger = Map<string, {
    onActive:() => void,
    onDisActive:() => void,
}[]>;

export class TriggerService {
    private static triggers:TypeTrigger = new Map();

    public constructor() {}

    public subscribe(key:string, cbs:{onActive:() => void, onDisActive:() => void}) {
        const {
            onActive,
            onDisActive
        } = cbs;

        const cbList = TriggerService.triggers.get(key) || [];
        cbList.push({onActive, onDisActive});
        TriggerService.triggers.set(key, cbList);
    }
    
    public active(key:string) {
        const cbList = TriggerService.triggers.get(key) || [];
        cbList.forEach(cbs => cbs.onActive());
    }

    public disActive(key:string) {
        const cbList = TriggerService.triggers.get(key) || [];
        cbList.forEach(cbs => cbs.onDisActive());
    }

}