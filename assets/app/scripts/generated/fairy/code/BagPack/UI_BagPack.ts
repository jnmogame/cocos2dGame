/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_BagPack extends fgui.GComponent {

	public m_bg!:fgui.GComponent;
	public m_list!:fgui.GList;
	public static URL:string = "ui://d7b3fdgpdobp0";

	public static createInstance():UI_BagPack {
		return <UI_BagPack>(fgui.UIPackage.createObject("BagPack", "BagPack"));
	}

	protected onConstruct():void {
		this.m_bg = <fgui.GComponent>(this.getChildAt(0));
		this.m_list = <fgui.GList>(this.getChildAt(1));
	}
}
