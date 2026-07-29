import { defineFairyPackage } from '../../presentation/fairy';
import { FAIRY_PACKAGE_CATALOG } from '../../generated/fairy/FairyPackageCatalog.generated';
import { FAIRY_SCREEN_CATALOG } from '../../generated/fairy/FairyScreenCatalog.generated';
import type { FairyScreenUrl } from '../../generated/fairy/FairyScreenCatalog.generated';

const LOGIN_PACKAGE = FAIRY_PACKAGE_CATALOG['登录'];

export const LOGIN_MAIN_COMPONENT_URL =
    'ui://登录/组件_登录_主界面' as const satisfies FairyScreenUrl;

export const LOGIN_MAIN_SCREEN =
    FAIRY_SCREEN_CATALOG[LOGIN_MAIN_COMPONENT_URL];

export const FAIRY_LOGIN = defineFairyPackage({
    id: 'fairy/login',
    bundle: 'fairy-ui',
    path: LOGIN_PACKAGE.path,
});
