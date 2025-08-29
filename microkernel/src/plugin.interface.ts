export interface Plugin {
    name: string;
    initialize(): void;
    process(data: any): void;
}
