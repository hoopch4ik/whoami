

interface IPosition {
    x:number;
    y:number;
}
interface IStartCoords {
    clientX:number;
    clientY:number;
}

export class DragService {
    private componentEl:HTMLElement;
    
    private isDrag:boolean;
    private position:IPosition;
    private startCoords:IStartCoords;

    private positionCbs: ((d:IPosition) => void)[];
    private startCoordsCbs: ((d:IStartCoords) => void)[];
    private dragCbs: ((d:boolean) => void)[];

    public constructor(
        componentEl:HTMLElement
    ) {
        this.componentEl = componentEl;

        this.isDrag = false;
        this.position = { x: 0, y: 0 };
        this.startCoords = { clientX: 0, clientY: 0 };

        this.positionCbs = [];
        this.startCoordsCbs = [];
        this.dragCbs = [];
    }

    public initial = () => {
        this.componentEl.onmousedown = this.handleStart;
        this.componentEl.onmousemove = this.handleDrag;
        this.componentEl.onmouseup = this.handleStop;
        this.componentEl.onmouseleave = this.handleStop;
    }

    public handleDrag = (e: MouseEvent) => {
        if (!this.isDrag) return;

        // Вычисляем разницу от начальной позиции курсора
        const deltaX = e.clientX - this.startCoords.clientX;
        const deltaY = e.clientY - this.startCoords.clientY;

        // Добавляем к текущей позиции
        this.setPosition({
            x: this.position.x + deltaX,
            y: this.position.y + deltaY
        });

        // Сбрасываем начальные координаты для следующего движения
        this.setStartCoords({ clientX: e.clientX, clientY: e.clientY });
    }

    public handleStart = (e: MouseEvent) => {
        // Сохраняем начальные координаты курсора
        this.setStartCoords({ clientX: e.clientX, clientY: e.clientY });
        this.setDragging(true);
        
        // e.preventDefault();
    }

    public handleStop = () => {
        this.setDragging(false);
    }



    private setPosition = (d:IPosition) => {
        this.position = d;
        this.handleOnPosition();
        this.emitPosition();
    }

    private setStartCoords = (d:IStartCoords) => {
        this.startCoords = d;
        this.handleOnStartCoords();
        this.emitStartCoords();
    }

    private setDragging(d:boolean) {
        this.isDrag = d;
        this.handleOnDragging();
        this.emitDragging();
    }




    private handleOnPosition() {
        this.componentEl.style.transform = `translate(${this.position.x}px, ${this.position.y}px)`;
    }

    private handleOnStartCoords() {
        //
    }

    private handleOnDragging() {
        this.componentEl.style.cursor = this.isDrag ? 'grabbing' : 'grab';
        this.componentEl.style.transition = this.isDrag ? 'none' : 'transform 0.3s ease';
    }





    public onPosition = (cb:(d:IPosition) => void) => {
        this.positionCbs.push(cb);
    }

    public onStartCoords = (cb:(d:IStartCoords) => void) => {
        this.startCoordsCbs.push(cb);
    }

    public onDragging = (cb:(isDrag:boolean) => void) => {
        this.dragCbs.push(cb);
    }



    private emitPosition = () => {
        this.positionCbs.forEach(cb => cb(this.position));
    }

    private emitStartCoords = () => {
        this.startCoordsCbs.forEach(cb => cb(this.startCoords));
    }

    private emitDragging = () => {
        this.dragCbs.forEach(cb => cb(this.isDrag));
    }

}