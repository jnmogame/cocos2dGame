/** This is an automatically generated class by FairyGUI. Please do not modify it. **/

import * as fgui from 'fairygui-cc';

export default class UI_Frame extends fgui.GComponent {

	public m_bg!:fgui.GComponent;
	public m_close!:fgui.GButton;
	public static URL:string = "ui://132qvucadobp4d";

	public static createInstance():UI_Frame {
		return <UI_Frame>(fgui.UIPackage.createObject("Common", "Frame"));
	}

	protected onConstruct():void {
		this.m_bg = <fgui.GComponent>(this.getChildAt(0));
		this.m_close = <fgui.GButton>(this.getChildAt(1));
	}
}
