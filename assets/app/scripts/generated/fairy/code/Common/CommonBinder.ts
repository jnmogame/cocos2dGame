/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

import UI_title from "./UI_title";
import UI_Dialog from "./UI_Dialog";

export default class CommonBinder {
	public static bindAll():void {
		fgui.UIObjectFactory.setExtension(UI_title.URL, UI_title);
		fgui.UIObjectFactory.setExtension(UI_Dialog.URL, UI_Dialog);
	}
}
