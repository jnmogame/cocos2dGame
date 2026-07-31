/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_Tips extends fgui.GComponent {

	public m_message!:fgui.GTextField;
	public static URL:string = "ui://132qvucadobp4c";

	public static createInstance():UI_Tips {
		return <UI_Tips>(fgui.UIPackage.createObject("Common", "Tips"));
	}

	protected onConstruct():void {
		this.m_message = <fgui.GTextField>(this.getChildAt(1));
	}
}
