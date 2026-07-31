/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_title extends fgui.GComponent {

	public m_title!: fgui.GTextField;
	public static URL:string = "ui://132qvucadobp4b";

	public static createInstance():UI_title {
		return <UI_title>(fgui.UIPackage.createObject("Common", "title"));
	}

	protected onConstruct():void {
		this.m_title = <fgui.GTextField>(this.getChildAt(1));
	}
}
