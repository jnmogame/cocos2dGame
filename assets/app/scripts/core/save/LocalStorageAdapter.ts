import { sys } from 'cc';
import { StorageAdapter } from './SaveService';

export class LocalStorageAdapter implements StorageAdapter {
    public get(key: string): string | null {
        return sys.localStorage.getItem(key);
    }

    public set(key: string, value: string): void {
        sys.localStorage.setItem(key, value);
    }

    public remove(key: string): void {
        sys.localStorage.removeItem(key);
    }
}
