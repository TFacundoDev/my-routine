import { account } from "./account";
import { admin } from "./admin";
import { common } from "./common";
import { dishes } from "./dishes";
import { english } from "./english";
import { food } from "./food";
import { gym } from "./gym";
import { learning } from "./learning";
import { progress } from "./progress";
import { settings } from "./settings";
import { today } from "./today";
import { welcome } from "./welcome";

/** El español de toda la app: la clave es el texto en inglés. Un archivo por sección. */
export const es = { ...common, ...account, ...today, ...gym, ...food, ...dishes, ...english, ...learning, ...progress, ...settings, ...welcome, ...admin } as const;
