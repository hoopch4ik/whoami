

export class IInitialService {
    private static readonly cbs: (() => void)[] = [];
    temp: any;

    public constructor() {}

    public static addInitial(cb:() => void) {
        IInitialService.cbs.push(cb);
    }

    public static initial() {
        IInitialService.cbs.forEach(cb => cb());
    }

}