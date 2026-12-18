// The one place the app reads its own version (package.json is the source;
// a named JSON import keeps the rest of the manifest out of the bundle).
import { version } from '../../package.json'

export const APP_VERSION: string = version
