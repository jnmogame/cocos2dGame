/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

import UI_title from "./UI_title";
import UI_Tips from "./UI_Tips";
import UI_Frame from "./UI_Frame";
import UI_BagItem from "./UI_BagItem";
import UI_Dialog from "./UI_Dialog";

export default class CommonBinder {
	public static bindAll():void {
		fgui.UIObjectFactory.setExtension(UI_title.URL, UI_title);
		fgui.UIObjectFactory.setExtension(UI_Tips.URL, UI_Tips);
		fgui.UIObjectFactory.setExtension(UI_Frame.URL, UI_Frame);
		fgui.UIObjectFactory.setExtension(UI_BagItem.URL, UI_BagItem);
		fgui.UIObjectFactory.setExtension(UI_Dialog.URL, UI_Dialog);
	}
}
