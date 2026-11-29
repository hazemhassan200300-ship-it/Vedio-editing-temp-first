import type {EditData} from '../types';
import hazemBeach from './hazem-beach.json';

// Register every video's edit file here.
export const edits: Record<string, EditData> = {
  'hazem-beach': hazemBeach as EditData,
};
